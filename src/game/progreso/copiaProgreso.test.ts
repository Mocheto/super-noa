import assert from "node:assert/strict";
import test from "node:test";
import { apartarAnterior, crearCopia, leerAnterior, leerCopia, olvidarAnterior, resumenDe } from "./copiaProgreso.ts";
import { emptyProgress, parseProgress, serializeProgress, type Progress } from "./progress.ts";

const jugado: Progress = parseProgress(serializeProgress({ ...emptyProgress, unlocked: 2, levelStats: { "1-1": { completed: true, bestApples: 7 }, "1-2": { completed: false, bestApples: 2 } }, stickers: ["a"], totalApples: 9 }));
const ahora = new Date(2026, 11, 3, 10, 30);

test("una copia se guarda con su fecha en el nombre y se vuelve a cargar igual", () => {
  const { nombre, texto } = crearCopia(jugado, ahora);
  assert.equal(nombre, "super-noa-copia-2026-12-03.txt");
  const leida = leerCopia(texto);
  assert.ok(leida.ok);
  assert.equal(leida.fecha, ahora.toISOString());
  assert.equal(serializeProgress(leida.progress), serializeProgress(jugado));
});

test("lo que no es una copia, está roto o es de un juego más nuevo no se carga", () => {
  const motivo = (texto: string) => { const leida = leerCopia(texto); return leida.ok ? "cargada" : leida.motivo; };
  const copia = JSON.parse(crearCopia(jugado, ahora).texto) as Record<string, unknown>;
  const con = (cambio: Record<string, unknown>) => JSON.stringify({ ...copia, ...cambio });
  assert.equal(motivo("hola"), "no-es-copia");
  assert.equal(motivo(serializeProgress(jugado)), "no-es-copia");
  assert.equal(motivo(con({ progreso: undefined })), "rota");
  assert.equal(motivo(con({ progreso: { version: 2 } })), "rota");
  assert.equal(motivo(con({ fecha: "ayer" })), "rota");
  assert.equal(motivo(con({ version: 2 })), "mas-nueva");
  assert.equal(motivo(con({ progreso: { version: 3, levelStats: {} } })), "mas-nueva");
});

test("una copia con un guardado antiguo se adapta como los guardados de antes", () => {
  const antigua = JSON.stringify({ tipo: "super-noa-copia", version: 1, fecha: ahora.toISOString(), progreso: { unlocked: 2, levelStats: {} } });
  const leida = leerCopia(antigua);
  assert.ok(leida.ok);
  assert.equal(leida.progress.unlocked, parseProgress(JSON.stringify({ unlocked: 2, levelStats: {} })).unlocked);
});

test("el resumen cuenta pantallas superadas, manzanas y pegatinas", () => {
  assert.deepEqual(resumenDe(jugado), { pantallas: 1, manzanas: 9, pegatinas: 1 });
});

test("lo apartado antes de cargar se puede recuperar una vez", () => {
  const guardado = new Map<string, string>();
  const antes = globalThis.localStorage;
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: (k: string) => guardado.get(k) ?? null, setItem: (k: string, v: string) => { guardado.set(k, v); } } });
  try {
    assert.equal(leerAnterior(), null);
    assert.equal(apartarAnterior(jugado), true);
    assert.equal(serializeProgress(leerAnterior()!), serializeProgress(jugado));
    olvidarAnterior();
    assert.equal(leerAnterior(), null);
  } finally {
    Object.defineProperty(globalThis, "localStorage", { configurable: true, value: antes });
  }
});
