/** Un jugador automático acaba cada pantalla nueva de la abeja con los mandos de Noa. */
import assert from "node:assert/strict";
import test from "node:test";
import type { Level } from "../comun/types.ts";
import { recorrer, type Paso } from "../partida/jugadorAutomatico.ts";
import { jardinDeNoche, laMiel, mezclarColores } from "./islaAbejaMas.ts";

const prueba = (nombre: string, base: Omit<Level, "title" | "subtitle">, pasos: Paso[], limite = 1200) => test(nombre, () => {
  const r = recorrer({ ...base, title: "", subtitle: "" }, pasos, { limite });
  assert.ok(r.acabada, "no llega a la bandera"); assert.equal(r.vidas, 0); assert.ok(r.perdida < 20, `Noa no se ve durante ${r.perdida} pasos`);
});
/** Empuja hacia la pared sin saltar hasta tener los pies a esa altura. */
const trepa = (x: number, y: number): Paso => ({ a: x, hasta: ({ pies }) => pies <= y });
/** Salta de la pared y espera a pegarse en la de enfrente. */
const cruza = (x: number): Paso => ({ a: x, salta: true, hasta: ({ x: a }) => Math.abs(a - x) < 2 });
prueba("la miel: pared, techo sobre el lago, chimenea y vuelo", laMiel, [
  trepa(700, 761), { a: 1000 }, { a: 1480 }, { a: 1520, salta: true, hasta: ({ pies }) => pies < 930 }, { a: 2540, hasta: ({ x }) => x > 2520 }, { a: 2620, salta: true, hasta: ({ pies }) => pies > 1030 },
  { a: 2960 }, trepa(3060, 870), cruza(2901), trepa(2870, 710), cruza(3029), trepa(3060, 540), cruza(2901), trepa(2870, 400), cruza(3029), trepa(3060, 251), { a: 3200 },
  { a: 4179, salta: true, vuela: true }, trepa(4220, 401), { a: 4940 },
]);
const bota = (y: number): Paso => ({ sube: -999, hasta: ({ pies }) => pies < y });
prueba("mezclar: verde, naranja en alto y morado para llegar al último verde", mezclarColores, [
  { a: 400 }, { a: 700 }, { a: 940 }, { a: 700 }, { a: 1160 }, { a: 1700 }, { a: 1940 }, { a: 1840 }, { a: 1930, sube: 306 }, { a: 2170, sube: 190 }, { a: 2170 }, { a: 2420 }, { a: 2640 }, { a: 2420 }, { a: 2880 }, { a: 3900 },
  { a: 3990 }, { a: 4480 }, { a: 4740 }, { a: 4480 }, { a: 4240 }, bota(150), { a: 4120, sube: 130 }, { a: 4060 }, { a: 4480 }, { a: 4740 }, { a: 4480 }, { a: 5040 }, { a: 5780 },
]);
prueba("de noche: dos, cuatro y seis luciérnagas encienden las tres flores", jardinDeNoche, [
  { a: 1760 }, { a: 2560 }, { a: 2400 }, { a: 1400 },
  { a: 1120, sube: 1030 }, { a: 950, sube: 910 }, { a: 690, sube: 790 }, { a: 540 }, { a: 720 }, { a: 900, sube: 790, hasta: ({ pies, x }) => pies > 905 && x > 870 }, { a: 1100, sube: 790 }, { a: 1290, sube: 660 }, { a: 1340 },
  { a: 2860 }, { a: 3140, sube: 1030 }, { a: 3350, sube: 910 }, { a: 3550, sube: 800 }, { a: 3770, sube: 690 }, { a: 3850 }, { a: 3590 }, { a: 3380, sube: 660 }, { a: 3130, sube: 560 }, { a: 3060 },
  { a: 2240, hasta: ({ x, pies }) => x < 2260 && pies > 1150 }, { a: 1930, sube: 1030 }, { a: 2100, sube: 900 }, { a: 1930, sube: 770 }, { a: 2100, sube: 640 }, { a: 1930, sube: 510 }, { a: 2120, sube: 400 }, { a: 2380 },
]);

/** La pegatina de cada pantalla se coge yendo a por ella. */
const coge = (base: Omit<Level, "title" | "subtitle">, id: string, pasos: Paso[]) => test(`${id} se alcanza`, () => {
  assert.deepEqual(recorrer({ ...base, title: "", subtitle: "" }, pasos, { limite: 1200 }).pegatinas, [id]);
});
coge(laMiel, "sticker-b-4", [
  trepa(700, 761), { a: 1000 }, { a: 1480 }, { a: 1520, salta: true, hasta: ({ pies }) => pies < 930 }, { a: 2540, hasta: ({ x }) => x > 2520 }, { a: 2620, salta: true, hasta: ({ pies }) => pies > 1030 },
  { a: 2960 }, trepa(3060, 870), cruza(2901), trepa(2870, 710), cruza(3029), trepa(3060, 540), cruza(2901), trepa(2870, 400), cruza(3029), trepa(3060, 251), { a: 3100 }, { a: 2815, salta: true, vuela: true },
]);
coge(mezclarColores, "sticker-b-5", [
  { a: 400 }, { a: 700 }, { a: 940 }, { a: 700 }, { a: 1160 }, { a: 1700 }, { a: 1940 }, { a: 1840 }, { a: 1930, sube: 306 }, { a: 2170, sube: 190 }, { a: 2170 }, { a: 2420 }, { a: 2640 }, { a: 2420 }, { a: 2880 }, { a: 3900 },
  { a: 3990 }, { a: 4480 }, { a: 4740 }, { a: 4480 }, { a: 4240 }, bota(150), { a: 4120, sube: 130 }, { a: 4000 },
]);
coge(jardinDeNoche, "sticker-b-6", [{ a: 110 }]);
