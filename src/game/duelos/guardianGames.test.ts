import assert from "node:assert/strict";
import test from "node:test";
import { bossCatalog } from "./bosses.ts";
import { GUARDIAN_GAME_ROUNDS, guardianGames, isGuardianGameId, makeGuardianTarget } from "./guardianGames.ts";

test("el guardián que sigue con este juego tiene un juego corto, tres opciones y reto sin azar", () => {
  assert.equal(Object.keys(guardianGames).length, 1);
  for (const [id, game] of Object.entries(guardianGames)) {
    assert.equal(game.options.length, 3, id);
    assert.ok(game.instruction.length > 20, id);
    assert.equal(bossCatalog[id as keyof typeof bossCatalog].challenge.id, "perfect-game", id);
    assert.equal(isGuardianGameId(id as keyof typeof bossCatalog), true, id);
  }
});

test("la pista de cada ronda sale de las opciones", () => {
  assert.equal(GUARDIAN_GAME_ROUNDS, 5);
  for (const game of Object.values(guardianGames)) assert.deepEqual([0, 1, 2, 3].map((azar) => makeGuardianTarget(game, azar).id), [0, 1, 2, 0].map((i) => game.options[i].id));
});
