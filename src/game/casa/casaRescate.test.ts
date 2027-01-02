import assert from "node:assert/strict";
import test from "node:test";
import { enCasaDe, llegadasDePaseo, llegadasPendientes, prepararCasa, presentar } from "./casa.ts";
import { casaAbierta, gatitosRescatados, llegadasPorVer, MUNDOS_CASA, mundoCompleto } from "./casaRescate.ts";
import { nivelesCampana as levels } from "../niveles/nivelesIndice.ts";
import { worldCatalog } from "../mapa/worldMapData.ts";
import "../../textos/zonas/casa.ts";
import { t } from "../../textos/index.ts";

const completo = (...mundos: number[]) => Object.fromEntries(levels.filter((level) => mundos.includes(level.world)).map((level) => [level.id, { completed: true }]));
const ahora = new Date(2026, 10, 19, 10);

test("un gatito está rescatado con su mundo completo, como la postal, y se mudan los de los dieciocho mundos y los de las islas", () => {
  assert.equal(MUNDOS_CASA.length, 23);
  const casi = { ...completo(1), [levels.find((level) => level.world === 1)!.id]: { completed: false } };
  assert.equal(mundoCompleto(casi, 1), false);
  assert.deepEqual(gatitosRescatados(completo(1, 2, 3, 4, 8, 17)), [1, 2, 3, 4, 8, 17]);
  for (const mundo of MUNDOS_CASA.slice(0, 18)) assert.ok(worldCatalog.some((world) => world.id === mundo && world.catAsset), `el mundo ${mundo} tiene gatito`);
  // Miga llega con las tres pantallas de la isla de la ratoncita.
  const isla = (...ids: string[]) => Object.fromEntries(ids.map((id) => [id, { completed: true }]));
  assert.deepEqual(gatitosRescatados(isla("R-1", "R-2")), []);
  assert.deepEqual(gatitosRescatados(isla("R-1", "R-2", "R-3")), [19]);
  assert.deepEqual(gatitosRescatados(isla("D-1", "D-2", "D-3")), [20], "y Brasa, con las de la dragoncita");
  assert.deepEqual(gatitosRescatados(isla("B-1", "B-2", "B-3")), [21], "y Melosa, con las de la abeja");
  assert.deepEqual(gatitosRescatados(isla("H-1", "H-2", "H-3")), [22], "y Escarcha, con las de la pingüina");
  assert.deepEqual(gatitosRescatados(isla("Z-1", "Z-2", "Z-3", "Z-4", "Z-5")), [23], "y Coral, con las de la isla final");
});

test("el botón CASA aparece al rescatar al gatito del mundo 1", () => {
  assert.equal(casaAbierta({}), false);
  assert.equal(casaAbierta(completo(2)), false);
  assert.equal(casaAbierta(completo(1)), true);
});

test("la llegada se ve una vez: juntos si llegan varios y luego solo el nuevo", () => {
  const estreno = prepararCasa(undefined, completo(1, 2), ahora);
  assert.deepEqual(llegadasPendientes(estreno), [1, 2], "al estrenarla entran juntos");
  const vista = presentar(estreno, [1, 2]);
  assert.deepEqual(llegadasPendientes(vista), []);
  assert.deepEqual(llegadasPorVer(vista, completo(1, 2)), []);
  assert.deepEqual(llegadasPorVer(vista, completo(1, 2, 3)), [3], "la ventana de mundo completado ofrece A CASA");
  assert.deepEqual(llegadasPendientes(prepararCasa(vista, completo(1, 2, 3), ahora)), [3], "si no fue entonces, llega la próxima vez");
  assert.deepEqual(llegadasPorVer(undefined, completo(1)), [1]);
});

test("los textos de la llegada nombran a cada gatito", () => {
  assert.equal(t("casa.llegada.uno.juntos", { nombre: t("mundos.1.gato.rotulo") }), "¡MIEL ya tiene casa! Dale muchos mimos.");
  assert.equal(t("casa.llegada.union.juntos", { primeros: "MIEL, BRUMA", ultimo: "PINO" }), "MIEL, BRUMA y PINO");
});

test("con la casa llena, los recién llegados que no caben se quedan de paseo para elegir tras su «¡HOLA!»", () => {
  const todos = Array.from({ length: 18 }, (_, i) => i + 1);
  // Quien ya ha jugado todo y entra por primera vez: llegan los dieciocho y caben cinco.
  const estreno = prepararCasa(undefined, completo(...todos), ahora);
  assert.equal(llegadasPendientes(estreno).length, 18);
  assert.deepEqual(enCasaDe(estreno), [1, 2, 3, 4, 5]);
  assert.deepEqual(llegadasDePaseo(estreno, llegadasPendientes(estreno)), todos.slice(5));
  // Con sitio, el nuevo entra solo.
  const tres = presentar(prepararCasa(undefined, completo(1, 2, 3), ahora), [1, 2, 3]);
  const cuatro = prepararCasa(tres, completo(1, 2, 3, 4), ahora);
  assert.deepEqual(llegadasDePaseo(cuatro, llegadasPendientes(cuatro)), []);
  assert.ok(enCasaDe(cuatro).includes(4));
});
