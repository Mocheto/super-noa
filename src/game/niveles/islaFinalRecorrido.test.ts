/** Un jugador automático acaba el boceto de la isla final cambiando de animal, y cada reto pide el suyo. */
import assert from "node:assert/strict";
import test from "node:test";
import { recorrer, type Paso } from "../partida/jugadorAutomatico.ts";
import { islaFinalLevels } from "./islaFinal.ts";
import type { Level } from "../comun/types.ts";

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
  const r = recorrer(islaFinalLevels[0], TODO.flat(), { limite: 900 });
  assert.ok(r.acabada); assert.equal(r.vidas, 0);
});
const llega = (pasos: Paso[]) => { try { recorrer(islaFinalLevels[0], pasos, { limite: 420 }); return true; } catch { return false; } };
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

const [, laTorre, elRelevo, enElAire, laGranVuelta] = islaFinalLevels;
const sube = (x: number, alto: number): Paso => ({ a: x, nada: "sube", hasta: ({ pies }) => pies < alto });
const posa = (x: number, y: number): Paso => ({ a: x, nada: "baja", hasta: ({ pies }) => Math.abs(pies - y) < 3 });
const calienta = (x: number, alto: number): Paso => ({ a: x, roe: true, hasta: ({ pies }) => pies < alto });
const planea = (a: number, y: number): Paso => ({ a, vuela: true, hasta: ({ pies }) => Math.abs(pies - y) < 3 });
const acaba = (nivel: Level, pasos: Paso[]) => { const r = recorrer(nivel, pasos, { limite: 900 }); assert.ok(r.acabada); assert.equal(r.vidas, 0); };
const no = (nivel: Level, pasos: Paso[], que: string) => { let vidas = 1; try { vidas = recorrer(nivel, pasos, { limite: 420 }).vidas; } catch { /* Se queda atascada: es lo que se espera. */ } assert.ok(vidas > 0, que); };

export const TORRE: Paso[] = [
  { a: 700 }, { forma: "dragona" }, { a: 838, salta: true }, calienta(838, 1768), { a: 650, salta: true }, { a: 340 },
  { forma: "pinguina" }, { a: 165, nada: "baja", hasta: ({ pies }) => pies > 2140 }, sube(165, 1700), { a: 365, nada: "sube", hasta: ({ pies }) => pies < 1520 }, posa(365, 1520), { a: 392 }, { a: 450, sube: 1340, luego: 640 }, { a: 650 },
  { forma: "raton" }, { a: 880, roe: true }, { forma: "abeja" }, { a: 880 }, { forma: "raton" }, { a: 640 }, { forma: "abeja" }, { a: 600 }, { a: 250, salta: true, vuela: true }, { a: 190, sube: 1230 }, { a: 120, salta: true, hasta: ({ pies }) => pies < 890 }, { a: 300, nada: "baja", hasta: ({ pies }) => Math.abs(pies - 910) < 3 },
  { forma: "raton" }, { a: 540 }, { forma: "dragona" }, { a: 580, roe: true }, { a: 838, salta: true }, calienta(838, 478), { a: 700, salta: true }, { a: 300 },
];
test("la torre se acaba piso a piso", () => acaba(laTorre, TORRE));

export const RELEVO: Paso[] = [
  { forma: "abeja" }, { a: 460 }, { a: 740 }, { forma: "raton" }, { a: 1060 }, { forma: "abeja" }, { a: 1290 }, { a: 1740 }, { a: 1860 }, { forma: "pinguina" }, baja(2000, 980), { a: 2480, nada: "baja", hasta: ({ x }) => x > 2460 }, sube(2520, 530), { a: 2640, nada: "sube", hasta: ({ x, pies }) => x > 2610 && Math.abs(pies - 540) < 3 },
  { forma: "abeja" }, { a: 2760 }, { a: 3080 }, { forma: "raton" }, { a: 3306, roe: true }, { forma: "abeja" }, { a: 3316 }, { a: 3930, salta: true, vuela: true }, { forma: "dragona" }, { a: 4000, roe: true }, { a: 4740 }, { forma: "pinguina" }, baja(4880, 1030), { a: 5040, nada: "baja", hasta: ({ x }) => x > 5020 }, sube(5060, 260), { a: 5200, nada: "baja", hasta: ({ pies, x }) => x > 5110 && Math.abs(pies - 290) < 3 }, { a: 6300 },
];
test("el relevo se acaba pasando el polen de un animal a otro", () => acaba(elRelevo, RELEVO));

export const AIRE: Paso[] = [
  { a: 860 }, { forma: "pinguina" }, baja(1020, 1030), sube(1100, 420), { a: 1900, nada: "sube", hasta: ({ pies }) => pies < 210 }, { forma: "abeja" }, planea(1900, 420), { a: 2400 }, { forma: "dragona" }, { a: 2538, salta: true }, calienta(2538, 294), { forma: "raton" }, { a: 2800, roe: true }, { a: 3360 },
  { forma: "pinguina" }, baja(3500, 900), { a: 3820, nada: "baja", hasta: ({ x }) => x > 3800 }, { a: 3922, nada: "sube", hasta: ({ x, pies }) => x > 3912 && pies < 760 }, { forma: "raton" }, { a: 3922, roe: true, hasta: ({ pies }) => pies < 610 }, { a: 3922, sube: 540, luego: 4060, roe: true }, { a: 4860 },
  { forma: "pinguina" }, baja(5060, 1030), sube(5140, 420), { a: 6000, nada: "sube", hasta: ({ pies }) => pies < 210 }, { forma: "abeja" }, planea(6000, 420), { a: 6800 },
];
test("en el aire se acaba cambiando sin pisar el suelo", () => acaba(enElAire, AIRE));

export const VUELTA: Paso[] = [
  { a: 380 }, { forma: "dragona" }, { a: 528, salta: true }, calienta(528, 134), { forma: "abeja" }, { a: 1320, salta: true, vuela: true }, { forma: "raton" }, { a: 1424, cava: 386, hasta: ({ pies }) => pies > 400 }, { forma: "pinguina" }, baja(1448, 1000), baja(1800, 1030), sube(1930, 530), { a: 2090, nada: "sube", hasta: ({ x, pies }) => x > 2020 && Math.abs(pies - 540) < 3 }, { a: 2110 }, { forma: "abeja" }, { a: 2600, salta: true, vuela: true },
  { a: 3440 }, { a: 3660 }, { forma: "pinguina" }, baja(3820, 1000), { a: 4260, nada: "baja", hasta: ({ x }) => x > 4240 }, sube(4320, 530), { a: 4460, nada: "sube", hasta: ({ x, pies }) => x > 4410 && Math.abs(pies - 540) < 3 }, { forma: "raton" }, { a: 4960 }, { forma: "abeja" }, { a: 5120 },
  { a: 5800 }, { forma: "dragona" }, { a: 5860, roe: true }, { a: 6220 }, { forma: "abeja" }, { a: 6320 }, { a: 6560 }, { forma: "dragona" }, { a: 6698, salta: true }, calienta(6698, 254), { a: 6840, salta: true }, { forma: "abeja" }, { a: 6900 },
  { a: 7980 }, { forma: "dragona" }, { a: 8168, salta: true }, calienta(8168, 270), { forma: "raton" }, { a: 8440, roe: true }, { forma: "abeja" }, { a: 8470 }, { a: 9100, salta: true, vuela: true }, { a: 9500 },
];
test("la gran vuelta se acaba con sus cadenas", () => acaba(laGranVuelta, VUELTA));

test("los retos de las pantallas difíciles no se saltan con otro animal", () => {
  const hasta = (pasos: Paso[], n: number) => pasos.slice(0, n);
  for (const forma of ["raton", "dragona", "pinguina"] as const) {
    no(elRelevo, [...hasta(RELEVO, 16), { forma: "raton" }, { a: 3306, roe: true }, { forma }, { a: 3930, salta: true }], `foso ${forma}`);
    no(enElAire, [...hasta(AIRE, 5), { forma }, { a: 1900, nada: "sube", hasta: ({ x, pies }) => x > 1500 && pies < 424 }], `aire ${forma}`);
    no(laGranVuelta, [...hasta(VUELTA, VUELTA.findIndex(({ a }) => a === 2110) + 1), { forma }, { a: 2600, salta: true }], `orilla ${forma}`);
  }
  no(laGranVuelta, [...VUELTA.slice(0, VUELTA.findIndex(({ a }) => a === 6220) + 1), { a: 6560 }, { forma: "dragona" }, { a: 6698, salta: true }, calienta(6698, 254), { a: 6840, salta: true }, { forma: "abeja" }, { a: 7300 }], "cima sin polen");
});

/** La pegatina de cada pantalla se coge yendo a por ella. */
const coge = (nivel: Level, id: string, pasos: Paso[]) => test(`${id} se alcanza`, () => { const r = recorrer(nivel, pasos, { limite: 900 }); assert.deepEqual(r.pegatinas, [id]); assert.equal(r.vidas, 0); });
coge(islaFinalLevels[0], "sticker-z-1", [...QUESO, ...GLOBO, { a: 2270 }, { forma: "pinguina" }, baja(2340, 1036)]);
coge(laTorre, "sticker-z-2", [...TORRE.slice(0, -2), { a: 926, salta: true }]);
coge(elRelevo, "sticker-z-3", [...RELEVO.slice(0, RELEVO.findIndex(({ a }) => a === 4880) + 1), { a: 5040, nada: "baja", hasta: ({ x }) => x > 5030 }]);
coge(enElAire, "sticker-z-4", [...AIRE.slice(0, 4), { a: 1900, nada: "sube", hasta: ({ x }) => x > 1290 }, { forma: "abeja" }]);
coge(laGranVuelta, "sticker-z-5", [...VUELTA.slice(0, VUELTA.findIndex(({ a }) => a === 1800) + 1), { a: 1950, nada: "baja", hasta: ({ x }) => x > 1936 }]);
