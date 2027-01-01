/** Un jugador automático acaba el boceto de la isla final cambiando de animal, y cada reto pide el suyo. */
import assert from "node:assert/strict";
import test from "node:test";
import { recorrer, type Paso } from "../partida/jugadorAutomatico.ts";
import { islaFinal } from "./islaFinal.ts";

const baja = (x: number, hondo: number): Paso => ({ a: x, nada: "baja", hasta: ({ x: a, pies }) => Math.abs(a - x) < 16 && pies >= hondo });
const QUESO: Paso[] = [{ a: 660 }, { forma: "raton" }, { a: 1000, roe: true }];
const GLOBO: Paso[] = [{ a: 1400 }, { forma: "dragona" }, { a: 1528, salta: true }, { a: 1528, roe: true, hasta: ({ pies }) => pies < 268 }, { a: 1700, salta: true }, { a: 2150 }];
const POZA: Paso[] = [{ a: 2270 }, { forma: "pinguina" }, baja(2440, 1000), baja(2780, 980), { a: 2800, nada: "sube", hasta: ({ pies }) => pies < 535 }, { a: 2990, nada: "sube", hasta: ({ x, pies }) => x > 2930 && Math.abs(pies - 540) < 2 }];
const FLOR: Paso[] = [{ a: 3180 }, { forma: "abeja" }, { a: 3260 }, { a: 3560 }, { a: 4060, salta: false }];
const subeAlto: Paso[] = [{ forma: "dragona" }, { a: 4208, salta: true }, { a: 4208, roe: true, hasta: ({ pies }) => pies < 136 }];
const VUELO: Paso[] = [...subeAlto, { forma: "abeja" }, { a: 4940, vuela: true, salta: true }];
const POZO: Paso[] = [{ a: 5124 }, { forma: "raton" }, { a: 5124, cava: 386, hasta: ({ pies }) => pies > 400 }, { forma: "pinguina" }, baja(5148, 1000), baja(5460, 1030), { a: 5460, nada: "sube", hasta: ({ pies }) => pies < 260 }, { a: 5700, nada: "baja", hasta: ({ pies, x }) => x > 5620 && Math.abs(pies - 290) < 2 }, { a: 6400 }];
const TODO = [QUESO, GLOBO, POZA, FLOR, VUELO, POZO];

test("se acaba cambiando de animal, sin perder vidas", () => {
  const r = recorrer(islaFinal, TODO.flat(), { limite: 900 });
  assert.ok(r.acabada); assert.equal(r.vidas, 0);
});
const llega = (pasos: Paso[]) => { try { recorrer(islaFinal, pasos, { limite: 420 }); return true; } catch { return false; } };
test("cada reto pide su animal", () => {
  for (const forma of ["dragona", "abeja", "pinguina"] as const) assert.equal(llega([{ a: 660 }, { forma }, { a: 1000, roe: true }]), false, `queso ${forma}`);
  for (const forma of ["raton", "abeja", "pinguina"] as const) {
    assert.equal(llega([...QUESO, { a: 1400 }, { forma }, { a: 1528, salta: true }, { a: 1700, roe: true, salta: true }]), false, `globo ${forma}`);
  }
  for (const forma of ["raton", "abeja", "dragona"] as const) assert.equal(llega([...QUESO, ...GLOBO, { a: 2270 }, { forma }, { a: 2780, salta: true }]), false, `poza ${forma}`);
  const hasta = [...QUESO, ...GLOBO, ...POZA];
  for (const forma of ["raton", "dragona", "pinguina"] as const) assert.equal(llega([...hasta, { a: 3180 }, { forma }, { a: 3260 }, { a: 3560 }, { a: 3800, roe: true }]), false, `flor ${forma}`);
  for (const forma of ["raton", "dragona", "pinguina"] as const) assert.equal(llega([...hasta, ...FLOR, ...subeAlto, { forma }, { a: 4940, salta: true }]), false, `vuelo ${forma}`);
});
