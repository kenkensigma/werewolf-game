import { useState, useEffect, useRef } from "react";
import { audioService, SFX_TYPES } from "../../services/audioService.js";
import "./HunterStickmanCutscene.css";

export function HunterStickmanCutscene({
  result,
  onDismiss,
  isReplay = false,
}) {
  const [animStep, setAnimStep] = useState(0); // 0: stalk, 1: aim, 2: fire, 3: impact, 4: resolved
  const [isMuted, setIsMuted] = useState(false);
  const timerRef = useRef([]);

  const outcome = result?.outcome || (result?.isTargetWerewolf ? "BULLSEYE" : "BLUNDER");
  const hunterName = result?.hunterName || "Hunter";
  const targetName = result?.targetName || "Target";
  const targetRole = result?.targetRole || (outcome === "BULLSEYE" ? "WEREWOLF" : "VILLAGER");

  const isBullseye = outcome === "BULLSEYE";
  const isBlunder = outcome === "BLUNDER";
  const isDeflected = outcome === "DEFLECTED";

  const startAnimation = () => {
    timerRef.current.forEach(clearTimeout);
    timerRef.current = [];

    setAnimStep(0);

    // 0.7s: Hunter raises rifle & aims
    const t1 = setTimeout(() => {
      setAnimStep(1);
    }, 700);

    // 1.8s: FIRE! Muzzle flash & gunshot SFX
    const t2 = setTimeout(() => {
      setAnimStep(2);
      if (!isMuted) {
        audioService.playSfx(SFX_TYPES.GUNSHOT);
      }
    }, 1800);

    // 2.1s: Bullet Hit & Target Reaction
    const t3 = setTimeout(() => {
      setAnimStep(3);
      if (!isMuted) {
        if (isBullseye) {
          setTimeout(() => audioService.playSfx(SFX_TYPES.WOLF_HOWL), 120);
        } else if (isDeflected) {
          audioService.playSfx(SFX_TYPES.RICOCHET);
        }
      }
    }, 2100);

    // 3.4s: Narrative Card Reveal
    const t4 = setTimeout(() => {
      setAnimStep(4);
    }, 3400);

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
      className={`hunter-cutscene-overlay ${animStep === 2 ? "muzzle-flash-active" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Hunter Moonlight Ambush Cutscene"
    >
      <div className={`hunter-stage-container ${outcome.toLowerCase()}`}>
        {/* Sky Background with Glowing Moon */}
        <div className="cutscene-sky">
          <div className="moon-glow" />
          <div className="full-moon" />
          <div className="drifting-clouds cloud-1" />
          <div className="drifting-clouds cloud-2" />
        </div>

        {/* Screen Vignette */}
        <div className="cinematic-vignette" />
        <div className="gothic-frame-border" />

        {/* Absolute SVG Stage - Guarantees 100% visibility & exact scaling */}
        <svg
          className="cutscene-svg-stage"
          viewBox="0 0 800 450"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <linearGradient id="groundGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#25211c" />
              <stop offset="100%" stopColor="#0c0a09" />
            </linearGradient>
            <filter id="silverGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
            <radialGradient id="bulletFlash" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="35%" stopColor="#fef08a" />
              <stop offset="100%" stopColor="#ca8a04" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Gothic Mountainous Ground */}
          <path
            d="M 0,360 Q 200,340 400,355 T 800,350 L 800,450 L 0,450 Z"
            fill="url(#groundGrad)"
            stroke="#3e3427"
            strokeWidth="2"
          />

          {/* Gothic Pine Trees */}
          <g fill="#14110e" opacity="0.95">
            {/* Tree Left */}
            <path d="M 40,360 L 70,220 L 55,220 L 80,140 L 70,140 L 90,80 L 110,140 L 100,140 L 125,220 L 110,220 L 140,360 Z" />
            {/* Tree Right */}
            <path d="M 700,355 L 725,230 L 715,230 L 735,160 L 725,160 L 745,100 L 765,160 L 755,160 L 775,230 L 765,230 L 790,355 Z" />
          </g>

          {/* Grass details */}
          <path d="M190,355 L195,335 L202,355 L208,338 L214,355" stroke="#4a3e2e" strokeWidth="2.5" fill="none" />
          <path d="M570,352 L576,332 L582,352 L588,336 L595,352" stroke="#4a3e2e" strokeWidth="2.5" fill="none" />

          {/* ========================================================= */}
          {/* 1. HUNTER STICKMAN (LEFT SIDE)                            */}
          {/* ========================================================= */}
          <g transform="translate(190, 230)">
            <g className={`hunter-character-group step-${animStep}`}>
              {/* Ground Shadow */}
              <ellipse cx="-8" cy="125" rx="32" ry="7" fill="#000000" opacity="0.45" />

              {/* Flowing Cloak */}
              <path
                className="hunter-cloak"
                d="M -15,35 Q -45,65 -55,95 Q -30,90 -10,85 Z"
                fill="#7f1d1d"
                stroke="#450a0a"
                strokeWidth="1.5"
              />

              {/* Legs & Boots */}
              <polyline
                points="-5,80 -25,105 -35,125"
                stroke="#f5f5f4"
                strokeWidth="6"
                strokeLinecap="round"
                fill="none"
              />
              <rect x="-42" y="121" width="12" height="6" rx="2" fill="#291e18" />
              <polyline
                points="-5,80 12,102 18,125"
                stroke="#f5f5f4"
                strokeWidth="6"
                strokeLinecap="round"
                fill="none"
              />
              <rect x="14" y="121" width="12" height="6" rx="2" fill="#291e18" />

              {/* Hunter Coat Body & Belt */}
              <path d="M -12,28 L 8,28 L 4,80 L -16,80 Z" fill="#3f2e24" stroke="#c6a66b" strokeWidth="1.5" />
              <rect x="-14" y="50" width="20" height="6" fill="#1c1917" />
              <rect x="-7" y="49" width="6" height="8" fill="#eab308" />
              {/* Brass Coat Buttons */}
              <circle cx="-3" cy="35" r="1.5" fill="#eab308" />
              <circle cx="-4" cy="42" r="1.5" fill="#eab308" />

              {/* Torso Spine */}
              <line x1="0" y1="25" x2="-5" y2="80" stroke="#f5f5f4" strokeWidth="6" strokeLinecap="round" />

              {/* Head */}
              <circle cx="0" cy="8" r="16" fill="#1c1917" stroke="#f5f5f4" strokeWidth="4.5" />

              {/* Hunter Tricorn Hat */}
              <path
                d="M -26,4 Q 0,-12 26,4 L 32,1 Q 0,-22 -32,1 Z"
                fill="#291e18"
                stroke="#c6a66b"
                strokeWidth="2"
              />
              {/* Hat Feather */}
              <path
                d="M -8,-6 Q -26,-26 -36,-32 Q -26,-16 -16,0 Z"
                fill="#dc2626"
              />

              {/* Arms & Silver Musket Weapon Group */}
              <g className={`hunter-weapon-group step-${animStep}`}>
                {/* The Musket */}
                <g className="musket-body">
                  {/* Wooden Stock */}
                  <path d="M -10,38 L 8,38 L 20,34 L 8,30 L -10,34 Z" fill="#78350f" />
                  {/* Silver Long Barrel */}
                  <line x1="20" y1="34" x2="115" y2="34" stroke="#e2e8f0" strokeWidth="5" strokeLinecap="round" />
                  <line x1="22" y1="37" x2="90" y2="37" stroke="#94a3b8" strokeWidth="2.5" />
                  {/* Flintlock Hammer */}
                  <rect x="14" y="27" width="7" height="6" fill="#c6a66b" />
                </g>

                {/* Arms */}
                <polyline
                  points="-5,35 12,42 26,38"
                  stroke="#f5f5f4"
                  strokeWidth="5"
                  strokeLinecap="round"
                  fill="none"
                />
                <polyline
                  points="-5,35 55,38 80,36"
                  stroke="#f5f5f4"
                  strokeWidth="5"
                  strokeLinecap="round"
                  fill="none"
                />

                {/* Muzzle Flash & Smoke on Fire */}
                {animStep >= 2 && (
                  <g className="muzzle-flash-bundle" transform="translate(118, 34)">
                    <polygon
                      points="0,-8 32,-16 20,-2 55,0 20,4 32,16 0,8"
                      fill="#fef08a"
                      filter="url(#silverGlow)"
                    />
                    <circle cx="12" cy="0" r="18" fill="url(#bulletFlash)" />
                    <ellipse cx="30" cy="-10" rx="10" ry="7" fill="#e2e8f0" opacity="0.6" className="smoke-puff-1" />
                    <ellipse cx="48" cy="-18" rx="14" ry="10" fill="#cbd5e1" opacity="0.4" className="smoke-puff-2" />
                  </g>
                )}
              </g>

              {/* Blunder Reactions: Sweatdrop */}
              {isBlunder && animStep >= 3 && (
                <g className="sweatdrop-fx" transform="translate(18, -4)">
                  <path
                    d="M 0,0 C -6,9 -5,17 0,20 C 5,17 6,9 0,0 Z"
                    fill="#38bdf8"
                    opacity="0.95"
                  />
                </g>
              )}

              {/* Bullseye Badge / Star */}
              {isBullseye && animStep === 4 && (
                <g transform="translate(0, -42)">
                  <text
                    x="0"
                    y="0"
                    textAnchor="middle"
                    fill="#fef08a"
                    fontSize="14"
                    fontWeight="bold"
                    letterSpacing="1"
                    filter="url(#silverGlow)"
                  >
                    ★ DEADSHOT ★
                  </text>
                </g>
              )}
            </g>
          </g>

          {/* ========================================================= */}
          {/* 2. THE SILVER BULLET PROJECTILE                           */}
          {/* ========================================================= */}
          {animStep === 2 && (
            <g className="bullet-projectile-path">
              <line
                x1="310"
                y1="264"
                x2="570"
                y2="264"
                stroke="#ffffff"
                strokeWidth="5"
                strokeLinecap="round"
                filter="url(#silverGlow)"
              />
              <circle cx="570" cy="264" r="6" fill="#fef08a" />
            </g>
          )}

          {/* ========================================================= */}
          {/* 3. TARGET STICKMAN (RIGHT SIDE)                           */}
          {/* ========================================================= */}

          {/* --- SCENARIO A: WEREWOLF (BULLSEYE) --- */}
          {isBullseye && (
            <g transform="translate(580, 225)">
              <g className={`wolf-character-group step-${animStep}`}>
                {/* Ground shadow beneath wolf paws */}
                <ellipse cx="20" cy="126" rx="42" ry="10" fill="#000000" opacity="0.6" />

                {/* 1. Large Bushy Lupine Tail */}
                <path
                  d="M 32,70 Q 72,50 68,18 Q 52,38 30,55 Z"
                  fill="#220c04"
                  stroke="#ef4444"
                  strokeWidth="2.5"
                />
                <path d="M 45,35 Q 62,30 54,48" stroke="#dc2626" strokeWidth="2" fill="none" />

                {/* 2. Muscular Digitigrade Werewolf Legs & Paws */}
                {/* Left Leg (Back) */}
                <path
                  d="M 28,75 L 42,95 L 36,118 L 48,126"
                  fill="none"
                  stroke="#1f0b04"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M 28,75 L 42,95 L 36,118 L 48,126"
                  fill="none"
                  stroke="#f5f5f4"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Right Leg (Front) */}
                <path
                  d="M 12,75 L -4,98 L 6,118 L -6,126"
                  fill="none"
                  stroke="#1f0b04"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M 12,75 L -4,98 L 6,118 L -6,126"
                  fill="none"
                  stroke="#f5f5f4"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Claws on Paws */}
                <path d="M -6,126 L -12,126 M -6,126 L -10,123 M -6,126 L -10,129" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M 48,126 L 54,126 M 48,126 L 52,123 M 48,126 L 52,129" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" />

                {/* 3. FULL MUSCULAR BEAST TORSO & CHEST FUR */}
                {/* Solid Hunched Dark Fur Body Mass */}
                <path
                  d="M -12,24 Q 28,14 36,42 Q 42,68 28,82 L 4,82 Q -16,68 -15,40 Z"
                  fill="#220c04"
                  stroke="#7f1d1d"
                  strokeWidth="2.5"
                />
                {/* Jagged Crimson & Charcoal Chest Fur Plate */}
                <path
                  d="M -8,28 Q 14,24 24,40 Q 20,62 8,76 Q -4,68 -10,50 Z"
                  fill="#3f1408"
                  stroke="#ef4444"
                  strokeWidth="1.5"
                />
                {/* Inner Fur Tufts / Rib Accents */}
                <path d="M 2,36 L 14,46 M 0,48 L 12,58 M -2,60 L 8,70" stroke="#f87171" strokeWidth="2" strokeLinecap="round" />

                {/* Predatory Arched Spine */}
                <line x1="8" y1="22" x2="24" y2="78" stroke="#f5f5f4" strokeWidth="6" strokeLinecap="round" />

                {/* 4. BEAST SHOULDERS & MUSCULAR ARMS WITH RAZOR CLAWS */}
                <polyline points="14,32 30,52 18,65" stroke="#1f0b04" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                <polyline points="14,32 30,52 18,65" stroke="#f5f5f4" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                <polyline points="0,30 -22,44 -48,38" stroke="#1f0b04" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                <polyline points="0,30 -22,44 -48,38" stroke="#f5f5f4" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                {/* Razor Claws */}
                <path d="M -48,38 L -62,30" stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round" />
                <path d="M -48,38 L -65,39" stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round" />
                <path d="M -48,38 L -60,48" stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round" />
                <circle cx="-62" cy="30" r="1.5" fill="#ffffff" />
                <circle cx="-65" cy="39" r="1.5" fill="#ffffff" />

                {/* 5. FEROCIOUS WEREWOLF HEAD & SNOUT */}
                <polygon points="-8,18 16,14 18,28 -2,32" fill="#2d1309" stroke="#ef4444" strokeWidth="1" />
                <circle cx="0" cy="10" r="18" fill="#1f0b04" stroke="#f5f5f4" strokeWidth="4" />
                <polygon points="-8,0 -18,-22 -2,-6" fill="#3f1408" stroke="#f5f5f4" strokeWidth="2" />
                <polygon points="-6,0 -14,-17 -2,-4" fill="#ef4444" />
                <polygon points="8,0 18,-22 2,-6" fill="#3f1408" stroke="#f5f5f4" strokeWidth="2" />
                <polygon points="6,0 14,-17 2,-4" fill="#ef4444" />
                <path d="M -12,10 L -34,16 L -14,24 Z" fill="#2d1309" stroke="#ef4444" strokeWidth="1.5" />
                <polygon points="-24,16 -20,24 -16,16" fill="#ffffff" />
                <polygon points="-28,16 -25,23 -22,16" fill="#ffffff" />
                <polygon points="-18,22 -15,17 -12,22" fill="#ffffff" />
                <circle cx="-5" cy="8" r="4" fill="#ff0000" filter="url(#silverGlow)" />
                <circle cx="-4" cy="7" r="1.5" fill="#ffffff" />
                <circle cx="6" cy="8" r="3" fill="#ff0000" />

                {/* Hit Impact Burst */}
                {animStep >= 3 && (
                  <g className="impact-burst-wolf" transform="translate(0, 40)">
                    <polygon
                      points="0,-22 14,-8 28,-14 16,3 30,15 9,15 2,28 -9,15 -25,18 -14,2 -28,-9 -7,-7"
                      fill="#ef4444"
                      opacity="0.95"
                    />
                    <circle cx="0" cy="0" r="20" fill="#ffffff" opacity="0.8" />
                  </g>
                )}
              </g>
            </g>
          )}

          {/* --- SCENARIO B: INNOCENT VILLAGER (BLUNDER) --- */}
          {isBlunder && (
            <g transform="translate(580, 230)">
              <g className={`villager-character-group step-${animStep}`}>
                {/* Ground shadow */}
                <ellipse cx="0" cy="125" rx="26" ry="6" fill="#000000" opacity="0.4" />

                {/* Straw Hat */}
                <path
                  d="M -32,2 Q 0,-18 32,2 Q 0,-4 -32,2 Z"
                  fill="#ca8a04"
                  stroke="#78350f"
                  strokeWidth="2.5"
                />
                <ellipse cx="0" cy="0" rx="15" ry="8" fill="#eab308" />

                {/* Head */}
                <circle cx="0" cy="10" r="16" fill="#1c1917" stroke="#f5f5f4" strokeWidth="4.5" />

                {/* Innocent Shocked Face */}
                <g className="innocent-face">
                  <circle cx="-6" cy="8" r="3.5" fill="#f5f5f4" />
                  <circle cx="-6" cy="8" r="1.5" fill="#000000" />
                  <circle cx="6" cy="8" r="3.5" fill="#f5f5f4" />
                  <circle cx="6" cy="8" r="1.5" fill="#000000" />
                  {/* O Mouth */}
                  <ellipse cx="0" cy="18" rx="3.5" ry="4.5" fill="#ef4444" />
                </g>

                {/* Peasant Rustic Vest & Shirt */}
                <path d="M -14,28 L 14,28 L 16,75 L -16,75 Z" fill="#713f12" stroke="#b45309" strokeWidth="1.5" />
                <path d="M -6,28 L 0,42 L 6,28" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1.2" />
                {/* Belt */}
                <rect x="-14" y="46" width="28" height="6" fill="#1c1917" />
                <rect x="-4" y="45" width="8" height="8" fill="#eab308" />

                {/* Torso Spine */}
                <line x1="0" y1="26" x2="0" y2="80" stroke="#f5f5f4" strokeWidth="6" strokeLinecap="round" />

                {/* Legs & Boots */}
                <polyline
                  points="0,80 -10,105 -15,125"
                  stroke="#f5f5f4"
                  strokeWidth="6"
                  strokeLinecap="round"
                  fill="none"
                />
                <rect x="-19" y="121" width="10" height="5" rx="2" fill="#334155" />
                <polyline
                  points="0,80 10,105 15,125"
                  stroke="#f5f5f4"
                  strokeWidth="6"
                  strokeLinecap="round"
                  fill="none"
                />
                <rect x="11" y="121" width="10" height="5" rx="2" fill="#334155" />

                {/* Wooden Pitchfork Tool */}
                <g className={`pitchfork-group step-${animStep}`}>
                  <line x1="20" y1="10" x2="20" y2="130" stroke="#b45309" strokeWidth="4" />
                  <path
                    d="M 12,10 L 12,-6 M 20,10 L 20,-10 M 28,10 L 28,-6 M 12,10 L 28,10"
                    stroke="#94a3b8"
                    strokeWidth="3"
                    fill="none"
                  />
                </g>

                {/* Arms */}
                <polyline
                  points="0,35 14,50 20,62"
                  stroke="#f5f5f4"
                  strokeWidth="5"
                  strokeLinecap="round"
                  fill="none"
                />
                <polyline
                  points="0,35 -14,45 -10,65"
                  stroke="#f5f5f4"
                  strokeWidth="5"
                  strokeLinecap="round"
                  fill="none"
                />

                {/* Music note before shot, shock mark after shot */}
                {animStep < 2 ? (
                  <text x="25" y="-10" fill="#fef08a" fontSize="22" fontWeight="bold">
                    ♫
                  </text>
                ) : (
                  <text x="30" y="-8" fill="#ef4444" fontSize="30" fontWeight="bold" className="shock-marks">
                    ?!
                  </text>
                )}
              </g>
            </g>
          )}

          {/* --- SCENARIO C: GUARD DEFLECTED --- */}
          {isDeflected && (
            <g transform="translate(560, 230)">
              <g className={`guard-character-group step-${animStep}`}>
                {/* Guard Stickman */}
                <circle cx="-10" cy="10" r="16" fill="#1c1917" stroke="#f5f5f4" strokeWidth="4.5" />
                <line x1="-10" y1="26" x2="-10" y2="80" stroke="#f5f5f4" strokeWidth="6" strokeLinecap="round" />
                <polyline points="-10,80 -25,105 -30,125" stroke="#f5f5f4" strokeWidth="6" fill="none" />
                <polyline points="-10,80 5,105 10,125" stroke="#f5f5f4" strokeWidth="6" fill="none" />

                {/* Giant Golden Shield */}
                <g className="guard-shield-bundle" transform="translate(-40, 24)">
                  <ellipse cx="0" cy="20" rx="26" ry="46" fill="#854d0e" stroke="#eab308" strokeWidth="4.5" />
                  <path d="M -16,8 L 0,-6 L 16,8 L 16,32 L 0,46 L -16,32 Z" fill="#ca8a04" stroke="#fef08a" strokeWidth="2.5" />
                  {animStep >= 3 && (
                    <circle cx="-12" cy="18" r="32" fill="#fef08a" opacity="0.75" filter="url(#silverGlow)" className="shield-spark-ring" />
                  )}
                </g>

                {/* Target soul hiding behind */}
                <g transform="translate(45, 10)" opacity="0.8">
                  <circle cx="0" cy="12" r="14" fill="#1c1917" stroke="#a8a29e" strokeWidth="3.5" />
                  <line x1="0" y1="26" x2="0" y2="70" stroke="#a8a29e" strokeWidth="4.5" />
                </g>
              </g>
            </g>
          )}

          {/* Drifting Mist on Foreground */}
          <g opacity="0.45">
            <ellipse cx="200" cy="370" rx="220" ry="25" fill="#94a3b8" />
            <ellipse cx="600" cy="375" rx="260" ry="30" fill="#94a3b8" />
          </g>
        </svg>

        {/* Narrative Banner (Step 4) */}
        <div className={`cutscene-narrative-card ${animStep === 4 ? "is-visible" : ""}`}>
          <div className="card-badge-row">
            {isBullseye && <span className="cutscene-badge badge-bullseye">🎯 Deadshot Execution</span>}
            {isBlunder && <span className="cutscene-badge badge-blunder">🤦‍♂️ Tragic Misfire</span>}
            {isDeflected && <span className="cutscene-badge badge-deflected">🛡️ Guardian Intervention</span>}
            <span className="cutscene-badge badge-night">Night {result?.nightNumber || 1} Ambush</span>
          </div>

          <h2 className="cutscene-headline font-display">
            {isBullseye && "The Beast Lies Slain!"}
            {isBlunder && "Tragedy in the Mists!"}
            {isDeflected && "The Shield of the Just Holds!"}
          </h2>

          <p className="cutscene-detail font-editorial">
            {isBullseye && (
              <>
                <strong className="name-hunter">{hunterName}</strong> loosed a silver slug through the fog,
                piercing the black heart of <strong className="name-wolf">{targetName} ({targetRole})</strong>!
                The wolves mourn their fallen kin.
              </>
            )}
            {isBlunder && (
              <>
                With misplaced certainty, <strong className="name-hunter">{hunterName}</strong> pulled the trigger.
                Alas! The victim was harmless villager <strong className="name-innocent">{targetName} ({targetRole})</strong>.
                The village weeps for this tragic blunder!
              </>
            )}
            {isDeflected && (
              <>
                <strong className="name-hunter">{hunterName}</strong> aimed true at <strong className="name-target">{targetName}</strong>,
                but the watchful Guard intervened just in time! The silver bullet ricocheted harmlessly into the pines.
              </>
            )}
          </p>

          <div className="cutscene-action-row">
            <button
              type="button"
              className="cutscene-btn btn-secondary"
              onClick={handleReplay}
            >
              🔄 Replay Scene
            </button>
            <button
              type="button"
              className="cutscene-btn btn-primary"
              onClick={handleDismiss}
            >
              {isReplay ? "Close Preview" : "Proceed to Dawn"}
            </button>
          </div>
        </div>

        {/* Controls: Audio Mute & Skip */}
        <div className="cutscene-top-controls">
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
