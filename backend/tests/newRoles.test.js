import { describe, it, expect, beforeEach } from "vitest";
import { ROLES, FACTIONS, PLAYER_STATUS, PHASES, ACTION_TYPES, SEER_RESULTS } from "../src/constants/index.js";
import { roleAssignmentService } from "../src/services/roleAssignmentService.js";
import { votingService } from "../src/services/votingService.js";
import { nightActionService } from "../src/services/nightActionService.js";
import { NightResolutionService } from "../src/services/nightResolutionService.js";

describe("New Roles Implementation", () => {
  describe("Role Pool Generation", () => {
    it("generates role pool with Mayor, Alpha Werewolf, Apprentice Seer, and Cursed", () => {
      const config = {
        werewolfCount: 1,
        alphaWolfCount: 1,
        seerCount: 1,
        guardCount: 1,
        hunterCount: 1,
        witchCount: 1,
        mayorCount: 1,
        apprenticeSeerCount: 1,
        cursedCount: 1,
        troublemakerEnabled: false,
      };

      const pool = roleAssignmentService.generateRolePool(10, config);
      expect(pool).toContain(ROLES.WEREWOLF);
      expect(pool).toContain(ROLES.ALPHA_WOLF);
      expect(pool).toContain(ROLES.MAYOR);
      expect(pool).toContain(ROLES.APPRENTICE_SEER);
      expect(pool).toContain(ROLES.CURSED);
      expect(pool).toContain(ROLES.VILLAGER);
      expect(pool.length).toBe(10);
    });
  });

  describe("Mayor Double Vote", () => {
    it("weights Mayor vote as 2 votes in daytime voting resolution", () => {
      const gameId = "game-mayor-test";
      votingService.initVoting(gameId);

      const game = {
        id: gameId,
        phase: PHASES.DAY_VOTING,
        players: [
          { id: "p-mayor", displayName: "Mayor Bob", status: PLAYER_STATUS.ALIVE },
          { id: "p-v1", displayName: "Villager Alice", status: PLAYER_STATUS.ALIVE },
          { id: "p-wolf", displayName: "Wolf Dan", status: PLAYER_STATUS.ALIVE },
        ],
        roleAssignments: new Map([
          ["p-mayor", { role: ROLES.MAYOR }],
          ["p-v1", { role: ROLES.VILLAGER }],
          ["p-wolf", { role: ROLES.WEREWOLF }],
        ]),
      };

      // p-v1 votes for p-mayor (1 vote)
      votingService.submitVote(game, "p-v1", "p-mayor");

      // p-mayor votes for p-wolf (counts as 2 votes!)
      votingService.submitVote(game, "p-mayor", "p-wolf");

      const result = votingService.resolveVotes(game);
      // p-wolf has 2 votes (from Mayor), p-mayor has 1 vote (from p-v1)
      expect(result.eliminatedPlayerId).toBe("p-wolf");
      expect(result.eliminatedPlayerName).toBe("Wolf Dan");
    });
  });

  describe("Alpha Werewolf", () => {
    it("appears as NOT_WEREWOLF when investigated by Seer", () => {
      const game = {
        roleAssignments: new Map([
          ["alpha-1", { role: ROLES.ALPHA_WOLF }],
          ["wolf-1", { role: ROLES.WEREWOLF }],
          ["villager-1", { role: ROLES.VILLAGER }],
        ]),
      };

      expect(nightActionService.investigateTarget(game, "alpha-1")).toBe(SEER_RESULTS.NOT_WEREWOLF);
      expect(nightActionService.investigateTarget(game, "wolf-1")).toBe(SEER_RESULTS.WEREWOLF);
      expect(nightActionService.investigateTarget(game, "villager-1")).toBe(SEER_RESULTS.NOT_WEREWOLF);
    });
  });

  describe("Cursed Role Transformation", () => {
    it("transforms into Werewolf instead of dying when attacked by wolves", () => {
      const mockActionService = {
        getGameActions: () => ({
          werewolfTargets: new Map([["w1", "cursed-1"]]),
          guardTargets: new Map(),
          hunterTargets: new Map(),
          witchActions: new Map(),
        }),
        getCoordinatedWerewolfTarget: () => "cursed-1",
        initNight: () => {},
      };

      const resolutionService = new NightResolutionService(mockActionService);

      const game = {
        id: "game-cursed-test",
        players: [
          { id: "w1", displayName: "Wolf 1", status: PLAYER_STATUS.ALIVE },
          { id: "cursed-1", displayName: "Cursed Villager", status: PLAYER_STATUS.ALIVE },
        ],
        roleAssignments: new Map([
          ["w1", { role: ROLES.WEREWOLF, faction: FACTIONS.WEREWOLF }],
          ["cursed-1", { role: ROLES.CURSED, faction: FACTIONS.VILLAGE }],
        ]),
      };

      const result = resolutionService.resolveNight(game);

      // Cursed player must NOT be in eliminated list!
      expect(result.eliminatedPlayerIds).not.toContain("cursed-1");
      expect(result.transformedCursedPlayers.map((p) => p.id)).toContain("cursed-1");

      // Their role assignment is now Werewolf!
      const updatedRole = game.roleAssignments.get("cursed-1");
      expect(updatedRole.role).toBe(ROLES.WEREWOLF);
      expect(updatedRole.faction).toBe(FACTIONS.WEREWOLF);
    });
  });
});
