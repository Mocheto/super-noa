/** Un jugador automático acaba cada pantalla de la abeja con los mandos de Noa, sin caerse al agua ni quedarse encerrado. */
import assert from "node:assert/strict";
import test from "node:test";
import type { Level } from "../comun/types.ts";
import { recorrer, type Paso } from "../partida/jugadorAutomatico.ts";
import { abejaLevels } from "./islaAbeja.ts";

const [elPolen, laColmena, laPradera] = abejaLevels;
const acaba = (nivel: Level, pasos: Paso[]) => {
  const r = recorrer(nivel, pasos, { limite: 1500 });
  assert.ok(r.acabada, "llega a la bandera");
  assert.equal(r.vidas, 0);
};

/** Salta encima de la flor muelle hasta que la lanza. */
const botaHasta = (y: number): Paso => ({ sube: -999, hasta: ({ pies }) => pies < y });
const bota = botaHasta(200);

test("el polen se acaba: escalón, muelle, puente, tres flores en cadena y vuelo final", () => acaba(elPolen, [
  { a: 800 }, { a: 690 }, { a: 790, sube: 306 }, { a: 1000, salta: true }, { a: 1380, salta: false },
  { a: 1960 }, { a: 1750 }, bota, { a: 1600, sube: 130 }, { a: 1525 }, { a: 2050 }, { a: 3180 },
  { a: 3640 }, { a: 3530 }, { a: 3630, sube: 306 }, { a: 3830, sube: 190 }, { a: 3830 }, { a: 3330 }, bota, { a: 3180, sube: 120 }, { a: 3090 }, { a: 4130 },
  { a: 4420 }, { a: 4610 }, bota, { a: 5090, vuela: true }, { a: 5560, salta: true, vuela: true }, { a: 6000 },
]));

test("la colmena se acaba subiendo de piso en piso y bajando una vez por polen", () => acaba(laColmena, [
  { a: 460 }, { a: 838 }, botaHasta(1515), { a: 700, vuela: true }, { a: 540, sube: 1340 }, { a: 430 }, { a: 128 }, botaHasta(1175), { a: 240, vuela: true },
  { a: 128, hasta: ({ pies }) => pies > 1300 }, { a: 650 }, { a: 128 }, botaHasta(1175), { a: 240, vuela: true }, { a: 340 }, { a: 560 }, { a: 848 }, botaHasta(835), { a: 730, vuela: true },
  { a: 620 }, { a: 420 }, { a: 490 }, { a: 430, sube: 690 }, { a: 270, sube: 610 }, { a: 270 }, { a: 128, hasta: ({ x, pies }) => pies < 495 || Math.abs(x - 128) < 14 && pies > 839 }, botaHasta(495), { a: 240, vuela: true }, { a: 760 },
]));

test("la pradera se acaba y lleva al Oso Goloso", () => {
  assert.equal(laPradera.boss, "honey-bear");
  acaba(laPradera, [
    { a: 200 }, { a: 400 }, { a: 290 }, { a: 390, sube: 306 }, { a: 565, sube: 190 }, { a: 565 }, { a: 745 }, { a: 1800 },
    { a: 2400, sube: 290 }, { a: 2405 }, { a: 1890 }, bota, { a: 2000, sube: 110 }, { a: 2070 }, { a: 2570 }, { a: 2860 },
    { a: 3320, salta: true, vuela: true }, { a: 3330 }, { a: 4010 }, { a: 4100, sube: 290 }, { a: 4125 }, { a: 4420 }, bota, { a: 4300, sube: 110 }, { a: 4285 }, { a: 4690 },
    { a: 4580 }, { a: 4680, sube: 306 }, { a: 4860, sube: 190 }, { a: 5040 }, { a: 5560, salta: true, vuela: true }, { a: 6100 },
  ]);
});
