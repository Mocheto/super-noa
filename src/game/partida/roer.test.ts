import assert from "node:assert/strict";
import test from "node:test";
import { islaLevels } from "../niveles/islaRatoncita.ts";
import { createInitialPlayer } from "./gameState.ts";
import { alcance, avanzarRoer, crearRoer, esErizo, hacerRatoncita, quesosEnteros } from "./roer.ts";

const queso = (x: number, y: number) => ({ x, y, width: 48, height: 48 });
/** Delante, encima y debajo de una ratoncita de pie en (110, 200). */
const QUESOS = [queso(144, 174), queso(96, 110), queso(96, 200)];
const noa = (cambios = {}) => {
  const player = createInitialPlayer(islaLevels[0]);
  hacerRatoncita(player);
  return Object.assign(player, { x: 108, y: 174, grounded: true, facing: 1 as const }, cambios);
};

test("roe lo de delante; parada sin nada delante, lo de debajo; y saltando, lo de encima", () => {
  const roer = crearRoer();
  assert.equal(alcance(noa(), QUESOS, roer, true), 0);
  assert.equal(alcance(noa({ facing: -1 }), QUESOS, roer, true), 2);
  assert.equal(alcance(noa({ facing: -1, vx: 250 }), QUESOS, roer, true), -1, "corriendo no cava");
  assert.equal(alcance(noa({ facing: -1 }), QUESOS, roer, false), -1, "con el botón sujeto no cava sin querer");
  assert.equal(alcance(noa({ grounded: false, y: 164 }), QUESOS, roer, true), 1);
});

test("un mordisco quita un bloque, y el siguiente espera", () => {
  const roer = crearRoer(), player = noa();
  assert.equal(avanzarRoer(player, QUESOS, roer, true, true, 1 / 60), 0);
  assert.equal(quesosEnteros(QUESOS, roer).length, 2);
  assert.equal(avanzarRoer(player, QUESOS, roer, true, true, 1 / 60), -1);
  for (let n = 0; n < 20; n++) avanzarRoer(player, QUESOS, roer, false, false, 1 / 60);
  assert.equal(quesosEnteros(QUESOS, roer).length, 1, "la pulsación de la espera no se pierde, y luego, sin pulsar, no roe");
});

test("Noa cabe por donde los erizos no", () => {
  const erizos = islaLevels[0].enemies.filter(esErizo), player = noa();
  assert.equal(erizos.length, 2);
  for (const erizo of erizos) assert.ok(erizo.height > 48 && player.height < 48 && player.width < 48);
});
