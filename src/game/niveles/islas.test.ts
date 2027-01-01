import assert from "node:assert/strict";
import test from "node:test";
import { leerFunciones } from "../comun/funciones.ts";
import { calderoDe } from "../progreso/calderos.ts";
import { completarPantalla } from "../progreso/progressAcciones.ts";
import { emptyProgress, parseProgress } from "../progreso/progress.ts";
import { estadoDeIsla, hayIslaAbierta, islaCatalog, pantallaDeIslaAbierta, siguienteDeIsla } from "./islas.ts";
import { islaLevels } from "./islaRatoncita.ts";
import { nivelCompleto } from "./nivelCompleto.ts";
import { nivelesCampana, nivelesIslas } from "./nivelesIndice.ts";

const hecha = { completed: true, bestApples: 0 };

test("las islas empiezan apagadas y se encienden a petición", () => {
  assert.equal(leerFunciones(null).islas, false);
  assert.equal(leerFunciones("?funciones=islas").islas, true);
});

test("cada isla la abre la pantalla de la campaña donde Noa ya usa su forma", () => {
  for (const isla of islaCatalog) {
    assert.equal(calderoDe(isla.abre, true)?.forma, isla.forma);
    assert.equal(nivelesCampana.find(({ id }) => id === isla.abre)?.world, isla.mundo);
  }
  const [ratoncita, dragoncita] = islaCatalog;
  assert.equal(estadoDeIsla(ratoncita, {}), "cerrada");
  assert.equal(hayIslaAbierta({}), false);
  assert.equal(estadoDeIsla(ratoncita, { "6-1": hecha }), "abierta");
  assert.ok(hayIslaAbierta({ "6-1": hecha }));
  assert.equal(estadoDeIsla(dragoncita, { "10-1": hecha }), "pronto");
  assert.equal(pantallaDeIslaAbierta("R-1", {}), false);
  assert.ok(pantallaDeIslaAbierta("R-1", { "6-1": hecha }));
  assert.equal(pantallaDeIslaAbierta("R-2", { "6-1": hecha }), false, "en orden");
  assert.ok(pantallaDeIslaAbierta("R-2", { "6-1": hecha, "R-1": hecha }));
  assert.equal(nivelesIslas[siguienteDeIsla("R-1")].id, "R-2");
  assert.equal(estadoDeIsla(ratoncita, { "6-1": hecha, ...Object.fromEntries(nivelesIslas.map(({ id }) => [id, hecha])) }), "hecha");
  assert.equal(siguienteDeIsla(nivelesIslas.at(-1)!.id), -1);
});

test("superar una pantalla de isla se guarda sin mover la campaña", () => {
  const antes = { ...emptyProgress, unlocked: 15, levelStats: { "6-1": hecha } };
  const despues = completarPantalla(antes, nivelesIslas[0], { stickers: [], apples: 9 }, { sinCaer: true, reto: false });
  assert.equal(despues.unlocked, 15);
  assert.equal(despues.levelStats["R-1"].bestApples, 9);
  assert.equal(nivelesCampana.some(({ id }) => id === "R-1"), false);
  assert.ok(parseProgress(JSON.stringify(despues)).levelStats["R-1"]?.completed, "también con las islas apagadas");
});

test("el resumen y la geometría van juntos, y los objetos no se repiten", () => {
  assert.deepEqual(nivelesIslas.map(({ id }) => id), islaLevels.map(({ id }) => id));
  for (const nivel of nivelesIslas) {
    const completa = nivelCompleto(nivel);
    assert.ok(completa.isla?.quesos.length);
    assert.equal(new Set(completa.items.map(({ id }) => id)).size, completa.items.length);
  }
});
