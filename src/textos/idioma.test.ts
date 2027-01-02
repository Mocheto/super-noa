import "./todo.ts";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { afterEach, test } from "node:test";
import ts from "typescript";
import { bossCatalog } from "../game/duelos/bosses.ts";
import { PHASE_NAMES } from "../game/duelos/armoniaDrum.ts";
import { beeScores } from "../game/duelos/beeNinja.ts";
import { todosLosMundos } from "../game/mapa/worldMapData.ts";
import { detourLevels } from "../game/niveles/detours.ts";
import { islaLevels } from "../game/niveles/islaRatoncita.ts";
import { levels, themeNames } from "../game/niveles/levels.ts";
import { nivelesCampana, nivelesIslas } from "../game/niveles/nivelesIndice.ts";
import { friendCatalog } from "../game/progreso/friends.ts";
import { todasLasPegatinas } from "../game/progreso/stickers.ts";
import { ca } from "./ca/index.ts";
import { es } from "./es/index.ts";
import { cambiarIdioma, idiomaInicial, IDIOMAS_A_LA_VISTA } from "./idioma.ts";
import { alCambiarIdioma, hojas, idiomaActivo, localeActivo, ponerIdioma, t, type Plural } from "./index.ts";

afterEach(() => ponerIdioma("es", null));

/** Lo que no va en el trozo de cada idioma: los libros de letras (`letras.test.ts`) y las páginas para la persona adulta. */
const APARTE = /^(letras|adultos\.(revision|sonidos))\./;
const marcas = (hoja: string | Plural) => [...new Set(JSON.stringify(hoja).match(/\{[\w:-]+\}/g) ?? [])].sort();

test("el catalán tiene los mismos textos que el castellano, con las mismas variables y dibujos", () => {
  const suyas = new Map(hojas(ca));
  const castellano = hojas(es).filter(([clave]) => !APARTE.test(clave));
  assert.deepEqual([...suyas.keys()].sort(), castellano.map(([clave]) => clave).sort());
  for (const [clave, hoja] of castellano) assert.deepEqual(marcas(suyas.get(clave)!), marcas(hoja), clave);
});

test("cambiar de idioma cambia los textos, avisa y se recuerda; lo que falte sale en castellano", async () => {
  const guardado = new Map<string, string>();
  const antes = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: (clave: string) => guardado.get(clave) ?? null, setItem: (clave: string, valor: string) => guardado.set(clave, valor) } });
  try {
    assert.equal(idiomaInicial("en-US"), "es");
    assert.equal(idiomaInicial("ca-ES"), "ca");
    guardado.set("super-noa-letras-idioma", "ca");
    assert.equal(idiomaInicial("es-ES"), "ca", "vale el que ya se hubiera elegido en los libros de letras");
    let avisos = 0;
    const dejar = alCambiarIdioma(() => { avisos++; });
    for (const idioma of [...IDIOMAS_A_LA_VISTA].reverse()) {
      await cambiarIdioma(idioma);
      assert.equal(idiomaActivo(), idioma);
      assert.equal(idiomaInicial("en-US"), idioma);
      assert.equal(t("partida.hud.vidas.oculto", { n: 2 }), idioma === "ca" ? "2 vides" : "2 vidas");
      assert.equal(localeActivo(), `${idioma}-ES`);
    }
    assert.equal(avisos, IDIOMAS_A_LA_VISTA.length);
    dejar();
    ponerIdioma("ca", {});
    assert.equal(t("partida.hud.pausa.oculto"), "Pausa");
  } finally {
    if (antes) Object.defineProperty(globalThis, "localStorage", antes); else Reflect.deleteProperty(globalThis, "localStorage");
  }
});

test("los datos ya cargados pasan al idioma nuevo", () => {
  const leer = () => [
    ...[...levels, ...detourLevels, ...islaLevels, ...nivelesCampana, ...nivelesIslas].flatMap(({ title, subtitle }) => [title, subtitle]),
    ...levels.flatMap(({ chase, route }) => [...(chase?.stops.map(({ talk }) => talk) ?? []), route?.nextLabel ?? ""]),
    ...Object.values(themeNames), ...todosLosMundos.flatMap(({ name, shortName, description, cat }) => [name, shortName, description, cat]),
    ...Object.values(bossCatalog).flatMap(({ name, intro, challenge }) => [name, intro, challenge.label]),
    ...todasLasPegatinas.flatMap(({ name, hint }) => [name, hint]), ...friendCatalog.map(({ name }) => name),
    ...Object.values(PHASE_NAMES).map(String), ...beeScores.song.phases.map(({ name }) => name),
  ];
  const textosDe = (catalogo: unknown) => new Set(hojas(catalogo).flatMap(([, hoja]) => typeof hoja === "string" ? [hoja] : []));
  const castellano = textosDe(es);
  const catalan = textosDe(ca);
  const antes = leer();
  ponerIdioma("ca", ca);
  // Los que siguen igual tienen que ser palabras que se escriben igual en los dos.
  const quietos = leer().filter((texto, n) => texto === antes[n] && castellano.has(texto) && !catalan.has(texto));
  assert.deepEqual(quietos, []);
  assert.ok(leer().filter((texto, n) => texto !== antes[n]).length > antes.length * .8);
});

test("ningún módulo lee un texto al cargarse: se quedaría en el idioma de ese momento", () => {
  const raiz = new URL("../", import.meta.url);
  const sueltos: string[] = [];
  for (const archivo of readdirSync(raiz, { recursive: true, encoding: "utf8" })) {
    if (!/\.tsx?$/.test(archivo) || /\.test\./.test(archivo) || /^(textos|revision|sonidos)\//.test(archivo)) continue;
    const fuente = ts.createSourceFile(archivo, readFileSync(new URL(archivo, raiz), "utf8"), ts.ScriptTarget.Latest, true);
    const visitar = (nodo: ts.Node) => {
      if (ts.isFunctionLike(nodo)) return;
      if (ts.isCallExpression(nodo) && /^(t|tClave|textoLienzo)$/.test(nodo.expression.getText(fuente))) sueltos.push(`${archivo}:${fuente.getLineAndCharacterOfPosition(nodo.getStart(fuente)).line + 1}`);
      ts.forEachChild(nodo, visitar);
    };
    visitar(fuente);
  }
  assert.deepEqual(sueltos, [], "Léelo dentro de una función, o con conTextos(), que lo lee cada vez");
});
