import assert from "node:assert/strict";
import test from "node:test";
import { DECORACION_DE_SIEMPRE } from "../casa/casaProgreso.ts";
import { emptyProgress, fusionarProgreso, parseProgress, serializeProgress } from "./progress.ts";
import { abrirRegalo, ganarRegalo, normalizeRegalos, porGanar, PREMIOS, regaloEsperando, regalosAtrasados, regalosDe, tieneVersion, type RegalosProgress } from "./regalos.ts";

const lunes = new Date(2026, 10, 30, 10);
const martes = new Date(2026, 11, 1, 10);
const puesta = { ...DECORACION_DE_SIEMPRE, cama: 3 as const };

test("hay 72 versiones (las 8 del nido de Ulu y las 12 de las cuevas, al final) por ganar y quien ya juega conserva la de siempre y la puesta", () => {
  assert.equal(PREMIOS.length, 72);
  const regalos = regalosDe(undefined, puesta);
  assert.ok(tieneVersion(regalos, "cama", 3));
  assert.ok(tieneVersion(regalos, "cama", 0));
  assert.ok(!tieneVersion(regalos, "cama", 2));
  assert.equal(porGanar(regalos).length, 71);
});

test("un regalo al día como mucho y nunca con otro sin abrir", () => {
  const uno = ganarRegalo(undefined, puesta, lunes)!;
  assert.ok(regaloEsperando(uno));
  assert.equal(ganarRegalo(uno, puesta, martes), uno, "con uno esperando no llega otro");
  const abierto = abrirRegalo(uno, 0)!.regalos;
  assert.equal(ganarRegalo(abierto, puesta, lunes), abierto, "el mismo día no hay segundo");
  assert.ok(regaloEsperando(ganarRegalo(abierto, puesta, martes)));
});

test("al abrirlo sale una versión que faltaba", () => {
  const abierto = abrirRegalo(ganarRegalo(undefined, puesta, lunes)!, 0.999)!;
  assert.deepEqual(abierto.premio, { mueble: "cuevaJuguete", version: 4 });
  assert.ok(tieneVersion(abierto.regalos, "cuevaJuguete", 4));
  assert.equal(abrirRegalo(abierto.regalos, 0), null);
});

test("con las 72 ganadas dejan de salir", () => {
  let regalos: RegalosProgress | undefined;
  for (let dia = 1; dia <= 85; dia += 1) {
    regalos = ganarRegalo(regalos, DECORACION_DE_SIEMPRE, new Date(2027, 0, dia, 10));
    regalos = abrirRegalo(regalos!, 0.5)?.regalos ?? regalos;
  }
  assert.equal(regalos!.ganados.length, 72);
  assert.equal(regalos!.recibidos, 72);
});

test("el nido no sale mientras no haya llegado Ulu, salvo que ya no quede otra cosa", () => {
  const uno = ganarRegalo(undefined, DECORACION_DE_SIEMPRE, lunes)!;
  const sinNido = (premio: { mueble: string }) => !premio.mueble.startsWith("nido");
  assert.equal(abrirRegalo(uno, 0.999, sinNido)!.premio.mueble, "cuevaJuguete");
  const soloNido = { ...uno, ganados: PREMIOS.filter(sinNido).map((p) => `${p.mueble}:${p.version}`) };
  assert.equal(abrirRegalo(soloNido, 0, sinNido)!.premio.mueble, "nidoLecho");
});

test("se guardan en el progreso, se leen con tolerancia y dos pestañas no los repiten", () => {
  assert.equal(parseProgress(serializeProgress(emptyProgress)).regalos, undefined);
  assert.deepEqual(normalizeRegalos({ ganados: ["cama:2", "cama:2", "cama:9", 3], recibidos: 1, abiertos: 5, dia: "ayer" }),
    { ganados: ["cama:2"], recibidos: 1, abiertos: 1 });
  const esperando = { ...emptyProgress, regalos: ganarRegalo(undefined, puesta, lunes) };
  assert.deepEqual(parseProgress(serializeProgress(esperando)).regalos, esperando.regalos);
  const abierto = { ...emptyProgress, regalos: abrirRegalo(esperando.regalos!, 0)!.regalos };
  assert.ok(!regaloEsperando(fusionarProgreso(esperando, abierto).regalos));
  assert.ok(!regaloEsperando(fusionarProgreso(abierto, esperando).regalos));
});

const guardadoAntes = (pantallas: string[], regalos?: RegalosProgress) => JSON.stringify({ version: 2,
  levelStats: Object.fromEntries(pantallas.map((id) => [id, { completed: true, bestApples: 0 }])), ...(regalos ? { regalos } : {}) });

test("quien ya había jugado recibe versiones según lo superado, una sola vez", () => {
  assert.equal(regalosAtrasados(undefined, DECORACION_DE_SIEMPRE, 0, 49), undefined);
  assert.equal(regalosAtrasados(undefined, DECORACION_DE_SIEMPRE, 49, 49)!.ganados.length, 72);
  const poco = parseProgress(guardadoAntes(["1-1", "1-2", "1-3"]));
  assert.equal(poco.regalos!.ganados.length, 5);
  // Al volver a leerlo, con más pantallas, no recibe más.
  const despues = { ...poco, levelStats: { ...poco.levelStats, "2-1": { completed: true, bestApples: 0 } } };
  assert.equal(parseProgress(serializeProgress(despues)).regalos!.ganados.length, 5);
});

test("también a quien ya tenía la foto de lo puesto, y sin dejar una caja vacía", () => {
  const todas = Array.from({ length: 17 }, (_, mundo) => [1, 2, 3].map((n) => `${mundo + 1}-${n}`)).flat().concat("A-1", "A-2", "A-3", "S-1");
  const leido = parseProgress(guardadoAntes(todas, { ganados: ["cama:2"], recibidos: 1, abiertos: 0 }));
  assert.equal(leido.regalos!.ganados.length, 72);
  assert.ok(!regaloEsperando(leido.regalos));
});

test("una partida nueva empieza sin nada de regalo", () => {
  const nueva = parseProgress(serializeProgress({ ...emptyProgress, levelStats: { "1-1": { completed: true, bestApples: 0 } } }));
  assert.equal(nueva.regalos, undefined);
});
