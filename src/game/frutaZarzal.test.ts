import assert from "node:assert/strict";
import test from "node:test";
import { AVISO_CAMBIO, avanzar, coger, completado, empezarFruta, entregar, FRUTAS, POR_CESTA, retoConseguido, TOTAL, VELOCIDAD, VUELTA, type EstadoFruta, type Fruta } from "./frutaZarzal.ts";

/** Azar repetible. */
const semilla = (n: number) => () => (n = (n * 16807) % 2147483647) / 2147483647;
const otra = (fruta: Fruta) => FRUTAS.find((candidata) => candidata !== fruta)!;
const acierta = (estado: EstadoFruta, azar = semilla(7)) => {
  const fruta = estado.frutas[0];
  return entregar(coger(estado, fruta.id), fruta.fruta, azar);
};

test("empieza con tres cestas vacías y fruta de las tres en las dos cintas", () => {
  const estado = empezarFruta(false, semilla(1));
  assert.deepEqual(estado.cestas.map((cesta) => cesta.llevadas), [0, 0, 0]);
  assert.equal(estado.frutas.length, 6);
  assert.equal(new Set(estado.frutas.map((fruta) => fruta.fruta)).size, 3);
});

test("las cintas van en sentidos contrarios, dan la vuelta y también avanza la fruta cogida", () => {
  const estado = coger(empezarFruta(false, semilla(1)), 0);
  const despues = avanzar(estado, 1);
  assert.equal(despues.frutas[0].x, estado.frutas[0].x + VELOCIDAD);
  assert.equal(despues.frutas[1].x, estado.frutas[1].x + VELOCIDAD);
  assert.equal(despues.frutas[3].x, estado.frutas[3].x - VELOCIDAD);
  assert.ok(avanzar(estado, 60).frutas.every((fruta) => fruta.x >= 0 && fruta.x < VUELTA));
});

test("en la cesta que no es, vuelve a la cinta y no se pierde nada", () => {
  const estado = empezarFruta(false, semilla(1));
  const { estado: despues, entrega } = entregar(coger(estado, 0), otra(estado.frutas[0].fruta));
  assert.equal(entrega, "casi");
  assert.equal(despues.fallos, 1);
  assert.equal(despues.cogida, null);
  assert.deepEqual(despues.frutas, estado.frutas);
});

test("cada dos aciertos el Rey avisa y después cambia dos cestas de sitio", () => {
  let estado = acierta(empezarFruta(false, semilla(1))).estado;
  assert.equal(estado.cambio, null);
  estado = acierta(estado).estado;
  assert.ok(estado.cambio);
  const { a, b } = estado.cambio;
  assert.notEqual(a, b);
  const sitio = (e: EstadoFruta, fruta: Fruta) => e.cestas.find((cesta) => cesta.fruta === fruta)!.sitio;
  const despues = avanzar(estado, AVISO_CAMBIO);
  assert.equal(despues.cambio, null);
  assert.equal(sitio(despues, a), sitio(estado, b));
  assert.equal(sitio(despues, b), sitio(estado, a));
});

test("doce aciertos llenan las cestas sin que salga fruta que no quepa", () => {
  const azar = semilla(3);
  let estado = empezarFruta(false, azar);
  for (let i = 0; i < TOTAL; i++) {
    const abiertas = estado.cestas.filter((cesta) => cesta.llevadas < POR_CESTA).map((cesta) => cesta.fruta);
    assert.ok(estado.frutas.every((fruta) => abiertas.includes(fruta.fruta)));
    estado = acierta(estado, azar).estado;
  }
  assert.ok(completado(estado));
  assert.equal(estado.frutas.length, 0);
  assert.equal(estado.cambio, null);
  assert.ok(retoConseguido(estado));
  assert.ok(!retoConseguido({ ...estado, fallos: 3 }));
});

test("la fruta nueva sale en el hueco de la entregada, con otro identificador", () => {
  const estado = empezarFruta(false, semilla(1));
  const despues = acierta(estado).estado;
  assert.equal(despues.frutas[0].x, estado.frutas[0].x);
  assert.equal(new Set(despues.frutas.map((fruta) => fruta.id)).size, 6);
  assert.notEqual(despues.frutas[0].id, estado.frutas[0].id);
});

test("en la práctica las cestas no se mueven", () => {
  let estado = empezarFruta(true, semilla(1));
  for (let i = 0; i < 4; i++) estado = acierta(estado).estado;
  assert.equal(estado.cambio, null);
});
