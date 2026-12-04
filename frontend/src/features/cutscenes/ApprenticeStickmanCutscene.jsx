import { useState, useEffect, useRef } from "react";
import { audioService, SFX_TYPES } from "../../services/audioService.js";
import "./ApprenticeStickmanCutscene.css";

export function ApprenticeStickmanCutscene({
  result,
  onDismiss,
  isReplay = false,
}) {
  const [animStep, setAnimStep] = useState(0); // 0: night shrine, 1: seer spirit descends, 2: pass orb, 3: divine vision erupts, 4: resolved
  const [isMuted, setIsMuted] = useState(false);
  const timerRef = useRef([]);

  const apprenticeName = result?.displayName || result?.playerName || "Apprentice";

  const startAnimation = () => {
    timerRef.current.forEach(clearTimeout);
    timerRef.current = [];

    setAnimStep(0);

    // 0.8s: Spirit of Master Seer descends
    const t1 = setTimeout(() => {
      setAnimStep(1);
    }, 800);

    // 1.8s: Cosmic Orb placed into Apprentice hands
    const t2 = setTimeout(() => {
      setAnimStep(2);
      if (!isMuted) {
        audioService.playSfx(SFX_TYPES.ROLE_REVEAL);
      }
    }, 1800);

    // 2.7s: Divine Sight erupts & Apprentice awakens
    const t3 = setTimeout(() => {
      setAnimStep(3);
      if (!isMuted) {
        audioService.playSfx(SFX_TYPES.MAGIC_SPELL);
      }
    }, 2700);

    // 4.0s: Narrative card
    const t4 = setTimeout(() => {
      setAnimStep(4);
    }, 4000);

    timerRef.current = [t1, t2, t3, t4];
  };

  useEffect(() => {
    startAnimation();
    return () => {
      timerRef.current.forEach(clearTimeout);
    };
  }, [result]);

  const handleSkip = () => {
    timerRef.current.forEach(clearTimeout);
    setAnimStep(4);
  };

  const handleDismiss = () => {
    timerRef.current.forEach(clearTimeout);
    if (typeof onDismiss === "function") {
      onDismiss();
    }
  };

  const handleReplay = () => {
    timerRef.current.forEach(clearTimeout);
    startAnimation();
  };

  return (
    <div
      className={`apprentice-cutscene-overlay ${animStep === 3 ? "astral-sight-flash" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Apprentice Seer Awakening Cutscene"
    >
      <div className={`apprentice-stage-container step-${animStep}`}>
        {/* Background Cosmic Shrine */}
        <div className="apprentice-cutscene-sky">
          <div className="apprentice-aurora-glow" />
          <div className="apprentice-cosmic-stars" />
          <div className="apprentice-zodiac-ring" />
        </div>

        {/* Cinematic Vignette */}
        <div className="apprentice-cinematic-vignette" />
        <div className="apprentice-frame-border" />

        {/* Absolute SVG Stage */}
        <svg
          className="apprentice-svg-stage"
          viewBox="0 0 800 450"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <linearGradient id="shrineGroundGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="100%" stopColor="#020617" />
            </linearGradient>

            <radialGradient id="celestialOrbGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="40%" stopColor="#38bdf8" />
              <stop offset="80%" stopColor="#6366f1" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#312e81" stopOpacity="0" />
            </radialGradient>

            <filter id="astralShimmer" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Sacred Altar Mount */}
          <path
            d="M 0,360 Q 200,345 400,355 T 800,350 L 800,450 L 0,450 Z"
            fill="url(#shrineGroundGrad)"
            stroke="#38bdf8"
            strokeWidth="2"
          />

          {/* Arcane Constellation Lines on Ground */}
          <g stroke="#38bdf8" strokeWidth="1" strokeDasharray="4 4" opacity="0.6">
            <line x1="220" y1="360" x2="400" y2="390" />
            <line x1="400" y1="390" x2="580" y2="360" />
            <circle cx="400" cy="390" r="4" fill="#38bdf8" />
          </g>

          {/* ============================================================== */}
          {/* ACTOR 1: GHOSTLY SPIRIT OF MASTER SEER (Top-Right / Descending) */}
          {/* ============================================================== */}
          <g transform="translate(480, 190)">
            <g className={`seer-spirit ${animStep >= 1 ? "spirit-descend" : "spirit-hidden"}`} opacity="0.85">
              {/* Luminous Ghostly Aura */}
              <circle cx="0" cy="20" r="50" fill="url(#celestialOrbGlow)" opacity="0.5" />

              {/* Ghostly Flowing Robe */}
              <path
                d="M -14,35 Q -32,95 -18,125 Q 0,115 18,125 Q 32,95 14,35 Z"
                fill="#1e1b4b"
                stroke="#38bdf8"
                strokeWidth="2"
                strokeDasharray="4 2"
              />

              {/* Head & Celestial Hood */}
              <circle cx="0" cy="10" r="16" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.5" />
              <path d="M -22,10 Q 0,-25 22,10" fill="#1e1b4b" stroke="#38bdf8" strokeWidth="2" />

              {/* Closed serene smiling eyes */}
              <path d="M -8,10 Q -4,14 0,10 M 0,10 Q 4,14 8,10" fill="none" stroke="#e0f2fe" strokeWidth="1.8" />

              {/* Gentle outstretched arms giving orb */}
              <line x1="-12" y1="35" x2="-35" y2="55" stroke="#bae6fd" strokeWidth="3" strokeLinecap="round" />
            </g>
          </g>

          {/* ============================================================== */}
          {/* SACRED CELESTIAL ORB (Moves from Seer spirit to Apprentice) */}
          {/* ============================================================== */}
          <g
            transform={
              animStep < 2
                ? "translate(440, 240)"
                : animStep === 2
                ? "translate(380, 275)"
                : "translate(340, 220)"
            }
            className={`sacred-orb-group step-${animStep}`}
            filter="url(#astralShimmer)"
          >
            {/* Blinding Starlight Rays (Step 3+) */}
            {animStep >= 3 && (
              <g className="orb-starburst">
                <line x1="-50" y1="0" x2="50" y2="0" stroke="#ffffff" strokeWidth="3" />
                <line x1="0" y1="-50" x2="0" y2="50" stroke="#ffffff" strokeWidth="3" />
                <line x1="-35" y1="-35" x2="35" y2="35" stroke="#38bdf8" strokeWidth="2.5" />
                <line x1="-35" y1="35" x2="35" y2="-35" stroke="#38bdf8" strokeWidth="2.5" />
              </g>
            )}

            {/* Glowing Crystal Sphere */}
            <circle cx="0" cy="0" r={animStep >= 3 ? "28" : "20"} fill="url(#celestialOrbGlow)" />
            <circle cx="-5" cy="-6" r="6" fill="#ffffff" opacity="0.8" />
          </g>

          {/* ============================================================== */}
          {/* ACTOR 2: APPRENTICE SEER STICKMAN (Center-Left: x=320, y=275) */}
          {/* ============================================================== */}
          <g transform="translate(320, 275)">
            <g className={`apprentice-actor ${animStep >= 3 ? "empowered-stance" : ""}`}>
              {/* Ground Shadow */}
              <ellipse cx="0" cy="125" rx="26" ry="6" fill="#000000" opacity="0.4" />

              {/* Stick Body */}
              <line x1="0" y1="20" x2="0" y2="70" stroke="#f0f9ff" strokeWidth="4" strokeLinecap="round" />

              {/* Novice Robe */}
              <path
                d="M -12,38 L 12,38 L 16,75 L -16,75 Z"
                fill="#1e293b"
                stroke={animStep >= 3 ? "#38bdf8" : "#94a3b8"}
                strokeWidth="1.8"
              />

              {/* Legs & Mystic Shoes */}
              <line x1="0" y1="70" x2="-14" y2="125" stroke="#f0f9ff" strokeWidth="3.5" strokeLinecap="round" />
              <rect x="-19" y="121" width="9" height="5" rx="2" fill="#0f172a" stroke="#38bdf8" strokeWidth="0.8" />
              <line x1="0" y1="70" x2="14" y2="125" stroke="#f0f9ff" strokeWidth="3.5" strokeLinecap="round" />
              <rect x="11" y="121" width="9" height="5" rx="2" fill="#0f172a" stroke="#38bdf8" strokeWidth="0.8" />

              {/* Head */}
              <circle cx="0" cy="5" r="16" fill="#0f172a" stroke="#f0f9ff" strokeWidth="3" />

              {/* Headgear: Simple ribbon -> Majestic Seer Hood */}
              {animStep < 3 ? (
                /* Apprentice Headband */
                <g>
                  <line x1="-15" y1="2" x2="15" y2="2" stroke="#38bdf8" strokeWidth="3" />
                  <path d="M 15,2 L 24,12" stroke="#38bdf8" strokeWidth="2.5" />
                  <circle cx="-5" cy="6" r="2.5" fill="#f0f9ff" />
                  <circle cx="5" cy="6" r="2.5" fill="#f0f0ff" />
                </g>
              ) : (
                /* Master Seer Hood & Astral Third Eye */
                <g filter="url(#astralShimmer)">
                  <path d="M -22,8 Q 0,-24 22,8" fill="#1e1b4b" stroke="#38bdf8" strokeWidth="2.5" />
                  {/* Blazing Cyan Astral Eyes */}
                  <circle cx="-5" cy="6" r="3.5" fill="#38bdf8" />
                  <circle cx="5" cy="6" r="3.5" fill="#38bdf8" />
                  {/* Third Eye on Forehead */}
                  <polygon points="0,-4 3,0 0,4 -3,0" fill="#fde047" />
                </g>
              )}

              {/* Arms holding the orb */}
              {animStep >= 3 ? (
                /* Raised high triumphantly */
                <g className="arms-holding-aloft">
                  <line x1="0" y1="35" x2="15" y2="-15" stroke="#f0f9ff" strokeWidth="3.5" strokeLinecap="round" />
                  <line x1="0" y1="35" x2="25" y2="-20" stroke="#f0f9ff" strokeWidth="3.5" strokeLinecap="round" />
                </g>
              ) : (
                /* Cupped hands receiving */
                <g className="arms-receiving">
                  <line x1="0" y1="35" x2="22" y2="40" stroke="#f0f9ff" strokeWidth="3.5" strokeLinecap="round" />
                  <line x1="0" y1="35" x2="30" y2="35" stroke="#f0f9ff" strokeWidth="3.5" strokeLinecap="round" />
                </g>
              )}
            </g>
          </g>

          {/* Apprentice Badge */}
          <g transform="translate(320, 420)">
            <rect x="-85" y="-14" width="170" height="26" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
            <text x="0" y="4" textAnchor="middle" fill="#e0f2fe" fontSize="13" fontWeight="bold">
              {apprenticeName} (Seer Awakened)
            </text>
          </g>
        </svg>

        {/* Narrative Card Overlay (Step 4) */}
        {animStep >= 4 && (
          <div className="apprentice-narrative-card gothic-panel">
            <div className="card-badge">🌌 THE PROPHECY LIVES ON 🌌</div>
            <h3 className="card-title font-display">
              You Have Awakened As The Village Seer!
            </h3>
            <p className="card-desc font-editorial">
              The Master Seer has perished in the shadows, but their astral sight passes to you. Look deep into the celestial sphere each night to reveal who harbors the beast curse!
            </p>

            <div className="card-actions">
              <button
                type="button"
                className="gothic-btn gothic-btn-outline"
                onClick={handleReplay}
              >
                🔄 Replay Scene
              </button>
              <button
                type="button"
                className="gothic-btn gothic-btn-cyan"
                onClick={handleDismiss}
              >
                {isReplay ? "Close Preview" : "Divine The Shadows ➔"}
              </button>
            </div>
          </div>
        )}

        {/* Controls */}
        <div className="apprentice-cutscene-header">
          <button
            type="button"
            className="apprentice-icon-btn"
            onClick={() => setIsMuted((prev) => !prev)}
            title={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? "🔇" : "🔊"}
          </button>
          <button
            type="button"
            className="apprentice-skip-btn font-display"
            onClick={handleSkip}
          >
            Skip ⏭
          </button>
        </div>
      </div>
    </div>
  );
}
