import { getSocket } from "./socket.js";
import { SOCKET_EVENTS, PHASES, PLAYER_STATUS } from "../constants/index.js";

// WebRTC ICE Servers Configuration
// Fetched dynamically from backend so TURN servers can be swapped without rebuilding.
// Fallback to STUN-only if fetch fails.
const DEFAULT_RTC_CONFIG = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
    { urls: "stun:stun.cloudflare.com:3478" },
  ],
  iceCandidatePoolSize: 4,
};

let cachedRtcConfig = null;

async function fetchRtcConfig() {
  if (cachedRtcConfig) return cachedRtcConfig;
  try {
    const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
    const res = await fetch(`${origin}/api/ice-servers`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      cachedRtcConfig = {
        iceServers: data.iceServers,
        iceCandidatePoolSize: data.iceCandidatePoolSize || 10,
      };
      console.log("[Voice] Loaded ICE config from backend:", cachedRtcConfig.iceServers.length, "servers");
      return cachedRtcConfig;
    }
  } catch (err) {
    console.warn("[Voice] Failed to fetch ICE config from backend, using fallback:", err.message);
  }
  return DEFAULT_RTC_CONFIG;
}

class VoiceChatService {
  constructor() {
    this.localStream = null;
    this.audioContext = null;
    this.analyserNode = null;
    this.micSourceNode = null;

    // socketId -> { peerConnection, remoteStream, audioElement, gainNode, pannerNode, playerId, pendingCandidates }
    this.peers = new Map();

    this.isMuted = false;
    this.isDeafened = false;
    this.isSpatialEnabled = true;
    this.isSpeaking = false;
    this.roomCode = null;
    this.currentPlayerId = null;

    this.speakingListeners = new Set();
    this.stateListeners = new Set();
    this.speakingUsers = new Set();
    this.mutedUsers = new Set();

    this.analyserInterval = null;
    this.isInitialized = false;
  }

  onStateChange(listener) {
    this.stateListeners.add(listener);
    return () => this.stateListeners.delete(listener);
  }

  onSpeakingChange(listener) {
    this.speakingListeners.add(listener);
    return () => this.speakingListeners.delete(listener);
  }

  notifyState() {
    const state = {
      isMuted: this.isMuted,
      isDeafened: this.isDeafened,
      isSpatialEnabled: this.isSpatialEnabled,
      isSpeaking: this.isSpeaking,
      isConnected: Boolean(this.localStream),
      peersCount: this.peers.size,
      speakingUsers: Array.from(this.speakingUsers),
      mutedUsers: Array.from(this.mutedUsers),
    };
    this.stateListeners.forEach((l) => l(state));
  }

  notifySpeaking() {
    this.speakingListeners.forEach((l) => l(Array.from(this.speakingUsers)));
  }

  /**
   * Try to resume the AudioContext (needs a user gesture on mobile).
   */
  async tryResumeAudioContext() {
    if (!this.audioContext) return;
    if (this.audioContext.state === "suspended") {
      try {
        await this.audioContext.resume();
        console.log("[Voice] AudioContext resumed, state:", this.audioContext.state);
      } catch (e) {
        console.warn("[Voice] Could not resume AudioContext:", e);
      }
    }
  }

  /**
   * Initialize microphone capture and join voice signaling room.
   * Idempotent: if already connected to the same room, returns true immediately.
   */
  async joinVoice(roomCode, playerId) {
    // Already connected to this room - don't re-initialize
    if (this.localStream && this.roomCode === roomCode) {
      this.currentPlayerId = playerId;
      this.notifyState();
      return true;
    }

    this.roomCode = roomCode;
    this.currentPlayerId = playerId;

    // Pre-fetch ICE/TURN config from backend (runs in parallel with mic permission)
    fetchRtcConfig().catch(() => {});

    try {
      // 1. Request microphone permission
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
        video: false,
      });

      this.localStream = stream;
      this.isMuted = false;
      this.localStream.getAudioTracks().forEach((track) => {
        track.enabled = true;
      });

      // 2. Setup WebAudio API AudioContext & AnalyserNode for volume detection
      //    (Only used for VAD - Voice Activity Detection on local mic)
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        try {
          if (!this.audioContext || this.audioContext.state === "closed") {
            this.audioContext = new AudioCtx();
          }
          // Try to resume, this may fail until user gesture on mobile
          await this.tryResumeAudioContext();

          this.micSourceNode = this.audioContext.createMediaStreamSource(stream);
          this.analyserNode = this.audioContext.createAnalyser();
          this.analyserNode.fftSize = 256;
          this.micSourceNode.connect(this.analyserNode);

          this.startVoiceActivityDetection();
        } catch (e) {
          console.warn("[Voice] AudioContext setup failed, VAD disabled:", e);
        }
      }

      // 3. Register Socket.IO signaling listeners
      this.setupSignalingListeners();

      // 4. Emit voice:join to server
      const socket = getSocket();
      socket.emit(
        SOCKET_EVENTS.VOICE_JOIN,
        { roomCode, playerId },
        ({ success, peers, error }) => {
          if (!success) {
            console.warn("Failed to join voice room:", error);
            return;
          }

          // Initiate WebRTC peer connection with each existing peer in the room
          if (peers?.length) {
            (async () => {
              for (const peer of peers) {
                await this.createPeerConnection(peer.socketId, peer.playerId, true);
              }
            })();
          }
        }
      );

      this.isInitialized = true;
      this.notifyState();
      return true;
    } catch (err) {
      console.warn("Microphone access unavailable or denied:", err.message);
      this.notifyState();
      return false;
    }
  }

  /**
   * Sets up Socket.IO voice signaling handlers.
   */
  setupSignalingListeners() {
    const socket = getSocket();

    // Another player joined voice -> create peer connection as receiver (wait for offer)
    socket.off(SOCKET_EVENTS.VOICE_PEER_JOINED);
    socket.on(SOCKET_EVENTS.VOICE_PEER_JOINED, async ({ socketId, playerId }) => {
      await this.createPeerConnection(socketId, playerId, false);
    });

    // Signaling message received (Offer, Answer, or ICE Candidate)
    socket.off(SOCKET_EVENTS.VOICE_SIGNAL);
    socket.on(SOCKET_EVENTS.VOICE_SIGNAL, async ({ from, signal }) => {
      await this.handleSignal(from, signal);
    });

    // Peer left voice
    socket.off(SOCKET_EVENTS.VOICE_PEER_LEFT);
    socket.on(SOCKET_EVENTS.VOICE_PEER_LEFT, ({ socketId, playerId }) => {
      this.removePeer(socketId);
      if (playerId) {
        this.speakingUsers.delete(playerId);
        this.mutedUsers.delete(playerId);
        this.notifySpeaking();
        this.notifyState();
      }
    });

    // Peer mute state changed
    socket.off(SOCKET_EVENTS.VOICE_MUTE_STATE);
    socket.on(SOCKET_EVENTS.VOICE_MUTE_STATE, ({ playerId, isMuted }) => {
      if (isMuted) {
        this.mutedUsers.add(playerId);
        this.speakingUsers.delete(playerId);
      } else {
        this.mutedUsers.delete(playerId);
      }
      this.notifySpeaking();
      this.notifyState();
    });

    // Peer speaking state changed
    socket.off(SOCKET_EVENTS.VOICE_SPEAKING_STATE);
    socket.on(SOCKET_EVENTS.VOICE_SPEAKING_STATE, ({ playerId, isSpeaking }) => {
      if (isSpeaking) {
        this.speakingUsers.add(playerId);
      } else {
        this.speakingUsers.delete(playerId);
      }
      this.notifySpeaking();
      this.notifyState();
    });
  }

  /**
   * Create RTCPeerConnection for a remote peer.
   * Audio is played EXCLUSIVELY via HTMLAudioElement (most compatible).
   * WebAudio is only used for spatial gain/pan on top via a gain/panner chain.
   */
  async createPeerConnection(targetSocketId, targetPlayerId, isInitiator) {
    if (this.peers.has(targetSocketId)) {
      return this.peers.get(targetSocketId);
    }

    // Fetch ICE config (uses cache after first fetch, falls back to STUN-only)
    const rtcConfig = await fetchRtcConfig();
    const pc = new RTCPeerConnection(rtcConfig);
    const socket = getSocket();

    // Add local mic audio tracks
    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => {
        pc.addTrack(track, this.localStream);
      });
    }

    // Send local ICE candidates to remote peer via signaling
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit(SOCKET_EVENTS.VOICE_SIGNAL, {
          to: targetSocketId,
          signal: { candidate: event.candidate },
        });
      }
      // null candidate = gathering complete
    };

    pc.onconnectionstatechange = () => {
      const state = pc.connectionState;
      console.log(`[Voice] Peer ${targetSocketId} connection state: ${state}`);

      // If connection failed, attempt an ICE restart (uses relay if direct failed)
      if (state === "failed") {
        console.warn(`[Voice] Peer ${targetSocketId} connection FAILED — attempting ICE restart`);
        if (isInitiator) {
          pc.createOffer({ iceRestart: true })
            .then((offer) => pc.setLocalDescription(offer))
            .then(() => {
              socket.emit(SOCKET_EVENTS.VOICE_SIGNAL, {
                to: targetSocketId,
                signal: { sdp: pc.localDescription },
              });
            })
            .catch((err) => console.warn("[Voice] ICE restart offer failed:", err));
        }
      }
    };

    pc.oniceconnectionstatechange = () => {
      const iceState = pc.iceConnectionState;
      console.log(`[Voice] Peer ${targetSocketId} ICE state: ${iceState}`);
      if (iceState === "failed") {
        console.warn(`[Voice] Peer ${targetSocketId} ICE FAILED — likely blocked by symmetric NAT or firewall`);
      }
    };

    pc.onicegatheringstatechange = () => {
      console.log(`[Voice] Peer ${targetSocketId} ICE gathering: ${pc.iceGatheringState}`);
    };

    // When remote audio track arrives
    pc.ontrack = (event) => {
      console.log("[Voice] ontrack fired for peer:", targetSocketId);
      const remoteStream = event.streams[0];
      if (!remoteStream) {
        console.warn("[Voice] ontrack: no stream in event");
        return;
      }

      const peerData = this.peers.get(targetSocketId);
      if (!peerData) return;

      peerData.remoteStream = remoteStream;

      // PRIMARY: Use HTMLAudioElement - most compatible across all browsers/mobile
      let audio = peerData.audioElement;
      if (!audio) {
        audio = new Audio();
        audio.autoplay = true;
        audio.controls = false;
        // playsInline needed for iOS
        audio.setAttribute("playsinline", "");
        audio.style.display = "none";
        document.body.appendChild(audio);
        peerData.audioElement = audio;
      }

      audio.srcObject = remoteStream;
      audio.volume = 1.0;
      audio.muted = false;

      // Attempt to play (required on mobile after user gesture)
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          console.warn("[Voice] Audio autoplay blocked:", err.name, err.message);
          // On mobile, autoplay blocked - try to play on next user interaction
          const retryPlay = () => {
            audio.play().catch(() => {});
            document.removeEventListener("click", retryPlay);
            document.removeEventListener("touchstart", retryPlay);
          };
          document.addEventListener("click", retryPlay, { once: true });
          document.addEventListener("touchstart", retryPlay, { once: true });
        });
      }

      console.log("[Voice] Audio element setup for peer:", targetSocketId, "stream active:", remoteStream.active);
    };

    const peerRecord = {
      peerConnection: pc,
      playerId: targetPlayerId,
      gainNode: null,
      pannerNode: null,
      remoteStream: null,
      audioElement: null,
      pendingCandidates: [],
    };
    this.peers.set(targetSocketId, peerRecord);

    // If initiator, create and send SDP offer
    if (isInitiator) {
      pc.createOffer()
        .then((offer) => pc.setLocalDescription(offer))
        .then(() => {
          socket.emit(SOCKET_EVENTS.VOICE_SIGNAL, {
            to: targetSocketId,
            signal: { sdp: pc.localDescription },
          });
        })
        .catch((err) => console.warn("Error creating offer:", err));
    }

    this.notifyState();
    return peerRecord;
  }

  /**
   * Handles incoming WebRTC signal from a peer.
   */
  async handleSignal(fromSocketId, signal) {
    let peerRecord = this.peers.get(fromSocketId);
    if (!peerRecord) {
      peerRecord = await this.createPeerConnection(fromSocketId, null, false);
    }
    const pc = peerRecord.peerConnection;
    const socket = getSocket();

    try {
      if (signal.sdp) {
        await pc.setRemoteDescription(new RTCSessionDescription(signal.sdp));

        // Flush any queued candidates that arrived before remoteDescription was set
        if (peerRecord.pendingCandidates && peerRecord.pendingCandidates.length > 0) {
          for (const cand of peerRecord.pendingCandidates) {
            await pc.addIceCandidate(new RTCIceCandidate(cand)).catch(() => {});
          }
          peerRecord.pendingCandidates = [];
        }

        if (signal.sdp.type === "offer") {
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          socket.emit(SOCKET_EVENTS.VOICE_SIGNAL, {
            to: fromSocketId,
            signal: { sdp: pc.localDescription },
          });
        }
      } else if (signal.candidate) {
        if (!pc.remoteDescription || !pc.remoteDescription.type) {
          if (!peerRecord.pendingCandidates) {
            peerRecord.pendingCandidates = [];
          }
          peerRecord.pendingCandidates.push(signal.candidate);
        } else {
          await pc.addIceCandidate(new RTCIceCandidate(signal.candidate)).catch(() => {});
        }
      }
    } catch (err) {
      console.warn("Signal handling error:", err);
    }
  }

  /**
   * Voice Activity Detection (VAD) via AnalyserNode RMS calculation.
   */
  startVoiceActivityDetection() {
    if (this.analyserInterval) clearInterval(this.analyserInterval);
    if (!this.analyserNode) return;

    const dataArray = new Uint8Array(this.analyserNode.frequencyBinCount);

    this.analyserInterval = setInterval(() => {
      if (this.isMuted || !this.localStream || !this.analyserNode) {
        if (this.isSpeaking) {
          this.setSpeaking(false);
        }
        return;
      }

      try {
        this.analyserNode.getByteTimeDomainData(dataArray);
      } catch (e) {
        return;
      }

      // Compute Root Mean Square (RMS) volume
      let sum = 0;
      for (let i = 0; i < dataArray.length; i++) {
        const val = (dataArray[i] - 128) / 128;
        sum += val * val;
      }
      const rms = Math.sqrt(sum / dataArray.length);

      const SPEAKING_THRESHOLD = 0.035;
      const nowSpeaking = rms > SPEAKING_THRESHOLD;

      if (nowSpeaking !== this.isSpeaking) {
        this.setSpeaking(nowSpeaking);
      }
    }, 120);
  }

  setSpeaking(speaking) {
    this.isSpeaking = speaking;
    if (this.currentPlayerId) {
      if (speaking) {
        this.speakingUsers.add(this.currentPlayerId);
      } else {
        this.speakingUsers.delete(this.currentPlayerId);
      }
      this.notifySpeaking();
    }

    const socket = getSocket();
    if (socket && this.roomCode) {
      socket.emit(SOCKET_EVENTS.VOICE_SPEAKING, {
        roomCode: this.roomCode,
        isSpeaking: speaking,
      });
    }

    this.notifyState();
  }

  /**
   * Toggle local microphone mute.
   */
  toggleMute() {
    this.isMuted = !this.isMuted;

    if (this.localStream) {
      this.localStream.getAudioTracks().forEach((track) => {
        track.enabled = !this.isMuted;
      });
    }

    if (this.isMuted && this.isSpeaking) {
      this.setSpeaking(false);
    }

    if (this.currentPlayerId) {
      if (this.isMuted) {
        this.mutedUsers.add(this.currentPlayerId);
      } else {
        this.mutedUsers.delete(this.currentPlayerId);
      }
    }

    const socket = getSocket();
    if (socket && this.roomCode) {
      socket.emit(SOCKET_EVENTS.VOICE_MUTE, {
        roomCode: this.roomCode,
        isMuted: this.isMuted,
      });
    }

    this.notifyState();
    return this.isMuted;
  }

  /**
   * Toggle deafen (mute incoming audio from all peers).
   */
  toggleDeafen() {
    this.isDeafened = !this.isDeafened;
    this._applyAudioSettings();
    this.notifyState();
    return this.isDeafened;
  }

  /**
   * Toggle 3D spatial proximity attenuation.
   */
  toggleSpatial() {
    this.isSpatialEnabled = !this.isSpatialEnabled;
    this._applyAudioSettings();
    this.notifyState();
    return this.isSpatialEnabled;
  }

  /**
   * Apply volume/pan to all peer audio elements based on current state.
   * Called both by spatial updates and deafen/mute toggles.
   * @private
   */
  _applyAudioSettings(players = [], currentUserId = null, phase = null) {
    const meIndex = players.findIndex((p) => p.id === currentUserId);
    const totalPlayers = players.length;
    const mePlayer = players.find((p) => p.id === currentUserId);
    const meAlive = mePlayer ? mePlayer.status === PLAYER_STATUS.ALIVE : true;

    for (const [, peerData] of this.peers.entries()) {
      if (!peerData.audioElement) continue;

      const peerPlayer = players.find((p) => p.id === peerData.playerId);
      const peerAlive = peerPlayer ? peerPlayer.status === PLAYER_STATUS.ALIVE : true;

      // 1. Elimination Mute Rule: Living cannot hear ghosts
      if (meAlive && !peerAlive) {
        peerData.audioElement.volume = 0;
        continue;
      }

      // 2. Night Phase Rule: Silent night for all (game rule)
      if (phase === PHASES.NIGHT || phase === PHASES.NIGHT_1) {
        peerData.audioElement.volume = 0;
        continue;
      }

      // 3. Deafen: mute all peers
      if (this.isDeafened) {
        peerData.audioElement.volume = 0;
        continue;
      }

      // 4. Spatial Table Distance Attenuation
      let targetVolume = 1.0;

      if (this.isSpatialEnabled && meIndex !== -1 && totalPlayers > 1) {
        const peerIndex = players.findIndex((p) => p.id === peerData.playerId);
        if (peerIndex !== -1) {
          const diff = (peerIndex - meIndex + totalPlayers) % totalPlayers;
          const angle = (diff / totalPlayers) * 2 * Math.PI;
          // Distance across table: 0 for direct neighbor up to 1.0 for opposite
          const distanceNorm = Math.sqrt((1 - Math.cos(angle)) ** 2 + Math.sin(angle) ** 2) / 2;
          // Volume scales gently from 1.0 down to 0.55 for the farthest peer
          targetVolume = Math.max(0.55, 1.0 - distanceNorm * 0.45);
        }
      }

      peerData.audioElement.volume = targetVolume;
    }
  }

  /**
   * Spatial & Proximity attenuation calculations.
   * Updates HTMLMediaElement volume based on table order and game rules.
   */
  updateSpatialAudio(players = [], currentUserId = null, phase = null, myRole = null) {
    this._applyAudioSettings(players, currentUserId, phase);
  }

  removePeer(socketId) {
    const peerData = this.peers.get(socketId);
    if (peerData) {
      if (peerData.audioElement) {
        peerData.audioElement.pause();
        peerData.audioElement.srcObject = null;
        peerData.audioElement.remove();
      }
      peerData.peerConnection.close();
      this.peers.delete(socketId);
    }
  }

  leaveVoice() {
    if (this.analyserInterval) {
      clearInterval(this.analyserInterval);
      this.analyserInterval = null;
    }

    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => track.stop());
      this.localStream = null;
    }

    if (this.audioContext) {
      this.audioContext.close().catch(() => {});
      this.audioContext = null;
    }

    for (const [socketId] of this.peers.entries()) {
      this.removePeer(socketId);
    }

    const socket = getSocket();
    if (socket && this.roomCode) {
      socket.emit(SOCKET_EVENTS.VOICE_LEAVE, { roomCode: this.roomCode });
    }

    this.speakingUsers.clear();
    this.mutedUsers.clear();
    this.isSpeaking = false;
    this.isInitialized = false;
    this.roomCode = null;
    this.currentPlayerId = null;
    this.notifyState();
  }
}

export const voiceChatService = new VoiceChatService();
