import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { detourCatalog, detourLevels } from "../game/niveles/detours.ts";
import { bossCatalog } from "../game/duelos/bosses.ts";
import { friendCatalog } from "../game/progreso/friends.ts";
import { islaLevels } from "../game/niveles/islaRatoncita.ts";
import { levels as campana, themeNames } from "../game/niveles/levels.ts";
import { todasLasPegatinas as stickerCatalog } from "../game/progreso/stickers.ts";
import { tallerLevels } from "../game/taller/tallerNiveles.ts";
import { todosLosMundos as worldCatalog } from "../game/mapa/worldMapData.ts";
import "./todo.ts";
import { existeClave, hojas } from "./index.ts";

const levels = [...campana, ...tallerLevels, ...islaLevels];

/** Claves de una zona, agrupadas por su primer nivel: `{ "1-1": ["titulo.rotulo", "titulo.juntos", …] }`. */
function clavesPorElemento(zona: string): Map<string, string[]> {
  const resultado = new Map<string, string[]>();
  for (const [clave] of hojas()) {
    const partes = clave.split(".");
    if (partes[0] !== zona) continue;
    resultado.set(partes[1], [...(resultado.get(partes[1]) ?? []), partes.slice(2).join(".")]);
  }
  return resultado;
}

const sinSobrantes = (zona: string, ids: string[], extras: string[] = []) => {
  const esperados = new Set([...ids, ...extras]);
  const sobran = [...clavesPorElemento(zona).keys()].filter((id) => !esperados.has(id));
  assert.deepEqual(sobran, [], `Textos de ${zona} sin dato al que correspondan: quítalos de src/textos/es/${zona}.ts`);
};

test("cada pantalla de la campaña tiene título, pista y lo que dicen en la persecución", () => {
  for (const nivel of levels) {
    for (const hoja of ["titulo.rotulo", "titulo.juntos", "pista.rotulo", "pista.juntos"]) {
      assert.ok(existeClave(`pantallas.${nivel.id}.${hoja}`), `Falta pantallas.${nivel.id}.${hoja}`);
    }
    nivel.chase?.stops.forEach((parada, indice) => {
      assert.ok(existeClave(`pantallas.${nivel.id}.habla.parada${indice + 1}.rotulo`), `Falta la frase ${indice + 1} de la persecución de ${nivel.id}`);
      assert.ok(parada.talk.length > 0);
    });
    assert.equal(Boolean(nivel.route?.nextLabel), existeClave(`pantallas.${nivel.id}.siguiente.juntos`) && Boolean(nivel.route), `${nivel.id}: el botón «siguiente» y su texto deben ir juntos`);
  }
  sinSobrantes("pantallas", levels.map((nivel) => nivel.id));
});

test("cada decorado, mundo y camino tiene sus textos y no sobra ninguno", () => {
  for (const tema of Object.keys(themeNames)) assert.ok(existeClave(`temas.${tema}.rotulo`), `Falta temas.${tema}.rotulo`);
  sinSobrantes("temas", Object.keys(themeNames));
  for (const mundo of worldCatalog) for (const hoja of ["nombre.rotulo", "nombre.juntos", "gato.rotulo"]) assert.ok(existeClave(`mundos.${mundo.id}.${hoja}`), `Falta mundos.${mundo.id}.${hoja}`);
  for (const isla of ["19", "20", "21", "22", "23"]) assert.ok(existeClave(`mundos.${isla}.gato.rotulo`), "Falta el nombre del gatito de una isla");
  sinSobrantes("mundos", [...worldCatalog.map((mundo) => String(mundo.id)), "19", "20", "21", "22", "23"]);
  for (const camino of detourCatalog) for (const hoja of ["titulo.rotulo", "titulo.juntos", "pista.juntos"]) assert.ok(existeClave(`caminos.${camino.id}.${hoja}`), `Falta caminos.${camino.id}.${hoja}`);
  sinSobrantes("caminos", detourCatalog.map((camino) => camino.id));
});

test("los datos leen sus textos del catálogo y no llevan texto propio", () => {
  for (const nivel of [...levels, ...detourLevels]) {
    assert.ok(nivel.title.length > 0, `${nivel.id} sin título`);
    assert.ok(nivel.subtitle.length > 0, `${nivel.id} sin pista`);
  }
  for (const mundo of worldCatalog) assert.ok(mundo.name && mundo.shortName && mundo.description && mundo.cat, `Mundo ${mundo.id} sin textos`);
});

test("cada pegatina y cada amigo tiene sus textos y no sobra ninguno", () => {
  for (const pegatina of stickerCatalog) for (const hoja of ["nombre.rotulo", "nombre.juntos", "pista.juntos"]) assert.ok(existeClave(`pegatinas.${pegatina.id}.${hoja}`), `Falta pegatinas.${pegatina.id}.${hoja}`);
  sinSobrantes("pegatinas", stickerCatalog.map((pegatina) => pegatina.id));
  for (const amigo of friendCatalog) for (const hoja of ["nombre.rotulo", "nombre.juntos"]) assert.ok(existeClave(`amigos.${amigo.kind}.${hoja}`), `Falta amigos.${amigo.kind}.${hoja}`);
  sinSobrantes("amigos", friendCatalog.map((amigo) => amigo.kind));
  assert.ok(stickerCatalog.every((pegatina) => pegatina.name && pegatina.hint) && friendCatalog.every((amigo) => amigo.name));
});

test("cada guardián y cada batalla de saltos tiene sus textos y no sobra ninguno", () => {
  for (const [id, guardian] of Object.entries(bossCatalog)) {
    for (const hoja of ["nombre.rotulo", "nombre.juntos", "presentacion.juntos", "reto.juntos"]) assert.ok(existeClave(`guardianes.${id}.${hoja}`), `Falta guardianes.${id}.${hoja}`);
    assert.ok(guardian.name && guardian.intro && guardian.challenge.label, `Guardián ${id} sin textos`);
  }
  sinSobrantes("guardianes", Object.keys(bossCatalog));
  for (const jefe of ["santa-claus", "siroco", "don-silbato"]) {
    for (const hoja of ["etiqueta.rotulo", "titulo.rotulo", "como.juntos", "gana.juntos", "escena.oculto", "lanza.rotulo"]) assert.ok(existeClave(`duelos.santa.${jefe}.${hoja}`), `Falta duelos.santa.${jefe}.${hoja}`);
    assert.ok(existeClave(`guardianes.${jefe}.nombre.rotulo`), `Falta el nombre de ${jefe}`);
  }
});

test("cada texto de los minijuegos rítmicos lo usa algún archivo", () => {
  const raiz = new URL("../game/", import.meta.url);
  const codigo = readdirSync(raiz, { recursive: true, encoding: "utf8" }).filter((nombre) => /\.tsx?$/.test(nombre) && !/\.test\./.test(nombre)).map((nombre) => readFileSync(new URL(nombre, raiz), "utf8")).join("\n");
  const sinUso = hojas().map(([clave]) => clave).filter((clave) => clave.startsWith("minijuegos.") && !codigo.includes(`"${clave}"`));
  assert.deepEqual(sinUso, [], "Textos de minijuegos que ningún archivo usa: quítalos de src/textos/es/minijuegos.ts");
});
