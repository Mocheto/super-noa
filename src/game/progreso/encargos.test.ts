import assert from "node:assert/strict";
import test from "node:test";
import { friendData } from "./friendData.ts";
import { levels } from "../niveles/levels.ts";
import { rectanglesOverlap } from "../partida/gameplay.ts";
import { DIAS_DE_DESCANSO, encargoDeHoy, encargoPorDar, ENCARGOS, MANZANAS_ENCARGO, normalizeEncargos, sitioDelEncargo, type EncargosProgress } from "./encargos.ts";
import { emptyProgress, fusionarProgreso, lifetimeApples, parseProgress, serializeProgress, type Progress } from "./progress.ts";
import { devolverEncargo, encontrarEncargo } from "./progressAcciones.ts";

const dia = (n: number) => new Date(2027, 0, n, 12);
const superadas = (...ids: string[]) => Object.fromEntries(ids.map((id) => [id, { completed: true, bestApples: 0 }]));
const TODAS = superadas(...ENCARGOS.map(({ pantalla }) => pantalla));

test("cada encargo es de un amigo de su mundo y lo perdido está sobre un saliente, sin tapar nada", () => {
  assert.equal(ENCARGOS.length, 10);
  assert.equal(new Set(ENCARGOS.map(({ id }) => id)).size, 10);
  for (const encargo of ENCARGOS) {
    assert.equal(friendData.find(({ kind }) => kind === encargo.amigo)?.world, encargo.mundo, encargo.id);
    const nivel = levels.find(({ id }) => id === encargo.pantalla)!;
    assert.equal(nivel.world, encargo.mundo);
    for (const { x, y } of encargo.sitios) {
      const caja = { x: x - 28, y: y - 56, width: 56, height: 56 };
      assert.ok(nivel.platforms.some((p) => p.y === y && y < 400 && p.x <= x - 28 && p.x + p.width >= x + 28), `${encargo.id}: ${x}, ${y} no está sobre un saliente`);
      assert.ok(!nivel.platforms.some((p) => rectanglesOverlap(caja, p)), `${encargo.id}: dentro de una plataforma`);
      for (const item of nivel.items) assert.ok(!rectanglesOverlap(caja, { x: item.x, y: item.y, width: 40, height: 40 }), `${encargo.id}: sobre ${item.id}`);
      for (const bloque of nivel.rewardBlocks) assert.ok(!rectanglesOverlap(caja, { x: bloque.x, y: bloque.y, width: 48, height: 48 }), `${encargo.id}: sobre una caja`);
    }
  }
});

test("solo pide quien vive en una pantalla superada, y uno al día", () => {
  assert.equal(encargoDeHoy(undefined, {}, dia(1)), null);
  let progreso: Progress = { ...emptyProgress, levelStats: superadas("5-1", "3-1") };
  assert.equal(encargoDeHoy(progreso.encargos, progreso.levelStats, dia(1))?.id, "catalejo");
  progreso = encontrarEncargo(progreso, "catalejo");
  assert.equal(encargoPorDar(progreso.encargos)?.id, "catalejo");
  assert.equal(encargoDeHoy(progreso.encargos, progreso.levelStats, dia(1)), null);
  const antes = lifetimeApples(progreso);
  progreso = devolverEncargo(progreso, dia(1));
  assert.equal(lifetimeApples(progreso) - antes, MANZANAS_ENCARGO);
  assert.deepEqual(progreso.encargos?.recuerdos, ["catalejo"]);
  assert.equal(devolverEncargo(progreso, dia(1)), progreso);
  assert.equal(encargoDeHoy(progreso.encargos, progreso.levelStats, dia(1)), null);
  assert.equal(encargoDeHoy(progreso.encargos, progreso.levelStats, dia(2))?.id, "manta");
  // Hechos los de sus pantallas, espera a que supere otra.
  progreso = devolverEncargo(encontrarEncargo(progreso, "manta"), dia(2));
  assert.equal(encargoDeHoy(progreso.encargos, progreso.levelStats, dia(9)), null);
});

test("con los diez recuerdos vuelven a perder cosas cada tres días, en otro sitio y sin otro recuerdo", () => {
  let progreso: Progress = { ...emptyProgress, levelStats: TODAS };
  for (let n = 1; n <= 10; n += 1) {
    const encargo = encargoDeHoy(progreso.encargos, TODAS, dia(n))!;
    assert.deepEqual(sitioDelEncargo(encargo, progreso.encargos), encargo.sitios[0]);
    progreso = devolverEncargo(encontrarEncargo(progreso, encargo.id), dia(n));
  }
  assert.equal(progreso.encargos?.recuerdos.length, 10);
  assert.equal(encargoDeHoy(progreso.encargos, TODAS, dia(10 + DIAS_DE_DESCANSO - 1)), null);
  const otra = encargoDeHoy(progreso.encargos, TODAS, dia(10 + DIAS_DE_DESCANSO))!;
  assert.equal(otra.id, ENCARGOS[0].id);
  assert.notDeepEqual(sitioDelEncargo(otra, progreso.encargos), otra.sitios[0]);
  progreso = devolverEncargo(encontrarEncargo(progreso, otra.id), dia(13));
  assert.equal(progreso.encargos?.recuerdos.length, 10);
  assert.equal(encargoDeHoy(progreso.encargos, TODAS, dia(16))?.id, ENCARGOS[1].id);
});

test("se guarda, tolera lo raro y dos pestañas no devuelven lo mismo dos veces", () => {
  const encontrado = encontrarEncargo({ ...emptyProgress, levelStats: TODAS }, "gorro");
  assert.deepEqual(parseProgress(serializeProgress(encontrado)).encargos, encontrado.encargos);
  const devuelto = devolverEncargo(encontrado, dia(1));
  const fusion = fusionarProgreso(encontrado, devuelto);
  assert.equal(encargoPorDar(fusion.encargos), null);
  assert.deepEqual(fusion.encargos?.recuerdos, ["gorro"]);
  assert.equal(normalizeEncargos("x"), undefined);
  assert.deepEqual(normalizeEncargos({ recuerdos: ["gorro", "nada", 3, "gorro"], encontrados: 9, devueltos: -2, ultimo: "nada", dia: "ayer" }),
    { recuerdos: ["gorro"], encontrados: 1, devueltos: 1 } satisfies EncargosProgress);
});
