import { useState, useEffect, useRef } from "react";
import { audioService, SFX_TYPES } from "../../services/audioService.js";
import "./SeerStickmanCutscene.css";

export function SeerStickmanCutscene({
  result,
  onDismiss,
  isReplay = false,
}) {
  const [animStep, setAnimStep] = useState(0); // 0: approach, 1: conjure orb, 2: divine truth, 3: reaction, 4: resolved
  const [isMuted, setIsMuted] = useState(false);
  const timerRef = useRef([]);

  const targetName = result?.targetName || "Target";
  const outcome = result?.result || result?.outcome || "NOT_WEREWOLF";
  const isWerewolf = outcome === "WEREWOLF";

  const startAnimation = () => {
    timerRef.current.forEach(clearTimeout);
    timerRef.current = [];

    setAnimStep(0);

    // 0.8s: Conjure arcane orb
    const t1 = setTimeout(() => {
      setAnimStep(1);
    }, 800);

    // 1.8s: Vision flashes inside orb
    const t2 = setTimeout(() => {
      setAnimStep(2);
      if (!isMuted) {
        if (isWerewolf) {
          audioService.playSfx(SFX_TYPES.WOLF_HOWL);
        } else {
          audioService.playSfx(SFX_TYPES.ROLE_REVEAL);
        }
      }
    }, 1800);

    // 2.3s: Reaction
    const t3 = setTimeout(() => {
      setAnimStep(3);
    }, 2300);

    // 3.4s: Narrative card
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
      className={`seer-cutscene-overlay ${animStep === 2 ? (isWerewolf ? "wolf-vision-flash" : "pure-vision-flash") : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Seer Astral Divination Cutscene"
    >
      <div className={`seer-stage-container ${isWerewolf ? "wolf-vision" : "peace-vision"}`}>
        {/* Sky Background */}
        <div className="seer-cutscene-sky">
          <div className="seer-full-moon" />
          <div className="seer-starfield" />
        </div>

        {/* Screen Vignette & Frame */}
        <div className="seer-cinematic-vignette" />
        <div className="seer-frame-border" />

        {/* Absolute SVG Stage */}
        <svg
          className="seer-svg-stage"
          viewBox="0 0 800 450"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <linearGradient id="seerGroundGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1e1e28" />
              <stop offset="100%" stopColor="#0b0b12" />
            </linearGradient>
            <radialGradient id="crystalGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#a78bfa" />
              <stop offset="60%" stopColor="#7c3aed" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#4c1d95" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="wolfBloodOrb" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fca5a5" />
              <stop offset="40%" stopColor="#ef4444" />
              <stop offset="100%" stopColor="#7f1d1d" />
            </radialGradient>
            <radialGradient id="peaceGoldOrb" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="45%" stopColor="#fef08a" />
              <stop offset="100%" stopColor="#ca8a04" />
            </radialGradient>
            <filter id="astralBlur" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Ancient Temple Ground */}
          <path
            d="M 0,360 Q 200,348 400,356 T 800,350 L 800,450 L 0,450 Z"
            fill="url(#seerGroundGrad)"
            stroke="#3730a3"
            strokeWidth="1.5"
          />

          {/* Mystic Stone Altar (Center) */}
          <g transform="translate(400, 310)">
            <polygon points="-50,50 -40,0 40,0 50,50" fill="#181824" stroke="#4338ca" strokeWidth="2.5" />
            <rect x="-35" y="-10" width="70" height="10" rx="3" fill="#312e81" stroke="#6366f1" strokeWidth="2" />
            {/* Runes carved on altar */}
            <path d="M -20,25 L -10,35 M 0,20 L 0,38 M 20,25 L 10,35" stroke="#818cf8" strokeWidth="2" opacity="0.8" />
          </g>

          {/* ========================================================= */}
          {/* THE CRYSTAL ORB OF TRUTH                                  */}
          {/* ========================================================= */}
          <g transform="translate(400, 260)">
            {/* Outer Aura Ring */}
            <circle
              cx="0"
              cy="0"
              r="48"
              fill={isWerewolf && animStep >= 2 ? "url(#wolfBloodOrb)" : animStep >= 2 ? "url(#peaceGoldOrb)" : "url(#crystalGlow)"}
              opacity={animStep >= 1 ? "0.9" : "0.5"}
              filter="url(#astralBlur)"
              className="orb-aura-pulse"
            />

            {/* Glass Sphere */}
            <circle
              cx="0"
              cy="0"
              r="38"
              fill={isWerewolf && animStep >= 2 ? "#450a0a" : animStep >= 2 ? "#422006" : "#2e1065"}
              stroke={isWerewolf && animStep >= 2 ? "#ef4444" : animStep >= 2 ? "#fef08a" : "#c4b5fd"}
              strokeWidth="3.5"
            />

            {/* VISION INSIDE THE ORB (STEP 2+) */}
            {animStep >= 2 && (
              <g className="inner-orb-vision">
                {isWerewolf ? (
                  /* Werewolf Beast Snarl Inside Orb */
                  <g transform="scale(0.85)">
                    <circle cx="0" cy="0" r="16" fill="#1c1917" stroke="#ef4444" strokeWidth="2" />
                    <polygon points="-8,-12 -14,-26 -2,-16" fill="#7f1d1d" />
                    <polygon points="8,-12 14,-26 2,-16" fill="#7f1d1d" />
                    <circle cx="-5" cy="-2" r="3" fill="#ef4444" />
                    <circle cx="5" cy="-2" r="3" fill="#ef4444" />
                    <path d="M -8,8 L 0,14 L 8,8" stroke="#ffffff" strokeWidth="2" fill="none" />
                    <polygon points="-5,8 -3,14 -1,8" fill="#ffffff" />
                    <polygon points="1,8 3,14 5,8" fill="#ffffff" />
                  </g>
                ) : (
                  /* Peaceful Villager Smile Inside Orb */
                  <g transform="scale(0.85)">
                    <circle cx="0" cy="0" r="16" fill="#1c1917" stroke="#fef08a" strokeWidth="2" />
                    <path d="M -16,-6 Q 0,-20 16,-6 Z" fill="#ca8a04" />
                    <circle cx="-5" cy="0" r="2.5" fill="#fef08a" />
                    <circle cx="5" cy="0" r="2.5" fill="#fef08a" />
                    <path d="M -5,8 Q 0,14 5,8" stroke="#fef08a" strokeWidth="2" fill="none" />
                  </g>
                )}
              </g>
            )}

            {/* Sphere Highlight Reflection */}
            <ellipse cx="-12" cy="-14" rx="10" ry="5" fill="#ffffff" opacity="0.6" transform="rotate(-30, -12, -14)" />
          </g>

          {/* ========================================================= */}
          {/* THE SEER STICKMAN (LEFT SIDE)                             */}
          {/* ========================================================= */}
          <g transform="translate(240, 230)">
            <g className={`seer-character-group step-${animStep}`}>
              {/* Starry Astral Robe */}
              <path
                d="M -15,30 Q -40,65 -50,95 Q -20,90 5,85 Z"
                fill="#312e81"
                stroke="#6366f1"
                strokeWidth="2"
              />

              {/* Legs */}
              <polyline points="0,80 -18,105 -24,125" stroke="#f5f5f4" strokeWidth="5.5" strokeLinecap="round" fill="none" />
              <polyline points="0,80 14,105 18,125" stroke="#f5f5f4" strokeWidth="5.5" strokeLinecap="round" fill="none" />

              {/* Torso */}
              <line x1="0" y1="25" x2="0" y2="80" stroke="#f5f5f4" strokeWidth="6" strokeLinecap="round" />

              {/* Head */}
              <circle cx="0" cy="8" r="16" fill="#1e1b4b" stroke="#f5f5f4" strokeWidth="4.5" />

              {/* Wizard Cowl / Hood with Crescent Moon */}
              <path
                d="M -22,4 Q -4,-22 22,4 L 28,1 Q 0,-32 -28,1 Z"
                fill="#1e1b4b"
                stroke="#818cf8"
                strokeWidth="2"
              />
              {/* Silver Crescent Moon Sigil on Brow */}
              <path d="M 0,-6 Q 8,-14 8,-2 Q 4,-4 0,-6" fill="#c4b5fd" />

              {/* Arms reaching towards the orb */}
              <g className={`seer-hands step-${animStep}`}>
                <polyline points="0,32 35,28 65,15" stroke="#f5f5f4" strokeWidth="5" strokeLinecap="round" fill="none" />
                <polyline points="0,32 45,36 75,28" stroke="#f5f5f4" strokeWidth="5" strokeLinecap="round" fill="none" />
              </g>

              {/* Reaction FX: Jump in fear (Werewolf) or Wipe Brow (Villager) */}
              {animStep >= 3 && (
                isWerewolf ? (
                  /* Terrified Alarm Reaction */
                  <g transform="translate(15, -15)">
                    <text x="0" y="0" fill="#ef4444" fontSize="28" fontWeight="bold">
                      !!
                    </text>
                  </g>
                ) : (
                  /* Relieved Sigh Reaction */
                  <g transform="translate(18, -10)">
                    <text x="0" y="0" fill="#38bdf8" fontSize="20" fontWeight="bold">
                      ♥
                    </text>
                  </g>
                )
              )}
            </g>
          </g>

          {/* ========================================================= */}
          {/* THE INVESTIGATED TARGET STICKMAN (RIGHT SIDE)             */}
          {/* ========================================================= */}
          <g transform="translate(560, 230)">
            <g className={`target-character-group step-${animStep}`}>
              {/* OMINOUS WEREWOLF SHADOW AURA BEHIND TARGET (IF WEREWOLF) */}
              {isWerewolf && animStep >= 2 && (
                <g className="shadow-wolf-spirit" opacity="0.85" filter="url(#astralBlur)" transform="translate(0, -25)">
                  {/* Huge Looming Wolf Silhouette */}
                  <ellipse cx="0" cy="20" rx="42" ry="55" fill="#450a0a" />
                  <circle cx="0" cy="-25" r="28" fill="#450a0a" />
                  {/* Big Pointed Beast Ears */}
                  <polygon points="-14,-45 -28,-75 -5,-52" fill="#7f1d1d" stroke="#ef4444" strokeWidth="2" />
                  <polygon points="14,-45 28,-75 5,-52" fill="#7f1d1d" stroke="#ef4444" strokeWidth="2" />
                  {/* Blazing Red Demon Eyes */}
                  <circle cx="-10" cy="-28" r="5" fill="#ff0000" />
                  <circle cx="10" cy="-28" r="5" fill="#ff0000" />
                  {/* Razor Shadow Claws */}
                  <path d="M -35,10 L -65,0 M -35,18 L -70,16 M -35,26 L -65,32" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
                  <path d="M 35,10 L 65,0 M 35,18 L 70,16 M 35,26 L 65,32" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
                </g>
              )}

              {/* CELESTIAL PURITY HALO BEHIND TARGET (IF INNOCENT) */}
              {!isWerewolf && animStep >= 2 && (
                <g className="pure-halo-spirit" transform="translate(0, -10)">
                  <circle cx="0" cy="8" r="32" fill="url(#peaceGoldOrb)" opacity="0.35" filter="url(#astralBlur)" />
                  <ellipse cx="0" cy="-14" rx="18" ry="5" fill="none" stroke="#fef08a" strokeWidth="2.5" />
                </g>
              )}

              {/* Ground Shadow */}
              <ellipse cx="0" cy="125" rx="26" ry="6" fill="#000000" opacity="0.4" />

              {/* Target Torso & Peasant Tunic */}
              <path d="M -12,28 L 12,28 L 16,75 L -16,75 Z" fill="#334155" stroke="#64748b" strokeWidth="1.5" />
              <line x1="0" y1="24" x2="0" y2="75" stroke="#f5f5f4" strokeWidth="5.5" strokeLinecap="round" />

              {/* Legs & Boots */}
              <polyline points="0,75 -12,100 -16,125" stroke="#f5f5f4" strokeWidth="5.5" strokeLinecap="round" fill="none" />
              <rect x="-21" y="121" width="10" height="5" rx="2" fill="#1e293b" />
              <polyline points="0,75 12,100 16,125" stroke="#f5f5f4" strokeWidth="5.5" strokeLinecap="round" fill="none" />
              <rect x="12" y="121" width="10" height="5" rx="2" fill="#1e293b" />

              {/* Head */}
              <circle cx="0" cy="8" r="16" fill="#1c1917" stroke="#f5f5f4" strokeWidth="4" />

              {/* Target Face */}
              {isWerewolf && animStep >= 2 ? (
                /* Disguise slips: evil glowing red eyes & sinister grin */
                <g>
                  <circle cx="-5" cy="8" r="3" fill="#ff0000" />
                  <circle cx="5" cy="8" r="3" fill="#ff0000" />
                  <path d="M -6,15 Q 0,22 6,15" stroke="#ef4444" strokeWidth="2.5" fill="none" />
                  {/* Wolf fang */}
                  <polygon points="-2,15 0,19 2,15" fill="#ffffff" />
                </g>
              ) : !isWerewolf && animStep >= 2 ? (
                /* Gentle smiling face with friendly eyes */
                <g>
                  <circle cx="-5" cy="8" r="2.5" fill="#fef08a" />
                  <circle cx="5" cy="8" r="2.5" fill="#fef08a" />
                  <path d="M -5,14 Q 0,19 5,14" stroke="#fef08a" strokeWidth="2" fill="none" />
                </g>
              ) : (
                /* Neutral unsuspecting face */
                <g>
                  <circle cx="-5" cy="8" r="2" fill="#f5f5f4" />
                  <circle cx="5" cy="8" r="2" fill="#f5f5f4" />
                  <line x1="-3" y1="15" x2="3" y2="15" stroke="#f5f5f4" strokeWidth="2" />
                </g>
              )}

              {/* Arms */}
              {!isWerewolf && animStep >= 2 ? (
                /* Friendly wave */
                <g>
                  <polyline points="0,32 -16,45 -22,60" stroke="#f5f5f4" strokeWidth="4.5" strokeLinecap="round" fill="none" />
                  <polyline points="0,32 16,22 24,6" stroke="#f5f5f4" strokeWidth="4.5" strokeLinecap="round" fill="none" />
                  <circle cx="24" cy="6" r="3" fill="#fef08a" />
                </g>
              ) : (
                /* Hands clasped / behind back */
                <g>
                  <polyline points="0,32 -16,45 -8,55" stroke="#f5f5f4" strokeWidth="4.5" strokeLinecap="round" fill="none" />
                  <polyline points="0,32 16,45 8,55" stroke="#f5f5f4" strokeWidth="4.5" strokeLinecap="round" fill="none" />
                </g>
              )}

              {/* Target Name Badge */}
              <text x="0" y="-14" textAnchor="middle" fill="#f8fafc" fontSize="13" fontWeight="bold">
                {targetName}
              </text>
            </g>
          </g>
        </svg>

        {/* Narrative Card (Step 4) */}
        <div className={`seer-narrative-card ${animStep === 4 ? "is-visible" : ""}`}>
          <div className="card-badge-row">
            <span className="seer-badge badge-role">🔮 Astral Divination</span>
            {isWerewolf ? (
              <span className="seer-badge badge-wolf">⚠️ BEAST EXPOSED</span>
            ) : (
              <span className="seer-badge badge-pure">🕊️ INNOCENT SOUL</span>
            )}
            <span className="seer-badge badge-private">Private Insight</span>
          </div>

          <h2 className="seer-headline font-display">
            {isWerewolf
              ? "Blood on the Mirror — A Werewolf Revealed!"
              : "Clear as Springwater — An Innocent Soul!"}
          </h2>

          <p className="seer-detail font-editorial">
            {isWerewolf ? (
              <>
                The crystal clouded with crimson fog as you peered into the soul of{" "}
                <strong className="seer-target-wolf">{targetName}</strong>.
                Fangs bared and eyes burning red — they are a <strong>WEREWOLF</strong>!
                Guide the village wisely before the beast strikes.
              </>
            ) : (
              <>
                The waters settled in tranquil moonlight as you touched the aura of{" "}
                <strong className="seer-target-peace">{targetName}</strong>.
                No wolfish blood stains their spirit — they are <strong>NOT A WEREWOLF</strong>.
              </>
            )}
          </p>

          <div className="seer-action-row">
            <button
              type="button"
              className="seer-btn btn-secondary"
              onClick={handleReplay}
            >
              🔄 Replay Scene
            </button>
            <button
              type="button"
              className="seer-btn btn-primary"
              onClick={handleDismiss}
            >
              {isReplay ? "Close Preview" : "Conclude Divination"}
            </button>
          </div>
        </div>

        {/* Top Controls */}
        <div className="seer-top-controls">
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
