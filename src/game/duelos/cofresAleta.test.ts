import assert from "node:assert/strict";
import test from "node:test";
import { adaptar, avanzar, BICHOS, CHOQUES_DEL_RETO, COFRES, COFRES_PRACTICA, completado, empezarCofres, mundoPara, retoConseguido, type EstadoCofres, type Suceso } from "./cofresAleta.ts";
import { bossCatalog } from "./bosses.ts";
import { BAJOS, bajo, COMPAS, MELODIA } from "./cofresAletaSonido.ts";
import { musicaDePantalla } from "../interfaz/musicaDePantalla.ts";
import { levels } from "../niveles/levels.ts";

/** Azar repetible. */
const semilla = (n: number) => () => (n = (n * 16807) % 2147483647) / 2147483647;
const VERTICAL = mundoPara(800, 1200);
const APAISADO = mundoPara(740, 340);
const sinBichos = (estado: EstadoCofres): EstadoCofres => ({ ...estado, bichos: [] });

/** Juega yendo derecha al cofre más cercano y al barco. */
function jugar(estado: EstadoCofres, azar = semilla(5), limpiar = true) {
  const sucesos: Suceso[] = [];
  for (let i = 0; i < 30 * 600 && !completado(estado); i++) {
    const { noa } = estado;
    const cofre = [...estado.cofres].sort((a, b) => Math.abs(a.x - noa.x) - Math.abs(b.x - noa.x))[0];
    const destino = estado.lleva === null ? cofre : { x: estado.barco.x, y: estado.mundo.agua + 30 };
    const paso = avanzar(limpiar ? sinBichos(estado) : estado, 1 / 30, { destino }, azar);
    estado = paso.estado;
    sucesos.push(...paso.sucesos);
  }
  return { estado, sucesos };
}

test("Don Aleta manda en la laguna y su reto cuenta los choques", () => {
  const pantalla = levels.find((level) => level.boss === "shark-captain");
  assert.equal(pantalla?.id, "A-3");
  assert.match(bossCatalog["shark-captain"].challenge.label, /dos veces como mucho/);
  assert.equal(CHOQUES_DEL_RETO, 2);
});

for (const [nombre, mundo] of [["vertical", VERTICAL], ["apaisado", APAISADO]] as const) {
  test(`en ${nombre}, seis cofres ganan y cada dos Don Aleta hace una travesura`, () => {
    const { estado, sucesos } = jugar(empezarCofres(mundo, false, semilla(1)));
    assert.ok(completado(estado));
    assert.equal(sucesos.filter((suceso) => suceso === "coge").length, COFRES);
    assert.equal(sucesos.filter((suceso) => suceso === "entrega").length, COFRES);
    assert.equal(sucesos.filter((suceso) => suceso === "travesura").length, 2);
    assert.equal(sucesos.at(-1), "final");
    assert.ok(retoConseguido(estado));
  });

  test(`en ${nombre}, aunque no esquive nunca se pierde: siempre acaba ganando`, () => {
    for (let n = 1; n <= 10; n++) {
      const { estado } = jugar(empezarCofres(mundo, false, semilla(n)), semilla(n + 50), false);
      assert.ok(completado(estado), `partida ${n}`);
    }
  });

  test(`en ${nombre}, ningún cofre sale pegado a un erizo`, () => {
    for (let n = 1; n <= 50; n++) {
      const { cofres, bichos } = empezarCofres(mundo, false, semilla(n));
      for (const erizo of bichos.filter((bicho) => bicho.tipo === "erizo")) for (const cofre of cofres) assert.ok(Math.abs(cofre.x - erizo.x) > 75);
    }
  });
}

test("al chocar se cae el cofre, vuelve al fondo y hay un respiro", () => {
  const inicio = empezarCofres(VERTICAL, false, semilla(1));
  const cofre = inicio.cofres[0];
  const noa = { ...inicio.noa, x: 400, y: 700 };
  const pez = { ...inicio.bichos[0], x: 430, y: 700, base: 700 };
  const { estado, sucesos } = avanzar({ ...inicio, noa, lleva: cofre.id, cofres: [{ ...cofre, x: 418, y: 738 }], bichos: [pez] }, 1 / 60, {});
  assert.deepEqual(sucesos, ["choca"]);
  assert.equal(estado.lleva, null);
  assert.equal(estado.choques, 1);
  assert.ok(estado.noa.vx < 0, "rebota hacia el otro lado");
  assert.deepEqual(avanzar(estado, 1 / 60, {}).sucesos, [], "sin otro choque durante el respiro");
  let cae = estado;
  for (let i = 0; i < 60 * 5; i++) cae = avanzar(sinBichos(cae), 1 / 60, { destino: { x: 700, y: 400 } }).estado;
  assert.equal(cae.cofres[0].y, cae.cofres[0].fondo);
});

test("la travesura mueve el barco al otro lado, sin salirse, y trae otro bicho", () => {
  for (const mundo of [VERTICAL, APAISADO]) for (let n = 1; n <= 20; n++) {
    const inicio = empezarCofres(mundo, false, semilla(n));
    const cofre = inicio.cofres[0];
    const { estado, sucesos } = avanzar({ ...inicio, subidos: 1, lleva: cofre.id, bichos: [] }, 1 / 60, {}, semilla(n));
    assert.deepEqual(sucesos, ["entrega", "travesura"]);
    assert.equal(estado.bichos.length, 1);
    assert.ok(Math.abs(estado.barco.destino - mundo.ancho / 2) > mundo.ancho * 0.1);
    assert.ok(estado.barco.destino >= 140 && estado.barco.destino <= mundo.ancho - 140);
  }
});

test("también se nada con flechas o mando, sin salirse del agua", () => {
  let estado = sinBichos(empezarCofres(VERTICAL, false, semilla(1)));
  for (let i = 0; i < 300; i++) estado = avanzar(estado, 1 / 30, { direccion: { x: -1, y: -1 } }).estado;
  assert.equal(estado.noa.x, 40);
  assert.equal(estado.noa.y, VERTICAL.agua + 25);
  assert.equal(estado.noa.mira, -1);
});

test("la práctica son dos cofres con un solo pez, sin travesuras ni reto", () => {
  const inicio = empezarCofres(VERTICAL, true, semilla(1));
  assert.equal(inicio.bichos.length, 1);
  assert.equal(empezarCofres(VERTICAL, false).bichos.length, BICHOS + 2);
  const { estado, sucesos } = jugar(inicio);
  assert.equal(estado.subidos, COFRES_PRACTICA);
  assert.ok(!sucesos.includes("travesura"));
  assert.ok(!retoConseguido(estado));
});

test("el vals de la laguna cuadra en compases de tres y la música del mundo calla", () => {
  assert.equal(MELODIA.length, BAJOS.length * COMPAS);
  assert.equal(bajo(0), BAJOS[0]);
  assert.equal(bajo(1), 0);
  assert.equal(bajo(COMPAS), BAJOS[1]);
  assert.equal(musicaDePantalla("boss", { world: 8, boss: "shark-captain" }, { shopActive: false, paused: false, muted: false, musicVolume: 100, starActive: false }).mundo.playing, false);
});

test("al girar la tableta todo sigue dentro de la escena", () => {
  const girado = adaptar(empezarCofres(VERTICAL, false, semilla(2)), APAISADO);
  assert.ok(girado.cofres.every((cofre) => cofre.x > 0 && cofre.x < APAISADO.ancho && cofre.y === cofre.fondo && cofre.y < APAISADO.alto));
  assert.ok(girado.bichos.every((bicho) => bicho.base > APAISADO.agua && bicho.base < APAISADO.alto));
  assert.ok(girado.noa.y > APAISADO.agua && girado.noa.y < APAISADO.alto);
  assert.equal(adaptar(girado, APAISADO), girado);
});
