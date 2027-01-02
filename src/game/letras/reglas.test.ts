import assert from "node:assert/strict";
import test from "node:test";
import { IDIOMAS } from "../../textos/zonas/letras.ts";
import { catalogoDe } from "./catalogo.ts";
import { juegosDe, LIBROS, propinasDe } from "./libros.ts";
import { ayudaDe, ayudasDe, girarCarta, guiaDe, loQueSuena, MESA_TAPADA, seDiceLaGuia, SIN_PONER, tocarOpcion, tocarTrozo, trozoQueToca } from "./reglas.ts";
import { rondasDe, type Ronda } from "./rondas.ts";
import { todosLosSonidos } from "./sonidos.ts";

const es = catalogoDe("es");
type Elegir = Extract<Ronda, { tipo: "elegir" }>;
const suena: Elegir = { tipo: "elegir", muestra: {}, opciones: [{ letra: "a" }, { letra: "e" }, { letra: "o" }], buena: 1, voz: "vocal-e", alAcertar: ["vocal-e"] };
const lee: Elegir = { tipo: "elegir", muestra: { escrita: "lobo" }, opciones: [{ palabra: "lobo" }, { palabra: "oso" }, { palabra: "uva" }], buena: 0, alAcertar: ["palabra-lobo"] };
const empieza: Elegir = { tipo: "elegir", muestra: { letra: "o" }, opciones: [{ palabra: "lobo" }, { palabra: "oso" }, { palabra: "uva" }], buena: 1, voz: "vocal-o", alAcertar: ["vocal-o", "palabra-oso"] };

test("al tocar una opción: la buena acierta; la otra dice qué es y qué se busca, y a la segunda brilla la buena", () => {
  assert.deepEqual(tocarOpcion(suena, [], 1, "guia-suena"), { estado: [], bien: ["vocal-e"] });
  assert.deepEqual(tocarOpcion(suena, [], 0, "guia-suena"), { estado: [0], efecto: "stomp", dice: ["guia-esa", "vocal-a", "guia-buscamos", "vocal-e"] });
  assert.deepEqual(tocarOpcion(suena, [0], 2, "guia-suena"), { estado: [0, 2], efecto: "stomp", dice: ["guia-esa", "vocal-o", "guia-brilla"] });
  assert.deepEqual(tocarOpcion(empieza, [], 0, "guia-empieza").dice, ["guia-eso", "palabra-lobo", "guia-empieza", "vocal-o"]);
});

test("al leer, ni la pregunta ni los fallos ni las pistas dicen la palabra buena", () => {
  assert.deepEqual(loQueSuena(lee, "guia-lee", null), ["guia-lee"]);
  assert.deepEqual(tocarOpcion(lee, [], 1, "guia-lee").dice, ["guia-eso", "palabra-oso", "guia-otra-vez"]);
  for (const vez of [1, 2, 3]) assert.ok(!ayudaDe(lee, "guia-lee", vez, null, es).dice.includes("palabra-lobo"));
});

test("al preguntar se nombran los dibujos entre los que se elige", () => {
  assert.deepEqual(loQueSuena(empieza, "guia-empieza", null), ["guia-empieza", "vocal-o", "palabra-lobo", "palabra-oso", "palabra-uva"]);
});

test("la ayuda repite, da una pista y, a la tercera, brilla la buena", () => {
  assert.deepEqual(ayudaDe(suena, "guia-suena", 1, null, es), { dice: ["guia-suena", "vocal-e"] });
  assert.ok(!ayudaDe(suena, "guia-suena", 2, null, es).brilla);
  assert.deepEqual(ayudaDe(suena, "guia-suena", 3, null, es), { dice: ["guia-brilla"], brilla: true });
  assert.deepEqual(ayudaDe({ tipo: "trazar", letra: "l", guia: true, voz: "sonido-l" }, "guia-trazar", 1, "guia-trazo-baja", es), { dice: ["guia-punto", "guia-trazo-baja"] });
  const silaba: Elegir = { tipo: "elegir", muestra: {}, opciones: [{ silaba: "ma" }, { silaba: "me" }], buena: 0, voz: "silaba-ma", alAcertar: ["silaba-ma"] };
  assert.deepEqual(ayudaDe(silaba, "guia-silabas", 2, null, es).dice, ["sonido-m", "vocal-a", "silaba-ma"]);
});

test("juntar: solo entra el trozo que toca, también si hay dos iguales, y al último se acaba", () => {
  const ronda: Extract<Ronda, { tipo: "juntar" }> = { tipo: "juntar", palabra: "oso", de: "letras", enOrden: ["O", "S", "O"], trozos: ["S", "O", "O"], voz: "palabra-oso" };
  const mal = tocarTrozo(ronda, SIN_PONER, 0, es);
  assert.deepEqual(mal, { estado: { puestas: [], mal: 0, fallos: 1 }, efecto: "stomp", dice: ["sonido-s", "guia-va", "vocal-o"] });
  assert.deepEqual(tocarTrozo(ronda, mal.estado, 0, es).dice, ["sonido-s", "guia-brilla"]);
  // Vale cualquiera de las dos.
  const una = tocarTrozo(ronda, mal.estado, 2, es);
  assert.deepEqual(una, { estado: { puestas: [2], mal: null, fallos: 0 }, dice: ["vocal-o"] });
  const dos = tocarTrozo(ronda, una.estado, 0, es);
  assert.equal(trozoQueToca(ronda, dos.estado), 1);
  assert.deepEqual(tocarTrozo(ronda, dos.estado, 1, es).bien, ["vocal-o", "palabra-oso"]);
});

test("parejas: las que no van se tapan, las que van se quedan y con la última se acaba", () => {
  const ronda: Extract<Ronda, { tipo: "parejas" }> = { tipo: "parejas", cartas: [{ letra: "o" }, { palabra: "uva" }, { palabra: "oso" }, { letra: "u" }] };
  const primera = girarCarta(ronda, MESA_TAPADA, 0, es)!;
  assert.deepEqual(primera, { estado: { giradas: [0], halladas: [] }, efecto: "yarn", dice: ["vocal-o"] });
  assert.equal(girarCarta(ronda, primera.estado, 0, es), null);
  const mal = girarCarta(ronda, primera.estado, 1, es)!;
  assert.ok(mal.seTapan && mal.estado.giradas.length === 2);
  // Sin esperar a que se tapen.
  const otra = girarCarta(ronda, mal.estado, 2, es)!;
  assert.deepEqual(otra.estado.giradas, [2]);
  const bien = girarCarta(ronda, otra.estado, 0, es)!;
  assert.deepEqual(bien, { estado: { giradas: [], halladas: [2, 0] }, efecto: "yarn", dice: ["vocal-o", "palabra-oso"] });
  assert.equal(girarCarta(ronda, bien.estado, 2, es), null);
  assert.deepEqual(girarCarta(ronda, { giradas: [1], halladas: [2, 0] }, 3, es)!.bien, ["vocal-u", "palabra-uva"]);
});

test("parejas de grande y pequeña: la letra se dice una vez", () => {
  const ronda: Extract<Ronda, { tipo: "parejas" }> = { tipo: "parejas", cartas: [{ letra: "a", minuscula: true }, { letra: "e" }, { letra: "a" }, { letra: "e", minuscula: true }] };
  assert.deepEqual(girarCarta(ronda, { giradas: [0], halladas: [] }, 2, es)!.dice, ["vocal-a"]);
});

test("todo lo que se dice en cualquier ronda tiene su sonido en ese idioma", () => {
  for (const idioma of IDIOMAS) {
    const conocidos = new Set(todosLosSonidos(idioma)), catalogo = catalogoDe(idioma);
    for (const libro of LIBROS[idioma]) for (const juego of [...juegosDe(libro), ...propinasDe(libro)]) {
      const rondas = rondasDe(libro, juego);
      assert.ok(seDiceLaGuia([{ libro, juego, ronda: rondas[0] }], 0));
      for (const ronda of rondas) {
        const guia = guiaDe(juego, ronda);
        const dicho = [...loQueSuena(ronda, guia, null), ...Array.from({ length: ayudasDe(ronda).cuantas }, (_, n) => ayudaDe(ronda, guia, n + 1, null, catalogo).dice).flat()];
        if (ronda.tipo === "elegir") for (const n of ronda.opciones.keys()) { const { dice, bien } = tocarOpcion(ronda, [], n, guia); dicho.push(...dice ?? [], ...bien ?? []); }
        if (ronda.tipo === "juntar") for (const n of ronda.trozos.keys()) { const { dice, bien } = tocarTrozo(ronda, SIN_PONER, n, catalogo); dicho.push(...dice ?? [], ...bien ?? []); }
        for (const id of dicho) assert.ok(conocidos.has(id), `${idioma} ${libro.id} ${juego}: ${id}`);
      }
    }
  }
});
