import assert from "node:assert/strict";
import test from "node:test";
import { friendCatalog } from "./friends.ts";
import { levels, waterLevels } from "../niveles/levels.ts";
import { emptyProgress, parseProgress, serializeProgress } from "./progress.ts";

const usedKinds = new Set([...levels, ...waterLevels].flatMap((level) => level.enemies.map((enemy) => enemy.kind)));

test("cada tipo de enemigo del juego tiene su ficha y no sobra ninguna", () => {
  const kinds = friendCatalog.map((entry) => entry.kind);
  assert.equal(new Set(kinds).size, kinds.length);
  assert.deepEqual(new Set(kinds), usedKinds);
  for (const entry of friendCatalog) {
    assert.ok(entry.world >= 1 && entry.world <= 17);
    assert.ok(entry.name.length >= 1 && entry.name.length < 40, `${entry.kind}: «${entry.name}»`);
  }
});

test("una partida guardada cuando había paseos y corazones se lee igual y los deja atrás", () => {
  const actual = { ...emptyProgress, unlocked: 3, stickers: ["sticker-1-1"] };
  const vieja = JSON.stringify({ ...JSON.parse(serializeProgress(actual)), friends: { slime: { hearts: 5 } }, restStops: { 1: { visited: true, greeted: ["slime"] } } });
  const leida = parseProgress(vieja);
  assert.deepEqual(leida, parseProgress(serializeProgress(actual)));
  assert.ok(!("friends" in leida) && !("restStops" in leida));
});
