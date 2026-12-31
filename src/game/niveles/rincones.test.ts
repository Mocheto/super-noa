import assert from "node:assert/strict";
import test from "node:test";
import { AMPLIACION_JARDIN } from "../casa/casaConejos.ts";
import { enLaZonaDeLaJaula, SITIO_JAULA } from "../casa/casaHamsters.ts";
import { PECERA, sobreLasPuertas } from "../casa/casaPecera.ts";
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

test("la pecera no tiene bandeja: nunca cuenta como mirada", () => {
  assert.equal(MIRANDO.pecera({ ...mirada, vistaX: -400 }), false);
});

test("las puertas del mueble se distinguen del resto de la pecera", () => {
  const { puertas, agua, left, top } = PECERA;
  assert.equal(sobreLasPuertas({ x: left + (puertas.izquierda + puertas.derecha) / 2, y: top + (puertas.arriba + puertas.abajo) / 2 }), true);
  assert.equal(sobreLasPuertas({ x: left + (agua.izquierda + agua.derecha) / 2, y: top + (agua.superficie + agua.arena) / 2 }), false);
  assert.equal(sobreLasPuertas({ x: 600, y: 300 }), false);
});
