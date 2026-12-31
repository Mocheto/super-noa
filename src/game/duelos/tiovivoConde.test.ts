import assert from "node:assert/strict";
import test from "node:test";
import { bossCatalog } from "./bosses.ts";
import { levels } from "../niveles/levels.ts";
import { duelosConCancion } from "../interfaz/musicaDePantalla.ts";
import { altura, avanzar, CERCA, CHOQUES_DEL_RETO, completado, empezarTiovivo, hayPista, LUNAS, lunas, meta, retoConseguido, SALTOS_POR_LUNA, SEGUNDOS_SALTO, type EstadoTiovivo, type Suceso } from "./tiovivoConde.ts";
import { BAJOS, bajo, COMPAS, MELODIA } from "./tiovivoCondeSonido.ts";
import { escenaPara } from "./tiovivoPintura.ts";

/** Azar repetible. */
const semilla = (n: number) => () => (n = (n * 16807) % 2147483647) / 2147483647;
const CUADRO = 1 / 60;
const PRISA = (estado: EstadoTiovivo, falta: number, tipo: string) => falta / (Math.abs(estado.velocidad) * (tipo === "fantasma" ? 1.25 : 1));

/** Juega saltando cuando a lo que llega le faltan `antes` segundos (o nunca). */
function jugar(estado: EstadoTiovivo, antes: number | null, azar = semilla(5), segundos = 300) {
  const sucesos: Suceso[] = [];
  for (let i = 0; i < segundos / CUADRO && !completado(estado); i++) {
    const saltar = antes !== null && estado.salto === null && estado.cosas.some((cosa) => cosa.estado === "viene" && PRISA(estado, cosa.falta, cosa.tipo) <= antes);
    const paso = avanzar(estado, CUADRO, saltar, azar);
    estado = paso.estado;
    sucesos.push(...paso.sucesos);
  }
  return { estado, sucesos };
}

test("saltando a tiempo se llenan las tres lunas, con dos travesuras y sin chocar", () => {
  for (let n = 1; n <= 20; n++) {
    const { estado, sucesos } = jugar(empezarTiovivo(false, semilla(n)), 0.55, semilla(n + 50));
    assert.ok(completado(estado), `partida ${n}`);
    assert.equal(lunas(estado), LUNAS);
    assert.equal(estado.choques, 0);
    assert.equal(sucesos.filter((suceso) => suceso === "pasa").length, LUNAS * SALTOS_POR_LUNA);
    assert.equal(sucesos.filter((suceso) => suceso === "travesura").length, LUNAS - 1);
    assert.equal(sucesos.at(-1), "final");
    assert.ok(retoConseguido(estado));
    assert.ok(estado.tiempo > 30 && estado.tiempo < 60, `dura ${estado.tiempo}`);
  }
});

test("hay margen para saltar: vale medio segundo largo a cualquier velocidad", () => {
  for (const antes of [0.27, 0.4, 0.7, 0.8]) {
    for (let n = 1; n <= 10; n++) assert.equal(jugar(empezarTiovivo(false, semilla(n)), antes, semilla(n + 9)).estado.choques, 0, `a ${antes} s`);
  }
});

test("sin saltar se choca, no se avanza y nunca se pierde", () => {
  const { estado, sucesos } = jugar(empezarTiovivo(false, semilla(3)), null, semilla(4), 60);
  assert.ok(estado.choques > 10);
  assert.equal(estado.saltos, 0);
  assert.ok(!completado(estado) && !retoConseguido(estado));
  assert.ok(sucesos.every((suceso) => suceso === "choca"));
});

test("con la primera luna llegan los fantasmas y con la segunda gira al revés", () => {
  let estado = empezarTiovivo(false, semilla(1));
  const azar = semilla(8), tipos: Set<string>[] = [new Set(), new Set(), new Set()];
  while (!completado(estado)) {
    const saltar = estado.cosas.some((cosa) => cosa.estado === "viene" && PRISA(estado, cosa.falta, cosa.tipo) <= 0.55);
    estado = avanzar(estado, CUADRO, saltar, azar).estado;
    if (completado(estado)) break;
    assert.equal(estado.sentido, lunas(estado) === 2 ? -1 : 1);
    for (const cosa of estado.cosas) tipos[lunas(estado)].add(cosa.tipo);
  }
  assert.ok(!tipos[0].has("fantasma"));
  assert.ok(tipos[1].has("fantasma") && tipos[2].has("fantasma"));
});

test("dos cosas nunca llegan a la vez", () => {
  for (let n = 1; n <= 10; n++) {
    let estado = empezarTiovivo(false, semilla(n)), ultima = -9;
    const azar = semilla(n + 20);
    while (!completado(estado) && estado.tiempo < 120) {
      const paso = avanzar(estado, CUADRO, estado.cosas.some((cosa) => cosa.estado === "viene" && PRISA(estado, cosa.falta, cosa.tipo) <= 0.55), azar);
      if (paso.sucesos.includes("pasa")) { assert.ok(paso.estado.tiempo - ultima > SEGUNDOS_SALTO + 0.5); ultima = paso.estado.tiempo; }
      estado = paso.estado;
    }
  }
});

test("la práctica es una luna de calabazas con la pista «¡SALTA!», y saltar al verla siempre vale", () => {
  let estado = empezarTiovivo(true, semilla(1)), pistas = 0;
  assert.equal(meta(estado), SALTOS_POR_LUNA);
  while (!completado(estado) && estado.tiempo < 60) {
    const pista = hayPista(estado);
    if (pista) pistas += 1;
    assert.ok(estado.cosas.every((cosa) => cosa.tipo === "calabaza"));
    estado = avanzar(estado, CUADRO, pista, semilla(2)).estado;
  }
  assert.ok(completado(estado));
  assert.equal(estado.choques, 0);
  assert.equal(pistas, SALTOS_POR_LUNA);
  assert.ok(!retoConseguido(estado));
});

test("en la partida la pista solo sale tras dos choques seguidos", () => {
  const cosa = { id: 1, tipo: "calabaza", falta: 0.4, estado: "viene" } as const;
  const estado = { ...empezarTiovivo(false, semilla(1)), cosas: [cosa] };
  assert.ok(!hayPista(estado));
  assert.ok(hayPista({ ...estado, choquesSeguidos: 2 }));
  assert.ok(!hayPista({ ...estado, choquesSeguidos: 2, salto: 0.2 }));
});

test("el salto sube y baja, y un toque justo antes de aterrizar vale", () => {
  let estado = avanzar(empezarTiovivo(true, semilla(1)), CUADRO, true).estado;
  assert.equal(estado.salto, 0);
  assert.ok(altura({ salto: SEGUNDOS_SALTO / 2 }) === 1);
  // Un toque a mitad del salto no hace nada; uno casi en el suelo encadena otro.
  estado = avanzar({ ...estado, salto: 0.5 }, CUADRO, true).estado;
  for (let i = 0; i < 40; i++) estado = avanzar(estado, CUADRO, false).estado;
  assert.equal(estado.salto, null);
  estado = avanzar({ ...estado, salto: SEGUNDOS_SALTO - 0.1 }, CUADRO, true).estado;
  for (let i = 0; i < 8; i++) estado = avanzar(estado, CUADRO, false).estado;
  assert.ok(estado.salto !== null && estado.salto < 0.1);
});

test("lo que ya ha chocado no vuelve a chocar ni cuenta como salto", () => {
  const cosa = { id: 1, tipo: "libros", falta: CERCA, estado: "viene" } as const;
  let estado: EstadoTiovivo = { ...empezarTiovivo(false, semilla(1)), cosas: [cosa] };
  for (let i = 0; i < 60; i++) estado = avanzar(estado, CUADRO, false).estado;
  assert.equal(estado.choques, 1);
  assert.equal(estado.saltos, 0);
});

test("la escena cabe en cualquier pantalla", () => {
  for (const [ancho, alto] of [[800, 1200], [360, 640], [740, 340], [1280, 760], [600, 590]]) {
    const { ancho: w, alto: h, x, y, rx, ry, techo } = escenaPara(ancho, alto);
    assert.ok(x - rx >= 0 && x + rx <= w && y + ry + 34 <= h && techo > 0, `${ancho}×${alto}`);
  }
});

test("el Conde manda en la 6-3, su reto cuenta los choques y su vals calla la música del mundo", () => {
  const pantalla = levels.find((level) => level.boss === "vampire-count")!;
  assert.equal(pantalla.id, "6-3");
  assert.match(bossCatalog["vampire-count"].challenge.label, /dos veces como mucho/);
  assert.equal(CHOQUES_DEL_RETO, 2);
  assert.ok(duelosConCancion.includes("vampire-count"));
});

test("el vals va a tres por cuatro y sus dos voces tienen los mismos compases", () => {
  assert.equal(MELODIA.length, BAJOS.length * COMPAS);
  assert.deepEqual([0, 1, 2, 4].map(bajo), [45, 0, 64, 64]);
});
