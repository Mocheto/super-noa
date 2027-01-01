/** Un jugador automático acaba cada pantalla de la pingüina con los mandos de Noa, y las pozas piden lo que dicen. */
import assert from "node:assert/strict";
import test from "node:test";
import { recorrer, type Paso } from "../partida/jugadorAutomatico.ts";
import { createInitialPlayer } from "../partida/gameState.ts";
import { bajoElAgua, bucear, crearMar, romperHielo, solidosDelMar } from "../partida/bucear.ts";
import { pinguinaLevels } from "./islaPinguina.ts";

const [nivel, laTorre, lasCorrientes] = pinguinaLevels;
/** Se hunde en `x` hasta tener los pies a `pies`. */
const baja = (x: number, hondo: number): Paso => ({ a: x, nada: "baja", hasta: ({ x: a, pies }) => Math.abs(a - x) < 16 && pies >= hondo });
/** Sube desde ahí hasta tener los pies por encima de `alto`. */
const dispara = (x: number, alto: number): Paso => ({ a: x, nada: "sube", hasta: ({ pies }) => pies < alto });
const pisa = (x: number, y: number): Paso => ({ a: x, nada: "baja", hasta: ({ pies }) => Math.abs(pies - y) < 2 });

const PASOS: Paso[] = [
  baja(780, 800), baja(1060, 800), baja(1360, 825), dispara(1360, 440), pisa(1600, 540),
  baja(1840, 730), baja(2020, 1035), dispara(2020, 245), pisa(2300, 250), baja(2600, 700), dispara(2600, 535), { a: 2850, salta: true },
  baja(3070, 800), baja(3290, 850), baja(3640, 1035), dispara(3640, 250), pisa(3850, 262),
  { a: 4030, nada: "baja", hasta: ({ pies }) => pies > 800 }, baja(4230, 860), baja(4420, 1000), dispara(4420, 400), pisa(4600, 540),
  baja(4840, 1030), { a: 4910, nada: "sube", hasta: ({ pies }) => pies < 300 }, { a: 5140, nada: "baja", hasta: ({ x }) => x > 5060 }, baja(5240, 1030),
  { a: 5260, nada: "sube", hasta: ({ pies }) => pies < 240 }, { a: 5500, nada: "baja", hasta: ({ x }) => x > 5440 }, { a: 5660, nada: "sube", hasta: ({ x, pies }) => x > 5600 && pies < 541 }, { a: 5980 },
];

test("los agujeros se acaban por el camino pensado, sin perder vidas", () => {
  const r = recorrer(nivel, PASOS, { limite: 700 });
  assert.ok(r.acabada); assert.equal(r.vidas, 0);
});

const llega = (pasos: Paso[], limite = 400) => { try { recorrer(nivel, pasos, { limite }); return true; } catch { return false; } };
test("desde la poza poco honda no se llega al acantilado, y el hielo fino aguanta si va despacio", () => {
  const antes = PASOS.slice(0, 5);
  assert.equal(llega([...antes, baja(1840, 735), dispara(1840, 250)]), false);
  const mar = nivel.isla!.mar!, noa = { ...createInitialPlayer(nivel), x: 3620, y: 578 };
  const lento = crearMar(mar), rapido = crearMar(mar);
  assert.deepEqual(romperHielo(mar, lento, { ...noa, vy: -300 }, 1 / 60), ["toc"]);
  assert.deepEqual(romperHielo(mar, rapido, { ...noa, vy: -700 }, 1 / 60), ["rompe"]);
  assert.equal(solidosDelMar(mar, rapido).length, solidosDelMar(mar, lento).length - 1);
  assert.equal(rapido.rotos[0], 0);
});

test("se sale tan alto como hondo se coge impulso", () => {
  const salto = (hondo: number) => {
    const mar = { y: 500, hielos: [], finos: [], fondo: [] }, noa = { ...createInitialPlayer(nivel), x: 300, y: 500 + hondo, vy: 0 };
    for (let n = 0; n < 400 && bajoElAgua(mar, noa); n += 1) { bucear(mar, noa, { left: false, right: false, jump: true, pulsado: false }, 1000, 1 / 60); noa.y += noa.vy / 60; }
    return noa.vy ** 2 / 3300;
  };
  assert.ok(salto(150) > 120 && salto(150) < 210); assert.ok(salto(300) > salto(150) + 110); assert.ok(salto(430) > 360);
});

/** Sube del fondo del tanque en `x` y cae en la repisa de `y`. */
const aLaRepisa = (x: number, hondo: number, repisa: number, y: number): Paso[] => [baja(x, hondo), { a: x, nada: "sube", hasta: ({ pies }) => pies < y + 200 }, { a: repisa, nada: "sube", hasta: ({ pies }) => pies < y }, pisa(repisa, y)];
const TORRE: Paso[] = [
  { a: 670 }, ...aLaRepisa(795, 2515, 595, 1820), { a: 560 }, { a: 560, sube: 1645, luego: 420 }, { a: 420 }, { a: 300 },
  ...aLaRepisa(165, 2090, 365, 1395), { a: 400 }, { a: 400, sube: 1220, luego: 540 }, { a: 540 }, { a: 650 },
  ...aLaRepisa(795, 1665, 595, 970), { a: 560 }, { a: 560, sube: 795, luego: 420 }, { a: 420 }, { a: 320 },
];
test("la torre se acaba tanque a tanque, y el último se abre dejándose caer desde el escalón", () => {
  const r = recorrer(laTorre, [...TORRE, { a: 100 }, { a: 18, sube: 705 }, { a: 165, salta: true, hasta: ({ pies }) => pies > 865 }, ...aLaRepisa(165, 1280, 365, 475), { a: 400 }, { a: 400, sube: 300, luego: 540 }, { a: 540 }, { a: 800 }], { limite: 700 });
  assert.ok(r.acabada); assert.equal(r.vidas, 0);
});
test("desde el suelo, el hielo de encima del último tanque no se rompe ni con doble salto", () => {
  assert.throws(() => recorrer(laTorre, [...TORRE, { a: 230 }, { sube: -999, a: 165, hasta: ({ pies }) => pies > 840 }], { limite: 400 }), new RegExp(`atascada en el paso ${TORRE.length + 1}`));
});

test("las corrientes se acaban: llevan, cierran el paso y se rompe hielo cayendo y subiendo", () => {
  const r = recorrer(lasCorrientes, [
    baja(800, 780), { a: 1060, nada: "baja", hasta: ({ x }) => x > 1040 }, { a: 1800, nada: "baja", hasta: ({ x }) => x > 1780 }, dispara(1810, 535), pisa(1950, 540),
    { a: 2050, nada: "baja", hasta: ({ pies }) => pies > 900 }, { a: 2170, nada: "baja", hasta: ({ x }) => x > 2150 }, { a: 2340, nada: "sube", hasta: ({ x }) => x > 2300 }, { a: 2420, nada: "baja", hasta: ({ x }) => x > 2400 },
    { a: 2700, nada: "sube", hasta: ({ pies }) => pies < 940 }, baja(2800, 1035), dispara(2800, 400), pisa(2980, 540),
    baja(3220, 1035), dispara(3220, 245), pisa(3390, 250), { a: 3550, salta: true, hasta: ({ pies }) => pies > 620 }, baja(3590, 860), { a: 3830, nada: "baja", hasta: ({ x }) => x > 3810 }, baja(3830, 1035), dispara(3830, 400), pisa(4000, 540),
    baja(4380, 1035), { a: 4440, nada: "sube", hasta: ({ pies }) => pies < 290 }, { a: 4640, nada: "baja", hasta: ({ x }) => x > 4560 }, baja(4760, 1030), { a: 4830, nada: "sube", hasta: ({ pies }) => pies < 250 }, { a: 5060, nada: "baja", hasta: ({ x }) => x > 4960 },
    baja(5000, 1000), { a: 5330, nada: "baja", hasta: ({ x }) => x > 5300 }, dispara(5330, 400), pisa(5500, 540), { a: 5980 },
  ], { limite: 700 });
  assert.ok(r.acabada); assert.equal(r.vidas, 0);
});
