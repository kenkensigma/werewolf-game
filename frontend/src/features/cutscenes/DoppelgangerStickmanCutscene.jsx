import { useState, useEffect, useRef } from "react";
import { audioService, SFX_TYPES } from "../../services/audioService.js";
import "./DoppelgangerStickmanCutscene.css";

export function DoppelgangerStickmanCutscene({
  result,
  onDismiss,
  isReplay = false,
}) {
  const [animStep, setAnimStep] = useState(0); // 0: mirror inspection, 1: crack, 2: shatter, 3: soul flow, 4: morph, 5: resolved
  const [isMuted, setIsMuted] = useState(false);
  const timerRef = useRef([]);

  const playerName = result?.displayName || "Doppelganger";
  const inheritedRole = result?.inheritedRole || "HUNTER";

  const startAnimation = () => {
    timerRef.current.forEach(clearTimeout);
    timerRef.current = [];

    setAnimStep(0);

    // 0.8s: Mirror cracks appear
    const t1 = setTimeout(() => {
      setAnimStep(1);
    }, 800);

    // 1.8s: Glass SHATTERS!
    const t2 = setTimeout(() => {
      setAnimStep(2);
      if (!isMuted) {
        audioService.playSfx(SFX_TYPES.SHATTER);
      }
    }, 1800);

    // 2.7s: Soul stream absorbed
    const t3 = setTimeout(() => {
      setAnimStep(3);
    }, 2700);

    // 3.8s: Transformation into new role!
    const t4 = setTimeout(() => {
      setAnimStep(4);
      if (!isMuted) {
        audioService.playSfx(SFX_TYPES.ROLE_REVEAL);
      }
    }, 3800);

    // 5.0s: Narrative card
    const t5 = setTimeout(() => {
      setAnimStep(5);
    }, 5000);

    timerRef.current = [t1, t2, t3, t4, t5];
  };

  useEffect(() => {
    startAnimation();
    return () => {
      timerRef.current.forEach(clearTimeout);
    };
  }, [result]);

  const handleSkip = () => {
    timerRef.current.forEach(clearTimeout);
    setAnimStep(5);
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
      className={`doppel-cutscene-overlay ${animStep === 2 ? "shatter-screen-flash" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Doppelganger Soul Mirror Cutscene"
    >
      <div className={`doppel-stage-container step-${animStep}`}>
        {/* Background Atmospheric Hall of Mirrors */}
        <div className="doppel-cutscene-sky">
          <div className="doppel-floating-shards" />
          <div className="doppel-chromatic-nebula" />
        </div>

        {/* Cinematic Vignette */}
        <div className="doppel-cinematic-vignette" />
        <div className="doppel-frame-border" />

        {/* Absolute SVG Stage */}
        <svg
          className="doppel-svg-stage"
          viewBox="0 0 800 450"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <linearGradient id="doppelGroundGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#090d16" />
            </linearGradient>

            <linearGradient id="mirrorGlassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.4" />
              <stop offset="50%" stopColor="#818cf8" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#1e1b4b" stopOpacity="0.8" />
            </linearGradient>

            <radialGradient id="soulAuraGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="50%" stopColor="#818cf8" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#4338ca" stopOpacity="0" />
            </radialGradient>

            <filter id="soulGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Stone Altar Ground */}
          <path
            d="M 0,360 Q 200,345 400,356 T 800,350 L 800,450 L 0,450 Z"
            fill="url(#doppelGroundGrad)"
            stroke="#475569"
            strokeWidth="2"
          />

          {/* ============================================================== */}
          {/* THE SOUL MIRROR (Center: x=480, y=140 to 360) */}
          {/* ============================================================== */}
          <g transform="translate(480, 240)">
            {/* Mirror Stand & Frame */}
            <g className={`mirror-assembly ${animStep === 2 ? "mirror-shake" : ""}`}>
              {/* Wooden Base & Pillars */}
              <rect x="-80" y="110" width="160" height="15" rx="3" fill="#334155" stroke="#64748b" strokeWidth="1.5" />
              <line x1="-65" y1="110" x2="-65" y2="20" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
              <line x1="65" y1="110" x2="65" y2="20" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />

              {/* Ornate Oval Frame */}
              <ellipse cx="0" cy="10" rx="66" ry="105" fill="#1e293b" stroke="#e2e8f0" strokeWidth="4" />
              <ellipse cx="0" cy="10" rx="60" ry="98" fill="url(#mirrorGlassGrad)" />

              {/* Reflection of Bound Target (visible until shattered) */}
              {animStep < 2 && (
                <g className="mirror-reflection" opacity="0.65">
                  <circle cx="0" cy="-30" r="14" fill="#64748b" />
                  <path d="M -12,-5 L 12,-5 L 18,40 L -18,40 Z" fill="#475569" />
                  {/* Subtle ghostly question mark / bound bond */}
                  <text x="0" y="15" textAnchor="middle" fill="#94a3b8" fontSize="16" fontWeight="bold">✦</text>
                </g>
              )}

              {/* Step 1: Glowing Cracks across glass */}
              {animStep === 1 && (
                <g className="glass-cracks" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M -20,-70 L 5,-20 L -15,10 L 25,60" fill="none" />
                  <path d="M 5,-20 L 40,-35" fill="none" />
                  <path d="M -15,10 L -45,25" fill="none" />
                </g>
              )}

              {/* Step 2+: Shattered Glass Shards flying */}
              {animStep >= 2 && animStep < 4 && (
                <g className="flying-shards" filter="url(#soulGlow)">
                  <polygon points="5,-20 35,-60 15,-40" fill="#bae6fd" opacity="0.9" className="shard s1" />
                  <polygon points="-20,-50 -55,-20 -25,-10" fill="#7dd3fc" opacity="0.8" className="shard s2" />
                  <polygon points="10,20 45,5 30,50" fill="#38bdf8" opacity="0.9" className="shard s3" />
                  <polygon points="-15,15 -45,45 -10,65" fill="#bae6fd" opacity="0.8" className="shard s4" />
                  <polygon points="-10,-80 15,-90 0,-60" fill="#e0f2fe" opacity="0.95" className="shard s5" />
                </g>
              )}
            </g>
          </g>

          {/* ============================================================== */}
          {/* STEP 3: SOUL STREAM FROM MIRROR TO DOPPELGANGER */}
          {/* ============================================================== */}
          {animStep >= 3 && animStep < 5 && (
            <g className="soul-essence-river" filter="url(#soulGlow)">
              <path
                d="M 480,240 Q 350,180 230,280"
                fill="none"
                stroke="url(#soulAuraGlow)"
                strokeWidth="7"
                strokeLinecap="round"
                className="essence-flow"
              />
              <circle cx="360" cy="210" r="8" fill="#38bdf8" className="essence-orb o1" />
              <circle cx="280" cy="250" r="10" fill="#818cf8" className="essence-orb o2" />
            </g>
          )}

          {/* ============================================================== */}
          {/* DOPPELGANGER STICKMAN (Left side: x=220, y=275) */}
          {/* ============================================================== */}
          <g transform="translate(220, 275)">
            <g className={`doppel-actor ${animStep === 4 ? "morph-whirlwind" : ""}`}>
              {/* Ground Shadow */}
              <ellipse cx="0" cy="125" rx="26" ry="6" fill="#000000" opacity="0.4" />

              {/* Phantom Tunic */}
              <path d="M -12,32 L 12,32 L 16,74 L -16,74 Z" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.2" />

              {/* Stick Body */}
              <line x1="0" y1="20" x2="0" y2="70" stroke="#f1f5f9" strokeWidth="4" strokeLinecap="round" />
              {/* Legs & Boots */}
              <line x1="0" y1="70" x2="-14" y2="125" stroke="#f1f5f9" strokeWidth="3.5" strokeLinecap="round" />
              <rect x="-19" y="121" width="9" height="5" rx="2" fill="#0f172a" />
              <line x1="0" y1="70" x2="14" y2="125" stroke="#f1f5f9" strokeWidth="3.5" strokeLinecap="round" />
              <rect x="11" y="121" width="9" height="5" rx="2" fill="#0f172a" />

              {/* Arms */}
              <g className={animStep >= 3 ? "open-receiving-arms" : "curious-arms"}>
                <line x1="0" y1="35" x2="-28" y2={animStep >= 3 ? "15" : "55"} stroke="#f1f5f9" strokeWidth="3.5" strokeLinecap="round" />
                <line x1="0" y1="35" x2="28" y2={animStep >= 3 ? "15" : "55"} stroke="#f1f5f9" strokeWidth="3.5" strokeLinecap="round" />
              </g>

              {/* Head */}
              <circle cx="0" cy="5" r="16" fill="#0f172a" stroke="#f1f5f9" strokeWidth="3" />

              {/* Iconic Phantom Masquerade Mask (Black/White dual tone) */}
              <path d="M -12,0 Q 0,-6 12,0 Q 14,8 0,10 Q -14,8 -12,0 Z" fill="#38bdf8" opacity="0.8" />
              <circle cx="-5" cy="4" r="2.5" fill="#ffffff" />
              <circle cx="5" cy="4" r="2.5" fill="#38bdf8" />

              {/* STEP 4+: INHERITED ROLE GEAR TRANSFORMATION */}
              {animStep >= 4 && (
                <g className="inherited-gear-burst" filter="url(#soulGlow)">
                  {inheritedRole === "HUNTER" && (
                    <g>
                      {/* Tricorn Hunter Hat */}
                      <polygon points="-22,-5 0,-25 22,-5" fill="#374151" stroke="#f59e0b" strokeWidth="1.5" />
                      {/* Musket Rifle slung over shoulder */}
                      <line x1="-35" y1="0" x2="35" y2="75" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
                    </g>
                  )}
                  {inheritedRole === "WITCH" && (
                    <g>
                      {/* Pointy Witch Hat */}
                      <polygon points="-18,-5 12,-36 18,-5" fill="#581c87" stroke="#c084fc" strokeWidth="1.5" />
                      {/* Glowing vial */}
                      <circle cx="28" cy="15" r="8" fill="#a855f7" />
                    </g>
                  )}
                  {inheritedRole === "GUARD" && (
                    <g>
                      {/* Knight Helmet Plume */}
                      <path d="M 0,-10 Q -12,-35 0,-42 Q 12,-35 0,-10" fill="#eab308" />
                      {/* Aegis Shield */}
                      <path d="M 18,20 L 42,20 L 30,55 Z" fill="#ca8a04" stroke="#fef08a" strokeWidth="1.5" />
                    </g>
                  )}
                  {inheritedRole === "WEREWOLF" && (
                    <g>
                      {/* Wolf Ears */}
                      <polygon points="-10,-10 -18,-28 -4,-18" fill="#7f1d1d" stroke="#ef4444" strokeWidth="1.5" />
                      <polygon points="10,-10 18,-28 4,-18" fill="#7f1d1d" stroke="#ef4444" strokeWidth="1.5" />
                    </g>
                  )}
                  {/* Universal Arcane Crown for other roles */}
                  {inheritedRole !== "HUNTER" && inheritedRole !== "WITCH" && inheritedRole !== "GUARD" && inheritedRole !== "WEREWOLF" && (
                    <g>
                      <polygon points="-14,-8 -7,-24 0,-12 7,-24 14,-8" fill="#facc15" stroke="#eab308" strokeWidth="1.5" />
                    </g>
                  )}
                </g>
              )}
            </g>
          </g>

          {/* Player Badge */}
          <g transform="translate(220, 420)">
            <rect x="-80" y="-14" width="160" height="26" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
            <text x="0" y="4" textAnchor="middle" fill="#bae6fd" fontSize="13" fontWeight="bold">
              {playerName} (Doppelganger)
            </text>
          </g>

          {/* Inherited Role Stamp */}
          {animStep >= 4 && (
            <g transform="translate(480, 420)">
              <rect x="-90" y="-14" width="180" height="26" rx="6" fill="#1e1b4b" stroke="#818cf8" strokeWidth="1.5" />
              <text x="0" y="4" textAnchor="middle" fill="#e0e7ff" fontSize="13" fontWeight="bold">
                NEW MANTLE: {inheritedRole}
              </text>
            </g>
          )}
        </svg>

        {/* Narrative Card Overlay (Step 5) */}
        {animStep >= 5 && (
          <div className="doppel-narrative-card gothic-panel">
            <div className="card-badge">🪞 SOUL MIRROR SHATTERED 🪞</div>
            <h3 className="card-title font-display">
              You Have Inherited The Power Of The {inheritedRole}!
            </h3>
            <p className="card-desc font-editorial">
              Your bound soul has fallen to the mists. As the glass shattered, their spiritual essence bonded with your own. You now walk the night as the {inheritedRole}!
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
                {isReplay ? "Close Preview" : "Claim Your Powers ➔"}
              </button>
            </div>
          </div>
        )}

        {/* Controls */}
        <div className="doppel-cutscene-header">
          <button
            type="button"
            className="doppel-icon-btn"
            onClick={() => setIsMuted((prev) => !prev)}
            title={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? "🔇" : "🔊"}
          </button>
          <button
            type="button"
            className="doppel-skip-btn font-display"
            onClick={handleSkip}
          >
            Skip ⏭
          </button>
        </div>
      </div>
    </div>
  );
}
