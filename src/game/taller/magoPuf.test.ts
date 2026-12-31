import assert from "node:assert/strict";
import test from "node:test";
import { capturas, empezarMago, ESCONDITES, ganado, pasoMago, retoDelMago, TORRE, type EstadoMago, type Escondite, type SucesoMago } from "./magoPuf.ts";
import { EFECTOS, MELODIA, BAJOS, COMPAS } from "./magoPufSonido.ts";
import { duelosConCancion } from "../interfaz/musicaDePantalla.ts";
import type { Mandos } from "./taller.ts";

const QUIETA: Mandos = { izquierda: false, derecha: false, salto: false, fuego: false };
/** Azar que se repite siempre igual. */
const dado = (semilla: number) => () => (semilla = semilla * 16807 % 2147483647) / 2147483647;
/** Noa toca un escondite con su forma, sin andar hasta él. */
function tocar(estado: EstadoMago, sitio: Escondite, azar: () => number): SucesoMago[] {
  const { x, y, forma } = ESCONDITES[sitio], { noa } = estado;
  const [width, height] = forma === "raton" ? [28, 26] : [42, 58];
  Object.assign(noa, { forma, width, height, x: x - width / 2, y: y - height, vx: 0, vy: 0 });
  if (sitio === "burbuja") noa.llamas.push({ x, y, v: 0, vida: 1 });
  if (sitio === "cueva") noa.hielos[0].listo = true;
  const sucesos = pasoMago(estado, QUIETA, azar);
  Object.assign(noa, { forma: "noa", width: 42, height: 66, x: 700, y: 390, llamas: [] });
  return sucesos;
}

test("se le pilla siete veces, y con todas se gana el reto si no engaña el humo", () => {
  for (let semilla = 1; semilla < 40; semilla++) {
    const azar = dado(semilla), estado = empezarMago(false, azar);
    for (let vez = 0; vez < 7; vez++) {
      assert.equal(ganado(estado), false);
      assert.notEqual(estado.humo, estado.sitio);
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
    const caldero = estado.noa.calderos.find(({ forma }) => forma === ESCONDITES[estado.sitio].forma)!;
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
  assert.ok(estado.humo);
  assert.deepEqual(estado.noa.calderos.map(({ forma }) => forma).sort(), TORRE.calderos.map(({ forma }) => forma).sort());
  assert.ok(tocar(estado, estado.humo, azar).includes("humo"));
  assert.equal(estado.humo, null);
  for (let i = 0; i < 9 && !ganado(estado); i++) tocar(estado, estado.sitio, azar);
  assert.equal(retoDelMago(estado), false);
});

test("la práctica son dos capturas sin trucos ni reto", () => {
  const azar = dado(2), estado = empezarMago(true, azar);
  assert.equal(capturas(estado), 2);
  tocar(estado, estado.sitio, azar); assert.equal(estado.humo, null); tocar(estado, estado.sitio, azar);
  assert.ok(ganado(estado) && !retoDelMago(estado));
});

test("su marcha llena dieciséis compases, cada suceso suena y la música del mundo calla", () => {
  assert.equal(MELODIA.length, BAJOS.length * COMPAS);
  for (const [suceso, { notas }] of Object.entries(EFECTOS)) assert.ok(notas.length && notas.every(([midi]) => midi > 40 && midi < 100), suceso);
  assert.ok(duelosConCancion.includes("mago-puf"));
});
