import { useState, useEffect, useRef } from "react";
import { audioService, SFX_TYPES } from "../../services/audioService.js";
import "./WitchStickmanCutscene.css";

export function WitchStickmanCutscene({
  result,
  onDismiss,
  isReplay = false,
}) {
  const [animStep, setAnimStep] = useState(0); // 0: enter, 1: uncork/brew, 2: splash/heal cast, 3: effect/react, 4: resolved
  const [isMuted, setIsMuted] = useState(false);
  const timerRef = useRef([]);

  const mode = result?.mode || result?.action || "HEAL"; // "HEAL" | "POISON" | "HEALED_TARGET"
  const isHeal = mode === "HEAL";
  const isPoison = mode === "POISON";
  const isTargetHealed = mode === "HEALED_TARGET";
  const targetName = result?.targetName || (isTargetHealed ? "You" : "Villager");
  const witchName = result?.witchName || "Witch";

  const startAnimation = () => {
    timerRef.current.forEach(clearTimeout);
    timerRef.current = [];

    setAnimStep(0);

    // 0.8s: Uncork flask / stir potion
    const t1 = setTimeout(() => {
      setAnimStep(1);
      if (!isMuted) {
        audioService.playSfx(SFX_TYPES.POTION);
      }
    }, 800);

    // 1.8s: Cast potion / splash impact
    const t2 = setTimeout(() => {
      setAnimStep(2);
      if (!isMuted) {
        if (isPoison) {
          audioService.playSfx(SFX_TYPES.DEATH_BELL);
        } else {
          audioService.playSfx(SFX_TYPES.MAGIC_SPELL);
        }
      }
    }, 1800);

    // 2.6s: Target reaction (springs to life OR collapses in daze)
    const t3 = setTimeout(() => {
      setAnimStep(3);
    }, 2600);

    // 3.8s: Narrative card
    const t4 = setTimeout(() => {
      setAnimStep(4);
    }, 3800);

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
      className={`witch-cutscene-overlay ${animStep === 2 ? (isPoison ? "poison-splash-flash" : "heal-radiance-flash") : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Witch Potion Cutscene"
    >
      <div className={`witch-stage-container mode-${mode.toLowerCase()}`}>
        {/* Background Atmosphere */}
        <div className="witch-cutscene-sky">
          <div className="witch-crescent-moon" />
          <div className="witch-mystic-stars" />
          <div className="witch-floating-wisps" />
        </div>

        {/* Cinematic Vignette */}
        <div className="witch-cinematic-vignette" />
        <div className="witch-frame-border" />

        {/* Absolute SVG Stage */}
        <svg
          className="witch-svg-stage"
          viewBox="0 0 800 450"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <linearGradient id="witchGroundGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1a1429" />
              <stop offset="100%" stopColor="#090514" />
            </linearGradient>

            <radialGradient id="cauldronGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#a855f7" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#581c87" stopOpacity="0" />
            </radialGradient>

            <radialGradient id="healSparkleGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="60%" stopColor="#eab308" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#a16207" stopOpacity="0" />
            </radialGradient>

            <radialGradient id="poisonToxicGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#4ade80" />
              <stop offset="50%" stopColor="#a855f7" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#3b0764" stopOpacity="0" />
            </radialGradient>

            <filter id="witchAuraGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Misty Cobblestone Ground */}
          <path
            d="M 0,360 Q 200,345 400,355 T 800,350 L 800,450 L 0,450 Z"
            fill="url(#witchGroundGrad)"
            stroke="#6b21a8"
            strokeWidth="2"
          />

          {/* Bubbling Cauldron on Cobblestones */}
          <g transform="translate(130, 310)">
            {/* Cauldron Glow */}
            <circle cx="0" cy="15" r="50" fill="url(#cauldronGlow)" />
            {/* Iron Cauldron Pot */}
            <ellipse cx="0" cy="35" rx="36" ry="18" fill="#1e1b2e" stroke="#7e22ce" strokeWidth="2.5" />
            <path d="M -35,35 Q 0,72 35,35 Z" fill="#120e24" stroke="#7e22ce" strokeWidth="2.5" />
            <path d="M -20,62 L -28,78 M 20,62 L 28,78 M 0,65 L 0,80" stroke="#581c87" strokeWidth="3" strokeLinecap="round" />
            {/* Cauldron Liquid surface */}
            <ellipse cx="0" cy="35" rx="30" ry="12" fill={isPoison ? "#22c55e" : "#c084fc"} />
            {/* Bubbles rising */}
            <circle className="cauldron-bubble b1" cx="-12" cy="28" r="4" fill="#a855f7" />
            <circle className="cauldron-bubble b2" cx="8" cy="22" r="5" fill="#eab308" />
            <circle className="cauldron-bubble b3" cx="0" cy="12" r="3" fill="#ec4899" />
          </g>

          {/* ============================================================== */}
          {/* ACTOR 1: WITCH STICKMAN (Left / Center) */}
          {/* ============================================================== */}
          <g transform="translate(290, 275)">
            <g className={`witch-stickman-inner ${animStep >= 1 ? "witch-casting-stance" : ""}`}>
              {/* Witch Cloak / Robe */}
              <path
                d="M -16,42 Q -38,100 -26,115 L 26,115 Q 38,100 16,42 Z"
                fill="#2e1065"
                stroke="#9333ea"
                strokeWidth="2"
              />
              <path d="M 0,42 L 0,115" stroke="#a855f7" strokeWidth="1.5" strokeDasharray="3 3" />

              {/* Legs */}
              <line x1="-10" y1="115" x2="-12" y2="135" stroke="#f3e8ff" strokeWidth="3" strokeLinecap="round" />
              <line x1="10" y1="115" x2="12" y2="135" stroke="#f3e8ff" strokeWidth="3" strokeLinecap="round" />
              {/* Pointy witch shoes */}
              <path d="M -12,135 L -22,133 Q -26,128 -23,136 Z" fill="#7e22ce" />
              <path d="M 12,135 L 22,133 Q 26,128 23,136 Z" fill="#7e22ce" />

              {/* Stick Body */}
              <line x1="0" y1="20" x2="0" y2="45" stroke="#f3e8ff" strokeWidth="4" strokeLinecap="round" />

              {/* Head */}
              <circle cx="0" cy="10" r="16" fill="#18181b" stroke="#f3e8ff" strokeWidth="3" />
              {/* Glowing Arcane Eyes */}
              <circle cx="-5" cy="9" r="2.5" fill={isPoison ? "#4ade80" : "#fbbf24"} />
              <circle cx="5" cy="9" r="2.5" fill={isPoison ? "#4ade80" : "#fbbf24"} />

              {/* Pointy Witch Hat */}
              <g transform="translate(0, -2)">
                {/* Wide Brim */}
                <ellipse cx="0" cy="0" rx="34" ry="7" fill="#3b0764" stroke="#c084fc" strokeWidth="1.8" />
                {/* Hat Cone with bent tip */}
                <path
                  d="M -22,-2 Q -18,-35 -4,-52 Q 10,-60 18,-54 Q 10,-42 22,-2 Z"
                  fill="#2e1065"
                  stroke="#c084fc"
                  strokeWidth="1.8"
                />
                {/* Gold buckle band */}
                <rect x="-18" y="-7" width="36" height="6" fill="#eab308" rx="2" />
                <rect x="-6" y="-8" width="12" height="8" fill="#facc15" stroke="#713f12" strokeWidth="1" rx="1" />
              </g>

              {/* Left Arm holding Wand */}
              <g className="witch-left-arm">
                <line x1="-12" y1="35" x2="-35" y2="48" stroke="#f3e8ff" strokeWidth="3.5" strokeLinecap="round" />
                {/* Magic Wand */}
                <line x1="-35" y1="48" x2="-58" y2="30" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
                <polygon points="-58,26 -54,32 -62,32" fill="#fde047" filter="url(#witchAuraGlow)" />
              </g>

              {/* Right Arm holding Potion Flask */}
              <g className={`witch-right-arm ${animStep >= 1 ? "arm-pouring" : ""}`}>
                <line x1="12" y1="35" x2="38" y2="40" stroke="#f3e8ff" strokeWidth="3.5" strokeLinecap="round" />
                {/* Flask Bottle */}
                <g transform="translate(42, 42) rotate(15)">
                  <path d="M -3,-12 L 3,-12 L 3,-6 L 8,6 Q 10,14 0,14 Q -10,14 -8,6 L -3,-6 Z" fill={isPoison ? "#22c55e" : "#facc15"} stroke="#ffffff" strokeWidth="1.2" />
                  <rect x="-4" y="-15" width="8" height="4" fill="#78350f" rx="1" />
                </g>
              </g>
            </g>
          </g>

          {/* ============================================================== */}
          {/* CASTING PARTICLES / POTION TRAIL (Step 2 & 3) */}
          {/* ============================================================== */}
          {animStep >= 2 && (
            <g className="witch-spell-stream">
              {isPoison ? (
                /* Poison Brew Splashing Projectile & Skull Fumes */
                <g>
                  {/* Flung Vial Arc */}
                  <path
                    d="M 330,310 Q 420,230 520,330"
                    fill="none"
                    stroke="#a855f7"
                    strokeWidth="3"
                    strokeDasharray="6 4"
                    className="potion-arc-trail"
                  />
                  {/* Toxic Splat Cloud at Target */}
                  <g transform="translate(540, 320)" className="toxic-splat-burst">
                    <circle cx="0" cy="0" r="45" fill="url(#poisonToxicGlow)" filter="url(#witchAuraGlow)" />
                    {/* Floating mini skulls */}
                    <text x="-14" y="-10" fontSize="22" fill="#22c55e">☠️</text>
                    <text x="8" y="15" fontSize="18" fill="#4ade80">☠️</text>
                  </g>
                </g>
              ) : (
                /* Healing Golden Elixir Stream & Hearts */
                <g>
                  {/* Glowing Healing Arc */}
                  <path
                    d="M 330,315 Q 430,250 530,330"
                    fill="none"
                    stroke="url(#healSparkleGlow)"
                    strokeWidth="5"
                    filter="url(#witchAuraGlow)"
                    className="heal-gold-stream"
                  />
                  {/* Cascading Golden Hearts & Sparkles */}
                  <g transform="translate(535, 300)" className="heal-sparkle-fountain">
                    <text x="-25" y="-20" fontSize="20" fill="#fde047">✦</text>
                    <text x="15" y="-30" fontSize="24" fill="#f59e0b">💖</text>
                    <text x="-5" y="-50" fontSize="22" fill="#fbbf24">✦</text>
                    <text x="25" y="-10" fontSize="18" fill="#ef4444">💖</text>
                    <circle cx="0" cy="30" r="55" fill="url(#healSparkleGlow)" opacity="0.4" />
                  </g>
                </g>
              )}
            </g>
          )}

          {/* ============================================================== */}
          {/* ACTOR 2: TARGET / VICTIM STICKMAN (Right side) */}
          {/* ============================================================== */}
          <g transform="translate(540, 275)">
            {isPoison ? (
              /* POISONED SUSPECT */
              <g className={`poison-suspect-group step-${animStep}`}>
                {/* Peasant Leather Vest */}
                <path d="M -12,24 L 12,24 L 16,68 L -16,68 Z" fill="#3f3f46" stroke="#71717a" strokeWidth="1.2" />
                <rect x="-14" y="42" width="28" height="5" fill="#18181b" />

                {/* Stick Body */}
                <line x1="0" y1="20" x2="0" y2="70" stroke="#f3e8ff" strokeWidth="4" strokeLinecap="round" />
                {/* Head */}
                <circle cx="0" cy="5" r="16" fill="#18181b" stroke="#f3e8ff" strokeWidth="3" />
                {/* Cap */}
                <ellipse cx="0" cy="-4" rx="18" ry="5" fill="#78350f" stroke="#a16207" strokeWidth="1" />
                {/* Eyes */}
                {animStep >= 3 ? (
                  /* Spiral Dazed Eyes */
                  <g transform="translate(0, 5)">
                    <text x="-12" y="3" fontSize="12" fill="#4ade80" fontWeight="bold">@_@</text>
                    {/* Stars circling head */}
                    <text x="-18" y="-18" fontSize="14" fill="#facc15" className="spinning-star">💫</text>
                  </g>
                ) : (
                  /* Nervous Eyes */
                  <g>
                    <circle cx="-5" cy="5" r="2.5" fill="#f3e8ff" />
                    <circle cx="5" cy="5" r="2.5" fill="#f3e8ff" />
                    {/* Sweat drop */}
                    <path d="M 12,-2 Q 16,3 12,6 Q 8,3 12,-2 Z" fill="#38bdf8" />
                  </g>
                )}
                {/* Arms */}
                <g className={animStep >= 3 ? "limp-arms" : "nervous-arms"}>
                  <line x1="0" y1="35" x2="-22" y2="52" stroke="#f3e8ff" strokeWidth="3.5" strokeLinecap="round" />
                  <line x1="0" y1="35" x2="22" y2="52" stroke="#f3e8ff" strokeWidth="3.5" strokeLinecap="round" />
                </g>
                {/* Ground shadow */}
                <ellipse cx="0" cy="126" rx="22" ry="6" fill="#000000" opacity="0.4" />
                {/* Legs & Boots */}
                <line x1="0" y1="70" x2="-14" y2="125" stroke="#f3e8ff" strokeWidth="3.5" strokeLinecap="round" />
                <rect x="-19" y="121" width="9" height="5" rx="2" fill="#27272a" />
                <line x1="0" y1="70" x2="14" y2="125" stroke="#f3e8ff" strokeWidth="3.5" strokeLinecap="round" />
                <rect x="11" y="121" width="9" height="5" rx="2" fill="#27272a" />
              </g>
            ) : (
              /* HEALED VICTIM (Lying down -> Bounces up full of vitality!) */
              <g className={`healed-victim-group step-${animStep}`}>
                {animStep < 3 ? (
                  /* Lying flat on ground struck down */
                  <g transform="translate(0, 85) rotate(-85)">
                    <path d="M -12,24 L 12,24 L 16,68 L -16,68 Z" fill="#334155" stroke="#64748b" strokeWidth="1.2" />
                    <line x1="0" y1="20" x2="0" y2="70" stroke="#a1a1aa" strokeWidth="4" strokeLinecap="round" />
                    <circle cx="0" cy="5" r="16" fill="#18181b" stroke="#a1a1aa" strokeWidth="3" />
                    <text x="-10" y="8" fontSize="12" fill="#ef4444">x_x</text>
                    <line x1="0" y1="35" x2="-15" y2="55" stroke="#a1a1aa" strokeWidth="3.5" strokeLinecap="round" />
                    <line x1="0" y1="35" x2="15" y2="55" stroke="#a1a1aa" strokeWidth="3.5" strokeLinecap="round" />
                    <line x1="0" y1="70" x2="-12" y2="115" stroke="#a1a1aa" strokeWidth="3.5" strokeLinecap="round" />
                    <line x1="0" y1="70" x2="12" y2="115" stroke="#a1a1aa" strokeWidth="3.5" strokeLinecap="round" />
                  </g>
                ) : (
                  /* Bounces up joyful and restored! */
                  <g className="joyous-resurrection">
                    {/* Ground shadow */}
                    <ellipse cx="0" cy="126" rx="24" ry="6" fill="#000000" opacity="0.4" />
                    <path d="M -12,24 L 12,24 L 16,68 L -16,68 Z" fill="#ca8a04" stroke="#fde047" strokeWidth="1.2" />
                    <line x1="0" y1="20" x2="0" y2="70" stroke="#fef08a" strokeWidth="4" strokeLinecap="round" />
                    <circle cx="0" cy="5" r="16" fill="#18181b" stroke="#fef08a" strokeWidth="3" />
                    {/* Happy Sparkling Eyes & Smile */}
                    <text x="-11" y="8" fontSize="12" fill="#facc15">★‿★</text>
                    {/* Joyous raised arms */}
                    <line x1="0" y1="35" x2="-28" y2="10" stroke="#fef08a" strokeWidth="3.5" strokeLinecap="round" />
                    <line x1="0" y1="35" x2="28" y2="10" stroke="#fef08a" strokeWidth="3.5" strokeLinecap="round" />
                    {/* Lively energetic legs & boots */}
                    <line x1="0" y1="70" x2="-18" y2="125" stroke="#fef08a" strokeWidth="3.5" strokeLinecap="round" />
                    <rect x="-24" y="121" width="9" height="5" rx="2" fill="#ca8a04" />
                    <line x1="0" y1="70" x2="18" y2="125" stroke="#fef08a" strokeWidth="3.5" strokeLinecap="round" />
                    <rect x="15" y="121" width="9" height="5" rx="2" fill="#ca8a04" />
                  </g>
                )}
              </g>
            )}
          </g>

          {/* Target Name Badge */}
          <g transform="translate(540, 420)">
            <rect x="-70" y="-14" width="140" height="26" rx="6" fill="#18181b" stroke={isPoison ? "#ef4444" : "#eab308"} strokeWidth="1.5" />
            <text x="0" y="4" textAnchor="middle" fill="#f4f4f5" fontSize="13" fontWeight="bold">
              {targetName}
            </text>
          </g>

          {/* Witch Name Badge */}
          <g transform="translate(290, 420)">
            <rect x="-65" y="-14" width="130" height="26" rx="6" fill="#18181b" stroke="#a855f7" strokeWidth="1.5" />
            <text x="0" y="4" textAnchor="middle" fill="#e9d5ff" fontSize="13" fontWeight="bold">
              {witchName}
            </text>
          </g>
        </svg>

        {/* Cinematic Narrative Card Overlay (Step 4) */}
        {animStep >= 4 && (
          <div className="witch-narrative-card gothic-panel">
            <div className="card-badge">
              {isPoison ? "☠️ LETHAL TOXIN ☠️" : (isTargetHealed ? "💖 DIVINE SALVATION 💖" : "✦ ELIXIR OF LIFE ✦")}
            </div>
            <h3 className="card-title font-display">
              {isPoison
                ? `${targetName} Has Been Poisoned!`
                : (isTargetHealed ? `You Were Restored From Death!` : `${targetName} Was Revived From Death!`)}
            </h3>
            <p className="card-desc font-editorial">
              {isPoison
                ? `Under the veil of midnight, the Witch brewed a fatal potion of belladonna and nightshade. ${targetName} succumbed to the lethal brew.`
                : (isTargetHealed
                  ? `The beasts of the forest mauled you in the shadows, but the Witch poured an Elixir of Life over your mortal wounds. You draw breath once more!`
                  : `The victim of the werewolf hunt was saved in the nick of time. The Witch's sacred Elixir of Life has thwarted the beasts!`)}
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
                {isReplay ? "Close Preview" : "Continue to Dawn ➔"}
              </button>
            </div>
          </div>
        )}

        {/* Cutscene Controls (Top Bar) */}
        <div className="witch-cutscene-header">
          <button
            type="button"
            className="witch-icon-btn"
            onClick={() => setIsMuted((prev) => !prev)}
            title={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? "🔇" : "🔊"}
          </button>
          <button
            type="button"
            className="witch-skip-btn font-display"
            onClick={handleSkip}
          >
            Skip ⏭
          </button>
        </div>
      </div>
    </div>
  );
}
