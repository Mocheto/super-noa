/** Un jugador automático acaba cada pantalla de la abeja con los mandos de Noa, sin caerse al agua ni quedarse encerrado. */
import assert from "node:assert/strict";
import test from "node:test";
import type { Level } from "../comun/types.ts";
import { recorrer, type Paso } from "../partida/jugadorAutomatico.ts";
import { elPolen } from "./islaAbeja.ts";

const acaba = (nivel: Omit<Level, "title" | "subtitle">, pasos: Paso[]) => {
  const r = recorrer({ ...nivel, title: "", subtitle: "" }, pasos, { limite: 1500 });
  assert.ok(r.acabada, "llega a la bandera");
  assert.equal(r.vidas, 0);
};

/** Salta encima de la flor muelle hasta que la lanza. */
const bota: Paso = { sube: -999, hasta: ({ pies }) => pies < 200 };

test("el polen se acaba: escalón, muelle, puente, tres flores en cadena y vuelo final", () => acaba(elPolen, [
  { a: 800 }, { a: 690 }, { a: 790, sube: 306 }, { a: 1000, salta: true }, { a: 1380, salta: false },
  { a: 1960 }, { a: 1750 }, bota, { a: 1600, sube: 130 }, { a: 1525 }, { a: 2050 }, { a: 3180 },
  { a: 3640 }, { a: 3530 }, { a: 3630, sube: 306 }, { a: 3830, sube: 190 }, { a: 3830 }, { a: 3330 }, bota, { a: 3180, sube: 120 }, { a: 3090 }, { a: 4130 },
  { a: 4420 }, { a: 4610 }, bota, { a: 5090, vuela: true }, { a: 5560, salta: true, vuela: true }, { a: 6000 },
]));
