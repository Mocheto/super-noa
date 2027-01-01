import assert from "node:assert/strict";
import test from "node:test";
import { recorrer, type Paso } from "../partida/jugadorAutomatico.ts";
import type { Level } from "../comun/types.ts";
import { avanzarTortuga, crearTortuga, despierta, DESPIERTA, molestiasDe, playaDeLaTortuga, PRACTICA, RONDAS, type EstadoTortuga, type Molestia, type SucesoTortuga } from "./tortuga.ts";

const nivel = { ...playaDeLaTortuga, title: "", subtitle: "" } as Level;
const quitada = (e: EstadoTortuga, { tipo, sitio }: Molestia) => () => e.cosas.some((c) => c.tipo === tipo && c.sitio === sitio && c.hecha >= 0);
const izquierda: Paso = { a: 110, salta: true }, derecha: Paso = { a: 1470, salta: true };
/** Cómo se quita cada cosa, desde cualquier sitio. */
function pasosDe(e: EstadoTortuga, cosa: Molestia): Paso[] {
  const hasta = quitada(e, cosa);
  if (cosa.tipo === "queso") return [izquierda, { forma: "raton" }, ...[{ a: [590, 920, 340][cosa.sitio], salta: true } as Paso].slice(cosa.sitio === 2 ? 1 : 0), ...Array.from({ length: 6 }, (_, k): Paso => ({ a: [[658, 706], [986, 986], [391, 391]][cosa.sitio][k % 2], ...(cosa.sitio && k % 2 ? { cava: [0, 400, 470][cosa.sitio] } : { roe: true, salta: true }), ...(k === 5 ? { hasta } : {}) }))];
  if (cosa.tipo === "nariz") return [derecha, { forma: "dragona" }, { a: 1520 }, { a: 1470 }, { roe: true, hasta }];
  if (cosa.tipo === "flor") return cosa.sitio ? [derecha, { forma: "abeja" }, { a: 1510 }, { a: 475, salta: true, hasta }] : [izquierda, { forma: "abeja" }, { a: 60 }, { a: 900, salta: true, hasta }];
  const x = cosa.sitio ? 990 : 470;
  return [cosa.sitio ? derecha : izquierda, { forma: "pinguina" }, { a: cosa.sitio ? 1300 : 260, nada: "baja", hasta: ({ pies }) => pies > 900 }, { a: x, nada: "baja", hasta: ({ x: a, pies }) => Math.abs(a - x) < 14 && pies > 940 }, { a: x, nada: "sube", hasta: (d) => hasta() || d.pies < 740 }];
}
function juega(practica: boolean) {
  const e = crearTortuga(practica), sucesos: SucesoTortuga[] = [];
  let choques = 0;
  function* pasos(): Generator<Paso> {
    for (let n = 0; n < 80 && e.fase !== "fin"; n += 1) {
      const cosa = e.cosas.find(({ sale, hecha }) => sale >= 0 && hecha < 0);
      if (e.fase === "juega" && cosa) yield* pasosDe(e, cosa); else yield { hasta: () => e.fase === "fin" || e.fase === "juega" && e.cosas.some(({ sale, hecha }) => sale >= 0 && hecha < 0) };
    }
  }
  recorrer(nivel, pasos(), { limite: 1500, duelo: { avanzar: (mundo) => { sucesos.push(...avanzarTortuga(e, mundo)); }, empujon: () => { choques += 1; }, dibujar: () => undefined } });
  return { e, sucesos, choques };
}

test("la práctica enseña los cuatro animales, de uno en uno", () => {
  const { e, sucesos } = juega(true);
  assert.equal(e.fase, "fin"); assert.equal(e.hechas, 4); assert.equal(sucesos.filter((s) => s === "gana").length, 1);
  assert.deepEqual(new Set(PRACTICA.flat().map(({ tipo }) => tipo)).size, 4);
});
test("entera, se despierta a la mitad y se gana quitándole todo", () => {
  const { e, sucesos } = juega(false);
  assert.equal(e.fase, "fin"); assert.equal(e.hechas, molestiasDe(RONDAS)); assert.ok(sucesos.includes("despierta")); assert.ok(despierta(e));
  assert.ok(RONDAS.slice(0, DESPIERTA).every((ronda) => ronda.length === 1));
});
test("si cambia de animal buceando bajo la tortuga, sale a la orilla por los dos lados", () => {
  for (const forma of ["raton", "dragona", "abeja"] as const) for (const orilla of [izquierda, derecha]) {
    const e = crearTortuga(true);
    recorrer(nivel, [{ forma: "pinguina" }, { a: 260, nada: "baja", hasta: ({ pies }) => pies > 850 }, { a: 730, nada: "baja", hasta: ({ x }) => x > 700 }, { forma }, orilla, { hasta: ({ pies }) => pies === 540 }], { limite: 900, duelo: { avanzar: (mundo) => { avanzarTortuga(e, mundo); }, empujon: () => undefined, dibujar: () => undefined } });
  }
});
