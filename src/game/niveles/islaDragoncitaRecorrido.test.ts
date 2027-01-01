/** Un jugador automático acaba cada pantalla de la dragoncita con los mandos de Noa, sin caerse a la lava ni quedarse encerrado. */
import assert from "node:assert/strict";
import test from "node:test";
import { recorrer, type Paso } from "../partida/jugadorAutomatico.ts";
import { dragoncitaLevels } from "./islaDragoncita.ts";

const [losGlobos, laTorre, laCaldera] = dragoncitaLevels;
const espera = (tics: number) => () => --tics < 0;
/** Calienta el globo hasta esta altura o hasta esta x. */
const sube = (y: number): Paso => ({ roe: true, hasta: ({ pies }) => pies <= y });
const hastaX = (fin: number): Paso => ({ roe: true, hasta: ({ x }) => x > fin });
const sopla = (tics: number): Paso => ({ roe: true, hasta: espera(tics) });
const acaba = (nivel: typeof losGlobos, pasos: Paso[]) => {
  const r = recorrer(nivel, pasos, { limite: 1500 });
  assert.ok(r.acabada, "llega a la bandera");
  assert.equal(r.vidas, 0);
};

test("los globos se acaban: risco, lago, brasero, globo que se llama y relevo", () => acaba(losGlobos, [
  { a: 776 }, sube(180), { a: 1340, salta: false }, { a: 1676 },
  hastaX(2370), { a: 2908 }, sube(178), { a: 3034, salta: true }, sopla(60), { a: 3370 }, sopla(420),
  { a: 3510 }, { hasta: ({ x }) => x > 4055 }, { a: 4330 }, { a: 4700 }, sube(252), sopla(30),
  { a: 5128, salta: true }, sube(180), { a: 5300, salta: true }, { a: 6100 },
]));

test("la torre se acaba subiendo de piso en piso", () => acaba(laTorre, [
  { a: 838 }, sube(1494), { a: 700 }, { a: 468 }, sube(1234), { a: 630, salta: true }, { a: 655 }, sopla(70), { a: 128, roe: true }, sube(974), { a: 300 },
  { a: 848 }, sube(494), { a: 720 }, { a: 608 }, sube(352), { a: 200, salta: true }, sube(94), { a: 480, salta: true }, { a: 760 },
]));

test("la caldera se acaba y lleva al dragón resfriado", () => {
  assert.equal(laCaldera.boss, "cold-dragon");
  acaba(laCaldera, [
    { a: 768 }, hastaX(1270), { a: 1458, salta: true }, hastaX(1880), { a: 1980 }, { a: 2358 }, sube(182), { a: 2185, salta: true }, { a: 2165 }, sopla(70), { a: 2800 },
    { a: 2920 }, sopla(480), { a: 3050 }, { hasta: ({ x }) => x > 3640 }, { a: 3800 }, { a: 4238 }, sube(180), { a: 4690 }, { a: 4788, salta: true }, hastaX(5040), { a: 5218, salta: true }, hastaX(5470), { a: 5560 }, { a: 5960 },
  ]);
});
