import { useState, useEffect, useRef } from "react";
import { audioService, SFX_TYPES } from "../../services/audioService.js";
import "./GuardStickmanCutscene.css";

export function GuardStickmanCutscene({
  result,
  onDismiss,
  isReplay = false,
}) {
  const [animStep, setAnimStep] = useState(0); // 0: approach/watch, 1: raise shield, 2: lunge, 3: impact, 4: resolved
  const [isMuted, setIsMuted] = useState(false);
  const timerRef = useRef([]);

  const pov = result?.pov || "GUARD"; // "GUARD" (Guardian hero POV) or "TARGET" (Protected player POV)
  const isGuardPov = pov === "GUARD";
  const outcome = result?.outcome || "DEFLECTED";
  const isDeflected = outcome === "DEFLECTED";
  const guardName = result?.guardName || "Guard";
  const targetName = result?.targetName || "Target";
  const attackerRole = result?.attackerRole || "WEREWOLF";

  const startAnimation = () => {
    timerRef.current.forEach(clearTimeout);
    timerRef.current = [];

    setAnimStep(0);

    // 0.8s: Guard steps in and raises holy aegis shield
    const t1 = setTimeout(() => {
      setAnimStep(1);
    }, 800);

    // 1.8s: Beast lunges / attack incoming
    const t2 = setTimeout(() => {
      setAnimStep(2);
      if (!isMuted && isDeflected && attackerRole === "WEREWOLF") {
        audioService.playSfx(SFX_TYPES.WOLF_HOWL);
      }
    }, 1800);

    // 2.7s: CLASH / DEFLECTION IMPACT!
    const t3 = setTimeout(() => {
      setAnimStep(3);
      if (!isMuted && isDeflected) {
        audioService.playSfx(SFX_TYPES.RICOCHET);
      }
    }, 2700);

    // 4.0s: Display Narrative Card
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
      className={`guard-cutscene-overlay ${isDeflected && animStep === 3 ? "shield-clash-flash" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Guard Shield Protection Cutscene"
    >
      <div className={`guard-stage-container ${isGuardPov ? "pov-guard" : "pov-target"}`}>
        {/* Sky Background */}
        <div className="guard-cutscene-sky">
          <div className="guard-crescent-moon" />
          <div className="guard-starfield" />
          <div className="guard-fog-layer" />
        </div>

        {/* Screen Vignette & Border Frame */}
        <div className="guard-cinematic-vignette" />
        <div className="guard-frame-border" />

        {/* Absolute SVG Stage */}
        <svg
          className="guard-svg-stage"
          viewBox="0 0 800 450"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <linearGradient id="guardGroundGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#22201d" />
              <stop offset="100%" stopColor="#0b0a09" />
            </linearGradient>

            <radialGradient id="shieldGoldGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#854d0e" stopOpacity="0" />
            </radialGradient>

            <radialGradient id="lanternGroundGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ca8a04" stopOpacity="0.45" />
              <stop offset="60%" stopColor="#a16207" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#0b0a09" stopOpacity="0" />
            </radialGradient>

            <filter id="goldShieldGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Gothic Cobblestone Ground */}
          <path
            d="M 0,360 Q 200,345 400,358 T 800,350 L 800,450 L 0,450 Z"
            fill="url(#guardGroundGrad)"
            stroke="#443725"
            strokeWidth="2"
          />

          {/* Warm lantern light cast on the ground from the cottage */}
          <ellipse cx="85" cy="375" rx="100" ry="24" fill="url(#lanternGroundGlow)" />

          {/* Cottage / Sanctuary Silhouette (Left side) */}
          <g fill="#161310" opacity="0.95">
            <rect x="20" y="210" width="130" height="150" />
            <polygon points="10,210 85,140 160,210" />
            {/* Window with warm lantern light */}
            <rect x="55" y="240" width="40" height="50" rx="4" fill="#ca8a04" opacity="0.9" filter="url(#goldShieldGlow)" />
            <line x1="75" y1="240" x2="75" y2="290" stroke="#161310" strokeWidth="3" />
            <line x1="55" y1="265" x2="95" y2="265" stroke="#161310" strokeWidth="3" />
          </g>

          {/* ========================================================= */}
          {/* SCENARIO A: GUARD POV (GUARD DEFENDS WARD)                */}
          {/* ========================================================= */}
          {isGuardPov && (
            <g transform="translate(320, 230)">
              {/* TARGET (Villager staying safe behind guard) */}
              <g transform="translate(-140, 20)">
                {/* Villager Bonnet / Hood */}
                <path d="M -16,6 Q 0,-14 16,6 L 14,24 Q 0,20 -14,24 Z" fill="#334155" stroke="#94a3b8" strokeWidth="1.5" />
                <path d="M -15,4 Q 0,-10 15,4" fill="none" stroke="#f8fafc" strokeWidth="2" />

                {/* Head */}
                <circle cx="0" cy="8" r="14" fill="#1c1917" stroke="#f5f5f4" strokeWidth="4" />

                {/* Face Expression */}
                {animStep < 3 && isDeflected ? (
                  <g>
                    <circle cx="-5" cy="8" r="2.5" fill="#f8fafc" />
                    <circle cx="5" cy="8" r="2.5" fill="#f8fafc" />
                    <ellipse cx="0" cy="15" rx="2.5" ry="4" fill="#ef4444" />
                    <text x="16" y="-6" fill="#ef4444" fontSize="18" fontWeight="bold">!</text>
                  </g>
                ) : (
                  <g>
                    <path d="M -6,8 Q -3,5 0,8 M 0,8 Q 3,5 6,8" stroke="#f8fafc" strokeWidth="2" fill="none" />
                    <path d="M -3,14 Q 0,18 3,14" stroke="#f8fafc" strokeWidth="1.8" fill="none" />
                    <text x="16" y="-6" fill="#86efac" fontSize="18" fontWeight="bold">♥</text>
                  </g>
                )}

                {/* Medieval Villager Dress & Apron */}
                <path d="M -12,24 L 12,24 L 16,75 L -16,75 Z" fill="#475569" stroke="#94a3b8" strokeWidth="1.5" />
                <rect x="-14" y="42" width="28" height="5" fill="#1e293b" />

                {/* Body & Spine */}
                <line x1="0" y1="22" x2="0" y2="75" stroke="#f5f5f4" strokeWidth="5" strokeLinecap="round" />

                {/* Legs */}
                <polyline points="-8,75 -12,100 -15,120" stroke="#f5f5f4" strokeWidth="5" fill="none" />
                <polyline points="8,75 12,100 15,120" stroke="#f5f5f4" strokeWidth="5" fill="none" />

                {/* Hands in prayer / shelter */}
                <polyline points="0,32 -14,42 -4,34" stroke="#f5f5f4" strokeWidth="4" strokeLinecap="round" fill="none" />
                <polyline points="0,32 14,42 4,34" stroke="#f5f5f4" strokeWidth="4" strokeLinecap="round" fill="none" />

                {/* Target Name Badge */}
                <text x="0" y="-18" textAnchor="middle" fill="#f8fafc" fontSize="13" fontWeight="bold">
                  {targetName}
                </text>
              </g>

              {/* THE GUARD HERO STICKMAN */}
              <g className={`guard-char-body step-${animStep}`}>
                {/* Legs in wide defender battle stance */}
                <polyline
                  points="0,80 -25,105 -35,125"
                  stroke="#f5f5f4"
                  strokeWidth="6"
                  strokeLinecap="round"
                  fill="none"
                />
                <polyline
                  points="0,80 25,105 35,125"
                  stroke="#f5f5f4"
                  strokeWidth="6"
                  strokeLinecap="round"
                  fill="none"
                />

                {/* Torso & Armor Plate */}
                <line x1="0" y1="25" x2="0" y2="80" stroke="#f5f5f4" strokeWidth="6.5" strokeLinecap="round" />
                {/* Chest Armor Crest */}
                <path d="M -12,32 L 0,22 L 12,32 L 8,56 L 0,64 L -8,56 Z" fill="#c6a66b" opacity="0.9" />

                {/* Head & Knight Helmet with Golden Plume */}
                <circle cx="0" cy="8" r="16" fill="#292524" stroke="#f5f5f4" strokeWidth="4.5" />
                {/* Steel Visor T-slit */}
                <path d="M -10,8 L 10,8 M 0,5 L 0,14" stroke="#fef08a" strokeWidth="2.5" />
                {/* Golden Knight Plume */}
                <path d="M -4,-8 Q 15,-28 28,-22 Q 18,-12 6,-6 Z" fill="#eab308" />

                {/* Giant Golden Kite Shield (Right Hand / In Front) */}
                <g className={`guard-shield-entity step-${animStep}`} transform="translate(35, 12)">
                  <ellipse cx="0" cy="30" rx="30" ry="54" fill="#78350f" stroke="#eab308" strokeWidth="5" />
                  <ellipse cx="0" cy="30" rx="22" ry="44" fill="#a16207" stroke="#fef08a" strokeWidth="2.5" />
                  {/* Lion Crest on Shield */}
                  <polygon points="0,10 10,22 8,38 0,44 -8,38 -10,22" fill="#fef08a" />

                  {/* Holy Shield Barrier Pulse */}
                  {animStep >= 1 && (
                    <circle
                      cx="0"
                      cy="30"
                      r="65"
                      fill="url(#shieldGoldGlow)"
                      opacity={animStep === 3 ? "0.85" : "0.35"}
                      filter="url(#goldShieldGlow)"
                      className="shield-radiance"
                    />
                  )}
                </g>

                {/* Arms holding shield and sword */}
                <polyline points="0,35 25,38 42,42" stroke="#f5f5f4" strokeWidth="5" strokeLinecap="round" fill="none" />
                <polyline points="0,35 -20,45 -25,65" stroke="#f5f5f4" strokeWidth="5" strokeLinecap="round" fill="none" />
                {/* Sword at hip */}
                <line x1="-25" y1="45" x2="-35" y2="85" stroke="#e2e8f0" strokeWidth="4" />
                <line x1="-20" y1="48" x2="-30" y2="48" stroke="#c6a66b" strokeWidth="3" />
              </g>

              {/* ATTACKING WEREWOLF (FULL MENACING BEAST) */}
              {isDeflected && (
                <g className={`incoming-attacker step-${animStep}`}>
                  {attackerRole === "WEREWOLF" ? (
                    <g className="werewolf-beast-group" transform="translate(20, 0)">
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

                      {/* Predatory Arched Spine (Bone Stickman Heritage) */}
                      <line x1="8" y1="22" x2="24" y2="78" stroke="#f5f5f4" strokeWidth="6" strokeLinecap="round" />

                      {/* 4. BEAST SHOULDERS & MUSCULAR ARMS WITH RAZOR CLAWS */}
                      {/* Back Arm */}
                      <polyline points="14,32 30,52 18,65" stroke="#1f0b04" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                      <polyline points="14,32 30,52 18,65" stroke="#f5f5f4" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                      {/* Front Arm (Lashing forward with lethal reach) */}
                      <polyline points="0,30 -22,44 -48,38" stroke="#1f0b04" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                      <polyline points="0,30 -22,44 -48,38" stroke="#f5f5f4" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                      {/* 3 Wicked Razor Claws */}
                      <path d="M -48,38 L -62,30" stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round" />
                      <path d="M -48,38 L -65,39" stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round" />
                      <path d="M -48,38 L -60,48" stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round" />
                      {/* White glint on claw tips */}
                      <circle cx="-62" cy="30" r="1.5" fill="#ffffff" />
                      <circle cx="-65" cy="39" r="1.5" fill="#ffffff" />

                      {/* 5. FEROCIOUS WEREWOLF HEAD & SNOUT */}
                      {/* Neck Fur Ruff bridging Head to Shoulders */}
                      <polygon points="-8,18 16,14 18,28 -2,32" fill="#2d1309" stroke="#ef4444" strokeWidth="1" />

                      {/* Head Circle */}
                      <circle cx="0" cy="10" r="18" fill="#1f0b04" stroke="#f5f5f4" strokeWidth="4" />

                      {/* Pointy Wolf Ears with Crimson Inner Fur */}
                      <polygon points="-8,0 -18,-22 -2,-6" fill="#3f1408" stroke="#f5f5f4" strokeWidth="2" />
                      <polygon points="-6,0 -14,-17 -2,-4" fill="#ef4444" />
                      <polygon points="8,0 18,-22 2,-6" fill="#3f1408" stroke="#f5f5f4" strokeWidth="2" />
                      <polygon points="6,0 14,-17 2,-4" fill="#ef4444" />

                      {/* Snarling Snout with Sharp Fangs */}
                      <path d="M -12,10 L -34,16 L -14,24 Z" fill="#2d1309" stroke="#ef4444" strokeWidth="1.5" />
                      {/* Upper & Lower Fangs */}
                      <polygon points="-24,16 -20,24 -16,16" fill="#ffffff" />
                      <polygon points="-28,16 -25,23 -22,16" fill="#ffffff" />
                      <polygon points="-18,22 -15,17 -12,22" fill="#ffffff" />

                      {/* Glowing Fiery Red Eyes */}
                      <circle cx="-5" cy="8" r="4" fill="#ff0000" filter="url(#goldShieldGlow)" />
                      <circle cx="-4" cy="7" r="1.5" fill="#ffffff" />
                      <circle cx="6" cy="8" r="3" fill="#ff0000" />
                    </g>
                  ) : (
                    /* Hunter Silver Bullet Attack */
                    <g className="attacker-silver-slug">
                      <line x1="40" y1="22" x2="-30" y2="22" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" />
                      <circle cx="-30" cy="22" r="6" fill="#fef08a" />
                    </g>
                  )}
                </g>
              )}

              {/* Spark Impact Burst at Clash Point */}
              {animStep >= 3 && isDeflected && (
                <g transform="translate(85, 42)">
                  <polygon
                    points="0,-24 16,-8 32,-16 18,3 34,16 10,16 2,32 -10,16 -28,20 -16,2 -32,-10 -8,-8"
                    fill="#fef08a"
                    filter="url(#goldShieldGlow)"
                    className="clash-sparks"
                  />
                  <circle cx="0" cy="0" r="24" fill="#ffffff" opacity="0.8" />
                </g>
              )}
            </g>
          )}

          {/* ========================================================= */}
          {/* SCENARIO B: TARGET POV (RESCUED IN THE NICK OF TIME)      */}
          {/* ========================================================= */}
          {!isGuardPov && (
            <g transform="translate(320, 230)">
              {/* TARGET (YOU) IN FRONT */}
              <g className={`rescued-target step-${animStep}`} transform="translate(-50, 20)">
                {/* Villager Bonnet / Hood */}
                <path d="M -16,6 Q 0,-14 16,6 L 14,24 Q 0,20 -14,24 Z" fill="#334155" stroke="#94a3b8" strokeWidth="1.5" />
                <path d="M -15,4 Q 0,-10 15,4" fill="none" stroke="#f8fafc" strokeWidth="2" />

                {/* Head */}
                <circle cx="0" cy="8" r="16" fill="#1c1917" stroke="#f5f5f4" strokeWidth="4.5" />

                {/* Terrified / Relieved Eyes */}
                {animStep < 3 ? (
                  <g>
                    <circle cx="-5" cy="8" r="3.5" fill="#f5f5f4" />
                    <circle cx="-5" cy="8" r="1.5" fill="#000000" />
                    <circle cx="5" cy="8" r="3.5" fill="#f5f5f4" />
                    <circle cx="5" cy="8" r="1.5" fill="#000000" />
                    <ellipse cx="0" cy="18" rx="3.5" ry="4.5" fill="#ef4444" />
                    <text x="22" y="-12" fill="#ef4444" fontSize="22" fontWeight="bold">!</text>
                  </g>
                ) : (
                  <g>
                    <path d="M -8,8 Q -5,4 -2,8 M 2,8 Q 5,4 8,8" stroke="#f5f5f4" strokeWidth="2.5" fill="none" />
                    <path d="M -4,16 Q 0,20 4,16" stroke="#f5f5f4" strokeWidth="2.5" fill="none" />
                    <text x="22" y="-12" fill="#86efac" fontSize="20" fontWeight="bold">♥</text>
                  </g>
                )}

                {/* Medieval Dress */}
                <path d="M -14,26 L 14,26 L 18,80 L -18,80 Z" fill="#475569" stroke="#94a3b8" strokeWidth="1.5" />
                <rect x="-16" y="46" width="32" height="6" fill="#1e293b" />

                {/* Body & Spine */}
                <line x1="0" y1="24" x2="0" y2="75" stroke="#f5f5f4" strokeWidth="6" strokeLinecap="round" />
                <polyline points="-8,75 -15,100 -20,125" stroke="#f5f5f4" strokeWidth="6" fill="none" />
                <polyline points="8,75 15,100 20,125" stroke="#f5f5f4" strokeWidth="6" fill="none" />

                {/* Cowering arms */}
                <polyline points="0,32 -18,22 -12,8" stroke="#f5f5f4" strokeWidth="5" fill="none" />
                <polyline points="0,32 18,22 12,8" stroke="#f5f5f4" strokeWidth="5" fill="none" />

                {/* Name Badge */}
                <text x="0" y="-18" textAnchor="middle" fill="#f8fafc" fontSize="13" fontWeight="bold">
                  {targetName} (You)
                </text>
              </g>

              {/* GUARD CHARGING IN TO INTERCEPT */}
              <g className={`guard-savior-intercept step-${animStep}`} transform="translate(60, 10)">
                <circle cx="0" cy="8" r="16" fill="#292524" stroke="#f5f5f4" strokeWidth="4.5" />
                <path d="M -10,8 L 10,8 M 0,5 L 0,14" stroke="#fef08a" strokeWidth="2.5" />
                <path d="M -4,-8 Q 15,-28 28,-22 Q 18,-12 6,-6 Z" fill="#eab308" />
                <line x1="0" y1="24" x2="0" y2="78" stroke="#f5f5f4" strokeWidth="6" strokeLinecap="round" />
                <polyline points="0,78 -20,105 -28,125" stroke="#f5f5f4" strokeWidth="6" fill="none" />
                <polyline points="0,78 20,105 28,125" stroke="#f5f5f4" strokeWidth="6" fill="none" />

                {/* Shield in Defender Pose */}
                <g transform="translate(30, 8)">
                  <ellipse cx="0" cy="30" rx="32" ry="56" fill="#78350f" stroke="#eab308" strokeWidth="5" />
                  <ellipse cx="0" cy="30" rx="24" ry="46" fill="#a16207" stroke="#fef08a" strokeWidth="2.5" />
                  <polygon points="0,10 10,22 8,38 0,44 -8,38 -10,22" fill="#fef08a" />
                  {animStep >= 2 && (
                    <circle cx="0" cy="30" r="65" fill="url(#shieldGoldGlow)" opacity="0.75" filter="url(#goldShieldGlow)" />
                  )}
                </g>

                <text x="0" y="-18" textAnchor="middle" fill="#fde047" fontSize="13" fontWeight="bold">
                  {guardName}
                </text>
              </g>

              {/* ATTACKING WEREWOLF (BEAST REPELLED BACKWARD) */}
              {isDeflected && (
                <g className={`repelled-attacker step-${animStep}`} transform="translate(180, 0)">
                  <g className="werewolf-beast-group">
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
                    {/* Back Arm */}
                    <polyline points="14,32 30,52 18,65" stroke="#1f0b04" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    <polyline points="14,32 30,52 18,65" stroke="#f5f5f4" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    {/* Front Arm */}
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
                    <circle cx="-5" cy="8" r="4" fill="#ff0000" filter="url(#goldShieldGlow)" />
                    <circle cx="-4" cy="7" r="1.5" fill="#ffffff" />
                    <circle cx="6" cy="8" r="3" fill="#ff0000" />
                  </g>
                </g>
              )}

              {/* Clash sparks */}
              {animStep >= 3 && isDeflected && (
                <g transform="translate(100, 38)">
                  <polygon
                    points="0,-24 16,-8 32,-16 18,3 34,16 10,16 2,32 -10,16 -28,20 -16,2 -32,-10 -8,-8"
                    fill="#fef08a"
                    filter="url(#goldShieldGlow)"
                    className="clash-sparks"
                  />
                </g>
              )}
            </g>
          )}
        </svg>

        {/* Narrative Card (Step 4) */}
        <div className={`guard-narrative-card ${animStep === 4 ? "is-visible" : ""}`}>
          <div className="card-badge-row">
            <span className="guard-badge badge-role">🛡️ Guard Protection</span>
            <span className={`guard-badge ${isDeflected ? "badge-success" : "badge-patrol"}`}>
              {isDeflected ? "⚔️ Clashed & Deflected" : "🌙 Silent Vigil"}
            </span>
          </div>

          <h2 className="guard-headline font-display">
            {isGuardPov
              ? (isDeflected
                ? `You Saved ${targetName} From Murder!`
                : `You Watched Over ${targetName} In Peace.`)
              : (isDeflected
                ? `The Guard Intercepted The Beast For You!`
                : `A Guardian Watched Over Your Quarters.`)}
          </h2>

          <p className="guard-detail font-editorial">
            {isGuardPov
              ? (isDeflected
                ? `Under the pale moon, a ${attackerRole === "WEREWOLF" ? "bloodthirsty Werewolf" : "rogue Hunter bullet"} lunged for ${targetName}. You raised your sacred golden aegis just in time, shattering their violent assault!`
                : `You stood steadfast vigil outside ${targetName}'s quarters. The night was cold and silent; no fiends dared approach your post.`)
              : (isDeflected
                ? `Death was inches from your throat as a terrifying ${attackerRole === "WEREWOLF" ? "Werewolf" : "attack"} tore through the dark. Just then, ${guardName} leapt in front of you with a radiant shield, deflecting the fatal blow!`
                : `You slept in safety as the village Guard watched over your house from the shadows. You awoke untroubled.`)}
          </p>

          <div className="guard-action-row">
            <button
              type="button"
              className="guard-btn btn-secondary gothic-btn gothic-btn-outline"
              onClick={handleReplay}
            >
              🔄 Replay Scene
            </button>
            <button
              type="button"
              className="guard-btn btn-primary gothic-btn gothic-btn-gold"
              onClick={handleDismiss}
            >
              {isReplay ? "Close Preview" : "Acknowledge & Continue ➔"}
            </button>
          </div>
        </div>

        {/* Top Controls */}
        <div className="guard-cutscene-header">
          <button
            type="button"
            className="guard-icon-btn"
            onClick={() => setIsMuted((prev) => !prev)}
            title={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? "🔇" : "🔊"}
          </button>
          <button
            type="button"
            className="guard-skip-btn font-display"
            onClick={handleSkip}
          >
            Skip ⏭
          </button>
        </div>
      </div>
    </div>
  );
}
