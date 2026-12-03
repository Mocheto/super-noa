import assert from "node:assert/strict";
import test from "node:test";
import { AMPLIACION_JARDIN } from "./casaConejos.ts";
import { enLaZonaDeLaJaula, SITIO_JAULA } from "./casaHamsters.ts";
import { MIRANDO } from "./rincones.ts";

const mirada = { enJardin: false, bajoTierra: false, vistaX: 0, anchoVisible: 600 };

test("la jaula se queda los toques de su zona, en la ampliación de la habitación", () => {
  assert.equal(enLaZonaDeLaJaula({ x: SITIO_JAULA.zona.hasta - 1 }), true);
  assert.equal(enLaZonaDeLaJaula({ x: SITIO_JAULA.zona.hasta }), false);
});

test("se mira la jaula con el centro de la vista en su zona, y nunca desde el jardín", () => {
  const delante = { ...mirada, vistaX: SITIO_JAULA.zona.hasta - 400 };
  assert.equal(MIRANDO.jaula(delante), true);
  assert.equal(MIRANDO.jaula(mirada), false);
  assert.equal(MIRANDO.jaula({ ...delante, enJardin: true }), false);
});

test("se mira la madriguera bajo tierra o con la vista en la ampliación del jardín", () => {
  const jardin = { ...mirada, enJardin: true };
  assert.equal(MIRANDO.madriguera(jardin), false);
  assert.equal(MIRANDO.madriguera({ ...jardin, bajoTierra: true }), true);
  assert.equal(MIRANDO.madriguera({ ...jardin, vistaX: -AMPLIACION_JARDIN / 2 }), true);
  assert.equal(MIRANDO.madriguera({ ...jardin, enJardin: false, vistaX: -AMPLIACION_JARDIN }), false);
});
