/** Un jugador automático acaba cada pantalla nueva de las islas con los mandos de Noa. */
import assert from "node:assert/strict";
import test from "node:test";
import type { Level } from "../comun/types.ts";
import { recorrer, type Paso } from "../partida/jugadorAutomatico.ts";
import { elTobogan, laBallena, pinguinitos } from "./islaPinguinaMas.ts";
import { gatoDormilon, quesosQueCaen, ratoneras } from "./islaRatoncitaMas.ts";

const nivel = (base: Omit<Level, "title" | "subtitle">): Level => ({ ...base, title: "", subtitle: "" });
const baja = (x: number, hondo: number): Paso => ({ a: x, nada: "baja", hasta: ({ x: a, pies }) => Math.abs(a - x) < 16 && pies >= hondo });
const dispara = (x: number, alto: number): Paso => ({ a: x, nada: "sube", hasta: ({ pies }) => pies < alto });
const prueba = (nombre: string, base: Omit<Level, "title" | "subtitle">, pasos: Paso[], limite = 900) => test(nombre, () => {
  const r = recorrer(nivel(base), pasos, { limite });
  assert.ok(r.acabada, "no llega a la bandera"); assert.equal(r.vidas, 0);
  // Por dentro de la pared no se la dibuja: menos de un segundo.
  assert.ok(r.perdida < 60, `Noa no se ve durante ${r.perdida} pasos`);
});
prueba("el tobogán se baja entero sin tocar nada más que hacia dónde caer", elTobogan, [
  { a: 460, hasta: ({ x }) => x > 440 }, { hasta: ({ x, pies }) => x > 4700 && Math.abs(pies - 1080) < 3 }, { a: 5200, hasta: ({ pies }) => pies > 1300 }, { a: 4600, hasta: ({ x }) => x < 4650 },
  { hasta: ({ x, pies }) => x < 700 && Math.abs(pies - 1900) < 3 }, { a: 200, hasta: ({ pies }) => pies > 2120 }, { a: 760, hasta: ({ x }) => x > 720 },
  { hasta: ({ pies, x }) => x > 2950 && pies > 2560 }, { a: 3900, nada: "baja", hasta: ({ x }) => x > 3860 }, { a: 4300, nada: "sube", hasta: ({ x, pies }) => x > 4210 && pies < 2482 }, { a: 4700 },
], 1500);
const QUESOS: Paso[] = [
  { a: 820 }, { a: 900, hasta: ({ tics }) => tics > 30 }, ...[1, 2].flatMap((): Paso[] => [{ roe: true, hasta: ({ tics }) => tics > 4 }, { hasta: ({ tics }) => tics > 50 }]), { a: 830, sube: 264, luego: 880 }, { a: 880, sube: 168, luego: 930 }, { a: 1048, salta: true }, { a: 1300 },
  { a: 1420, roe: true }, { a: 1470 }, { a: 1680, salta: true }, { a: 1900, salta: true }, { a: 2310 },
];
prueba("los quesos que caen: el montón baja, el puente cae y el erizo se para a cenar", quesosQueCaen, [
  ...QUESOS, { a: 2400, roe: true }, { hasta: ({ suena }) => suena("snort") > 0 }, { a: 2660, roe: true }, { a: 3600, roe: true },
  { a: 4330, roe: true }, { a: 4345, sube: 360, luego: 4296 }, { a: 4416, salta: true }, { a: 5050 },
], 1500);
/** Debajo de una mesita, hasta que el gato ha mirado y se ha vuelto a dormir. */
let miradas = 0;
const espera = (x: number): Paso[] => { miradas += 1; const van = miradas; return [{ a: x }, { hasta: ({ suena }) => suena("cat") >= van }, { hasta: ({ tics }) => tics > 145 }]; };
prueba("el gato dormilón se pasa de mesita en mesita", gatoDormilon, [
  ...espera(826), ...espera(1186), ...espera(1546), { a: 1650 }, { a: 1906, salta: true }, ...espera(1906), { a: 2060 }, { a: 2060, sube: 380, luego: 2145 }, { a: 2200, sube: 300, luego: 2290 }, ...espera(2396), { a: 2500 }, { a: 2746, salta: true }, ...espera(2746),
  { a: 3186 }, ...espera(3186), { a: 3240 }, { a: 3960, roe: true }, { a: 4126 }, ...espera(4126), { a: 4260 }, { a: 4486, salta: true }, ...espera(4486), { a: 4630 }, { a: 4846, salta: true }, ...espera(4846), { a: 5300 },
], 1500);
const c = (n: number, dx: number) => 48 + n * 688 + dx, p = (f: number) => (f + 1) * 338;
const entra = (x: number): Paso[] => [{ a: x }, { entra: true, hasta: ({ tics }) => tics > 60 }];
prueba("las ratoneras se acaban con las tres llaves", ratoneras, [
  ...entra(c(0, 540)), { a: c(0, 380) }, { a: c(0, 590), roe: true }, ...entra(c(0, 590)), { a: c(1, 420) }, { a: c(1, 420), sube: p(1) - 150, luego: c(1, 350) }, ...entra(c(1, 350)),
  { a: c(2, 170), sube: p(1) - 120, luego: c(2, 300) }, { a: c(2, 430) }, { a: c(2, 580) }, ...entra(c(2, 580)), { a: c(0, 80) }, ...entra(c(0, 560)),
  { a: c(2, 480), sube: p(1) - 120, luego: c(2, 300) }, ...entra(c(2, 70)), ...entra(c(1, 560)), ...entra(c(0, 90)), ...entra(c(0, 360)),
  { a: c(1, 430), salta: true }, { a: c(1, 440), sube: p(2) - 150, luego: c(1, 540) }, ...entra(c(1, 540)), { a: c(2, 480) }, { a: c(2, 470), sube: p(2) - 150, luego: c(2, 370) }, ...entra(c(2, 370)),
  { a: c(1, 300), salta: true }, { a: c(1, 400), sube: p(0) - 130, luego: c(1, 520) }, ...entra(c(1, 520)), { a: c(2, 420) },
]);
prueba("los seis pingüinitos vuelven al nido", pinguinitos, [
  { a: 2330 }, dispara(2250, 500), { a: 2040, nada: "baja", hasta: ({ x, pies }) => x < 2090 && pies < 541 }, { a: 2040 }, baja(1900, 1030), { a: 1420, nada: "baja", hasta: ({ x }) => x < 1440 }, { a: 1860, nada: "baja", hasta: ({ x }) => x > 1840 }, dispara(1870, 640), { a: 1220, nada: "sube", hasta: ({ x }) => x < 1260 },
  baja(1060, 1035), dispara(1060, 235), { a: 860, nada: "baja", hasta: ({ x, pies }) => x < 890 && pies < 241 }, { a: 440 }, { a: 1000, hasta: ({ pies }) => pies > 800 }, { a: 2250, nada: "baja", hasta: ({ x }) => x > 1200 }, { a: 1240, nada: "sube", hasta: ({ pies }) => pies < 640 }, { a: 1900, nada: "sube", hasta: ({ x }) => x > 1850 }, { a: 2250, nada: "baja", hasta: ({ x }) => x > 2150 }, { a: 2300, nada: "sube", hasta: ({ x }) => x > 2250 }, { a: 2420, nada: "sube", hasta: ({ x, pies }) => x > 2390 && pies < 541 }, { a: 2500 }, { a: 2940 },
  baja(3070, 1035), { a: 3800, nada: "baja", hasta: ({ x }) => x > 3780 }, baja(3800, 1035), dispara(3800, 235), { a: 3680, nada: "baja", hasta: ({ x, pies }) => x < 3710 && pies < 241 }, { a: 3590 }, { a: 3310, hasta: ({ pies }) => pies > 860 }, dispara(3310, 450), { a: 3520, nada: "baja", hasta: ({ x }) => x > 3490 },
  baja(3980, 1035), { a: 3990, nada: "sube", hasta: ({ pies }) => pies < 245 }, { a: 4140, nada: "baja", hasta: ({ x, pies }) => x > 4080 && pies < 251 }, { a: 4140 }, { a: 4290, nada: "baja", hasta: ({ pies }) => pies > 900 }, ...[4400, 4500, 4600, 4700, 4800, 4900].flatMap((x): Paso[] => [{ a: x, nada: "baja", hasta: (d) => d.x > x - 50 }, { a: x + 50, nada: "sube", hasta: (d) => d.x > x - 20 }]), baja(5050, 1035), dispara(5000, 740), { a: 4290, nada: "sube", hasta: ({ x }) => x < 4310 },
  { a: 3300, nada: "baja", hasta: ({ x }) => x < 3320 }, dispara(3060, 600), { a: 2900, nada: "sube", hasta: ({ x, pies }) => x < 2950 && pies < 541 }, { a: 2500 }, { a: 2740 },
], 1500);
/** De pie en el lomo de la ballena. */
const LOMO = ({ pies }: { pies: number }) => pies < 530 && pies > 520;
prueba("la ballena la lleva y su chorro la sube por encima de los muros", laBallena, [
  { a: 660 }, { a: 860, salta: true, hasta: LOMO }, { a: 1800, hasta: ({ x }) => x > 1790 }, { a: 2120, salta: true, hasta: ({ x }) => x > 2070 }, { a: 2300, nada: "sube", hasta: (d) => d.x > 2190 && LOMO(d) },
  { a: 2400, hasta: ({ x }) => x > 2330 }, { a: 2700, salta: true, hasta: ({ x }) => x > 2560 }, { a: 2700, hasta: LOMO }, { a: 2860, hasta: ({ x }) => x > 2810 }, { a: 3180, salta: true, hasta: ({ x }) => x > 3040 }, { a: 3180, hasta: LOMO },
  { a: 3600, salta: true, hasta: ({ x }) => x > 3480 }, { a: 3700, nada: "sube", hasta: (d) => d.x > 3600 && LOMO(d) }, { a: 4720, hasta: ({ x }) => x > 4710 }, { a: 4940, sube: 230 }, { a: 5040 }, { a: 5040, sube: 90, luego: 5200 }, { a: 6350 },
], 1500);
