import assert from "node:assert/strict";
import test from "node:test";
import { bossCatalog } from "./bosses.ts";
import { levels } from "../niveles/levels.ts";
import { duelosConCancion } from "../interfaz/musicaDePantalla.ts";
import {
  avanzar, CHAPUZONES_DEL_RETO, COLUMNAS, completado, empezarPuente, esFarol, FAROLES, FILAS_POR_TRAMO, hacerPuente, libre, meta, PASOS_POR_TRAMO, pista,
  retoConseguido, rumbo, SEGUNDOS_CHAPUZON, SEGUNDOS_PASO, sitio, tablaCercana, vuelta, type EstadoPuente, type Suceso,
} from "./puenteLobo.ts";
import { BAJOS, bajo, COMPAS, MELODIA } from "./puenteLoboSonido.ts";
import { aPantalla, aPuente, escenaPara, sitioDelLobo, vistaPara } from "./puentePintura.ts";

/** Azar repetible. */
const semilla = (n: number) => () => (n = (n * 16807) % 2147483647) / 2147483647;
const CUADRO = 1 / 60;

/** Juega siguiendo la ayuda: va a la tabla marcada; con `mira` solo cruza con «¡PASA!» y, sin ella, cuando le da. */
function jugar(estado: EstadoPuente, mira: boolean, segundos = 200) {
  const sucesos: Suceso[] = [], ganas = semilla(9);
  for (let i = 0; i < segundos / CUADRO && !completado(estado); i++) {
    const ayuda = pista({ ...estado, seguidos: 2 });
    const paso = avanzar(estado, CUADRO, { ir: ayuda && (mira ? ayuda.dice !== "espera" : ganas() < 0.05) ? ayuda.casilla : null });
    estado = paso.estado;
    sucesos.push(...paso.sucesos);
  }
  return { estado, sucesos };
}

test("esperando a «¡PASA!» se encienden los tres faroles sin mojarse", () => {
  for (let n = 1; n <= 30; n++) {
    const { estado, sucesos } = jugar(empezarPuente(false, semilla(n)), true);
    assert.ok(completado(estado), `partida ${n}`);
    assert.equal(estado.chapuzones, 0, `partida ${n}`);
    assert.equal(sucesos.filter((suceso) => suceso === "cruza").length, FAROLES * PASOS_POR_TRAMO);
    assert.equal(sucesos.filter((suceso) => suceso === "farol").length, FAROLES - 1);
    assert.equal(sucesos.at(-1), "final");
    assert.ok(retoConseguido(estado));
    assert.ok(estado.tiempo > 14 && estado.tiempo < 70, `dura ${estado.tiempo}`);
  }
});

test("a lo loco hay chapuzones, pero nunca se pierde y se acaba llegando", () => {
  let chapuzones = 0;
  for (let n = 1; n <= 10; n++) {
    const { estado } = jugar(empezarPuente(false, semilla(n)), false, 600);
    assert.ok(completado(estado), `partida ${n}`);
    chapuzones += estado.chapuzones;
  }
  assert.ok(chapuzones > 10);
});

test("el puente siempre se puede cruzar: cada paso tiene una sola tabla y se llega a ella de lado", () => {
  for (let n = 1; n <= 50; n++) {
    const filas = hacerPuente(false, semilla(n));
    assert.equal(filas.length, FAROLES * FILAS_POR_TRAMO + 1);
    filas.forEach(({ tablas, paso }, fila) => {
      if (esFarol(fila)) { assert.equal(tablas.length, COLUMNAS); assert.equal(paso, null); }
      else if (paso) {
        assert.equal(tablas.length, 1);
        assert.ok(filas[fila - 1].tablas.includes(tablas[0]) && filas[fila + 1].tablas.includes(tablas[0]));
        assert.ok(!filas[fila - 1].paso && !filas[fila + 1].paso);
        assert.equal(paso.dobles, fila > 2 * FILAS_POR_TRAMO);
        if (fila < FILAS_POR_TRAMO) assert.equal(paso.lado, 1);
      } else assert.ok(tablas.length >= 2);
    });
  }
});

test("en cada vuelta de los troncos hay un buen rato para pasar", () => {
  for (const { paso, tablas } of hacerPuente(false, semilla(3))) if (paso) {
    let mejor = 0, seguido = 0;
    for (let t = 0; t < vuelta(paso) * 2; t += 0.05) { seguido = libre(paso, t, tablas[0], 0) ? seguido + 0.05 : 0; mejor = Math.max(mejor, seguido); }
    assert.ok(mejor > 2.2, `solo ${mejor} s`);
  }
});

test("un toque lejano no cruza más de un paso de troncos, y tocar un paso es cruzarlo", () => {
  const filas = hacerPuente(false, semilla(7));
  const camino = rumbo(filas, { fila: 0, columna: 1 }, { fila: 20, columna: filas[20].tablas[0] });
  assert.equal(camino.filter(({ fila }) => filas[fila].paso).length, 1);
  assert.deepEqual(camino.at(-1), { fila: 3, columna: filas[4].tablas[0] });
  const paso = { fila: 2, columna: filas[2].tablas[0] };
  assert.equal(rumbo(filas, { fila: 1, columna: paso.columna }, paso).at(-1)!.fila, 3);
  assert.equal(rumbo(filas, { fila: 3, columna: paso.columna }, paso).at(-1)!.fila, 1);
  // Tocar otra vez la tabla del paso mientras se cruza no la deja parada en medio.
  assert.equal(rumbo(filas, paso, paso).at(-1)!.fila, 3);
});

test("el tronco la empuja, vuelve al último farol y conserva los que ha encendido", () => {
  let estado = empezarPuente(false, semilla(2));
  const columna = estado.filas[12].tablas[0], casilla = { fila: 12, columna };
  estado = { ...estado, faroles: 1, desde: casilla, hasta: casilla };
  let empujones = 0;
  for (let t = 0; t < 8 && !estado.chapuzones; t += CUADRO) { const paso = avanzar(estado, CUADRO); estado = paso.estado; empujones += Number(paso.sucesos.includes("empuja")); }
  assert.equal(empujones, 1);
  assert.equal(estado.chapuzon?.fila, 12);
  for (let t = 0; t < SEGUNDOS_CHAPUZON + 0.1; t += CUADRO) estado = avanzar(estado, CUADRO, { ir: { fila: 11, columna } }).estado;
  assert.equal(estado.chapuzon, null);
  assert.ok(sitio(estado).fila >= FILAS_POR_TRAMO && sitio(estado).fila < 12);
  assert.equal(estado.faroles, 1);
  assert.equal(estado.chapuzones, 1);
});

test("en los descansos y en los faroles no llega ningún tronco", () => {
  for (const fila of [0, 1, 3, 10, 17]) {
    let estado = empezarPuente(false, semilla(4));
    const casilla = { fila, columna: estado.filas[fila].tablas[0] };
    estado = { ...estado, desde: casilla, hasta: casilla, faroles: Math.floor(fila / FILAS_POR_TRAMO) };
    for (let t = 0; t < 20; t += CUADRO) estado = avanzar(estado, CUADRO).estado;
    assert.equal(estado.chapuzones, 0);
  }
});

test("las flechas mueven de tabla en tabla y nunca al agua", () => {
  let estado = empezarPuente(false, semilla(1));
  for (let i = 0; i < 200; i++) estado = avanzar(estado, CUADRO, { flecha: { fila: 0, columna: 1 } }).estado;
  assert.deepEqual(sitio(estado), { fila: 0, columna: COLUMNAS - 1 });
  for (let i = 0; i < 60; i++) estado = avanzar(estado, CUADRO, { flecha: { fila: -1, columna: 0 } }).estado;
  assert.equal(sitio(estado).fila, 0);
  assert.ok(SEGUNDOS_PASO > 0.2);
});

test("la práctica es un solo farol con ayuda desde el principio; en la partida sale tras dos chapuzones seguidos", () => {
  const practica = empezarPuente(true, semilla(1));
  assert.equal(meta(practica), 1);
  assert.ok(pista(practica));
  const { estado } = jugar(practica, true);
  assert.ok(completado(estado) && !retoConseguido(estado));
  const partida = empezarPuente(false, semilla(1));
  assert.equal(pista(partida), null);
  assert.ok(pista({ ...partida, seguidos: 2 }));
});

test("el toque cae en la tabla que se ve, en cualquier pantalla", () => {
  const filas = hacerPuente(false, semilla(5));
  for (const [ancho, alto] of [[800, 1200], [360, 640], [740, 340], [1280, 760]]) {
    const escena = escenaPara(ancho, alto), casilla = { fila: 5, columna: filas[5].tablas[0] };
    const { x, y } = aPantalla(escena, 4, casilla);
    assert.ok(x > 0 && x < escena.ancho && y > 0 && y < escena.alto);
    assert.deepEqual(tablaCercana(filas, aPuente(escena, 4, x + 40, y - 30)), casilla);
  }
});

test("el Gran Lobo espera en el farol siguiente y se va a otro después de aullar", () => {
  const estado = { ...empezarPuente(false, semilla(1)), tiempo: 50 };
  assert.equal(sitioDelLobo(estado).fila, FILAS_POR_TRAMO);
  assert.deepEqual(sitioDelLobo({ ...estado, faroles: 1, farolEn: 49.5 }), { fila: FILAS_POR_TRAMO, brinco: 0, aulla: true });
  assert.equal(sitioDelLobo({ ...estado, faroles: 1, farolEn: 40 }).fila, FILAS_POR_TRAMO * 2);
  assert.equal(sitioDelLobo({ ...estado, faroles: 3, farolEn: 40 }).fila, FILAS_POR_TRAMO * 3);
});

test("la vista nunca se para donde el borde corta al Gran Lobo, y Noa siempre se ve", () => {
  const partida = { ...empezarPuente(false, semilla(1)), tiempo: 50 };
  for (const [ancho, alto] of [[800, 1200], [360, 640], [740, 340], [1280, 760]]) {
    const escena = escenaPara(ancho, alto);
    for (let fila = 0; fila < FILAS_POR_TRAMO; fila++) {
      const casilla = { fila, columna: 1 }, vista = vistaPara(escena, { ...partida, desde: casilla, hasta: casilla });
      const lobo = aPantalla(escena, vista, { fila: FILAS_POR_TRAMO, columna: 0 }).y, noa = aPantalla(escena, vista, casilla).y;
      assert.ok(lobo <= -30 || lobo >= 196, `${ancho}×${alto}, fila ${fila}: lobo en ${lobo}`);
      assert.ok(noa > 160 && noa < escena.alto - 34, `${ancho}×${alto}, fila ${fila}: Noa en ${noa}`);
    }
  }
});

test("el Gran Lobo manda en la 3-3, su reto cuenta los chapuzones y su ronda calla la música del mundo", () => {
  assert.equal(levels.find((level) => level.boss === "great-wolf")!.id, "3-3");
  assert.match(bossCatalog["great-wolf"].challenge.label, /dos veces como mucho/);
  assert.equal(CHAPUZONES_DEL_RETO, 2);
  assert.ok(duelosConCancion.includes("great-wolf"));
});

test("la ronda va a cuatro por cuatro y sus dos voces tienen los mismos compases", () => {
  assert.equal(MELODIA.length, BAJOS.length * COMPAS);
  assert.deepEqual([0, 1, 2, 4, 8].map(bajo), [50, 0, 57, 50, 48]);
});
