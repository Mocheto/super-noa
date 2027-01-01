import assert from "node:assert/strict";
import test from "node:test";
import { capturas, empezarMago, formaPara, ganado, pasoMago, retoDelMago, sitioDe, TORRE, TORRE_ALTA, TORRE_POMPAS, type EstadoMago, type Escondite, type SucesoMago } from "./magoPuf.ts";
import { EFECTOS, MELODIA, BAJOS, COMPAS } from "./magoPufSonido.ts";
import { duelosConCancion } from "../interfaz/musicaDePantalla.ts";
import type { Mandos } from "./taller.ts";

const QUIETA: Mandos = { izquierda: false, derecha: false, salto: false, fuego: false };
/** Azar que se repite siempre igual. */
const dado = (semilla: number) => () => (semilla = semilla * 16807 % 2147483647) / 2147483647;
/** Noa toca un escondite con su forma, sin andar hasta él. */
function tocar(estado: EstadoMago, sitio: Escondite, azar: () => number): SucesoMago[] {
  const { tipo, x, y } = sitioDe(estado.torre, sitio), forma = formaPara(estado.torre, sitio), { noa } = estado;
  const [width, height] = forma === "raton" ? [28, 26] : [42, 58];
  Object.assign(noa, { forma, width, height, x: x - width / 2, y: y - height, vx: 0, vy: 0 });
  if (tipo === "burbuja") noa.llamas.push({ x, y, v: 0, vida: 1 });
  if (tipo === "cueva") noa.hielos[0].listo = true;
  const sucesos = pasoMago(estado, QUIETA, azar);
  Object.assign(noa, { forma: "noa", width: 42, height: 66, x: 700, y: 390, llamas: [] });
  return sucesos;
}

test("se le pilla siete veces, y con todas se gana el reto si no engaña el humo", () => {
  for (let semilla = 1; semilla < 40; semilla++) {
    const azar = dado(semilla), estado = empezarMago(false, azar);
    for (let vez = 0; vez < 7; vez++) {
      assert.equal(ganado(estado), false);
      assert.ok(!estado.humos.includes(estado.sitio));
      assert.ok(tocar(estado, estado.sitio, azar).includes(vez === 6 ? "gana" : "pillado"), `semilla ${semilla}, captura ${vez + 1}, ${estado.sitio}`);
    }
    assert.ok(ganado(estado) && retoDelMago(estado));
    assert.deepEqual(pasoMago(estado, QUIETA, azar), []);
  }
});

test("al pillarlo se esconde siempre en otro sitio", () => {
  const azar = dado(5), estado = empezarMago(false, azar);
  for (let vez = 0; vez < 6; vez++) { const antes = estado.sitio; tocar(estado, antes, azar); assert.notEqual(estado.sitio, antes); }
});

test("en la segunda parte se escapa una sola vez al ver la forma que lo pilla", () => {
  const azar = dado(3), estado = empezarMago(false, azar);
  tocar(estado, estado.sitio, azar); tocar(estado, estado.sitio, azar);
  assert.equal(estado.pillado, 2);
  const transformarse = () => {
    const caldero = estado.noa.calderos.find(({ forma }) => forma === formaPara(estado.torre, estado.sitio))!;
    Object.assign(estado.noa, { forma: "noa", width: 42, height: 66, x: caldero.x - 21, y: caldero.y - 66, vy: 0 });
    return pasoMago(estado, QUIETA, azar);
  };
  const antes = estado.sitio;
  assert.ok(transformarse().includes("huye"));
  assert.notEqual(estado.sitio, antes);
  assert.equal(transformarse().includes("huye"), false);
});

test("en la tercera baraja los calderos, deja un doble de humo y tocarlo quita el reto", () => {
  const azar = dado(9), estado = empezarMago(false, azar);
  for (let i = 0; i < 9 && estado.pillado < 4; i++) tocar(estado, estado.sitio, azar);
  assert.equal(estado.humos.length, 1);
  assert.deepEqual(estado.noa.calderos.map(({ forma }) => forma).sort(), TORRE.sala.calderos.map(({ forma }) => forma).sort());
  assert.ok(tocar(estado, estado.humos[0], azar).includes("humo"));
  assert.deepEqual(estado.humos, []);
  for (let i = 0; i < 9 && !ganado(estado); i++) tocar(estado, estado.sitio, azar);
  assert.equal(retoDelMago(estado), false);
});

test("la práctica son dos capturas sin trucos ni reto", () => {
  const azar = dado(2), estado = empezarMago(true, azar);
  assert.equal(capturas(estado), 2);
  tocar(estado, estado.sitio, azar); assert.deepEqual(estado.humos, []); tocar(estado, estado.sitio, azar);
  assert.ok(ganado(estado) && !retoDelMago(estado));
});

test("cada torre tiene más escondites y más trucos que la anterior, y la de las pompas se gana en siete capturas", () => {
  const torres = [TORRE, TORRE_POMPAS, TORRE_ALTA], trucos = torres.map(({ partes }) => partes.reduce((suma, { huidas, humos }) => suma + huidas + humos, 0));
  assert.deepEqual(torres.map(({ escondites }) => Object.keys(escondites).length), [4, 5, 7]);
  assert.ok(trucos[0] < trucos[1] && trucos[1] < trucos[2], trucos.join());
  for (let semilla = 1; semilla < 40; semilla++) {
    const azar = dado(semilla), estado = empezarMago(false, azar, TORRE_POMPAS);
    for (let vez = 0; vez < 7; vez++) assert.ok(tocar(estado, estado.sitio, azar).includes(vez === 6 ? "gana" : "pillado"), `semilla ${semilla}, captura ${vez + 1}, ${estado.sitio}`);
    assert.ok(retoDelMago(estado));
  }
});

test("la torre alta es la más difícil: ocho capturas, siete escondites, se escapa siempre y deja hasta dos dobles", () => {
  assert.equal(Object.keys(TORRE_ALTA.escondites).length, 7);
  for (const { huidas } of TORRE_ALTA.partes) assert.ok(huidas > 0);
  for (let semilla = 1; semilla < 40; semilla++) {
    const azar = dado(semilla), estado = empezarMago(false, azar, TORRE_ALTA);
    let dobles = 0;
    for (let vez = 0; vez < 8; vez++) {
      assert.equal(ganado(estado), false);
      assert.equal(new Set([estado.sitio, ...estado.humos]).size, estado.humos.length + 1, "cada uno en su sitio");
      dobles = Math.max(dobles, estado.humos.length);
      assert.ok(tocar(estado, estado.sitio, azar).includes(vez === 7 ? "gana" : "pillado"), `semilla ${semilla}, captura ${vez + 1}, ${estado.sitio}`);
    }
    assert.equal(dobles, 2);
    assert.ok(retoDelMago(estado));
  }
});

test("en las últimas de la torre alta se escapa dos veces y a la tercera se deja pillar", () => {
  const azar = dado(4), estado = empezarMago(false, azar, TORRE_ALTA);
  while (estado.pillado < 6) tocar(estado, estado.sitio, azar);
  const huye = () => {
    const caldero = estado.noa.calderos.find(({ forma }) => forma === formaPara(estado.torre, estado.sitio))!;
    Object.assign(estado.noa, { forma: "noa", width: 42, height: 66, x: caldero.x - 21, y: caldero.y - 66, vy: 0 });
    return pasoMago(estado, QUIETA, azar).includes("huye");
  };
  assert.deepEqual([huye(), huye(), huye()], [true, true, false]);
});

test("con Noa en la cueva de la torre alta, el hielo no vuelve a su sitio ni el mago se esconde allí", () => {
  for (let semilla = 1; semilla < 30; semilla++) {
    const azar = dado(semilla), estado = empezarMago(false, azar, TORRE_ALTA), hielo = estado.noa.hielos[0];
    Object.assign(estado, { sitio: "cueva" }); hielo.listo = true;
    Object.assign(estado.noa, { forma: "pinguina", width: 42, height: 58, x: 1040, y: 398 });
    assert.ok(pasoMago(estado, QUIETA, azar).includes("pillado"));
    assert.equal(estado.noa.hielos[0], hielo);
    assert.notEqual(estado.sitio, "cueva");
  }
});

test("su marcha llena dieciséis compases, cada suceso suena y la música del mundo calla", () => {
  assert.equal(MELODIA.length, BAJOS.length * COMPAS);
  for (const [suceso, { notas }] of Object.entries(EFECTOS)) assert.ok(notas.length && notas.every(([midi]) => midi > 40 && midi < 100), suceso);
  assert.ok(duelosConCancion.includes("mago-puf") && duelosConCancion.includes("mago-puf-2") && duelosConCancion.includes("mago-puf-3"));
});
