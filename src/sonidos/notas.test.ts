import assert from "node:assert/strict";
import test from "node:test";
import { todosLosSonidos } from "../game/letras/sonidos.ts";
import { contarNotas, leerNotas } from "./notas.ts";

test("lectura tolerante de las notas de los sonidos", () => {
  assert.deepEqual(leerNotas(null), {});
  assert.deepEqual(leerNotas("{roto"), {});
  assert.deepEqual(leerNotas("null"), {});
  const guardado = { "vocal-a": { estado: "bien" }, "sonido-m": { estado: "cambiar", voz: "em", audio: "https://otro.sitio/a.mp3" }, "silaba-pa": { estado: "raro" }, inventado: { estado: "bien" } };
  const notas = leerNotas(JSON.stringify(guardado));
  assert.deepEqual(notas, { "vocal-a": { estado: "bien" }, "sonido-m": { estado: "cambiar", voz: "em" } });
  assert.deepEqual(contarNotas(notas), { bien: 1, cambiar: 1, quedan: todosLosSonidos().length - 2 });
});
