import assert from "node:assert/strict";
import test from "node:test";
import { FUNCIONES_POR_DEFECTO, leerFunciones } from "./funciones.ts";

const TODAS = { casa: true, regalos: true, trajes: true, taller: true, puesto: true, encargos: true, transformaciones: true, islas: true, letras: true, librosVivos: false };

test("todo está encendido por defecto, menos lo que espera el visto bueno", () => {
  assert.deepEqual(FUNCIONES_POR_DEFECTO, TODAS);
  assert.deepEqual(leerFunciones(null), TODAS);
});

test("?funciones= ignora lo que no conoce, también las funciones que ya no existen", () => {
  assert.deepEqual(leerFunciones("?prueba=1-1&funciones=paseos, amigos,cohetes"), TODAS);
  assert.equal(leerFunciones("?funciones=letras", { ...TODAS, letras: false }).letras, true);
  assert.deepEqual(leerFunciones("?funciones="), TODAS);
});
