const {
  PLAYER_STATUS,
  PHASES,
  ROLES,
} = require("../constants/index.js");
const { nightActionService, SKIP_TARGET } = require("./nightActionService.js");
const { gameStateService } = require("./gameStateService.js");

class NightResolutionService {
  constructor(actionService = null) {
    this.actionService = actionService || nightActionService;
  }

  /**
   * Deterministic simultaneous night resolution engine (system.md Section 8.2).
   */
  resolveNight(game) {
    const actions = this.actionService.getGameActions(game.id);

    // 1. Snapshot living players at the start of resolution
    const livingPlayersSnapshot = new Set(
      game.players
        .filter((p) => p.status === PLAYER_STATUS.ALIVE)
        .map((p) => p.id)
    );

    // 2. Determine coordinated Werewolf target
    const werewolfTargetId = this.actionService.getCoordinatedWerewolfTarget(game);

    // 3. Build Guard protection set
    const protectedPlayerIds = new Set();
    const guardProtections = [];
    for (const [guardId, targetId] of actions.guardTargets.entries()) {
      if (livingPlayersSnapshot.has(guardId) && targetId && targetId !== SKIP_TARGET) {
        if (livingPlayersSnapshot.has(targetId)) {
          // A Guard can NEVER protect themselves or another Guard (prevents infinite cross-shield exploits)
          const targetRoleInfo = game.roleAssignments?.get(targetId);
          if (targetRoleInfo?.role !== ROLES.GUARD) {
            protectedPlayerIds.add(targetId);
            guardProtections.push({ guardId, targetId });
          }
        }
      }
    }

    // 4. Collect valid Hunter attacks
    const hunterAttacks = [];
    for (const [hunterId, targetId] of actions.hunterTargets.entries()) {
      if (
        livingPlayersSnapshot.has(hunterId) &&
        targetId &&
        targetId !== SKIP_TARGET &&
        livingPlayersSnapshot.has(targetId)
      ) {
        hunterAttacks.push({
          hunterId,
          targetId,
        });
      }
    }

    // 4b. Collect Witch actions (heal elixir & lethal poison brew)
    let healActive = false;
    const witchPoisonTargets = [];
    const witchEvents = [];

    if (actions.witchActions) {
      for (const [witchId, witchAction] of actions.witchActions.entries()) {
        if (livingPlayersSnapshot.has(witchId)) {
          const potions = this.actionService.getWitchPotions(game.id, witchId);
          const witchPlayer = game.players.find((p) => p.id === witchId);
          if (witchAction.heal && !potions.healUsed) {
            healActive = true;
            potions.healUsed = true;
            const targetPlayer = werewolfTargetId ? game.players.find((p) => p.id === werewolfTargetId) : null;
            witchEvents.push({
              witchId,
              witchName: witchPlayer?.displayName || "Witch",
              action: "HEAL",
              targetId: werewolfTargetId,
              targetName: targetPlayer?.displayName || "Victim",
            });
          }
          if (witchAction.poisonTargetId && !potions.poisonUsed) {
            if (livingPlayersSnapshot.has(witchAction.poisonTargetId)) {
              witchPoisonTargets.push(witchAction.poisonTargetId);
              potions.poisonUsed = true;
              const targetPlayer = game.players.find((p) => p.id === witchAction.poisonTargetId);
              witchEvents.push({
                witchId,
                witchName: witchPlayer?.displayName || "Witch",
                action: "POISON",
                targetId: witchAction.poisonTargetId,
                targetName: targetPlayer?.displayName || "Target",
              });
            }
          }
        }
      }
    }

    // 5. Build raw attack list
    const incomingAttacks = [];

    if (werewolfTargetId && livingPlayersSnapshot.has(werewolfTargetId)) {
      incomingAttacks.push({
        source: ROLES.WEREWOLF,
        targetId: werewolfTargetId,
      });
    }

    for (const hunterAttack of hunterAttacks) {
      incomingAttacks.push({
        source: ROLES.HUNTER,
        targetId: hunterAttack.targetId,
      });
    }

    // 6. Filter attacks against Guard protection set and Witch heal
    const successfulAttacks = incomingAttacks.filter((attack) => {
      if (attack.source === ROLES.WEREWOLF && healActive) {
        return false; // Healed by Witch's Elixir of Life!
      }
      return !protectedPlayerIds.has(attack.targetId);
    });

    // 6b. Cursed Transformation:
    // If a target of WEREWOLF attack has the CURSED role, they do not die!
    // Instead, the wolf bite activates their curse, transforming them into a Werewolf!
    const transformedCursedPlayers = [];
    const fatalAttacks = [];

    for (const attack of successfulAttacks) {
      if (attack.source === ROLES.WEREWOLF) {
        const assignment = game.roleAssignments?.get(attack.targetId);
        if (assignment && assignment.role === ROLES.CURSED) {
          assignment.role = ROLES.WEREWOLF;
          assignment.faction = "WEREWOLF";
          assignment.abilityDescription =
            "Your blood curse has awakened from the wolf bite! You survived the wound and now hunt with the Werewolf pack.";
          assignment.colorAccent = "#8D343B";

          const p = game.players.find((pl) => pl.id === attack.targetId);
          transformedCursedPlayers.push({
            id: attack.targetId,
            displayName: p?.displayName || "Cursed Soul",
          });
          continue; // Spared from elimination!
        }
      }
      fatalAttacks.push(attack);
    }

    // 7. Deduplicate surviving eliminated targets (fatal attacks + witch poison bypasses guard)
    const eliminatedPlayerIds = Array.from(
      new Set([...fatalAttacks.map((a) => a.targetId), ...witchPoisonTargets])
    );

    // 8. Apply eliminations simultaneously to game state
    const eliminatedPlayers = [];

    for (const eliminatedId of eliminatedPlayerIds) {
      const playerRecord = game.players.find((p) => p.id === eliminatedId);
      if (playerRecord) {
        playerRecord.status = PLAYER_STATUS.ELIMINATED;
        playerRecord.eliminatedAtPhase = PHASES.NIGHT;
        eliminatedPlayers.push({
          id: playerRecord.id,
          displayName: playerRecord.displayName,
        });
      }
    }

    // 8b. Doppelganger Inheritance:
    // If any Doppelganger's bound target was eliminated this night, they inherit that role.
    const inheritedDoppelgangers = [];
    const livingDoppelgangers = game.players.filter((p) => {
      const info = game.roleAssignments.get(p.id);
      return p.status === PLAYER_STATUS.ALIVE && info?.role === ROLES.DOPPELGANGER;
    });

    for (const dopple of livingDoppelgangers) {
      const boundTargetId = this.actionService.getDoppelgangerBinding(game.id, dopple.id);
      if (boundTargetId && eliminatedPlayerIds.includes(boundTargetId)) {
        // Target just died — inherit their role
        const targetAssignment = game.roleAssignments.get(boundTargetId);
        if (targetAssignment) {
          const doppleAssignment = game.roleAssignments.get(dopple.id);
          if (doppleAssignment) {
            doppleAssignment.role = targetAssignment.role;
            doppleAssignment.faction = targetAssignment.faction;
            doppleAssignment.abilityDescription =
              `[Doppelganger Inheritance] Your soul mirror shattered as your chosen one fell. You now wield the role of ${targetAssignment.role}: ${targetAssignment.abilityDescription}`;
            doppleAssignment.colorAccent = targetAssignment.colorAccent;
            inheritedDoppelgangers.push({
              id: dopple.id,
              displayName: dopple.displayName,
              inheritedRole: targetAssignment.role,
            });
          }
        }
      }
    }

    // 8c. Hunter Shot Analysis for Cutscenes & Match History
    const hunterShotResults = [];
    if (hunterAttacks && hunterAttacks.length > 0) {
      for (const attack of hunterAttacks) {
        const hunterPlayer = game.players.find((p) => p.id === attack.hunterId);
        const targetPlayer = game.players.find((p) => p.id === attack.targetId);
        const targetAssignment = game.roleAssignments?.get(attack.targetId);
        const targetRole = targetAssignment?.role || "UNKNOWN";
        const isTargetWerewolf = targetRole === ROLES.WEREWOLF || targetRole === ROLES.ALPHA_WOLF;
        const isProtected = protectedPlayerIds.has(attack.targetId);

        let outcome = "BLUNDER";
        if (isProtected) {
          outcome = "DEFLECTED";
        } else if (isTargetWerewolf) {
          outcome = "BULLSEYE";
        }

        const shotEvent = {
          nightNumber: game.nightNumber,
          hunterId: attack.hunterId,
          hunterName: hunterPlayer?.displayName || "Hunter",
          targetId: attack.targetId,
          targetName: targetPlayer?.displayName || "Target",
          targetRole,
          isTargetWerewolf,
          isProtected,
          eliminated: !isProtected,
          outcome,
        };

        hunterShotResults.push(shotEvent);

        if (!game.hunterHistory) {
          game.hunterHistory = [];
        }
        game.hunterHistory.push(shotEvent);
      }
    }

    // 8d. Guard Protection Events for 2-POV Cutscenes
    const guardEvents = [];
    if (guardProtections && guardProtections.length > 0) {
      for (const prot of guardProtections) {
        const guardPlayer = game.players.find((p) => p.id === prot.guardId);
        const targetPlayer = game.players.find((p) => p.id === prot.targetId);

        const wasAttackedByWolf = werewolfTargetId === prot.targetId;
        const wasAttackedByHunter = hunterAttacks.some((a) => a.targetId === prot.targetId);
        const wasAttacked = wasAttackedByWolf || wasAttackedByHunter;
        const attackerRole = wasAttackedByWolf ? "WEREWOLF" : (wasAttackedByHunter ? "HUNTER" : null);

        guardEvents.push({
          guardId: prot.guardId,
          guardName: guardPlayer?.displayName || "Guard",
          targetId: prot.targetId,
          targetName: targetPlayer?.displayName || "Target",
          wasAttacked,
          attackerRole,
          outcome: wasAttacked ? "DEFLECTED" : "PATROL",
        });
      }
    }

    // 9. Check victory conditions after all night eliminations have applied
    const victory = gameStateService.checkVictoryConditions(game);

    // 10. Clean up night action state for this game
    this.actionService.initNight(game.id);

    return {
      werewolfTargetId,
      protectedPlayerIds: Array.from(protectedPlayerIds),
      hunterAttacks,
      hunterShotResults,
      guardEvents,
      witchEvents,
      eliminatedPlayerIds,
      eliminatedPlayers,
      transformedCursedPlayers,
      inheritedDoppelgangers,
      allAttacksBlocked: incomingAttacks.length > 0 && eliminatedPlayerIds.length === 0,
      peacefulNight: incomingAttacks.length === 0,
      victory,
    };
  }
}

const nightResolutionService = new NightResolutionService();

module.exports = {
  NightResolutionService,
  nightResolutionService,
};
