import { useState, useEffect, useRef } from "react";
import { audioService, SFX_TYPES } from "../../services/audioService.js";
import "./VotingVictoryCutscene.css";

export function VotingVictoryCutscene({
  result,
  onDismiss,
  isReplay = false,
}) {
  const [animStep, setAnimStep] = useState(0); // 0: gallows standoff, 1: gavel raised, 2: gavel strike, 3: dawn break & wolf collapse, 4: celebration & resolved
  const [isMuted, setIsMuted] = useState(false);
  const timerRef = useRef([]);

  const isVillagePov = result?.isVillagePov !== false;
  const executedPlayerName = result?.executedPlayerName || "The Accused Werewolf";
  const winReason = result?.winReason || "All Werewolves have been brought to justice by the Village Tribunal.";

  const startAnimation = () => {
    timerRef.current.forEach(clearTimeout);
    timerRef.current = [];

    setAnimStep(0);

    // 0.9s: Mayor raises gavel, Guard steps up
    const t1 = setTimeout(() => {
      setAnimStep(1);
    }, 900);

    // 2.0s: Gavel strikes scaffold with thunderous shockwave
    const t2 = setTimeout(() => {
      setAnimStep(2);
      if (!isMuted) {
        audioService.playSfx(SFX_TYPES.GAVEL_STRIKE);
      }
    }, 2000);

    // 2.9s: Radiant Dawn rays pierce clouds, Werewolf collapses vanquished
    const t3 = setTimeout(() => {
      setAnimStep(3);
      if (!isMuted) {
        audioService.playSfx(SFX_TYPES.MORNING_DAWN);
      }
    }, 2900);

    // 4.2s: Narrative card slides up & celebration confetti bursts
    const t4 = setTimeout(() => {
      setAnimStep(4);
    }, 4200);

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
      className={`voting-cutscene-overlay ${animStep === 2 ? "gavel-flash-active" : ""} ${isVillagePov ? "pov-village-win" : "pov-werewolf-lose"}`}
      role="dialog"
      aria-modal="true"
      aria-label="Village Tribunal Victory Cutscene"
    >
      <div className={`voting-stage-container step-${animStep}`}>
        {/* Atmospheric Dawn Sky with God Rays */}
        <div className="voting-cutscene-sky">
          <div className="dawn-golden-sun" />
          <div className="dawn-sun-rays" />
          <div className="dawn-cloud dawn-cloud-1" />
          <div className="dawn-cloud dawn-cloud-2" />
        </div>

        {/* Screen Vignette & Frame */}
        <div className="voting-cinematic-vignette" />
        <div className="voting-frame-border" />

        {/* SVG Stage */}
        <svg
          className="voting-svg-stage"
          viewBox="0 0 800 450"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <linearGradient id="gallowsWoodGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#451a03" />
              <stop offset="50%" stopColor="#291102" />
              <stop offset="100%" stopColor="#150800" />
            </linearGradient>

            <linearGradient id="dawnSkyBeam" x1="0%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" stopOpacity="0.45" />
              <stop offset="60%" stopColor="#eab308" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#ca8a04" stopOpacity="0" />
            </linearGradient>

            <radialGradient id="sunburstGold" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
              <stop offset="35%" stopColor="#fef08a" stopOpacity="0.75" />
              <stop offset="70%" stopColor="#eab308" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#713f12" stopOpacity="0" />
            </radialGradient>

            <filter id="goldAuraGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* ============================================================== */}
          {/* BACKGROUND: VILLAGE SQUARE & HOUSES */}
          {/* ============================================================== */}
          {/* Cobblestone Ground */}
          <path
            d="M 0,360 Q 200,350 400,358 T 800,355 L 800,450 L 0,450 Z"
            fill="#1e1b18"
            stroke="#443725"
            strokeWidth="2.5"
          />

          {/* Distant Village Houses Silhouette */}
          <g fill="#141210" opacity="0.85">
            <polygon points="-10,360 30,240 80,360" />
            <rect x="20" y="270" width="80" height="90" />
            <polygon points="70,360 120,230 170,360" />
            <polygon points="680,360 730,245 780,360" />
            <rect x="690" y="275" width="80" height="85" />
          </g>

          {/* Radiant Sunburst God Rays (Step 3+) */}
          {animStep >= 3 && (
            <g className="dawn-god-rays" filter="url(#goldAuraGlow)">
              <polygon points="650,-20 300,450 480,450" fill="url(#dawnSkyBeam)" />
              <polygon points="650,-20 120,450 240,450" fill="url(#dawnSkyBeam)" />
              <polygon points="650,-20 450,450 680,450" fill="url(#dawnSkyBeam)" />
              <circle cx="680" cy="50" r="110" fill="url(#sunburstGold)" />
            </g>
          )}

          {/* ============================================================== */}
          {/* TRIBUNAL GALLOWS SCAFFOLDING (RIGHT SIDE: x=500 to x=680) */}
          {/* ============================================================== */}
          <g id="gallows-structure" transform="translate(540, 210)">
            {/* Wooden Platform Deck */}
            <rect x="-40" y="110" width="180" height="20" rx="3" fill="url(#gallowsWoodGrad)" stroke="#78350f" strokeWidth="2" />
            {/* Support Pillars */}
            <line x1="-20" y1="130" x2="-20" y2="155" stroke="#451a03" strokeWidth="10" strokeLinecap="round" />
            <line x1="45" y1="130" x2="45" y2="155" stroke="#451a03" strokeWidth="10" strokeLinecap="round" />
            <line x1="120" y1="130" x2="120" y2="155" stroke="#451a03" strokeWidth="10" strokeLinecap="round" />

            {/* Gallows Beam */}
            <line x1="100" y1="110" x2="100" y2="-45" stroke="#451a03" strokeWidth="12" strokeLinecap="round" />
            <line x1="106" y1="-40" x2="-10" y2="-40" stroke="#451a03" strokeWidth="10" strokeLinecap="round" />
            {/* Diagonal cross brace */}
            <line x1="100" y1="10" x2="50" y2="-40" stroke="#78350f" strokeWidth="6" />

            {/* Iron Tribunal Chains dangling */}
            <line x1="10" y1="-40" x2="10" y2="25" stroke="#94a3b8" strokeWidth="3" strokeDasharray="5 3" />
            <circle cx="10" cy="28" r="8" fill="none" stroke="#cbd5e1" strokeWidth="3" />

            {/* Gavel Impact Shockwave Rings (Step 2) */}
            {animStep >= 2 && animStep < 4 && (
              <g transform="translate(10, 110)" filter="url(#goldAuraGlow)">
                <ellipse cx="0" cy="0" rx="45" ry="14" fill="none" stroke="#fef08a" strokeWidth="3.5" className="tribunal-shock-1" />
                <ellipse cx="0" cy="0" rx="90" ry="24" fill="none" stroke="#f59e0b" strokeWidth="2.5" className="tribunal-shock-2" />
              </g>
            )}

            {/* ========================================================== */}
            {/* THE EXECUTED WEREWOLF BEAST (VANQUISHED ON GALLOWS)        */}
            {/* ========================================================== */}
            <g
              className={`gallows-wolf-actor step-${animStep}`}
              transform="translate(10, 45)"
            >
              {/* Ground Shadow on deck */}
              <ellipse cx="0" cy="65" rx="34" ry="7" fill="#000000" opacity="0.6" />

              {/* Bushy Wolf Tail */}
              <path d="M 28,25 Q 55,10 50,-10 Q 38,5 22,20 Z" fill="#220c04" stroke="#ef4444" strokeWidth="2" />

              {/* Muscular Beast Legs (Digitigrade) */}
              <polyline points="18,35 30,50 25,65" stroke="#1f0b04" strokeWidth="8" strokeLinecap="round" fill="none" />
              <polyline points="18,35 30,50 25,65" stroke="#f5f5f4" strokeWidth="4" strokeLinecap="round" fill="none" />
              <polyline points="5,35 -8,50 -2,65" stroke="#1f0b04" strokeWidth="8" strokeLinecap="round" fill="none" />
              <polyline points="5,35 -8,50 -2,65" stroke="#f5f5f4" strokeWidth="4" strokeLinecap="round" fill="none" />

              {/* Full Muscular Torso Mass */}
              <path
                d="M -12,-5 Q 18,-15 26,8 Q 30,28 18,40 L 0,40 Q -15,28 -14,10 Z"
                fill="#220c04"
                stroke="#dc2626"
                strokeWidth="2.5"
              />
              {/* Chest fur plate */}
              <path d="M -8,-2 Q 10,-4 16,8 Q 12,25 4,34 Q -4,28 -8,15 Z" fill="#3f1408" stroke="#ef4444" strokeWidth="1.2" />

              {/* Spine line */}
              <line x1="6" y1="-8" x2="16" y2="38" stroke="#f5f5f4" strokeWidth="5" strokeLinecap="round" />

              {/* Arms Bound in Iron Chains */}
              <polyline points="6,0 -15,12 -8,25" stroke="#1f0b04" strokeWidth="7" strokeLinecap="round" fill="none" />
              <polyline points="6,0 -15,12 -8,25" stroke="#f5f5f4" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              <polyline points="14,0 26,12 20,25" stroke="#1f0b04" strokeWidth="7" strokeLinecap="round" fill="none" />
              <polyline points="14,0 26,12 20,25" stroke="#f5f5f4" strokeWidth="3.5" strokeLinecap="round" fill="none" />

              {/* Heavy Chains Wrapping Torso & Wrists */}
              <ellipse cx="6" cy="18" rx="18" ry="7" fill="none" stroke="#cbd5e1" strokeWidth="2.5" strokeDasharray="4 2" />
              <ellipse cx="6" cy="24" rx="16" ry="6" fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeDasharray="4 2" />

              {/* Head Circle with Snout & Fangs */}
              <circle cx="0" cy="-20" r="16" fill="#1f0b04" stroke="#f5f5f4" strokeWidth="3.5" />
              {/* Pointy Wolf Ears */}
              <polygon points="-8,-30 -16,-46 -2,-34" fill="#3f1408" stroke="#f5f5f4" strokeWidth="1.8" />
              <polygon points="-6,-30 -12,-42 -2,-32" fill="#ef4444" />
              <polygon points="6,-30 14,-46 2,-34" fill="#3f1408" stroke="#f5f5f4" strokeWidth="1.8" />
              <polygon points="4,-30 10,-42 2,-32" fill="#ef4444" />

              {/* Snout */}
              <path d="M -10,-16 L -26,-10 L -12,-4 Z" fill="#2d1309" stroke="#ef4444" strokeWidth="1.2" />
              <polygon points="-18,-10 -15,-4 -12,-10" fill="#ffffff" />
              <polygon points="-22,-10 -19,-4 -16,-10" fill="#ffffff" />

              {/* Eyes (Fierce Red -> Dimming on Defeat) */}
              {animStep < 3 ? (
                <circle cx="-5" cy="-20" r="3.5" fill="#ff0000" filter="url(#goldAuraGlow)" />
              ) : (
                <text x="-8" y="-16" fill="#ef4444" fontSize="12" fontWeight="bold">x_x</text>
              )}

              {/* Accused Nameplate */}
              <text x="6" y="82" textAnchor="middle" fill="#fca5a5" fontSize="11" fontWeight="bold">
                {executedPlayerName} (Guilty)
              </text>
            </g>
          </g>

          {/* ============================================================== */}
          {/* THE TRIUMPHANT VILLAGE HEROES (LEFT SIDE)                      */}
          {/* ============================================================== */}

          {/* 1. CHEERING PEASANT VILLAGER (x=160, y=240) */}
          <g className={`celebrating-villager step-${animStep}`} transform="translate(160, 240)">
            <ellipse cx="0" cy="122" rx="22" ry="6" fill="#000000" opacity="0.4" />
            {/* Bonnet */}
            <path d="M -14,6 Q 0,-12 14,6 L 12,22 Q 0,18 -12,22 Z" fill="#334155" stroke="#94a3b8" strokeWidth="1.2" />
            <circle cx="0" cy="8" r="14" fill="#1c1917" stroke="#f5f5f4" strokeWidth="3.5" />
            {/* Smiling Face */}
            <path d="M -5,8 Q -2,5 0,8 M 0,8 Q 2,5 5,8" stroke="#f8fafc" strokeWidth="1.8" fill="none" />
            <path d="M -3,14 Q 0,18 3,14" stroke="#f8fafc" strokeWidth="1.8" fill="none" />

            {/* Medieval Tunic & Apron */}
            <path d="M -12,24 L 12,24 L 16,75 L -16,75 Z" fill="#475569" stroke="#94a3b8" strokeWidth="1.5" />
            <path d="M -8,36 L 8,36 L 10,72 L -10,72 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
            <line x1="0" y1="22" x2="0" y2="75" stroke="#f5f5f4" strokeWidth="5" strokeLinecap="round" />

            {/* Legs & Boots */}
            <polyline points="0,75 -10,100 -12,120" stroke="#f5f5f4" strokeWidth="5" fill="none" />
            <rect x="-16" y="117" width="9" height="5" rx="2" fill="#334155" />
            <polyline points="0,75 10,100 12,120" stroke="#f5f5f4" strokeWidth="5" fill="none" />
            <rect x="8" y="117" width="9" height="5" rx="2" fill="#334155" />

            {/* Waving Hands with celebratory hearts/cheers */}
            <polyline points="0,32 -20,18 -15,-5" stroke="#f5f5f4" strokeWidth="4.5" strokeLinecap="round" fill="none" />
            <polyline points="0,32 20,18 15,-5" stroke="#f5f5f4" strokeWidth="4.5" strokeLinecap="round" fill="none" />
            {animStep >= 3 && (
              <text x="22" y="-12" fill="#86efac" fontSize="20" fontWeight="bold">♥</text>
            )}
          </g>

          {/* 2. THE GUARD (x=265, y=235) */}
          <g className={`celebrating-guard step-${animStep}`} transform="translate(265, 235)">
            <ellipse cx="0" cy="126" rx="28" ry="7" fill="#000000" opacity="0.45" />

            {/* Knight Helmet & Plume */}
            <circle cx="0" cy="8" r="16" fill="#292524" stroke="#f5f5f4" strokeWidth="4" />
            <path d="M -8,8 L 8,8 M 0,5 L 0,13" stroke="#fef08a" strokeWidth="2.5" />
            <path d="M -4,-8 Q 15,-28 28,-22 Q 18,-12 6,-6 Z" fill="#eab308" />

            {/* Plate Armor Body */}
            <line x1="0" y1="25" x2="0" y2="80" stroke="#f5f5f4" strokeWidth="6" strokeLinecap="round" />
            <path d="M -12,32 L 0,22 L 12,32 L 8,56 L 0,64 L -8,56 Z" fill="#c6a66b" opacity="0.9" />

            {/* Legs in stance */}
            <polyline points="0,80 -18,105 -25,126" stroke="#f5f5f4" strokeWidth="5.5" fill="none" />
            <polyline points="0,80 18,105 25,126" stroke="#f5f5f4" strokeWidth="5.5" fill="none" />

            {/* Golden Aegis Shield planted on ground */}
            <g transform="translate(-25, 25)">
              <ellipse cx="0" cy="30" rx="22" ry="42" fill="#78350f" stroke="#eab308" strokeWidth="4" />
              <polygon points="0,15 8,25 6,38 0,44 -6,38 -8,25" fill="#fef08a" />
            </g>

            {/* Raised Sword of Justice (Held up high in victory salute) */}
            <g transform="translate(20, 10)">
              <line x1="0" y1="25" x2="15" y2="-40" stroke="#e2e8f0" strokeWidth="4.5" strokeLinecap="round" />
              <line x1="-5" y1="12" x2="12" y2="6" stroke="#c6a66b" strokeWidth="3" />
            </g>
          </g>

          {/* 3. THE MAYOR (x=380, y=230) */}
          <g className={`celebrating-mayor step-${animStep}`} transform="translate(380, 230)">
            <ellipse cx="0" cy="130" rx="28" ry="7" fill="#000000" opacity="0.45" />

            {/* Tailcoat & Sash */}
            <path d="M -16,40 Q -28,95 -20,115 L 20,115 Q 28,95 16,40 Z" fill="#1c1917" stroke="#facc15" strokeWidth="2" />
            <line x1="-14" y1="42" x2="16" y2="95" stroke="#f59e0b" strokeWidth="5" strokeLinecap="round" />

            {/* Spine */}
            <line x1="0" y1="20" x2="0" y2="72" stroke="#f5f5f4" strokeWidth="5" strokeLinecap="round" />
            {/* Legs & Shoes */}
            <line x1="0" y1="72" x2="-14" y2="128" stroke="#f5f5f4" strokeWidth="4" strokeLinecap="round" />
            <rect x="-20" y="125" width="10" height="5" rx="2" fill="#0c0a09" stroke="#eab308" strokeWidth="0.8" />
            <line x1="0" y1="72" x2="14" y2="128" stroke="#f5f5f4" strokeWidth="4" strokeLinecap="round" />
            <rect x="10" y="125" width="10" height="5" rx="2" fill="#0c0a09" stroke="#eab308" strokeWidth="0.8" />

            {/* Head & Monocle */}
            <circle cx="0" cy="5" r="16" fill="#1c1917" stroke="#f5f5f4" strokeWidth="3.5" />
            <circle cx="5" cy="5" r="4.5" fill="none" stroke="#facc15" strokeWidth="1.5" />
            <path d="M -4,12 Q 0,16 6,13" fill="none" stroke="#facc15" strokeWidth="1.5" strokeLinecap="round" />

            {/* Victorian Top Hat */}
            <g transform="translate(0, -5)">
              <ellipse cx="0" cy="0" rx="26" ry="6" fill="#1c1917" stroke="#facc15" strokeWidth="1.8" />
              <rect x="-15" y="-34" width="30" height="34" fill="#0c0a09" stroke="#facc15" strokeWidth="1.8" />
              <rect x="-15" y="-8" width="30" height="8" fill="#eab308" />
            </g>

            {/* Arms & The Gavel of Justice */}
            {animStep < 2 ? (
              /* Raising the Golden Gavel high */
              <g className="mayor-gavel-raised">
                <line x1="0" y1="35" x2="25" y2="5" stroke="#f5f5f4" strokeWidth="4" strokeLinecap="round" />
                <line x1="0" y1="35" x2="35" y2="0" stroke="#f5f5f4" strokeWidth="4" strokeLinecap="round" />
                <g transform="translate(42, -15) rotate(-25)" filter="url(#goldAuraGlow)">
                  <line x1="0" y1="0" x2="0" y2="55" stroke="#78350f" strokeWidth="5" strokeLinecap="round" />
                  <rect x="-18" y="-14" width="36" height="28" rx="3" fill="#facc15" stroke="#713f12" strokeWidth="2" />
                </g>
              </g>
            ) : (
              /* Gavel struck down onto oak podium */
              <g className="mayor-gavel-slammed">
                <line x1="0" y1="35" x2="35" y2="52" stroke="#f5f5f4" strokeWidth="4" strokeLinecap="round" />
                <line x1="0" y1="35" x2="45" y2="50" stroke="#f5f5f4" strokeWidth="4" strokeLinecap="round" />
                {/* Oak Podium */}
                <rect x="50" y="80" width="40" height="50" fill="#451a03" stroke="#f59e0b" strokeWidth="2" />
                {/* Gavel Resting Firmly */}
                <g transform="translate(68, 76)" filter="url(#goldAuraGlow)">
                  <line x1="-22" y1="0" x2="6" y2="6" stroke="#78350f" strokeWidth="4.5" strokeLinecap="round" />
                  <rect x="-6" y="-8" width="32" height="22" rx="3" fill="#facc15" stroke="#713f12" strokeWidth="2" />
                </g>
              </g>
            )}
          </g>

          {/* ============================================================== */}
          {/* CONFETTI FOUNTAIN (Step 3 & 4) */}
          {/* ============================================================== */}
          {animStep >= 3 && (
            <g className="confetti-fountain" filter="url(#goldAuraGlow)">
              <rect x="180" y="160" width="8" height="8" fill="#fef08a" className="conf-item c1" />
              <rect x="240" y="140" width="10" height="6" fill="#38bdf8" className="conf-item c2" />
              <circle cx="320" cy="130" r="5" fill="#f43f5e" className="conf-item c3" />
              <rect x="290" y="170" width="7" height="10" fill="#a855f7" className="conf-item c4" />
              <circle cx="420" cy="120" r="4" fill="#22c55e" className="conf-item c5" />
              <rect x="360" y="150" width="9" height="7" fill="#f59e0b" className="conf-item c6" />
              <rect x="470" y="160" width="8" height="11" fill="#fef08a" className="conf-item c7" />
              <circle cx="210" cy="180" r="4.5" fill="#e879f9" className="conf-item c8" />
            </g>
          )}
        </svg>

        {/* Narrative Card (Step 4) */}
        <div className={`voting-narrative-card ${animStep === 4 ? "is-visible" : ""}`}>
          <div className="card-badge-row">
            <span className={`voting-badge ${isVillagePov ? "badge-village-win" : "badge-werewolf-lose"}`}>
              {isVillagePov ? "☀️ TRIBUNAL TRIUMPH • VILLAGE VICTORY" : "⛓️ EXTINGUISHED • WEREWOLF DEFEAT"}
            </span>
            <span className="voting-badge badge-role">⚖️ Daytime Execution</span>
          </div>

          <h2 className="voting-headline font-display">
            {isVillagePov
              ? "The Village Has Triumphed!"
              : "The Werewolf Pack Has Fallen!"}
          </h2>

          <p className="voting-detail font-editorial">
            {isVillagePov
              ? `The village tribunal gathered at daybreak and cast their decisive votes. With unwavering solidarity, ${executedPlayerName} was unmasked and executed before the gallows! The last monster is vanquished, and peace is restored to the sanctuary!`
              : `The mortal villagers saw through your deception and united at the tribunal. ${executedPlayerName} was dragged before the scaffold and sentenced to death. The forest shadows have been swept away by dawn.`}
          </p>

          <div className="voting-action-row">
            <button
              type="button"
              className="voting-btn btn-secondary gothic-btn gothic-btn-outline"
              onClick={handleReplay}
            >
              🔄 Replay Scene
            </button>
            <button
              type="button"
              className="voting-btn btn-primary gothic-btn gothic-btn-gold"
              onClick={handleDismiss}
            >
              {isReplay ? "Close Preview" : isVillagePov ? "Celebrate Victory ➔" : "Acknowledge Defeat ➔"}
            </button>
          </div>
        </div>

        {/* Controls: Audio Mute & Skip */}
        <div className="voting-top-controls">
          <button
            type="button"
            className="ctrl-icon-btn"
            onClick={() => setIsMuted((prev) => !prev)}
            title={isMuted ? "Unmute SFX" : "Mute SFX"}
            aria-label="Toggle Cutscene Audio"
          >
            {isMuted ? "🔇" : "🔊"}
          </button>
          <button
            type="button"
            className="ctrl-skip-btn font-display"
            onClick={handleSkip}
          >
            Skip ⏭
          </button>
        </div>
      </div>
    </div>
  );
}
