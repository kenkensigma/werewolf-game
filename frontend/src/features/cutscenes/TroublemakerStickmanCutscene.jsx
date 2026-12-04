import { useState, useEffect, useRef } from "react";
import { audioService, SFX_TYPES } from "../../services/audioService.js";
import "./TroublemakerStickmanCutscene.css";

export function TroublemakerStickmanCutscene({
  result,
  onDismiss,
  isReplay = false,
}) {
  const [animStep, setAnimStep] = useState(0); // 0: dock, 1: verdict, 2: sunglasses & confetti pop, 3: troll dance, 4: resolved
  const [isMuted, setIsMuted] = useState(false);
  const timerRef = useRef([]);

  const playerName = result?.playerName || result?.troublemakerName || "Troublemaker";

  const startAnimation = () => {
    timerRef.current.forEach(clearTimeout);
    timerRef.current = [];

    setAnimStep(0);

    // 0.8s: Verdict strikes
    const t1 = setTimeout(() => {
      setAnimStep(1);
      if (!isMuted) {
        audioService.playSfx(SFX_TYPES.GAVEL_STRIKE);
      }
    }, 800);

    // 1.8s: Deal with it sunglasses drop + confetti explosion
    const t2 = setTimeout(() => {
      setAnimStep(2);
      if (!isMuted) {
        audioService.playSfx(SFX_TYPES.GAME_START);
      }
    }, 1800);

    // 2.4s: Troll Dance & Villager Meltdown
    const t3 = setTimeout(() => {
      setAnimStep(3);
    }, 2400);

    // 3.5s: Narrative Card Reveal
    const t4 = setTimeout(() => {
      setAnimStep(4);
    }, 3500);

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
      className={`troublemaker-cutscene-overlay ${animStep >= 2 ? "confetti-mode-active" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Troublemaker Solo Victory Cutscene"
    >
      <div className="troublemaker-stage-container">
        {/* Sky Background with Red & Gold Celebration Glow */}
        <div className="tm-cutscene-sky">
          <div className="tm-spotlight" />
        </div>

        {/* Screen Vignette & Frame */}
        <div className="tm-cinematic-vignette" />
        <div className="tm-frame-border" />

        {/* Absolute SVG Stage */}
        <svg
          className="tm-svg-stage"
          viewBox="0 0 800 450"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <linearGradient id="tmGroundGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#2e1065" />
              <stop offset="100%" stopColor="#0f0728" />
            </linearGradient>
            <filter id="goldConfettiGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Tribunal Platform Ground */}
          <path
            d="M 0,360 L 800,360 L 800,450 L 0,450 Z"
            fill="url(#tmGroundGrad)"
            stroke="#a855f7"
            strokeWidth="2"
          />

          {/* Wooden Tribunal Gallows / Altar Posts */}
          <g fill="#1f1828" stroke="#3b0764" strokeWidth="2">
            <rect x="370" y="100" width="16" height="260" />
            <rect x="300" y="90" width="160" height="16" />
            <polygon points="370,120 400,90 410,90 370,130" fill="#a855f7" opacity="0.3" />
            {/* Dangling Rope */}
            <line x1="440" y1="106" x2="440" y2="170" stroke="#ca8a04" strokeWidth="3" />
            <circle cx="440" cy="180" r="10" fill="none" stroke="#ca8a04" strokeWidth="3" />
          </g>

          {/* Shocked Villagers on Left & Right Sides */}
          {/* Left Villager */}
          <g transform="translate(180, 240)">
            <circle cx="0" cy="8" r="14" fill="#1e1b2e" stroke="#94a3b8" strokeWidth="4" />
            <line x1="0" y1="22" x2="0" y2="75" stroke="#94a3b8" strokeWidth="5" />
            <polyline points="0,75 -12,95 -16,118" stroke="#94a3b8" strokeWidth="5" fill="none" />
            <polyline points="0,75 12,95 16,118" stroke="#94a3b8" strokeWidth="5" fill="none" />
            {/* Arms pointing then facepalming */}
            {animStep < 2 ? (
              <polyline points="0,30 30,35 60,30" stroke="#94a3b8" strokeWidth="4" fill="none" />
            ) : (
              <polyline points="0,30 -15,15 -5,5" stroke="#94a3b8" strokeWidth="4" fill="none" />
            )}
            {animStep >= 2 && (
              <text x="0" y="-14" fill="#ef4444" fontSize="22" fontWeight="bold" textAnchor="middle">
                😱 NOOO!
              </text>
            )}
          </g>

          {/* Right Villager */}
          <g transform="translate(620, 240)">
            <circle cx="0" cy="8" r="14" fill="#1e1b2e" stroke="#94a3b8" strokeWidth="4" />
            <line x1="0" y1="22" x2="0" y2="75" stroke="#94a3b8" strokeWidth="5" />
            <polyline points="0,75 -12,95 -16,118" stroke="#94a3b8" strokeWidth="5" fill="none" />
            <polyline points="0,75 12,95 16,118" stroke="#94a3b8" strokeWidth="5" fill="none" />
            {animStep < 2 ? (
              <polyline points="0,30 -30,35 -60,30" stroke="#94a3b8" strokeWidth="4" fill="none" />
            ) : (
              <polyline points="0,30 15,15 5,5" stroke="#94a3b8" strokeWidth="4" fill="none" />
            )}
            {animStep >= 2 && (
              <text x="0" y="-14" fill="#ef4444" fontSize="22" fontWeight="bold" textAnchor="middle">
                WE WERE DUPED!
              </text>
            )}
          </g>

          {/* ========================================================= */}
          {/* THE TROUBLEMAKER STICKMAN (CENTER HERO)                   */}
          {/* ========================================================= */}
          <g transform="translate(400, 230)">
            <g className={`troublemaker-char-group step-${animStep}`}>
              {/* Ground Shadow */}
              <ellipse cx="0" cy="125" rx="30" ry="7" fill="#000000" opacity="0.45" />

              {/* Stylish Purple/Gold Jester Waistcoat */}
              <path d="M -10,30 L 10,30 L 14,75 L 0,82 L -14,75 Z" fill="#9333ea" stroke="#fef08a" strokeWidth="1.5" />

              {/* Legs & Curled Jester Shoes */}
              <polyline points="0,80 -18,105 -24,125" stroke="#f5f5f4" strokeWidth="6" strokeLinecap="round" fill="none" />
              <path d="M -24,125 L -34,123 Q -38,118 -35,126 Z" fill="#eab308" />
              <polyline points="0,80 18,105 24,125" stroke="#f5f5f4" strokeWidth="6" strokeLinecap="round" fill="none" />
              <path d="M 24,125 L 34,123 Q 38,118 35,126 Z" fill="#eab308" />

              {/* Torso */}
              <line x1="0" y1="24" x2="0" y2="80" stroke="#f5f5f4" strokeWidth="6" strokeLinecap="round" />

              {/* Head */}
              <circle cx="0" cy="8" r="16" fill="#1c1917" stroke="#f5f5f4" strokeWidth="4.5" />

              {/* Mischievous Grin */}
              <path d="M -7,14 Q 0,22 7,14" stroke="#fef08a" strokeWidth="2.5" fill="none" />

              {/* Jester Rogue Cap with Golden Bells */}
              <path d="M -22,4 Q 0,-14 22,4 L 28,-14 Q 10,-8 0,-18 Q -10,-8 -28,-14 Z" fill="#7e22ce" stroke="#fef08a" strokeWidth="2" />
              <circle cx="-28" cy="-14" r="4" fill="#fef08a" />
              <circle cx="28" cy="-14" r="4" fill="#fef08a" />

              {/* Deal With It Sunglasses (Step 2+) */}
              {animStep >= 2 && (
                <g className="deal-with-it-shades" transform="translate(0, 4)">
                  <rect x="-14" y="0" width="12" height="7" rx="1" fill="#000000" stroke="#ffffff" strokeWidth="1" />
                  <rect x="2" y="0" width="12" height="7" rx="1" fill="#000000" stroke="#ffffff" strokeWidth="1" />
                  <line x1="-2" y1="3" x2="2" y2="3" stroke="#000000" strokeWidth="2" />
                  {/* White Pixel Glint */}
                  <rect x="-12" y="1" width="3" height="2" fill="#ffffff" />
                  <rect x="4" y="1" width="3" height="2" fill="#ffffff" />
                </g>
              )}

              {/* Arms: Dancing with party poppers! */}
              <g className={`troublemaker-arms step-${animStep}`}>
                <polyline points="0,32 -25,20 -38,5" stroke="#f5f5f4" strokeWidth="5" strokeLinecap="round" fill="none" />
                <polyline points="0,32 25,20 38,5" stroke="#f5f5f4" strokeWidth="5" strokeLinecap="round" fill="none" />
                {/* Party Poppers */}
                {animStep >= 2 && (
                  <g>
                    <polygon points="-38,5 -46,-8 -32,-4" fill="#eab308" />
                    <polygon points="38,5 46,-8 32,-4" fill="#eab308" />
                  </g>
                )}
              </g>
            </g>
          </g>

          {/* Confetti Explosion Burst (Step 2+) */}
          {animStep >= 2 && (
            <g className="confetti-fountain" filter="url(#goldConfettiGlow)">
              <rect x="360" y="180" width="8" height="8" fill="#fef08a" className="conf-1" />
              <rect x="440" y="190" width="10" height="6" fill="#a855f7" className="conf-2" />
              <rect x="380" y="140" width="7" height="9" fill="#ec4899" className="conf-3" />
              <circle cx="430" cy="150" r="4" fill="#38bdf8" className="conf-4" />
              <rect x="320" y="160" width="8" height="6" fill="#22c55e" className="conf-5" />
              <rect x="480" y="170" width="9" height="7" fill="#f59e0b" className="conf-6" />
              <rect x="400" y="110" width="8" height="12" fill="#fef08a" className="conf-7" />
              <circle cx="350" cy="130" r="5" fill="#e879f9" className="conf-8" />
              <rect x="450" y="120" width="10" height="7" fill="#38bdf8" className="conf-9" />
            </g>
          )}
        </svg>

        {/* Narrative Card (Step 4) */}
        <div className={`troublemaker-narrative-card ${animStep === 4 ? "is-visible" : ""}`}>
          <div className="card-badge-row">
            <span className="tm-badge badge-triumph">★ SOLO INDEPENDENT TRIUMPH ★</span>
            <span className="tm-badge badge-role">🃏 Troublemaker MVP</span>
          </div>

          <h2 className="tm-headline font-display">
            The Master of Chaos Wins Alone!
          </h2>

          <p className="tm-detail font-editorial">
            The tribunal cast their fateful votes against <strong className="tm-name-hero">{playerName}</strong>,
            believing they had caught a fiend. But as the gavel fell, the Troublemaker donned their shades and broke into dance!
            By tricking the village into executing them, <strong className="tm-name-hero">{playerName}</strong> has stolen the entire match!
          </p>

          <div className="tm-action-row">
            <button
              type="button"
              className="tm-btn btn-secondary"
              onClick={handleReplay}
            >
              🔄 Replay Scene
            </button>
            <button
              type="button"
              className="tm-btn btn-primary"
              onClick={handleDismiss}
            >
              {isReplay ? "Close Preview" : "Acknowledge Defeat"}
            </button>
          </div>
        </div>

        {/* Top Controls */}
        <div className="tm-top-controls">
          <button
            type="button"
            className="ctrl-icon-btn"
            onClick={() => setIsMuted((prev) => !prev)}
            title={isMuted ? "Unmute SFX" : "Mute SFX"}
            aria-label="Toggle Cutscene Audio"
          >
            {isMuted ? "🔇" : "🔊"}
          </button>

          {animStep < 4 && (
            <button
              type="button"
              className="ctrl-skip-btn"
              onClick={handleSkip}
            >
              Skip ⏭
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
