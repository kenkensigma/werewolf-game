import { useState, useEffect, useRef } from "react";
import { audioService, SFX_TYPES } from "../../services/audioService.js";
import "./CursedStickmanCutscene.css";

export function CursedStickmanCutscene({
  result,
  onDismiss,
  isReplay = false,
}) {
  const [animStep, setAnimStep] = useState(0); // 0: peaceful night, 1: claw slash, 2: thunder crackle, 3: transform, 4: howl & resolve
  const [isMuted, setIsMuted] = useState(false);
  const timerRef = useRef([]);

  const playerName = result?.displayName || result?.playerName || "You";

  const startAnimation = () => {
    timerRef.current.forEach(clearTimeout);
    timerRef.current = [];

    setAnimStep(0);

    // 0.8s: Savage Werewolf Claws slash across the screen!
    const t1 = setTimeout(() => {
      setAnimStep(1);
      if (!isMuted) {
        audioService.playSfx(SFX_TYPES.WOLF_HOWL);
      }
    }, 800);

    // 1.8s: Dark blood lightning surge / thunder
    const t2 = setTimeout(() => {
      setAnimStep(2);
      if (!isMuted) {
        audioService.playSfx(SFX_TYPES.THUNDER);
      }
    }, 1800);

    // 2.7s: Transformation into Werewolf!
    const t3 = setTimeout(() => {
      setAnimStep(3);
    }, 2700);

    // 3.8s: Transformed beast howls violently
    const t4 = setTimeout(() => {
      setAnimStep(4);
      if (!isMuted) {
        audioService.playSfx(SFX_TYPES.WOLF_HOWL);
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
      className={`cursed-cutscene-overlay ${animStep === 1 ? "claw-red-flash" : ""} ${animStep === 2 ? "lightning-white-flash" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Cursed Blood Awakening Cutscene"
    >
      <div className={`cursed-stage-container step-${animStep}`}>
        {/* Sky Background with Giant Blood Moon */}
        <div className="cursed-cutscene-sky">
          <div className="cursed-blood-moon" />
          <div className="cursed-blood-clouds" />
          <div className="cursed-crimson-mist" />
        </div>

        {/* Cinematic Vignette */}
        <div className="cursed-cinematic-vignette" />
        <div className="cursed-frame-border" />

        {/* Absolute SVG Stage */}
        <svg
          className="cursed-svg-stage"
          viewBox="0 0 800 450"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <linearGradient id="cursedGroundGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#2c0b0e" />
              <stop offset="100%" stopColor="#0a0203" />
            </linearGradient>

            <radialGradient id="bloodMoonAura" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#7f1d1d" stopOpacity="0" />
            </radialGradient>

            <radialGradient id="cursedWolfEyeGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="50%" stopColor="#ff0000" />
              <stop offset="100%" stopColor="#990000" stopOpacity="0" />
            </radialGradient>

            <filter id="bloodGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Jagged Dark Earth */}
          <path
            d="M 0,360 Q 200,345 400,358 T 800,350 L 800,450 L 0,450 Z"
            fill="url(#cursedGroundGrad)"
            stroke="#b91c1c"
            strokeWidth="2"
          />

          {/* Creepy crooked bare trees */}
          <g stroke="#180507" strokeWidth="4" strokeLinecap="round" fill="none">
            <path d="M 80,365 Q 90,300 70,240 Q 60,200 40,170 M 70,240 Q 100,210 120,185" />
            <path d="M 720,360 Q 710,290 730,220 Q 740,180 760,150 M 730,220 Q 700,195 680,170" />
          </g>

          {/* ============================================================== */}
          {/* STEP 1: WEREWOLF CLAW SLASH OVERLAY */}
          {/* ============================================================== */}
          {animStep === 1 && (
            <g className="claw-slash-group" filter="url(#bloodGlow)">
              <line x1="260" y1="180" x2="520" y2="340" stroke="#ef4444" strokeWidth="9" strokeLinecap="round" />
              <line x1="290" y1="160" x2="550" y2="320" stroke="#f87171" strokeWidth="7" strokeLinecap="round" />
              <line x1="320" y1="140" x2="580" y2="300" stroke="#ef4444" strokeWidth="8" strokeLinecap="round" />
            </g>
          )}

          {/* ============================================================== */}
          {/* STEP 2: CRIMSON LIGHTNING STRIKES */}
          {/* ============================================================== */}
          {animStep === 2 && (
            <g className="crimson-lightning" filter="url(#bloodGlow)">
              <path
                d="M 400,50 L 390,140 L 415,180 L 385,250 L 410,290"
                fill="none"
                stroke="#fca5a5"
                strokeWidth="4"
              />
              <path
                d="M 405,180 L 430,220 L 415,260"
                fill="none"
                stroke="#ef4444"
                strokeWidth="2.5"
              />
            </g>
          )}

          {/* ============================================================== */}
          {/* MAIN STICKMAN (Center: Villager -> Werewolf Beast) */}
          {/* ============================================================== */}
          <g transform="translate(400, 275)">
            <g className={`cursed-actor ${animStep === 2 ? "violent-tremor" : ""} ${animStep >= 4 ? "epic-howl-pose" : ""}`}>
              {animStep < 3 ? (
                /* VILLAGER FORM (Normal Peasant) */
                <g className="villager-form">
                  {/* Peasant Tunic */}
                  <path d="M -14,35 L 14,35 L 18,70 L -18,70 Z" fill="#713f12" stroke="#d97706" strokeWidth="1.5" />
                  {/* Body & Spine */}
                  <line x1="0" y1="20" x2="0" y2="70" stroke="#f4f4f5" strokeWidth="4" strokeLinecap="round" />
                  {/* Head */}
                  <circle cx="0" cy="5" r="16" fill="#18181b" stroke="#f4f4f5" strokeWidth="3" />
                  {/* Fearful Eyes */}
                  <circle cx="-5" cy="5" r="2.5" fill="#f4f4f5" />
                  <circle cx="5" cy="5" r="2.5" fill="#f4f4f5" />
                  {/* Limbs */}
                  <line x1="0" y1="35" x2="-25" y2="55" stroke="#f4f4f5" strokeWidth="3.5" strokeLinecap="round" />
                  <line x1="0" y1="35" x2="25" y2="55" stroke="#f4f4f5" strokeWidth="3.5" strokeLinecap="round" />
                  <line x1="0" y1="70" x2="-14" y2="125" stroke="#f4f4f5" strokeWidth="3.5" strokeLinecap="round" />
                  <line x1="0" y1="70" x2="14" y2="125" stroke="#f4f4f5" strokeWidth="3.5" strokeLinecap="round" />
                </g>
              ) : (
                /* WEREWOLF TRANSFORMED FORM */
                <g className="werewolf-form">
                  {/* Ground Shadow */}
                  <ellipse cx="2" cy="126" rx="42" ry="9" fill="#000000" opacity="0.6" />

                  {/* Bushy Wolf Tail */}
                  <path d="M 18,75 Q 48,55 42,28 Q 32,45 16,70 Z" fill="#220c04" stroke="#ef4444" strokeWidth="2.5" />

                  {/* Dark Werewolf Fur Mantle & Torso Body Mass */}
                  <path
                    d="M -22,25 Q -38,55 -28,85 L 28,85 Q 38,55 22,25 Z"
                    fill="#220c04"
                    stroke="#dc2626"
                    strokeWidth="2.5"
                  />
                  {/* Jagged Crimson Chest Fur Plate */}
                  <path
                    d="M -14,28 Q 2,24 16,38 Q 12,65 0,78 Q -10,68 -16,48 Z"
                    fill="#3f1408"
                    stroke="#ef4444"
                    strokeWidth="1.5"
                  />
                  <path d="M -4,36 L 8,46 M -6,48 L 6,58 M -8,60 L 4,70" stroke="#f87171" strokeWidth="2" strokeLinecap="round" />

                  {/* Muscular Hunched Spine */}
                  <line x1="0" y1="18" x2="4" y2="70" stroke="#f5f5f4" strokeWidth="5.5" strokeLinecap="round" />

                  {/* Werewolf Head */}
                  <circle cx="2" cy="2" r="18" fill="#1f0b04" stroke="#f5f5f4" strokeWidth="3.5" />

                  {/* Furry Pointed Wolf Ears with Red Inner Fur */}
                  <polygon points="-10,-12 -18,-32 -4,-20" fill="#3f1408" stroke="#f5f5f4" strokeWidth="1.8" />
                  <polygon points="-8,-12 -14,-26 -4,-18" fill="#ef4444" />
                  <polygon points="12,-12 20,-32 6,-20" fill="#3f1408" stroke="#f5f5f4" strokeWidth="1.8" />
                  <polygon points="10,-12 16,-26 6,-18" fill="#ef4444" />

                  {/* Snout with sharp razor fangs */}
                  <path d="M -8,4 L 14,4 L 3,18 Z" fill="#2d1309" stroke="#ef4444" strokeWidth="1.5" />
                  <polygon points="-4,4 -2,9 0,4" fill="#ffffff" />
                  <polygon points="2,4 4,9 6,4" fill="#ffffff" />
                  <polygon points="8,4 10,9 12,4" fill="#ffffff" />

                  {/* Blazing Red Eyes */}
                  <circle cx="-5" cy="0" r="3.5" fill="#ff0000" filter="url(#bloodGlow)" />
                  <circle cx="9" cy="0" r="3.5" fill="#ff0000" filter="url(#bloodGlow)" />

                  {/* Razor Claws (Arms) */}
                  {animStep >= 4 ? (
                    /* Howl pose: arms reared back to sky */
                    <g className="howl-claws">
                      <line x1="0" y1="30" x2="-35" y2="-10" stroke="#1f0b04" strokeWidth="8" strokeLinecap="round" />
                      <line x1="0" y1="30" x2="-35" y2="-10" stroke="#f5f5f4" strokeWidth="4.5" strokeLinecap="round" />
                      <line x1="0" y1="30" x2="38" y2="-10" stroke="#1f0b04" strokeWidth="8" strokeLinecap="round" />
                      <line x1="0" y1="30" x2="38" y2="-10" stroke="#f5f5f4" strokeWidth="4.5" strokeLinecap="round" />
                      {/* Claws tips */}
                      <path d="M -35,-10 L -45,-18 M -33,-10 L -40,-22 M -31,-10 L -35,-22" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
                      <path d="M 38,-10 L 48,-18 M 36,-10 L 43,-22 M 34,-10 L 37,-22" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
                    </g>
                  ) : (
                    /* Beast crouch claws */
                    <g className="crouch-claws">
                      <line x1="0" y1="32" x2="-32" y2="48" stroke="#1f0b04" strokeWidth="8" strokeLinecap="round" />
                      <line x1="0" y1="32" x2="-32" y2="48" stroke="#f5f5f4" strokeWidth="4.5" strokeLinecap="round" />
                      <line x1="0" y1="32" x2="32" y2="48" stroke="#1f0b04" strokeWidth="8" strokeLinecap="round" />
                      <line x1="0" y1="32" x2="32" y2="48" stroke="#f5f5f4" strokeWidth="4.5" strokeLinecap="round" />
                      <path d="M -32,48 L -44,54 M -30,48 L -40,60" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
                      <path d="M 32,48 L 44,54 M 30,48 L 40,60" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
                    </g>
                  )}

                  {/* Beast digitigrade legs & paws */}
                  <g className="beast-legs">
                    <path d="M 0,70 L -18,95 L -10,126" fill="none" stroke="#1f0b04" strokeWidth="8" strokeLinecap="round" />
                    <path d="M 0,70 L -18,95 L -10,126" fill="none" stroke="#f5f5f4" strokeWidth="4.5" strokeLinecap="round" />
                    <path d="M 4,70 L 22,95 L 14,126" fill="none" stroke="#1f0b04" strokeWidth="8" strokeLinecap="round" />
                    <path d="M 4,70 L 22,95 L 14,126" fill="none" stroke="#f5f5f4" strokeWidth="4.5" strokeLinecap="round" />
                    {/* Claws on Paws */}
                    <path d="M -10,126 L -16,126 M -10,126 L -14,123" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" />
                    <path d="M 14,126 L 20,126 M 14,126 L 18,123" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" />
                  </g>
                </g>
              )}
            </g>
          </g>

          {/* Howl Shockwaves (Step 4) */}
          {animStep >= 4 && (
            <g transform="translate(400, 260)" filter="url(#bloodGlow)">
              <circle cx="0" cy="-30" r="35" fill="none" stroke="#ef4444" strokeWidth="2.5" className="howl-ring ring-1" />
              <circle cx="0" cy="-30" r="65" fill="none" stroke="#dc2626" strokeWidth="2" className="howl-ring ring-2" />
              <circle cx="0" cy="-30" r="95" fill="none" stroke="#b91c1c" strokeWidth="1.5" className="howl-ring ring-3" />
            </g>
          )}

          {/* Player Name Badge */}
          <g transform="translate(400, 420)">
            <rect x="-80" y="-14" width="160" height="26" rx="6" fill="#180507" stroke="#dc2626" strokeWidth="1.5" />
            <text x="0" y="4" textAnchor="middle" fill="#fecaca" fontSize="13" fontWeight="bold">
              {playerName} (Cursed)
            </text>
          </g>
        </svg>

        {/* Narrative Card Overlay (Step 5) */}
        {animStep >= 5 && (
          <div className="cursed-narrative-card gothic-panel">
            <div className="card-badge">🩸 BLOOD CURSE AWAKENED 🩸</div>
            <h3 className="card-title font-display">
              You Have Transformed Into A Werewolf!
            </h3>
            <p className="card-desc font-editorial">
              The werewolf attack was fatal to your human guise, but awakened the ancient wolf blood slumbering in your veins. You did not perish—you have risen as a true beast of the pack!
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
                className="gothic-btn gothic-btn-red"
                onClick={handleDismiss}
              >
                {isReplay ? "Close Preview" : "Hunt With The Pack ➔"}
              </button>
            </div>
          </div>
        )}

        {/* Controls */}
        <div className="cursed-cutscene-header">
          <button
            type="button"
            className="cursed-icon-btn"
            onClick={() => setIsMuted((prev) => !prev)}
            title={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? "🔇" : "🔊"}
          </button>
          <button
            type="button"
            className="cursed-skip-btn font-display"
            onClick={handleSkip}
          >
            Skip ⏭
          </button>
        </div>
      </div>
    </div>
  );
}
