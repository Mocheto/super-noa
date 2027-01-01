import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { letras } from "../../textos/es/letras.ts";
import { elegirVoz } from "./elegirVoz.ts";
import { GRABADOS, todosLosSonidos } from "./sonidos.ts";

test("cada sonido tiene su texto, sin repetir ni sobrar ninguno", () => {
  assert.equal(new Set(todosLosSonidos).size, todosLosSonidos.length);
  assert.deepEqual([...todosLosSonidos].sort(), Object.keys(letras.sonidos).sort());
});

test("las grabaciones propias existen", () => {
  for (const ruta of Object.values(GRABADOS)) assert.ok(existsSync(new URL(`../../../public/${ruta}`, import.meta.url)), ruta);
});

test("la voz: de España y sin conexión antes que otras, y nunca en otro idioma", () => {
  const voz = (lang: string, localService: boolean) => ({ lang, localService });
  const ingles = voz("en-US", true);
  const mexico = voz("es-MX", true);
  const enRed = voz("es-ES", false);
  const android = voz("es_ES", true);
  assert.equal(elegirVoz([ingles]), undefined);
  assert.equal(elegirVoz([ingles, mexico]), mexico);
  assert.equal(elegirVoz([mexico, enRed]), enRed);
  assert.equal(elegirVoz([enRed, mexico, android]), android);
});
