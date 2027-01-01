import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { letras } from "../../textos/es/letras.ts";
import { elegirVoz } from "./elegirVoz.ts";
import { empiezaPor, escrita, JUEGOS, LIBROS, silabasDe, sonidoDeLetra, sonidoDePalabra, sonidoDeSilaba } from "./libros.ts";
import { rondasDe } from "./rondas.ts";
import { GRABADOS, todosLosSonidos } from "./sonidos.ts";
import { avanzarTrazo, tieneTrazo, trazosDe } from "./trazos.ts";
import { emptyProgress, parseProgress, serializeProgress } from "../progreso/progress.ts";
import { hacerJuegoDeLetras } from "../progreso/progressAcciones.ts";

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

test("cada libro tiene el trazo, los sonidos y una palabra para cada una de sus letras", () => {
  const conocidos = new Set<string>(todosLosSonidos);
  for (const libro of LIBROS) {
    for (const letra of libro.letras) {
      assert.ok(tieneTrazo(letra), `falta el trazo de ${letra}`);
      assert.ok(conocidos.has(sonidoDeLetra(letra)), letra);
      assert.ok(libro.palabras.some((palabra) => empiezaPor(palabra) === letra), `${libro.id}: ninguna palabra empieza por ${letra}`);
    }
    for (const palabra of libro.palabras) {
      assert.ok(conocidos.has(sonidoDePalabra(palabra)), palabra);
      if (silabasDe(palabra).length > 1) for (const silaba of silabasDe(palabra)) assert.ok(conocidos.has(sonidoDeSilaba(silaba)), silaba);
      assert.equal(letras.sonidos[`palabra-${palabra}`].rotulo, escrita(palabra));
    }
  }
});

test("todos los juegos de todos los libros tienen rondas con una sola respuesta buena", () => {
  for (let semilla = 1; semilla <= 40; semilla++) {
    let estado = semilla * 7919;
    const azar = () => (estado = (estado * 48271) % 2147483647) / 2147483647;
    for (const libro of LIBROS) for (const juego of JUEGOS) {
      const rondas = rondasDe(libro, juego, azar);
      assert.ok(rondas.length >= 3 && rondas.length <= 6, `${libro.id} ${juego}: ${rondas.length} rondas`);
      for (const ronda of rondas) {
        if (ronda.tipo === "juntar") {
          assert.notEqual(ronda.trozos.join(""), escrita(ronda.palabra));
          assert.deepEqual([...ronda.trozos].sort(), [...silabasDe(ronda.palabra)].sort());
        }
        if (ronda.tipo !== "elegir") continue;
        assert.equal(new Set(ronda.opciones.map((opcion) => JSON.stringify(opcion))).size, 3);
        assert.ok(ronda.buena >= 0);
        if (juego === "lee") assert.equal(ronda.voz, undefined, "leer no da la respuesta de oído");
        if (juego === "empieza") assert.equal(ronda.opciones.filter((opcion) => "palabra" in opcion && empiezaPor(opcion.palabra) === ronda.muestra.letra).length, 1);
      }
    }
  }
});

test("la voz guía en cada libro y cada juego, y al acertar dice la letra y su palabra", () => {
  const conocidos = new Set<string>(todosLosSonidos);
  for (const sitio of [...LIBROS.map(({ id }) => id), ...JUEGOS]) assert.ok(conocidos.has(`guia-${sitio}`), sitio);
  for (const libro of LIBROS) for (const juego of ["empieza", "inicial", "perdido"] as const) for (const ronda of rondasDe(libro, juego)) {
    assert.ok(ronda.tipo === "elegir" && ronda.alAcertar.length === 2 && ronda.alAcertar[1].startsWith("palabra-"), juego);
  }
});

test("el trazo avanza siguiendo el dedo, no a saltos ni por otro lado", () => {
  for (const libro of LIBROS) for (const letra of libro.letras) for (const puntos of trazosDe(letra)) {
    let llegado = 0;
    for (const [x, y] of puntos) llegado = avanzarTrazo(puntos, llegado, x + 6, y - 6);
    assert.equal(llegado, puntos.length, letra);
  }
  const [palo] = trazosDe("i");
  assert.equal(avanzarTrazo(palo, 0, ...palo[palo.length - 1]), 0, "tocar el final no vale");
  assert.equal(avanzarTrazo(palo, 5, 95, 60), 5, "salirse no avanza ni borra");
});

test("el progreso guarda los juegos acabados y tolera lo que no entiende", () => {
  const hecho = hacerJuegoDeLetras(hacerJuegoDeLetras(emptyProgress, "bosque:trazar"), "bosque:trazar");
  assert.deepEqual(hecho.letras, ["bosque:trazar"]);
  assert.deepEqual(parseProgress(serializeProgress(hecho)).letras, ["bosque:trazar"]);
  assert.deepEqual(parseProgress(JSON.stringify({ version: 2, letras: [3, "raro", "mar:lee", "mar:lee"] })).letras, ["mar:lee"]);
  assert.equal(parseProgress(serializeProgress(emptyProgress)).letras, undefined);
});
