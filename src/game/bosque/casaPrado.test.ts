import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeFotos } from "../casa/casaProgreso.ts";
import { ARROYO } from "./casaBosque.ts";
import { duraArroyo, empezarFila, FILA, moverDedoDeFila, pasoDeFila, pasosDelArroyo, quienVaAlArroyo, RUTA_VEN, type EnElArroyo, type EnFila, type Pasos } from "./casaPrado.ts";

const desde: Pasos = { castana: { x: 560, y: 505, pose: "sentado", mira: -1 }, trebol: { x: 740, y: 520, pose: "sentado", mira: -1 } };

test("al arroyo va el ciervo más cercano y, si es Castaña, Trébol la sigue", () => {
  const ciervos = [{ id: "castana" as const, x: 560 }, { id: "trebol" as const, x: 860 }];
  assert.deepEqual(quienVaAlArroyo("orilla", ciervos), ["castana", "trebol"]);
  assert.deepEqual(quienVaAlArroyo("paso", ciervos), ["trebol"]);
  assert.deepEqual(quienVaAlArroyo("agua", []), []);
});

test("beben en la orilla, con hielo resbalan y Trébol puede caer al agua; al acabar están en la hierba", () => {
  const base: EnElArroyo = { tipo: "arroyo", sitio: "orilla", quienes: ["castana", "trebol"], desde: [desde.castana!, desde.trebol!], inicio: 0, hielo: false, chapuzon: false, pasos: {} };
  assert.equal(pasosDelArroyo(base, 2000, false).castana?.pose, "comer");
  assert.equal(pasosDelArroyo({ ...base, sitio: "agua", hielo: true }, 2000, false).castana?.pose, "resbala");
  const cae = pasosDelArroyo({ ...base, sitio: "paso", chapuzon: true }, 3000, false).trebol!;
  assert.equal(cae.pose, "sacude");
  assert.ok(Math.abs(cae.y - ARROYO.y) < 30);
  for (const id of ["castana", "trebol"] as const) assert.equal(pasosDelArroyo(base, duraArroyo(base), false)[id]?.y, 505);
});

test("«¡Ven!»: siguen el dedo sin salir de la hierba, Castaña delante; al soltar Trébol choca y termina", () => {
  let fila: EnFila | null = empezarFila(["castana", "trebol"], desde, { x: 0, y: 0 }, 0);
  for (let t = 100; t <= 4000; t += 100) fila = pasoDeFila(fila!, 100, t, false);
  const { castana, trebol } = fila!.pasos;
  assert.equal(Math.round(castana!.x / 10), FILA.izquierda / 10);
  assert.ok(castana!.y >= FILA.arriba);
  assert.ok(trebol!.x > castana!.x);
  fila = pasoDeFila({ ...moverDedoDeFila(fila!, { x: 700, y: 500 }), soltado: 4000 }, 100, 4600, false);
  assert.equal(fila!.pasos.trebol!.pose, "empuja");
  assert.equal(pasoDeFila(fila!, 100, 5200, false), null);
});

test("el paseo solo recorre su ruta y acaba", () => {
  let fila: EnFila | null = empezarFila(["castana", "trebol"], desde, { x: 0, y: 0 }, 0, RUTA_VEN);
  let t = 0;
  while (fila && t < 30_000) { t += 100; fila = pasoDeFila(fila, 100, t, false); }
  assert.equal(fila, null);
});

test("la foto guarda quién lleva la corona y sus poses", () => {
  const foto = normalizeFotos([{ hecha: "2026-12-13T12:00:00Z", vista: { x: 0, ancho: 1280 }, noche: false, apagada: false, gatitos: [], bosque: { vista: "ciervos", animales: [{ id: "trebol", x: 600, y: 500, pose: "sacude", mira: 1, corona: true }] } }])[0]?.bosque?.animales[0];
  assert.equal(foto?.corona, true);
  assert.equal(foto?.pose, "sacude");
});
