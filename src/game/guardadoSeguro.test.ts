import assert from "node:assert/strict";
import test, { beforeEach } from "node:test";
import { abrirGuardado, CLAVE_DANADO, CLAVE_RESPALDO } from "./guardadoSeguro.ts";
import { emptyProgress, guardadoDanado, serializeProgress, STORAGE_KEY } from "./progress.ts";

const datos = new Map<string, string>();
Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: (clave: string) => datos.get(clave) ?? null, setItem: (clave: string, valor: string) => { datos.set(clave, valor); } } });
beforeEach(() => datos.clear());
const jugado = serializeProgress({ ...emptyProgress, unlocked: 9, totalApples: 40 });
const roto = jugado.slice(0, -20);

test("solo está dañado lo que no es un guardado; vacío o antiguo, no", () => {
  for (const texto of [null, "", "{}", jugado, '{"unlocked":2}']) assert.equal(guardadoDanado(texto), false, String(texto));
  for (const texto of [roto, "hola", "null", "[]", "3"]) assert.equal(guardadoDanado(texto), true, texto);
});

test("un guardado bueno se abre y queda de respaldo", () => {
  datos.set(STORAGE_KEY, jugado);
  const { progress, aviso } = abrirGuardado();
  assert.equal(progress.unlocked, 9);
  assert.equal(aviso, null);
  assert.equal(datos.get(CLAVE_RESPALDO), jugado);
  assert.equal(datos.has(CLAVE_DANADO), false);
});

test("uno dañado se aparta entero y se sigue desde el respaldo, que no se toca", () => {
  datos.set(STORAGE_KEY, roto);
  datos.set(CLAVE_RESPALDO, jugado);
  const { progress, aviso } = abrirGuardado();
  assert.equal(progress.unlocked, 9);
  assert.equal(aviso, "recuperado");
  assert.equal(datos.get(CLAVE_DANADO), roto);
  assert.equal(datos.get(CLAVE_RESPALDO), jugado);
});

test("sin respaldo se empieza de cero, pero lo dañado queda apartado", () => {
  datos.set(STORAGE_KEY, roto);
  assert.deepEqual(abrirGuardado(), { progress: emptyProgress, aviso: "perdido" });
  assert.equal(datos.get(CLAVE_DANADO), roto);
});

test("la primera vez no hay nada que respaldar", () => {
  assert.deepEqual(abrirGuardado(), { progress: emptyProgress, aviso: null });
  assert.equal(datos.size, 0);
});
