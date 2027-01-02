import assert from "node:assert/strict";
import test from "node:test";
import { CLAVE_ERRORES, describir, leerErrores, olvidarErrores, sumarError, textoDeErrores, type ErrorApuntado } from "./registroErrores.ts";

const uno = { cuando: "2027-01-01T10:00:00.000Z", que: "TypeError: x", sitio: "a.js:1:2", pantalla: "game 1-1", version: "main-abc.js" };

test("el mismo error seguido suma veces y la lista no pasa de diez", () => {
  let lista: ErrorApuntado[] = [];
  lista = sumarError(sumarError(lista, uno), { ...uno, cuando: "2027-01-01T10:00:05.000Z" });
  assert.equal(lista.length, 1);
  assert.equal(lista[0].veces, 2);
  assert.equal(lista[0].cuando, "2027-01-01T10:00:05.000Z");
  for (let i = 0; i < 15; i++) lista = sumarError(lista, { ...uno, que: `error ${i}` });
  assert.equal(lista.length, 10);
  assert.equal(lista[0].que, "error 14");
});

test("de la pila solo quedan los nombres de los archivos", () => {
  const error = new Error("uy");
  error.stack = "Error: uy\n    at pinta (https://ejemplo.github.io/super-noa/assets/GameCanvas-x1.js:3:45)\n    at https://ejemplo.github.io/super-noa/assets/main-x2.js:1:2";
  assert.deepEqual(describir(error), { que: "Error: uy", sitio: "at pinta (GameCanvas-x1.js:3:45) < at main-x2.js:1:2" });
  assert.deepEqual(describir("roto"), { que: "roto", sitio: "" });
});

test("se leen de forma tolerante, se copian como texto y se borran", (contexto) => {
  const guardado = new Map<string, string>();
  const antes = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: (k: string) => guardado.get(k) ?? null, setItem: (k: string, v: string) => { guardado.set(k, v); } } });
  contexto.after(() => { if (antes) Object.defineProperty(globalThis, "localStorage", antes); });
  for (const roto of ["{", "3", "null", '[null, {"que": 3}]']) { guardado.set(CLAVE_ERRORES, roto); assert.deepEqual(leerErrores(), []); }
  guardado.set(CLAVE_ERRORES, JSON.stringify([{ ...uno, veces: 3 }, 7]));
  assert.equal(textoDeErrores(leerErrores()), "2027-01-01T10:00:00.000Z · game 1-1 · main-abc.js · x3\nTypeError: x\na.js:1:2");
  olvidarErrores();
  assert.deepEqual(leerErrores(), []);
});
