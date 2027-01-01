/** Un jugador automático acaba la pantalla de la pingüina con los mandos de Noa, y las pozas piden lo que dicen. */
import assert from "node:assert/strict";
import test from "node:test";
import { recorrer, type Paso } from "../partida/jugadorAutomatico.ts";
import type { Level } from "../comun/types.ts";
import { createInitialPlayer } from "../partida/gameState.ts";
import { bajoElAgua, bucear, crearMar, romperHielo, solidosDelMar } from "../partida/bucear.ts";
import { losAgujeros } from "./islaPinguina.ts";

const nivel = { ...losAgujeros, title: "", subtitle: "" } as Level;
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
