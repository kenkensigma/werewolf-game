import { useState, useEffect, useRef } from "react";
import { audioService, SFX_TYPES } from "../../services/audioService.js";
import "./MayorStickmanCutscene.css";

export function MayorStickmanCutscene({
  result,
  onDismiss,
  isReplay = false,
}) {
  const [animStep, setAnimStep] = useState(0); // 0: deadlock, 1: leap & raise gavel, 2: slam impact, 3: scale tip & 2x stamp, 4: resolved
  const [isMuted, setIsMuted] = useState(false);
  const timerRef = useRef([]);

  const mayorName = result?.mayorName || result?.displayName || "Mayor";
  const targetName = result?.targetName || "Suspect";

  const startAnimation = () => {
    timerRef.current.forEach(clearTimeout);
    timerRef.current = [];

    setAnimStep(0);

    // 0.8s: Mayor leaps and summons the colossal 2X gavel
    const t1 = setTimeout(() => {
      setAnimStep(1);
    }, 800);

    // 1.8s: Colossal GAVEL SLAM!
    const t2 = setTimeout(() => {
      setAnimStep(2);
      if (!isMuted) {
        audioService.playSfx(SFX_TYPES.GAVEL_STRIKE);
      }
    }, 1800);

    // 2.7s: Scales tip decisively & 2X stamp
    const t3 = setTimeout(() => {
      setAnimStep(3);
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
      className={`mayor-cutscene-overlay ${animStep === 2 ? "gavel-slam-flash" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Mayor Double Vote Cutscene"
    >
      <div className={`mayor-stage-container step-${animStep}`}>
        {/* Background Tribunal Chamber */}
        <div className="mayor-cutscene-sky">
          <div className="mayor-tribunal-arches" />
          <div className="mayor-golden-dust" />
        </div>

        {/* Cinematic Vignette */}
        <div className="mayor-cinematic-vignette" />
        <div className="mayor-frame-border" />

        {/* Absolute SVG Stage */}
        <svg
          className="mayor-svg-stage"
          viewBox="0 0 800 450"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <linearGradient id="mayorFloorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#292524" />
              <stop offset="100%" stopColor="#0c0a09" />
            </linearGradient>

            <linearGradient id="goldGavelGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#854d0e" />
            </linearGradient>

            <radialGradient id="shockwaveGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fef08a" stopOpacity="0.9" />
              <stop offset="60%" stopColor="#eab308" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#ca8a04" stopOpacity="0" />
            </radialGradient>

            <filter id="mayorGoldGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Tribunal Floor */}
          <path
            d="M 0,360 Q 200,345 400,355 T 800,350 L 800,450 L 0,450 Z"
            fill="url(#mayorFloorGrad)"
            stroke="#eab308"
            strokeWidth="2"
          />

          {/* Gothic Pillars */}
          <g fill="#1c1917" stroke="#44403c" strokeWidth="2">
            <rect x="60" y="80" width="36" height="280" />
            <rect x="52" y="70" width="52" height="15" fill="#292524" />
            <rect x="704" y="80" width="36" height="280" />
            <rect x="696" y="70" width="52" height="15" fill="#292524" />
          </g>

          {/* ============================================================== */}
          {/* THE SCALES OF JUSTICE (Center-Right: x=530, y=140 to 320) */}
          {/* ============================================================== */}
          <g transform="translate(530, 230)">
            {/* Stand & Base */}
            <rect x="-40" y="115" width="80" height="15" rx="3" fill="#292524" stroke="#eab308" strokeWidth="1.5" />
            <line x1="0" y1="115" x2="0" y2="0" stroke="#ca8a04" strokeWidth="5" strokeLinecap="round" />
            <circle cx="0" cy="0" r="8" fill="#facc15" stroke="#713f12" strokeWidth="1.5" />

            {/* Scale Balance Beam */}
            <g className={`scale-beam ${animStep >= 3 ? "scale-tilted-decisive" : "scale-wobble"}`}>
              <line x1="-85" y1="0" x2="85" y2="0" stroke="#facc15" strokeWidth="4" strokeLinecap="round" />

              {/* Left Pan (Challenger) */}
              <g transform="translate(-85, 0)">
                <line x1="0" y1="0" x2="-18" y2="45" stroke="#eab308" strokeWidth="1.5" />
                <line x1="0" y1="0" x2="18" y2="45" stroke="#eab308" strokeWidth="1.5" />
                <path d="M -24,45 Q 0,62 24,45 Z" fill="#44403c" stroke="#facc15" strokeWidth="1.5" />
              </g>

              {/* Right Pan (Mayor's Vote Weight) */}
              <g transform="translate(85, 0)">
                <line x1="0" y1="0" x2="-18" y2="45" stroke="#eab308" strokeWidth="1.5" />
                <line x1="0" y1="0" x2="18" y2="45" stroke="#eab308" strokeWidth="1.5" />
                <path d="M -24,45 Q 0,62 24,45 Z" fill="#854d0e" stroke="#facc15" strokeWidth="2" />
                {/* 2X Gold Weights on Right Pan */}
                {animStep >= 3 && (
                  <g transform="translate(0, 38)">
                    <rect x="-10" y="-8" width="20" height="12" rx="2" fill="#fde047" stroke="#713f12" strokeWidth="1" />
                    <text x="0" y="2" textAnchor="middle" fill="#713f12" fontSize="9" fontWeight="bold">2X</text>
                  </g>
                )}
              </g>
            </g>
          </g>

          {/* Tribunal Judge's Block (Oak Bench for Gavel Impact) */}
          <g transform="translate(320, 345)">
            <rect x="-45" y="-10" width="90" height="20" rx="4" fill="#451a03" stroke="#f59e0b" strokeWidth="2" />
            <ellipse cx="0" cy="-10" rx="35" ry="8" fill="#78350f" stroke="#f59e0b" strokeWidth="1.5" />
          </g>

          {/* ============================================================== */}
          {/* STEP 2: SHOCKWAVE FROM GAVEL SLAM */}
          {/* ============================================================== */}
          {animStep >= 2 && (
            <g transform="translate(320, 335)" filter="url(#mayorGoldGlow)">
              <circle cx="0" cy="0" r="30" fill="none" stroke="#fde047" strokeWidth="4" className="gavel-ring r1" />
              <circle cx="0" cy="0" r="70" fill="none" stroke="#f59e0b" strokeWidth="3" className="gavel-ring r2" />
              <circle cx="0" cy="0" r="115" fill="none" stroke="#d97706" strokeWidth="2" className="gavel-ring r3" />
            </g>
          )}

          {/* ============================================================== */}
          {/* MAYOR STICKMAN (Left / Center) */}
          {/* ============================================================== */}
          <g transform="translate(240, 275)">
            <g className={`mayor-actor ${animStep === 1 ? "mayor-leap" : ""} ${animStep >= 2 ? "mayor-slammed-pose" : ""}`}>
              {/* Formal Tuxedo Tailcoat & Golden Sash */}
              <path d="M -16,40 Q -28,95 -20,115 L 20,115 Q 28,95 16,40 Z" fill="#1c1917" stroke="#facc15" strokeWidth="2" />
              {/* Gold Mayor Sash */}
              <line x1="-14" y1="42" x2="16" y2="95" stroke="#f59e0b" strokeWidth="5" strokeLinecap="round" />

              {/* Ground Shadow */}
              <ellipse cx="0" cy="125" rx="28" ry="6" fill="#000000" opacity="0.4" />

              {/* Stick Body */}
              <line x1="0" y1="20" x2="0" y2="70" stroke="#f5f5f4" strokeWidth="4" strokeLinecap="round" />

              {/* Legs & Formal Shoes */}
              <line x1="0" y1="70" x2="-14" y2="125" stroke="#f5f5f4" strokeWidth="3.5" strokeLinecap="round" />
              <rect x="-20" y="121" width="11" height="5" rx="2" fill="#0c0a09" stroke="#eab308" strokeWidth="0.8" />
              <line x1="0" y1="70" x2="14" y2="125" stroke="#f5f5f4" strokeWidth="3.5" strokeLinecap="round" />
              <rect x="10" y="121" width="11" height="5" rx="2" fill="#0c0a09" stroke="#eab308" strokeWidth="0.8" />

              {/* Head */}
              <circle cx="0" cy="5" r="16" fill="#1c1917" stroke="#f5f5f4" strokeWidth="3" />

              {/* Monocle & Dapper Smile */}
              <circle cx="5" cy="5" r="4.5" fill="none" stroke="#facc15" strokeWidth="1.5" />
              <line x1="9" y1="7" x2="14" y2="18" stroke="#facc15" strokeWidth="1" />
              <circle cx="-5" cy="5" r="2.5" fill="#f5f5f4" />
              <path d="M -4,12 Q 0,16 6,13" fill="none" stroke="#facc15" strokeWidth="1.5" strokeLinecap="round" />

              {/* Victorian Top Hat */}
              <g transform="translate(0, -5)">
                <ellipse cx="0" cy="0" rx="28" ry="6" fill="#1c1917" stroke="#facc15" strokeWidth="1.8" />
                <rect x="-16" y="-36" width="32" height="36" fill="#0c0a09" stroke="#facc15" strokeWidth="1.8" />
                <rect x="-16" y="-8" width="32" height="8" fill="#eab308" />
              </g>

              {/* Arms & COLOSSAL GAVEL */}
              {animStep < 2 ? (
                /* Raising Gavel high overhead */
                <g className="arms-raised-high">
                  <line x1="0" y1="35" x2="25" y2="0" stroke="#f5f5f4" strokeWidth="3.5" strokeLinecap="round" />
                  <line x1="0" y1="35" x2="35" y2="-5" stroke="#f5f5f4" strokeWidth="3.5" strokeLinecap="round" />
                  {/* Giant Golden Gavel */}
                  <g transform="translate(45, -25) rotate(-35)" filter="url(#mayorGoldGlow)">
                    {/* Handle */}
                    <line x1="0" y1="0" x2="0" y2="75" stroke="#78350f" strokeWidth="5.5" strokeLinecap="round" />
                    {/* Massive Mallet Head */}
                    <rect x="-24" y="-18" width="48" height="36" rx="4" fill="url(#goldGavelGrad)" stroke="#451a03" strokeWidth="2.5" />
                    <text x="0" y="6" textAnchor="middle" fill="#713f12" fontSize="16" fontWeight="900">2X</text>
                  </g>
                </g>
              ) : (
                /* Slammed Gavel onto the Block */
                <g className="arms-slammed-down">
                  <line x1="0" y1="35" x2="45" y2="52" stroke="#f5f5f4" strokeWidth="3.5" strokeLinecap="round" />
                  <line x1="0" y1="35" x2="55" y2="50" stroke="#f5f5f4" strokeWidth="3.5" strokeLinecap="round" />
                  {/* Gavel Head firmly on Block */}
                  <g transform="translate(80, 50)" filter="url(#mayorGoldGlow)">
                    <line x1="-30" y1="0" x2="10" y2="10" stroke="#78350f" strokeWidth="5" strokeLinecap="round" />
                    <rect x="-10" y="-8" width="46" height="32" rx="4" fill="url(#goldGavelGrad)" stroke="#451a03" strokeWidth="2.5" />
                    <text x="13" y="14" textAnchor="middle" fill="#713f12" fontSize="15" fontWeight="900">2X</text>
                  </g>
                </g>
              )}
            </g>
          </g>

          {/* STEP 3+: 2X TRIBUNAL POWER SEAL */}
          {animStep >= 3 && (
            <g transform="translate(530, 110)" className="power-seal-stamp" filter="url(#mayorGoldGlow)">
              <rect x="-95" y="-22" width="190" height="44" rx="8" fill="#1c1917" stroke="#facc15" strokeWidth="2.5" />
              <text x="0" y="6" textAnchor="middle" fill="#fde047" fontSize="18" fontWeight="900" letterSpacing="2">
                ⚖️ DOUBLE VOTE: 2X!
              </text>
            </g>
          )}

          {/* Mayor Name Badge */}
          <g transform="translate(240, 420)">
            <rect x="-70" y="-14" width="140" height="26" rx="6" fill="#1c1917" stroke="#facc15" strokeWidth="1.5" />
            <text x="0" y="4" textAnchor="middle" fill="#fef08a" fontSize="13" fontWeight="bold">
              {mayorName} (Mayor)
            </text>
          </g>
        </svg>

        {/* Narrative Card Overlay (Step 4) */}
        {animStep >= 4 && (
          <div className="mayor-narrative-card gothic-panel">
            <div className="card-badge">⚖️ TRIBUNAL SOVEREIGNTY ⚖️</div>
            <h3 className="card-title font-display">
              The Mayor Has Cast The Decisive Double Vote!
            </h3>
            <p className="card-desc font-editorial">
              With the authority of the Village Charter, {mayorName}&apos;s vote delivers TWICE the weight in the daytime tribunal, breaking deadlocks and sealing the fate of {targetName}!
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
                className="gothic-btn gothic-btn-gold"
                onClick={handleDismiss}
              >
                {isReplay ? "Close Preview" : "Continue Tribunal ➔"}
              </button>
            </div>
          </div>
        )}

        {/* Controls */}
        <div className="mayor-cutscene-header">
          <button
            type="button"
            className="mayor-icon-btn"
            onClick={() => setIsMuted((prev) => !prev)}
            title={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? "🔇" : "🔊"}
          </button>
          <button
            type="button"
            className="mayor-skip-btn font-display"
            onClick={handleSkip}
          >
            Skip ⏭
          </button>
        </div>
      </div>
    </div>
  );
}
