import assert from "node:assert/strict";
import test from "node:test";
import { cargarImagen, esperaTrasFallo, recordarPromesa } from "./cargaImagenes.ts";

test("la espera se dobla con cada fallo y tiene tope", () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6, 20].map(esperaTrasFallo), [1000, 2000, 4000, 8000, 16_000, 30_000, 30_000]);
});

test("un dibujo que falla se vuelve a pedir tras la espera, no antes", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const pedidas: string[] = [];
  class Falsa { onerror: (() => void) | null = null; set src(valor: string) { pedidas.push(valor); } }
  const original = globalThis.Image;
  globalThis.Image = Falsa as unknown as typeof Image;
  t.after(() => { globalThis.Image = original; });
  const imagen = cargarImagen("a.webp") as unknown as Falsa;
  imagen.onerror!();
  t.mock.timers.tick(999);
  assert.equal(pedidas.length, 1);
  t.mock.timers.tick(1);
  assert.equal(pedidas.length, 2);
  imagen.onerror!();
  t.mock.timers.tick(1999);
  assert.equal(pedidas.length, 2);
  t.mock.timers.tick(1);
  assert.deepEqual(pedidas, ["a.webp", "a.webp", "a.webp"]);
});

test("una promesa que falla no se recuerda y la siguiente vez se intenta de nuevo", async () => {
  const guardadas = new Map<string, Promise<number>>();
  let veces = 0;
  const crear = () => { veces += 1; return veces === 1 ? Promise.reject(new Error("corte")) : Promise.resolve(veces); };
  await assert.rejects(recordarPromesa(guardadas, "a", crear));
  assert.equal(await recordarPromesa(guardadas, "a", crear), 2);
  assert.equal(await recordarPromesa(guardadas, "a", crear), 2);
});
