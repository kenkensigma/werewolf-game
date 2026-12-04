import { useState, useEffect, useRef } from "react";
import { audioService, SFX_TYPES } from "../../services/audioService.js";
import "./WerewolfVictoryCutscene.css";

export function WerewolfVictoryCutscene({
  result,
  onDismiss,
  isReplay = false,
}) {
  const [animStep, setAnimStep] = useState(0); // 0: stalk on altar, 1: rise & flex claws, 2: primal blood howl, 3: pack chorus & storm, 4: narrative resolved
  const [isMuted, setIsMuted] = useState(false);
  const timerRef = useRef([]);

  const isWerewolfPov = result?.isWerewolfPov !== false;
  const winner = result?.winner || "WEREWOLF";
  const alphaPlayerName = result?.alphaPlayerName || result?.playerName || "The Alpha Werewolf";
  const winReason = result?.winReason || "The Werewolf Pack has eliminated or outnumbered all village defenders.";

  const startAnimation = () => {
    timerRef.current.forEach(clearTimeout);
    timerRef.current = [];

    setAnimStep(0);

    // 0.2s: Ominous night ambience
    if (!isMuted) {
      audioService.playSfx(SFX_TYPES.NIGHT_FALLS);
    }

    // 1.2s: Alpha wolf rises atop the ruined altar, pack creeps forward
    const t1 = setTimeout(() => {
      setAnimStep(1);
    }, 1200);

    // 2.3s: Head snaps back toward the Blood Moon, unleashing the devastating Howl
    const t2 = setTimeout(() => {
      setAnimStep(2);
      if (!isMuted) {
        audioService.playSfx(SFX_TYPES.WOLF_HOWL);
      }
    }, 2300);

    // 3.4s: Crimson thunder strikes and pack joins the blood chorus
    const t3 = setTimeout(() => {
      setAnimStep(3);
      if (!isMuted) {
        audioService.playSfx(SFX_TYPES.THUNDER);
      }
    }, 3400);

    // 4.6s: Narrative card slides in
    const t4 = setTimeout(() => {
      setAnimStep(4);
    }, 4600);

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
      className={`werewolf-cutscene-overlay ${animStep === 2 || animStep === 3 ? "blood-flash-active" : ""} ${isWerewolfPov ? "pov-werewolf-win" : "pov-village-lose"}`}
      role="dialog"
      aria-modal="true"
      aria-label="Werewolf Pack Victory Cutscene"
    >
      <div className={`werewolf-stage-container step-${animStep}`}>
        {/* Atmospheric Blood Moon Sky */}
        <div className="werewolf-cutscene-sky">
          <div className="blood-moon" />
          <div className="blood-moon-aura" />
          <div className="blood-fog blood-fog-1" />
          <div className="blood-fog blood-fog-2" />
          <div className="blood-spores" />
        </div>

        {/* Screen Vignette & Frame */}
        <div className="werewolf-cinematic-vignette" />
        <div className="werewolf-frame-border" />

        {/* SVG Stage */}
        <svg
          className="werewolf-svg-stage"
          viewBox="0 0 800 450"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <linearGradient id="bloodMoonGrad" x1="20%" y1="20%" x2="80%" y2="80%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
              <stop offset="25%" stopColor="#f87171" />
              <stop offset="60%" stopColor="#dc2626" />
              <stop offset="100%" stopColor="#7f1d1d" />
            </linearGradient>

            <linearGradient id="bloodBeamGrad" x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#dc2626" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#7f1d1d" stopOpacity="0.0" />
            </linearGradient>

            <filter id="bloodGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="8" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <filter id="crimsonShockGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* ============================================================== */}
          {/* BACKGROUND: RUINED VILLAGE & MOONLIGHT BEAMS                   */}
          {/* ============================================================== */}
          {/* Blood Moon in SVG */}
          <circle cx="620" cy="85" r="54" fill="url(#bloodMoonGrad)" filter="url(#bloodGlow)" />
          {/* Moon Craters */}
          <circle cx="600" cy="75" r="9" fill="#991b1b" opacity="0.4" />
          <circle cx="635" cy="95" r="14" fill="#7f1d1d" opacity="0.35" />
          <circle cx="615" cy="112" r="7" fill="#991b1b" opacity="0.45" />

          {/* Blood Moon Light Beams */}
          <polygon points="620,85 200,450 480,450" fill="url(#bloodBeamGrad)" />
          <polygon points="620,85 450,450 780,450" fill="url(#bloodBeamGrad)" />

          {/* Ruined Village Skyline Silhouette */}
          <g fill="#0c0707" opacity="0.95">
            {/* Distant Spire / Broken Bell Tower */}
            <polygon points="120,360 145,180 170,360" />
            <line x1="145" y1="180" x2="145" y2="155" stroke="#ef4444" strokeWidth="2.5" />
            {/* Broken bell */}
            <path d="M 140,210 Q 145,200 150,210 Z" fill="#991b1b" />

            {/* Ruined house left */}
            <polygon points="10,360 60,250 110,360" />
            <rect x="25" y="270" width="70" height="90" />

            {/* Shattered roof right */}
            <polygon points="680,360 740,230 800,360" />
            <rect x="690" y="260" width="85" height="100" />
            <polygon points="560,360 610,265 660,360" />
          </g>

          {/* Desolate Ground Profile */}
          <path
            d="M 0,355 Q 220,345 400,352 T 800,350 L 800,450 L 0,450 Z"
            fill="#120808"
            stroke="#450a0a"
            strokeWidth="3"
          />

          {/* Broken relics on ground (dropped guard shield & broken arrows) */}
          <g transform="translate(140, 362)">
            {/* Cracked shield */}
            <ellipse cx="0" cy="0" rx="20" ry="10" fill="#78350f" stroke="#eab308" strokeWidth="1.8" transform="rotate(-15)" />
            <line x1="-12" y1="-5" x2="12" y2="5" stroke="#000000" strokeWidth="2" />
            {/* Broken sword blade */}
            <line x1="28" y1="-8" x2="52" y2="2" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
            <line x1="28" y1="-4" x2="32" y2="-12" stroke="#c6a66b" strokeWidth="2.5" />
          </g>

          {/* Extinguished Torch with rising smoke */}
          <g transform="translate(670, 350)">
            <line x1="0" y1="0" x2="8" y2="-25" stroke="#451a03" strokeWidth="4" strokeLinecap="round" />
            <rect x="4" y="-32" width="8" height="8" rx="2" fill="#7f1d1d" />
            <path d="M 8,-32 Q 12,-45 8,-58 T 14,-75" stroke="#6b7280" strokeWidth="2" fill="none" opacity="0.6" />
          </g>

          {/* ============================================================== */}
          {/* CENTRAL ROCKY SANCTUARY OUTPOST / RUINED ALTAR (x=400, y=240)   */}
          {/* ============================================================== */}
          <g id="stone-altar" transform="translate(400, 260)">
            {/* Layered Craggy Boulders */}
            <polygon points="-110,95 -80,50 90,48 120,95" fill="#1f1111" stroke="#3b0f0f" strokeWidth="2" />
            <polygon points="-85,55 -50,15 60,12 95,55" fill="#291414" stroke="#4c1212" strokeWidth="2" />
            <polygon points="-55,18 -25,-15 35,-15 65,18" fill="#361a1a" stroke="#5f1717" strokeWidth="2.5" />

            {/* Runes glowing red on the altar */}
            <path d="M -15,5 L 0,-8 L 15,5 M 0,-8 L 0,12" stroke="#ef4444" strokeWidth="2.5" fill="none" filter="url(#crimsonShockGlow)" opacity="0.85" />
          </g>

          {/* ============================================================== */}
          {/* FLANK PACK WEREWOLF: BETA WOLF (LEFT SIDE: x=210, y=245)       */}
          {/* ============================================================== */}
          <g className={`pack-wolf-beta step-${animStep}`} transform="translate(210, 245)">
            {/* Ground shadow */}
            <ellipse cx="0" cy="112" rx="30" ry="7" fill="#000000" opacity="0.65" />

            {/* Bushy Wolf Tail */}
            <path d="M -22,65 Q -55,50 -48,25 Q -36,42 -16,60 Z" fill="#240c06" stroke="#b91c1c" strokeWidth="2" />

            {/* Digitigrade Legs */}
            <polyline points="-12,70 -26,92 -20,110" stroke="#1f0b04" strokeWidth="8" strokeLinecap="round" fill="none" />
            <polyline points="-12,70 -26,92 -20,110" stroke="#f5f5f4" strokeWidth="4" strokeLinecap="round" fill="none" />
            <polyline points="4,70 18,92 24,110" stroke="#1f0b04" strokeWidth="8" strokeLinecap="round" fill="none" />
            <polyline points="4,70 18,92 24,110" stroke="#f5f5f4" strokeWidth="4" strokeLinecap="round" fill="none" />

            {/* Torso & Fur Mass */}
            <path d="M -14,25 Q 16,18 20,45 Q 22,70 8,78 L -8,78 Q -20,68 -18,40 Z" fill="#240c06" stroke="#b91c1c" strokeWidth="2" />
            <line x1="0" y1="20" x2="4" y2="75" stroke="#f5f5f4" strokeWidth="5" strokeLinecap="round" />

            {/* Arms with Claws extended */}
            <polyline points="0,35 -24,45 -18,62" stroke="#f5f5f4" strokeWidth="4" strokeLinecap="round" fill="none" />
            <polyline points="0,35 24,42 36,35" stroke="#f5f5f4" strokeWidth="4" strokeLinecap="round" fill="none" />
            {/* Claws */}
            <line x1="36" y1="35" x2="44" y2="33" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
            <line x1="36" y1="37" x2="44" y2="37" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />

            {/* Head & Pointy Ears */}
            <circle cx="2" cy="10" r="14" fill="#1f0b04" stroke="#f5f5f4" strokeWidth="3" />
            <polygon points="-6,-2 -14,-16 -1,-5" fill="#3f1408" stroke="#f5f5f4" strokeWidth="1.5" />
            <polygon points="4,-4 12,-18 10,-2" fill="#3f1408" stroke="#f5f5f4" strokeWidth="1.5" />
            {/* Snout */}
            <path d="M 12,8 L 26,12 L 14,18 Z" fill="#220c04" stroke="#dc2626" strokeWidth="1" />
            {/* Glowing Eye */}
            <circle cx="8" cy="8" r="3" fill="#ff0000" filter="url(#bloodGlow)" />

            {/* Howling sound wave for beta (Step 3) */}
            {animStep >= 3 && (
              <path d="M 28,10 Q 40,4 38,-4" stroke="#f87171" strokeWidth="2" fill="none" className="beta-howl-wave" />
            )}
          </g>

          {/* ============================================================== */}
          {/* FLANK PACK WEREWOLF: DELTA WOLF ON ROOF (RIGHT: x=580, y=250)  */}
          {/* ============================================================== */}
          <g className={`pack-wolf-delta step-${animStep}`} transform="translate(590, 255)">
            <ellipse cx="0" cy="98" rx="26" ry="6" fill="#000000" opacity="0.6" />

            {/* Tail */}
            <path d="M 18,50 Q 45,40 40,15 Q 30,30 12,45 Z" fill="#240c06" stroke="#b91c1c" strokeWidth="1.8" />

            {/* Crouch legs */}
            <polyline points="-10,55 -20,75 -12,96" stroke="#f5f5f4" strokeWidth="4" strokeLinecap="round" fill="none" />
            <polyline points="10,55 22,75 16,96" stroke="#f5f5f4" strokeWidth="4" strokeLinecap="round" fill="none" />

            {/* Torso */}
            <path d="M -12,18 Q 12,12 16,38 Q 18,60 5,66 L -8,66 Q -16,56 -14,30 Z" fill="#240c06" stroke="#b91c1c" strokeWidth="2" />
            <line x1="0" y1="16" x2="2" y2="64" stroke="#f5f5f4" strokeWidth="4.5" strokeLinecap="round" />

            {/* Claws gripping rock */}
            <polyline points="0,28 -20,38 -15,55" stroke="#f5f5f4" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <polyline points="0,28 18,36 14,55" stroke="#f5f5f4" strokeWidth="3.5" strokeLinecap="round" fill="none" />

            {/* Head looking toward moon */}
            <circle cx="0" cy="5" r="13" fill="#1f0b04" stroke="#f5f5f4" strokeWidth="3" />
            <polygon points="-4,-6 -10,-20 0,-10" fill="#3f1408" stroke="#f5f5f4" strokeWidth="1.5" />
            <polygon points="4,-7 12,-20 6,-8" fill="#3f1408" stroke="#f5f5f4" strokeWidth="1.5" />
            <circle cx="4" cy="4" r="2.8" fill="#ff0000" filter="url(#bloodGlow)" />
          </g>

          {/* ============================================================== */}
          {/* THE ALPHA WEREWOLF LEADER (CENTER STAGE: x=400, y=245)         */}
          {/* ============================================================== */}
          <g
            className={`alpha-wolf-leader step-${animStep}`}
            transform="translate(400, 245)"
          >
            {/* Ground shadow on top of altar */}
            <ellipse cx="0" cy="0" rx="38" ry="9" fill="#000000" opacity="0.8" />

            {/* Massive Beast Tail */}
            <path
              d="M 28,-35 Q 65,-55 58,-90 Q 42,-65 18,-45 Z"
              fill="#220c04"
              stroke="#ef4444"
              strokeWidth="2.8"
            />

            {/* Muscular Digitigrade Legs */}
            <polyline points="-16,-30 -32,-8 -22,0" stroke="#1f0b04" strokeWidth="9" strokeLinecap="round" fill="none" />
            <polyline points="-16,-30 -32,-8 -22,0" stroke="#f5f5f4" strokeWidth="5" strokeLinecap="round" fill="none" />
            <polyline points="14,-30 32,-8 22,0" stroke="#1f0b04" strokeWidth="9" strokeLinecap="round" fill="none" />
            <polyline points="14,-30 32,-8 22,0" stroke="#f5f5f4" strokeWidth="5" strokeLinecap="round" fill="none" />
            {/* Claws digging into rock */}
            <polyline points="-26,0 -20,2 -16,0" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" fill="none" />
            <polyline points="18,0 24,2 28,0" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" fill="none" />

            {/* Heavy Muscular Chest & Torso */}
            <path
              d="M -18,-95 Q 24,-105 32,-65 Q 36,-35 18,-25 L -8,-25 Q -24,-35 -22,-65 Z"
              fill="#220c04"
              stroke="#dc2626"
              strokeWidth="3"
            />
            {/* Fur chest plate */}
            <path
              d="M -12,-90 Q 14,-94 22,-75 Q 16,-50 4,-38 Q -6,-46 -12,-65 Z"
              fill="#3f1408"
              stroke="#ef4444"
              strokeWidth="1.8"
            />
            {/* Spine backbone */}
            <line x1="0" y1="-100" x2="6" y2="-26" stroke="#f5f5f4" strokeWidth="6" strokeLinecap="round" />

            {/* Claws & Arms based on Step */}
            {animStep < 2 ? (
              /* Ready stance / flex */
              <g className="alpha-arms-flex">
                <polyline points="-4,-85 -35,-65 -28,-40" stroke="#1f0b04" strokeWidth="8" strokeLinecap="round" fill="none" />
                <polyline points="-4,-85 -35,-65 -28,-40" stroke="#f5f5f4" strokeWidth="4.5" strokeLinecap="round" fill="none" />
                <polyline points="14,-85 45,-65 38,-40" stroke="#1f0b04" strokeWidth="8" strokeLinecap="round" fill="none" />
                <polyline points="14,-85 45,-65 38,-40" stroke="#f5f5f4" strokeWidth="4.5" strokeLinecap="round" fill="none" />
                {/* Sharp razor claws */}
                <line x1="-28" y1="-40" x2="-35" y2="-32" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
                <line x1="38" y1="-40" x2="45" y2="-32" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
              </g>
            ) : (
              /* Mighty Roar / Claws raised to Blood Moon */
              <g className="alpha-arms-howl">
                <polyline points="-4,-85 -32,-115 -20,-135" stroke="#1f0b04" strokeWidth="8" strokeLinecap="round" fill="none" />
                <polyline points="-4,-85 -32,-115 -20,-135" stroke="#f5f5f4" strokeWidth="4.5" strokeLinecap="round" fill="none" />
                <polyline points="14,-85 40,-118 32,-138" stroke="#1f0b04" strokeWidth="8" strokeLinecap="round" fill="none" />
                <polyline points="14,-85 40,-118 32,-138" stroke="#f5f5f4" strokeWidth="4.5" strokeLinecap="round" fill="none" />
                {/* Claws reaching for sky */}
                <line x1="-20" y1="-135" x2="-22" y2="-146" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
                <line x1="-20" y1="-135" x2="-16" y2="-145" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
                <line x1="32" y1="-138" x2="30" y2="-149" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
                <line x1="32" y1="-138" x2="36" y2="-148" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
              </g>
            )}

            {/* Head & Jaws */}
            {animStep < 2 ? (
              /* Looking forward menacingly */
              <g className="alpha-head-stalk">
                <circle cx="2" cy="-115" r="18" fill="#1f0b04" stroke="#f5f5f4" strokeWidth="4" />
                {/* Pointed Wolf Ears */}
                <polygon points="-8,-128 -18,-148 -2,-132" fill="#3f1408" stroke="#f5f5f4" strokeWidth="2" />
                <polygon points="6,-128 16,-148 2,-132" fill="#3f1408" stroke="#f5f5f4" strokeWidth="2" />
                {/* Snout */}
                <path d="M -12,-110 L -30,-104 L -12,-98 Z" fill="#2d1309" stroke="#ef4444" strokeWidth="1.5" />
                {/* Fangs */}
                <polygon points="-22,-104 -18,-98 -15,-104" fill="#ffffff" />
                <polygon points="-26,-104 -22,-98 -19,-104" fill="#ffffff" />
                {/* Burning Crimson Eye */}
                <circle cx="-6" cy="-116" r="4.5" fill="#ff0000" filter="url(#bloodGlow)" />
                <circle cx="-6" cy="-116" r="1.8" fill="#ffffff" />
              </g>
            ) : (
              /* Head tilted back howling towards the Blood Moon */
              <g className="alpha-head-howl" transform="rotate(-35, 2, -115)">
                <circle cx="2" cy="-115" r="18" fill="#1f0b04" stroke="#f5f5f4" strokeWidth="4" />
                {/* Ears swept back in howl */}
                <polygon points="-12,-124 -26,-136 -6,-128" fill="#3f1408" stroke="#f5f5f4" strokeWidth="2" />
                <polygon points="2,-128 10,-142 8,-126" fill="#3f1408" stroke="#f5f5f4" strokeWidth="2" />
                {/* Wide Open Jaws */}
                <path d="M -10,-118 L -32,-124 L -16,-108 Z" fill="#220c04" stroke="#dc2626" strokeWidth="1.5" />
                <path d="M -10,-108 L -32,-98 L -14,-102 Z" fill="#220c04" stroke="#dc2626" strokeWidth="1.5" />
                {/* Sharp Fangs inside throat */}
                <polygon points="-26,-124 -22,-116 -18,-122" fill="#ffffff" />
                <polygon points="-26,-98 -22,-104 -18,-100" fill="#ffffff" />
                {/* Glowing Howling Throat Void */}
                <ellipse cx="-20" cy="-111" rx="7" ry="5" fill="#ff0000" filter="url(#bloodGlow)" />
                {/* Blazing Red Eye */}
                <circle cx="-2" cy="-118" r="4.5" fill="#ff0000" filter="url(#bloodGlow)" />
              </g>
            )}

            {/* Sonic Howl Shockwaves (Step 2+) */}
            {animStep >= 2 && (
              <g transform="translate(15, -135)" filter="url(#crimsonShockGlow)">
                <ellipse cx="0" cy="0" rx="35" ry="50" fill="none" stroke="#ef4444" strokeWidth="3.5" className="howl-wave-1" />
                <ellipse cx="0" cy="0" rx="70" ry="100" fill="none" stroke="#dc2626" strokeWidth="2.8" className="howl-wave-2" />
                <ellipse cx="0" cy="0" rx="115" ry="160" fill="none" stroke="#b91c1c" strokeWidth="2" className="howl-wave-3" />
              </g>
            )}

            {/* Alpha Name Tag */}
            <text x="6" y="24" textAnchor="middle" fill="#fca5a5" fontSize="12" fontWeight="bold">
              {alphaPlayerName} (Alpha)
            </text>
          </g>
        </svg>

        {/* Narrative Card (Step 4) */}
        <div className={`werewolf-narrative-card ${animStep === 4 ? "is-visible" : ""}`}>
          <div className="card-badge-row">
            <span className={`werewolf-badge ${isWerewolfPov ? "badge-werewolf-win" : "badge-village-lose"}`}>
              {isWerewolfPov ? "🩸 BLOOD MOON DOMINION • WEREWOLF VICTORY" : "🥀 SANCTUARY OVERRUN • VILLAGE DEFEAT"}
            </span>
            <span className="werewolf-badge badge-role">🐺 Nightfall Massacre</span>
          </div>

          <h2 className="werewolf-headline font-display">
            {isWerewolfPov
              ? "The Werewolf Pack Reigns Supreme!"
              : "The Village Has Fallen!"}
          </h2>

          <p className="werewolf-detail font-editorial">
            {isWerewolfPov
              ? `The shadows answered your call! Led by ${alphaPlayerName}, the pack hunted through the midnight fog, decimating the mortal defenders until no resistance remained. Under the eternal glare of the Blood Moon, the village belongs to the pack forever!`
              : `The horrors of the forest were too fierce to withstand. Despite the sanctuary's efforts, ${alphaPlayerName} and the werewolf pack broke through the barricades in the dead of night. The village has fallen silent beneath the crimson Blood Moon.`}
          </p>

          <div className="werewolf-action-row">
            <button
              type="button"
              className="werewolf-btn btn-secondary gothic-btn gothic-btn-outline"
              onClick={handleReplay}
            >
              🔄 Replay Scene
            </button>
            <button
              type="button"
              className="werewolf-btn btn-primary gothic-btn gothic-btn-gold"
              onClick={handleDismiss}
            >
              {isReplay ? "Close Preview" : isWerewolfPov ? "Reign in Triumph ➔" : "Acknowledge Fall ➔"}
            </button>
          </div>
        </div>

        {/* Top Controls: SFX Audio & Skip */}
        <div className="werewolf-top-controls">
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
