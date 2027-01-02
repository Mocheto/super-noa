import assert from "node:assert/strict";
import test from "node:test";
import { levels } from "./levels.ts";
import { nivelesCampana } from "./nivelesIndice.ts";
import { campaignLevels, campaignUnlockIndex, levelIndex, nextLevelIndex, pantallaPorJugar } from "./routes.ts";

test("todas las rutas declaradas llevan a pantallas existentes", () => {
  for (const level of levels) {
    for (const id of [level.route?.next, level.route?.required, level.route?.waterExit, level.route?.secretExit]) {
      if (id) assert.ok(levelIndex(id) >= 0, `${level.id} apunta a ${id}`);
    }
    if (level.waterEntrance) assert.ok(level.route?.waterExit, `${level.id} necesita salida al agua`);
    if (level.rewardBlocks.some((block) => block.reward === "secret-vine")) assert.ok(level.route?.secretExit, `${level.id} necesita salida secreta`);
  }
});

test("la ruta normal evita el agua y la laguna vuelve al bosque de los jabalíes", () => {
  for (const id of ["3-3", "A-3"]) {
    const level = levels[levelIndex(id)];
    assert.equal(levels[nextLevelIndex(level)].id, "4-1");
    assert.equal(campaignUnlockIndex(level), campaignLevels.findIndex((candidate) => candidate.id === "4-1"));
  }
  assert.equal(levels[nextLevelIndex(levels[levelIndex("A-1")])].id, "A-2");
  assert.equal(levels[nextLevelIndex(levels[levelIndex("A-2")])].id, "A-3");
  assert.equal(levels[levelIndex("3-3")].route?.waterExit, "A-1");
  assert.equal(levels[levelIndex("4-3")].route?.secretExit, "S-1");
  assert.equal(levels[nextLevelIndex(levels[levelIndex("6-3")])].id, "9-1");
  assert.equal(campaignUnlockIndex(levels[levelIndex("6-3")]), campaignLevels.findIndex((level) => level.id === "9-1"));
  assert.equal(levels[nextLevelIndex(levels[levelIndex("9-3")])].id, "10-1");
  assert.equal(levels[nextLevelIndex(levels[levelIndex("10-3")])].id, "11-1");
  assert.equal(levels[nextLevelIndex(levels[levelIndex("11-3")])].id, "12-1");
  assert.equal(levels[nextLevelIndex(levels[levelIndex("12-3")])].id, "13-1");
  assert.equal(levels[nextLevelIndex(levels[levelIndex("13-3")])].id, "14-1");
  assert.equal(levels[nextLevelIndex(levels[levelIndex("14-3")])].id, "15-1");
  assert.equal(nextLevelIndex(levels[levelIndex("15-3")]), levelIndex("16-1"));
  assert.equal(nextLevelIndex(levels[levelIndex("16-3")]), levelIndex("17-1"));
  assert.equal(campaignLevels[campaignUnlockIndex(campaignLevels.find(({ id }) => id === "17-3")!)].id, "18-1");
  assert.equal(campaignLevels.at(-1)!.id, "18-13");
});

test("CONTINUAR lleva a la primera pantalla de la campaña sin terminar y, con ella hecha, a las demás abiertas", () => {
  const id = (hechas: string[], cerradas: string[] = []) => {
    const index = pantallaPorJugar(nivelesCampana, (n) => !cerradas.includes(nivelesCampana[n].id), Object.fromEntries(hechas.map((hecha) => [hecha, { completed: true }])));
    return nivelesCampana[index]?.id;
  };
  const campana = campaignLevels.map((level) => level.id);
  const todas = nivelesCampana.map((level) => level.id);
  assert.equal(id([]), "1-1");
  assert.equal(id(["1-1", "1-3"]), "1-2");
  assert.equal(id(["1-1"], ["1-2", "1-3"]), todas.find((otra) => !["1-1", "1-2", "1-3"].includes(otra) && campana.includes(otra)));
  assert.ok(!campana.includes(id(campana) ?? ""));
  assert.equal(id(todas), undefined);
});
