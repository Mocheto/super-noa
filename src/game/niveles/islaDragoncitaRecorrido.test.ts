/** Un jugador automático acaba cada pantalla de la dragoncita con los mandos de Noa, sin caerse a la lava. */
import assert from "node:assert/strict";
import test from "node:test";
import type { Level } from "../comun/types.ts";
import { recorrer } from "../partida/jugadorAutomatico.ts";
import { losGlobos } from "./islaDragoncita.ts";

const espera = (tics: number) => () => --tics < 0;

test("los globos se acaban: risco, lago, brasero, globo que se llama y relevo", () => {
  const r = recorrer(losGlobos as Level, [
    { a: 776 }, { roe: true, hasta: ({ pies }) => pies <= 180 }, { a: 1340, salta: false }, { a: 1676 },
    // Con el botón pulsado cruza el lago.
    { roe: true, hasta: ({ x }) => x > 2370 }, { a: 2908 }, { roe: true, hasta: ({ pies }) => pies <= 178 }, { a: 3034, salta: true }, { roe: true, hasta: espera(60) }, { a: 3370 },
    { roe: true, hasta: espera(420) },
    { a: 3510 }, { hasta: ({ x }) => x > 4055 }, { a: 4330 }, { a: 4700 }, { roe: true, hasta: ({ pies }) => pies <= 252 }, { roe: true, hasta: espera(30) },
    { a: 5128, salta: true }, { roe: true, hasta: ({ pies }) => pies <= 180 }, { a: 5300, salta: true }, { a: 6100 },
  ], { limite: 1500 });
  assert.ok(r.acabada, "llega a la bandera");
  assert.equal(r.vidas, 0);
});
