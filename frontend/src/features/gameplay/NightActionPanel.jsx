import { useState } from "react";
import { ROLES, ACTION_TYPES } from "../../constants/index.js";
import "./NightActionPanel.css";

const SKIP_TARGET = "SKIP";

export function NightActionPanel({
  privateRole,
  selectedCandidate,
  livingCandidates,
  onSelectCandidate,
  onSubmitNightAction,
  submittedTargetId,
  isAlive,
  isHost,
  onProceedToDawn,
  witchPotions,
  minionKnowledge,
  doppelgangerEvent,
  werewolfActed = false,
  wolfAttackBlockedNotice = null,
  nightSubPhase = null,
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const role = privateRole?.role;
  const isWerewolf = role === ROLES.WEREWOLF || role === ROLES.ALPHA_WOLF;
  const currentSubPhase = nightSubPhase || (werewolfActed ? "VILLAGER" : "WEREWOLF");
  const isWolfSession = currentSubPhase === "WEREWOLF";
  const isVillageSession = currentSubPhase === "VILLAGER";

  const isWaitingForWolf = !isWerewolf && isWolfSession;
  const isWolfTurnEnded = isWerewolf && isVillageSession;

  const hasSubmitted = Boolean(submittedTargetId);
  const submittedCandidateName =
    submittedTargetId === SKIP_TARGET
      ? "Held Fire (Skip)"
      : submittedTargetId === "WITCH_HEALED" || submittedTargetId === ACTION_TYPES.WITCH_HEAL
      ? "Elixir Used (Healed Victim)"
      : submittedTargetId === "WITCH_SKIPPED" || submittedTargetId === ACTION_TYPES.WITCH_SKIP
      ? "Potions Held (Skip)"
      : livingCandidates.find((c) => c.id === submittedTargetId)?.displayName || "Target Confirmed";

  const handleAction = async (actionType, targetId) => {
    if (isSubmitting || hasSubmitted) return;
    if (!targetId && actionType !== ACTION_TYPES.WITCH_HEAL && actionType !== ACTION_TYPES.WITCH_SKIP) return;
    setIsSubmitting(true);
    try {
      await onSubmitNightAction(actionType, targetId);
    } finally {
      setIsSubmitting(false);
    }
  };

  // 1. Eliminated Observer State
  if (!isAlive) {
    return (
      <div className="gothic-panel night-action-panel observer-mode" role="region" aria-label="Night Observation">
        <div className="panel-header">
          <h3 className="panel-title">Fallen Soul</h3>
          <span className="phase-cycle-label">Spectral Realm</span>
        </div>
        <p className="night-flavor-text font-editorial">
          You walk in the quiet mists of the afterlife. The living move in the dark below, unaware of your presence.
        </p>
        <div className="night-status-pill">
          <span>Observing from the shadows</span>
        </div>
      </div>
    );
  }

  // 2. Passive Sleep State (Villager, Troublemaker, Mayor, Cursed, Minion)
  if (
    role === ROLES.VILLAGER ||
    role === ROLES.TROUBLEMAKER ||
    role === ROLES.MAYOR ||
    role === ROLES.CURSED ||
    role === ROLES.MINION ||
    !role
  ) {
    // Special: Minion gets wolf-knowledge panel instead of generic sleep
    if (role === ROLES.MINION && minionKnowledge) {
      return (
        <div className="gothic-panel night-action-panel active-role-mode role-minion" role="region" aria-label="Goblin Minion Night Panel">
          <div className="panel-header">
            <h3 className="panel-title">Goblin Minion</h3>
            <span className="phase-cycle-label" style={{ color: "#27AE60" }}>Pack Spy</span>
          </div>
          <p className="night-flavor-text font-editorial">
            You skulk in the shadows, loyal to the pack. While the village sleeps, you know the true faces of your wolf masters.
          </p>
          <div style={{ marginTop: "12px" }}>
            <div style={{
              background: "rgba(39, 174, 96, 0.08)",
              border: "1px solid rgba(39, 174, 96, 0.35)",
              borderRadius: "8px",
              padding: "12px 16px",
              marginBottom: "8px",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                <span style={{ fontSize: "18px" }}>🐺</span>
                <strong className="font-display" style={{ color: "#27AE60", fontSize: "var(--text-sm)" }}>Your Wolf Pack:</strong>
              </div>
              {minionKnowledge.werewolves.length === 0 ? (
                <p className="config-desc" style={{ margin: 0, fontStyle: "italic" }}>No active werewolves in this game.</p>
              ) : (
                <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "6px" }}>
                  {minionKnowledge.werewolves.map((wolf) => (
                    <li key={wolf.id} style={{
                      display: "flex", alignItems: "center", gap: "8px",
                      padding: "6px 10px",
                      background: "rgba(141, 52, 59, 0.15)",
                      borderRadius: "6px",
                      border: "1px solid rgba(141, 52, 59, 0.3)",
                    }}>
                      <span style={{ color: "#8D343B", fontSize: "14px" }}>🩸</span>
                      <span className="font-sans" style={{ color: "var(--color-parchment)", fontSize: "var(--text-sm)" }}>
                        {wolf.displayName}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <p className="config-desc" style={{ margin: 0, fontSize: "var(--text-xs)", fontStyle: "italic" }}>
              You sleep tonight but carry their secret. Help them win to claim your own victory.
            </p>
          </div>
          {isHost && (
            <div className="host-hasten-container">
              <button type="button" className="gothic-btn gothic-btn-outline" onClick={onProceedToDawn}>
                {isWolfSession ? "Lompati ke Sesi Desa (Host)" : "Hasten the Dawn (Host)"}
              </button>
            </div>
          )}
        </div>
      );
    }

    let title = "Fitful Slumber";
    let flavor = "You bar your cottage doors and clutch your charms. You have no abilities tonight. Pray that dawn arrives without mourning.";

    if (role === ROLES.TROUBLEMAKER) {
      title = "The Schemer's Slumber";
      flavor = "You plot your grand scheme in the shadows, waiting for tomorrow's tribunal. Tonight, sleep soundly.";
    } else if (role === ROLES.MAYOR) {
      title = "The Mayor's Rest";
      flavor = "Rest soundly, leader of the village. Tomorrow at the tribunal, your word carries double the weight of any other.";
    } else if (role === ROLES.CURSED) {
      title = "The Sleeper's Shroud";
      flavor = "You sleep quietly among the townsfolk, unaware of the dormant wolf blood slumbering in your veins.";
    } else if (!role) {
      title = "Quiet Vigil";
      flavor = "The shadows of the night wrap around the chamber. You wait for the coming dawn.";
    }

    return (
      <div className="gothic-panel night-action-panel passive-mode" role="region" aria-label="Village Slumber">
        <div className="panel-header">
          <h3 className="panel-title">{title}</h3>
          <span className="phase-cycle-label">Behind Locked Shutters</span>
        </div>
        <p className="night-flavor-text font-editorial">{flavor}</p>
        <div className="night-status-pill">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
          </svg>
          <span>
            {isWolfSession ? "Sesi 1/2: Werewolf berburu (14s)..." : "Sesi 2/2: Peran Desa bertindak (14s)..."}
          </span>
        </div>

        {isHost && (
          <div className="host-hasten-container">
            <button type="button" className="gothic-btn gothic-btn-outline" onClick={onProceedToDawn}>
              {isWolfSession ? "Lompati ke Sesi Desa (Host)" : "Hasten the Dawn (Host)"}
            </button>
          </div>
        )}
      </div>
    );
  }

  // 3. Witch Special UI
  if (role === ROLES.WITCH) {
    const healUsed = witchPotions?.healUsed ?? false;
    const poisonUsed = witchPotions?.poisonUsed ?? false;

    return (
      <div
        className="gothic-panel night-action-panel active-role-mode role-witch"
        role="region"
        aria-label="Witch Night Action"
      >
        <div className="panel-header">
          <h3 className="panel-title">Potion Brewmaster</h3>
          <span className="phase-cycle-label" style={{ color: privateRole?.colorAccent || "#9B59B6" }}>
            {privateRole?.role || "WITCH"}
          </span>
        </div>

        <p className="night-flavor-text font-editorial">
          The wolves have struck tonight. Consult your arcane stock and decide whether to intervene.
        </p>

        {isWaitingForWolf && (
          <div className="sequential-turn-alert waiting-wolf">
            <span className="turn-alert-badge font-display">⏳ Sesi 1/2: Giliran Werewolf (14s)</span>
            <p className="turn-alert-text font-editorial">
              Werewolf sedang memilih mangsa (14 detik). Tombol ramuanmu akan aktif otomatis begitu sesi Werewolf selesai!
            </p>
          </div>
        )}
        {!isWaitingForWolf && (
          <div className="sequential-turn-alert wolf-unlocked">
            <span className="turn-alert-badge font-display" style={{ color: "#86efac", borderColor: "rgba(134, 239, 172, 0.4)" }}>⚡ Sesi 2/2: Giliran Peran Desa (14s)</span>
            <p className="turn-alert-text font-editorial">
              Sesi Peran Desa aktif (14 detik)! Tentukan ramuanmu sebelum fajar menyingsing.
            </p>
          </div>
        )}

        {!hasSubmitted ? (
          <div className="night-selection-container">
            <div className="witch-potion-card" style={{ opacity: healUsed || isWaitingForWolf ? 0.45 : 1 }}>
              <div className="witch-potion-header">
                <span className="witch-potion-icon" aria-hidden="true">🧪</span>
                <span className="witch-potion-name">Elixir of Life</span>
                {healUsed && <span className="witch-potion-used">(Consumed)</span>}
              </div>
              <p className="config-desc">
                Save tonight's werewolf victim from their fate. Single use per match.
              </p>
              <button
                type="button"
                className="gothic-btn gothic-btn-moonlight"
                disabled={isSubmitting || healUsed || isWaitingForWolf}
                onClick={() => handleAction(ACTION_TYPES.WITCH_HEAL, null)}
              >
                {healUsed ? "Elixir Spent" : "Use Elixir of Life"}
              </button>
            </div>

            <div className="witch-potion-card" style={{ opacity: poisonUsed || isWaitingForWolf ? 0.45 : 1 }}>
              <div className="witch-potion-header">
                <span className="witch-potion-icon" aria-hidden="true">&#x2620;</span>
                <span className="witch-potion-name">Poison Brew</span>
                {poisonUsed && <span className="witch-potion-used">(Consumed)</span>}
              </div>
              <p className="config-desc">
                Administer lethal brew to a suspect tonight. Single use per match. Cannot be blocked by Guard.
              </p>

              <label htmlFor="witch-poison-select" className="night-target-label font-display">
                Select Target:
              </label>
              <select
                id="witch-poison-select"
                className="night-target-select font-sans"
                value={selectedCandidate?.id || ""}
                onChange={(e) => onSelectCandidate(e.target.value)}
                disabled={poisonUsed || isWaitingForWolf}
              >
                <option value="">-- Choose a suspect --</option>
                {livingCandidates.map((candidate) => (
                  <option key={candidate.id} value={candidate.id}>
                    {candidate.displayName}
                  </option>
                ))}
              </select>

              <button
                type="button"
                className="gothic-btn gothic-btn-burgundy"
                disabled={isSubmitting || poisonUsed || !selectedCandidate || isWaitingForWolf}
                onClick={() => handleAction(ACTION_TYPES.WITCH_POISON, selectedCandidate?.id)}
              >
                {poisonUsed
                  ? "Poison Spent"
                  : selectedCandidate
                  ? `Poison ${selectedCandidate.displayName}`
                  : "Select a Target"}
              </button>
            </div>

            <button
              type="button"
              className="gothic-btn gothic-btn-outline"
              style={{ marginTop: "8px", width: "100%" }}
              disabled={isSubmitting}
              onClick={() => handleAction(ACTION_TYPES.WITCH_SKIP, null)}
            >
              Hold All Potions (Skip Night)
            </button>
          </div>
        ) : (
          <div className="night-confirmed-box" role="status">
            <div className="confirmed-icon" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            </div>
            <div>
              <h4 className="confirmed-title font-display">Witch Decision Locked</h4>
              <p className="confirmed-desc font-editorial">
                Decision: <strong>{submittedCandidateName}</strong>. The dawn will reveal all.
              </p>
            </div>
          </div>
        )}

        {isHost && (
          <div className="host-hasten-container">
            <button type="button" className="gothic-btn gothic-btn-outline" onClick={onProceedToDawn}>
              {isWolfSession ? "Lompati ke Sesi Desa (Host)" : "Hasten the Dawn (Host)"}
            </button>
          </div>
        )}
      </div>
    );
  }

  // 4. Doppelganger Soul Binding UI
  if (role === ROLES.DOPPELGANGER) {
    return (
      <div
        className="gothic-panel night-action-panel active-role-mode role-doppelganger"
        role="region"
        aria-label="Doppelganger Night Action"
      >
        <div className="panel-header">
          <h3 className="panel-title">Soul Binding</h3>
          <span className="phase-cycle-label" style={{ color: privateRole?.colorAccent || "#4A6984" }}>
            {privateRole?.role || "DOPPELGANGER"}
          </span>
        </div>

        {/* Doppelganger Inheritance Alert */}
        {doppelgangerEvent && (
          <div style={{
            background: "rgba(74, 105, 132, 0.2)",
            border: "1px solid rgba(74, 105, 132, 0.6)",
            borderRadius: "8px",
            padding: "12px 16px",
            marginBottom: "12px",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
              <span style={{ fontSize: "18px" }}>✨</span>
              <strong className="font-display" style={{ color: "#4A6984", fontSize: "var(--text-sm)" }}>
                Soul Inheritance Triggered!
              </strong>
            </div>
            <p className="config-desc" style={{ margin: 0 }}>{doppelgangerEvent.message}</p>
          </div>
        )}

        <p className="night-flavor-text font-editorial">
          Your shadow-self yearns to mirror another. Choose one living soul to bind your fate to — when they perish, you shall inherit their secret role!
        </p>

        {!hasSubmitted ? (
          <div className="night-selection-container">
            <label htmlFor="doppelganger-target-select" className="night-target-label font-display">
              Bind Your Soul To:
            </label>
            <select
              id="doppelganger-target-select"
              className="night-target-select font-sans"
              value={selectedCandidate?.id || ""}
              onChange={(e) => onSelectCandidate(e.target.value)}
            >
              <option value="">-- Choose a living soul to mirror --</option>
              {livingCandidates.map((candidate) => (
                <option key={candidate.id} value={candidate.id}>
                  {candidate.displayName}
                </option>
              ))}
            </select>

            <div className="night-actions-btn-group">
              <button
                type="button"
                className="gothic-btn gothic-btn-moonlight night-commit-btn"
                disabled={!selectedCandidate || isSubmitting || isWaitingForWolf}
                onClick={() => handleAction(ACTION_TYPES.DOPPELGANGER_CHOOSE, selectedCandidate?.id)}
              >
                {selectedCandidate ? `Mirror ${selectedCandidate.displayName}'s Soul` : "Select a Soul to Mirror"}
              </button>
            </div>
          </div>
        ) : (
          <div className="night-confirmed-box" role="status">
            <div className="confirmed-icon" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            </div>
            <div>
              <h4 className="confirmed-title font-display">Soul Bound</h4>
              <p className="confirmed-desc font-editorial">
                Mirroring: <strong>{submittedCandidateName}</strong>. When they fall, their essence shall flood into you.
              </p>
            </div>
          </div>
        )}

        {isHost && (
          <div className="host-hasten-container">
            <button type="button" className="gothic-btn gothic-btn-outline" onClick={onProceedToDawn}>
              {isWolfSession ? "Lompati ke Sesi Desa (Host)" : "Hasten the Dawn (Host)"}
            </button>
          </div>
        )}
      </div>
    );
  }

  // 5. Active Night Roles: Werewolf, Seer, Guard, Hunter, Alpha Wolf, Apprentice Seer
  return (
    <div
      className={`gothic-panel night-action-panel active-role-mode role-${role?.toLowerCase()}`}
      role="region"
      aria-label="Night Role Action"
    >
      <div className="panel-header">
        <h3 className="panel-title">
          {(role === ROLES.WEREWOLF || role === ROLES.ALPHA_WOLF) && "Pack Hunt"}
          {(role === ROLES.SEER || role === ROLES.APPRENTICE_SEER) && "Astral Divination"}
          {role === ROLES.GUARD && "Sacred Ward"}
          {role === ROLES.HUNTER && "Moonlight Ambush"}
        </h3>
        <span
          className="phase-cycle-label"
          style={{ color: privateRole?.colorAccent || "var(--color-gold)" }}
        >
          {privateRole?.role || "Active Role"}
        </span>
      </div>

      <p className="night-flavor-text font-editorial">
        {(role === ROLES.WEREWOLF || role === ROLES.ALPHA_WOLF) &&
          "Coordinate with your pack to stalk a villager. Select your quarry beneath the blood moon."}
        {(role === ROLES.SEER || role === ROLES.APPRENTICE_SEER) &&
          "Peer beneath the mortal veil. Select one living soul to discover if they harbor the beast within."}
        {role === ROLES.GUARD &&
          "Choose one soul to protect tonight. If the wolves or hunters strike them, your shield shall hold."}
        {role === ROLES.HUNTER &&
          "Take aim with your silver arrow at a suspect tonight, or choose to hold your fire."}
      </p>

      {/* Sequential Turn Alerts */}
      {isWaitingForWolf && (
        <div className="sequential-turn-alert waiting-wolf">
          <div className="turn-alert-header">
            <span className="turn-alert-pulse-dot" />
            <span className="turn-alert-badge font-display">⏳ Giliran Werewolf</span>
          </div>
          <p className="turn-alert-text font-editorial">
            Werewolf sedang memilih mangsa di kegelapan malam. Kamu ({privateRole?.role || "Desa"}) harus menunggu giliran Werewolf selesai memilih mangsa terlebih dahulu!
          </p>
        </div>
      )}

      {!isWaitingForWolf && !isWerewolf && werewolfActed && (
        <div className="sequential-turn-alert wolf-unlocked">
          <div className="turn-alert-header">
            <span className="turn-alert-badge font-display" style={{ color: "#86efac", borderColor: "rgba(134, 239, 172, 0.4)" }}>⚡ Giliran Terbuka!</span>
          </div>
          <p className="turn-alert-text font-editorial">
            Werewolf telah menentukan mangsa! Sekarang giliranmu menentukan tindakan malam ini sebelum fajar.
          </p>
        </div>
      )}

      {isWerewolf && (
        <div className="sequential-turn-alert wolf-active">
          <div className="turn-alert-header">
            <span className="turn-alert-badge font-display" style={{ color: "#fca5a5", borderColor: "rgba(239, 68, 68, 0.5)" }}>🩸 Giliran Pertama: Werewolf</span>
          </div>
          <p className="turn-alert-text font-editorial">
            Pilihlah mangsamu! Peran desa (Hunter, Guard, Seer, Witch) terkunci dan tidak bisa bertindak sebelum kamu memilih mangsa.
          </p>
        </div>
      )}

      {isWerewolf && wolfAttackBlockedNotice && (
        <div className="sequential-turn-alert wolf-blocked">
          <div className="turn-alert-header">
            <span className="turn-alert-badge font-display" style={{ color: "#fef08a", borderColor: "rgba(234, 179, 8, 0.5)" }}>🛡️ Serangan Ditangkis!</span>
          </div>
          <p className="turn-alert-text font-editorial">
            {wolfAttackBlockedNotice.message}
          </p>
        </div>
      )}

      {!hasSubmitted ? (
        <div className="night-selection-container">
          <label htmlFor="night-target-select" className="night-target-label font-display">
            Target Selection:
          </label>
          <select
            id="night-target-select"
            className="night-target-select font-sans"
            value={selectedCandidate?.id || ""}
            onChange={(e) => onSelectCandidate(e.target.value)}
            disabled={isWaitingForWolf}
          >
            <option value="">
              {isWaitingForWolf ? "-- Menunggu Werewolf bertindak... --" : "-- Choose a living soul --"}
            </option>
            {livingCandidates.map((candidate) => (
              <option key={candidate.id} value={candidate.id}>
                {candidate.displayName}
              </option>
            ))}
          </select>

          <div className="night-actions-btn-group">
            {(role === ROLES.WEREWOLF || role === ROLES.ALPHA_WOLF) && (
              <button
                type="button"
                className="gothic-btn gothic-btn-burgundy night-commit-btn"
                disabled={!selectedCandidate || isSubmitting}
                onClick={() => handleAction(ACTION_TYPES.WEREWOLF_ATTACK, selectedCandidate.id)}
              >
                {selectedCandidate ? `Hunt ${selectedCandidate.displayName}` : "Select Quarry to Hunt"}
              </button>
            )}

            {(role === ROLES.SEER || role === ROLES.APPRENTICE_SEER) && (
              <button
                type="button"
                className="gothic-btn gothic-btn-moonlight night-commit-btn"
                disabled={!selectedCandidate || isSubmitting || isWaitingForWolf}
                onClick={() => handleAction(ACTION_TYPES.SEER_INVESTIGATE, selectedCandidate.id)}
              >
                {selectedCandidate ? `Divine ${selectedCandidate.displayName}` : "Select Soul to Divine"}
              </button>
            )}

            {role === ROLES.GUARD && (
              <button
                type="button"
                className="gothic-btn gothic-btn-gold night-commit-btn"
                disabled={!selectedCandidate || isSubmitting || isWaitingForWolf}
                onClick={() => handleAction(ACTION_TYPES.GUARD_PROTECT, selectedCandidate.id)}
              >
                {selectedCandidate ? `Protect ${selectedCandidate.displayName}` : "Select Soul to Shield"}
              </button>
            )}

            {role === ROLES.HUNTER && (
              <div className="hunter-btn-row">
                <button
                  type="button"
                  className="gothic-btn gothic-btn-outline"
                  disabled={isSubmitting || isWaitingForWolf}
                  onClick={() => handleAction(ACTION_TYPES.HUNTER_SKIP, SKIP_TARGET)}
                >
                  Hold Fire (Skip)
                </button>
                <button
                  type="button"
                  className="gothic-btn gothic-btn-burgundy"
                  disabled={!selectedCandidate || isSubmitting || isWaitingForWolf}
                  onClick={() => handleAction(ACTION_TYPES.HUNTER_SHOOT, selectedCandidate.id)}
                >
                  {selectedCandidate ? `Shoot ${selectedCandidate.displayName}` : "Select Target"}
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="night-confirmed-box" role="status">
          <div className="confirmed-icon" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
          </div>
          <div>
            <h4 className="confirmed-title font-display">Night Action Locked</h4>
            <p className="confirmed-desc font-editorial">
              Selection: <strong>{submittedCandidateName}</strong>. Your choice is recorded. Simultaneous resolution will take place at dawn.
            </p>
          </div>
        </div>
      )}

      {isHost && (
        <div className="host-hasten-container">
          <button type="button" className="gothic-btn gothic-btn-outline" onClick={onProceedToDawn}>
            Hasten the Dawn (Host)
          </button>
        </div>
      )}
    </div>
  );
}
