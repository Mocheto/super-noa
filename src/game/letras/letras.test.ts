import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { hojas } from "../../textos/index.ts";
import { IDIOMAS, IDIOMAS_A_LA_VISTA, LETRAS_POR_IDIOMA, type Idioma } from "../../textos/zonas/letras.ts";
import { ARTE } from "./arte.ts";
import { elegirVoz } from "./elegirVoz.ts";
import { catalogoDe, sonidoDeLetra, sonidoDePalabra, type Catalogo } from "./catalogo.ts";
import { CUENTOS, JUEGOS, juegosDe, LIBROS, paisajeDe, PREGUNTAS, propinasDe, RIMAS as RIMAS_DE } from "./libros.ts";
import { hayRepaso, letrasVistas, partidaDeRepaso, rondasDe } from "./rondas.ts";
import { letraPuestaAPrueba } from "./reglas.ts";
import { GRABADOS, todosLosSonidos, type PalabraId } from "./sonidos.ts";
import { frasesDe, juzgarLetra, tieneTrazo, trazoHecho, trazosDe } from "./trazos.ts";
import { emptyProgress, parseProgress, serializeProgress } from "../progreso/progress.ts";
import { apuntarLetra, hacerJuegoDeLetras } from "../progreso/progressAcciones.ts";

const RIMAS: Readonly<Record<Idioma, readonly (readonly PalabraId[])[]>> = RIMAS_DE;
const enCada = (mirar: (idioma: Idioma, conocidos: ReadonlySet<string>, catalogo: Catalogo) => void) => {
  for (const idioma of IDIOMAS) mirar(idioma, new Set(todosLosSonidos(idioma)), catalogoDe(idioma));
};
const conSemilla = (semilla: number) => { let estado = semilla * 7919; return () => (estado = (estado * 48271) % 2147483647) / 2147483647; };

test("cada sonido tiene su texto, sin repetir ni sobrar ninguno", () => {
  for (const idioma of IDIOMAS) {
    const todos = todosLosSonidos(idioma);
    assert.equal(new Set(todos).size, todos.length);
    assert.deepEqual([...todos].sort(), [...Object.keys(LETRAS_POR_IDIOMA[idioma].sonidos), ...Object.keys(LETRAS_POR_IDIOMA[idioma].palabras).map((palabra) => `palabra-${palabra}`)].sort());
  }
});

test("los demás idiomas tienen los mismos textos y guías que el castellano, con las mismas variables", () => {
  const comunes = (idioma: Idioma) => hojas(LETRAS_POR_IDIOMA[idioma]).filter(([clave]) => /^(libros|idiomas|juegos|partida|sonidos\.guia-)/.test(clave))
    .map(([clave, texto]) => `${clave} ${(String(texto).match(/\{[^}]+\}/g) ?? []).sort().join()}`).sort();
  for (const idioma of IDIOMAS) assert.deepEqual(comunes(idioma), comunes("es"), idioma);
});

test("las grabaciones propias existen y son de un sonido del idioma", () => {
  enCada((idioma, conocidos) => {
    for (const [id, ruta] of Object.entries(GRABADOS[idioma])) {
      assert.ok(existsSync(new URL(`../../../public/${ruta}`, import.meta.url)), ruta);
      assert.ok(conocidos.has(id), `${idioma}: ${id}`);
    }
  });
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
  const catalan = voz("ca_ES", true);
  const britanico = voz("en-GB", false);
  assert.equal(elegirVoz([android, ingles], "ca"), undefined);
  assert.equal(elegirVoz([android, catalan], "ca"), catalan);
  assert.equal(elegirVoz([catalan, ingles, britanico], "en"), britanico);
});

test("cada libro tiene el trazo, los sonidos y una palabra para cada una de sus letras", () => {
  enCada((idioma, conocidos, { dibujoDe, empiezaPor, escrita, silabasDe, sonidoDeSilaba }) => {
    for (const libro of LIBROS[idioma]) {
      for (const letra of libro.letras) {
        if (letra.length === 1) assert.ok(tieneTrazo(letra), `falta el trazo de ${letra}`);
        assert.ok(conocidos.has(sonidoDeLetra(letra)), letra);
        assert.ok(libro.palabras.some((palabra) => empiezaPor(palabra) === letra), `${idioma} ${libro.id}: ninguna palabra empieza por ${letra}`);
      }
      for (const palabra of libro.palabras) {
        assert.ok(conocidos.has(sonidoDePalabra(palabra)) && dibujoDe(palabra), palabra);
        if (silabasDe(palabra).length > 1) for (const silaba of silabasDe(palabra)) assert.ok(conocidos.has(sonidoDeSilaba(silaba)), `${idioma}: ${silaba}`);
        assert.equal(silabasDe(palabra).join(""), escrita(palabra));
      }
    }
    const rimas = RIMAS[idioma].flat();
    assert.equal(new Set(rimas).size, rimas.length, "cada palabra, en una sola rima");
    for (const palabra of rimas) assert.ok(conocidos.has(sonidoDePalabra(palabra)) && dibujoDe(palabra), `${idioma}: ${palabra}`);
  });
});

test("todos los juegos de todos los libros tienen rondas con una sola respuesta buena", () => {
  enCada((idioma, conocidos, { empiezaPor, escrita, seLee, sonidoAlDeletrear }) => {
    for (let semilla = 1; semilla <= 40; semilla++) for (const libro of LIBROS[idioma]) for (const juego of [...juegosDe(libro), ...propinasDe(libro)]) {
      const rondas = rondasDe(libro, juego, conSemilla(semilla));
      const donde = `${idioma} ${libro.id} ${juego}`;
      assert.ok(rondas.length >= (juego === "parejas" || juego === "minusculas" ? 2 : 3) && rondas.length <= 6, `${donde}: ${rondas.length} rondas`);
      for (const ronda of rondas) {
        if (ronda.tipo === "juntar") {
          const { palabra } = ronda;
          if (!palabra) {
            // La sílaba suelta: sus dos letras y una vocal de más.
            assert.equal(`silaba-${ronda.enOrden.join("").toLowerCase()}`, ronda.voz);
            assert.ok(ronda.trozos.length === 3 && ronda.enOrden.every((trozo) => ronda.trozos.includes(trozo)) && conocidos.has(ronda.voz), donde);
            continue;
          }
          assert.notEqual(ronda.trozos.join(""), escrita(palabra));
          assert.equal(ronda.enOrden.join(""), escrita(palabra));
          assert.deepEqual([...ronda.trozos].sort(), [...ronda.enOrden].sort());
          if (ronda.de === "letras") for (const letra of ronda.trozos) assert.ok(conocidos.has(sonidoAlDeletrear(letra, palabra)), `${donde}: ${letra}`);
        }
        if (ronda.tipo === "parejas") {
          const iniciales = ronda.cartas.map((carta) => "letra" in carta ? carta.letra : "palabra" in carta && empiezaPor(carta.palabra));
          for (const letra of iniciales) assert.equal(iniciales.filter((otra) => otra === letra).length, 2, donde);
        }
        if (ronda.tipo !== "elegir") continue;
        assert.equal(new Set(ronda.opciones.map((opcion) => JSON.stringify(opcion))).size, juego === "conoce" ? 2 : 3, donde);
        assert.ok(ronda.buena >= 0);
        if (juego === "lee" && !ronda.voz) assert.ok(seLee(libro, escrita(ronda.muestra.escrita!)), `${donde}: ${ronda.muestra.escrita}`);
        if (juego === "empieza") assert.equal(ronda.opciones.filter((opcion) => "palabra" in opcion && empiezaPor(opcion.palabra) === ronda.muestra.letra).length, 1);
        if (juego === "rimas") {
          const grupo = RIMAS[idioma].find((suyo) => suyo.includes(ronda.muestra.dibujo!))!;
          assert.deepEqual(ronda.opciones.map((opcion) => "palabra" in opcion && grupo.includes(opcion.palabra)), ronda.opciones.map((_, n) => n === ronda.buena), donde);
        }
      }
    }
  });
});

test("«Lee y toca» pone otra palabra que empieza igual, si la hay", () => {
  const { empiezaPor, escrita } = catalogoDe("es");
  for (const ronda of rondasDe(LIBROS.es[1], "lee", conSemilla(3))) {
    if (ronda.tipo !== "elegir" || !["P", "S"].includes(escrita(ronda.muestra.escrita!)[0])) continue;
    const inicial = empiezaPor(ronda.muestra.escrita!);
    assert.ok(ronda.opciones.filter((opcion) => "palabra" in opcion && empiezaPor(opcion.palabra) === inicial).length >= 2);
  }
});

test("la voz guía en cada libro y cada juego, y al acertar dice la letra y su palabra", () => {
  enCada((idioma, conocidos) => {
    for (const sitio of [...LIBROS[idioma].map(({ id }) => id), ...JUEGOS]) assert.ok(conocidos.has(`guia-${sitio}`), sitio);
    for (const juego of JUEGOS) assert.ok(conocidos.has(`guia-juego-${juego}`), juego);
    for (const libro of LIBROS[idioma]) for (const juego of ["empieza", "inicial", "perdido"] as const) for (const ronda of rondasDe(libro, juego)) {
      assert.ok(ronda.tipo === "elegir" && ronda.alAcertar.length === 2 && ronda.alAcertar[1].startsWith("palabra-"), juego);
    }
  });
});

test("cada trazo de cada letra tiene su frase, y cada frase, su voz", () => {
  enCada((idioma, conocidos, { despacio }) => {
    for (const letra of "aeioumplstnrfcdgbjvhzx") {
      assert.equal(frasesDe(letra).length, trazosDe(letra).length, letra);
      for (const frase of frasesDe(letra)) assert.ok(conocidos.has(frase), `${idioma}: ${frase}`);
    }
    for (const libro of LIBROS[idioma]) for (const palabra of libro.palabras) for (const trozo of [...despacio(palabra), ...despacio(palabra, true)]) assert.ok(conocidos.has(trozo), `${idioma} ${palabra}: ${trozo}`);
  });
});

test("«Conoce las letras» presenta cada letra del libro, en orden, con una palabra que empieza por ella", () => {
  enCada((idioma, _, { empiezaPor }) => {
    for (const libro of LIBROS[idioma]) {
      const rondas = rondasDe(libro, "conoce", conSemilla(5));
      assert.deepEqual(rondas.map((ronda) => ronda.tipo === "elegir" && ronda.presenta?.letra), libro.letras);
      for (const ronda of rondas) assert.ok(ronda.tipo === "elegir" && ronda.presenta && empiezaPor(ronda.presenta.palabra) === ronda.presenta.letra);
    }
  });
});

const LETRAS_CON_TRAZO = [...new Set(IDIOMAS.flatMap((idioma) => LIBROS[idioma].flatMap(({ letras }) => letras.filter((letra) => letra.length === 1))))];
type Dibujo = (readonly [number, number])[][];
/** Como la haría una niña: torcida, temblona y movida. */
const aMano = (letra: string, mueve = 5): Dibujo => trazosDe(letra).map((trazo) => trazo.map(([x, y], n) => [x + mueve + 4 * Math.sin(n / 3), y - mueve + 4 * Math.cos(n / 4)] as const));

test("la letra a mano alzada vale torcida, al revés, de un solo trazo o a trocitos", () => {
  for (const letra of LETRAS_CON_TRAZO) {
    const modelo = trazosDe(letra);
    assert.equal(juzgarLetra(modelo, aMano(letra)).como, "bien", letra);
    assert.equal(juzgarLetra(modelo, aMano(letra).map((trazo) => [...trazo].reverse()).reverse()).como, "bien", `${letra} al revés`);
    assert.equal(juzgarLetra(modelo, aMano(letra).flatMap((trazo) => [trazo.slice(0, 9), trazo.slice(8)])).como, "bien", `${letra} a trocitos`);
    assert.equal(juzgarLetra(modelo, [...aMano(letra), [[90, 100], [91, 101]]]).como, "bien", `${letra} con un toque suelto`);
    const pequena = aMano(letra, 2).map((trazo) => trazo.map(([x, y]) => [60 + x * 0.5, 5 + y * 0.45] as const));
    assert.equal(juzgarLetra(modelo, pequena, true).como, "bien", `${letra} de memoria, pequeña y en una esquina`);
  }
  const e = trazosDe("e");
  const seguida = [[...e[1]].reverse(), e[0], e[3], [...e[3]].reverse(), [...e[0]].reverse().slice(0, 13), e[2]].flat();
  assert.equal(juzgarLetra(e, [seguida]).como, "bien", "la E sin levantar el dedo");
});

test("no vale un garabato, ni otra letra, ni dejarla a medias", () => {
  const garabato: Dibujo = [Array.from({ length: 30 }, (_, n) => [n % 2 ? 95 : 5, 8 + n * 3.5] as const)];
  const flojo: Dibujo = [Array.from({ length: 7 }, (_, n) => [n % 2 ? 90 : 10, 10 + n * 16] as const)];
  for (const letra of LETRAS_CON_TRAZO) {
    const modelo = trazosDe(letra);
    for (const deMemoria of [false, true]) {
      assert.equal(juzgarLetra(modelo, garabato, deMemoria).como, "fuera", `${letra}: garabato`);
      assert.notEqual(juzgarLetra(modelo, flojo, deMemoria).como, "bien", `${letra}: garabato flojo`);
      // De memoria y llevada a su tamaño, una D redonda puede pasar por O: en la duda, se da por buena.
      for (const otra of LETRAS_CON_TRAZO) if (otra !== letra && !(deMemoria && letra === "o" && otra === "d")) assert.notEqual(juzgarLetra(modelo, aMano(otra, 0), deMemoria).como, "bien", `${letra}: no es una ${otra}`);
      if (modelo.length > 1) for (const [n] of modelo.entries()) assert.notEqual(juzgarLetra(modelo, aMano(letra, 0).filter((_, k) => k !== n), deMemoria).como, "bien", `${letra} sin su trazo ${n + 1}`);
    }
    const medias = juzgarLetra(modelo, [aMano(letra, 0)[0].slice(0, 12)]);
    assert.equal(medias.como, "falta", letra);
  }
  assert.equal(juzgarLetra(trazosDe("a"), []).como, "nada");
});

test("el progreso guarda los juegos acabados y tolera lo que no entiende", () => {
  const hecho = hacerJuegoDeLetras(hacerJuegoDeLetras(emptyProgress, "bosque:trazar"), "bosque:trazar");
  assert.deepEqual(hecho.letras, ["bosque:trazar"]);
  assert.deepEqual(parseProgress(serializeProgress(hecho)).letras, ["bosque:trazar"]);
  assert.deepEqual(parseProgress(JSON.stringify({ version: 2, letras: [3, "raro", "mar:lee", "mar:lee", "ca-mar:lee"] })).letras, ["mar:lee", "ca-mar:lee"]);
  assert.equal(parseProgress(serializeProgress(emptyProgress)).letras, undefined);
});

test("cada frase de las historias tiene su dibujo y nombra algo del libro, y cada palabra, su voz", () => {
  enCada((idioma, conocidos, { escrita }) => {
    const textos: Readonly<Record<string, { rotulo: string; voz: string }>> = LETRAS_POR_IDIOMA[idioma].sonidos;
    const frases = Object.entries(CUENTOS[idioma]).flatMap(([libro, escenas]) => [...escenas.map((_, n) => `cuento-${libro}-${n + 1}`), `cuento-${libro}-pregunta`]);
    assert.deepEqual([...conocidos].filter((id) => id.startsWith("cuento-")).sort(), [...frases].sort());
    for (const frase of frases) assert.equal(textos[frase].rotulo.split(" ").length, textos[frase].voz.split(" ").length, frase);
    for (const libro of LIBROS[idioma].filter(({ id }) => CUENTOS[idioma][id])) {
      const dicho = frases.filter((frase) => frase.startsWith(`cuento-${libro.id}-`)).map((frase) => textos[frase].rotulo).join(" ");
      assert.ok(libro.palabras.filter((palabra) => dicho.includes(escrita(palabra))).length >= 3, `${idioma} ${libro.id}`);
    }
  });
});

test("lo que se lee solo lleva letras ya vistas; lo demás se escucha", () => {
  const deOido: string[] = [];
  enCada((idioma, _, { seLee }) => {
    if (!IDIOMAS_A_LA_VISTA.includes(idioma)) return;
    const textos: Readonly<Record<string, { rotulo: string }>> = LETRAS_POR_IDIOMA[idioma].sonidos;
    for (const libro of LIBROS[idioma]) {
      const [lee] = rondasDe(libro, "lee", conSemilla(2)), frases = rondasDe(libro, "cuento", conSemilla(2)).filter((ronda) => ronda.tipo === "frase");
      if (lee.voz) deOido.push(`${idioma} ${libro.id} lee`);
      if (frases[0].voz) deOido.push(`${idioma} ${libro.id} cuento`);
      else for (const { frase } of frases) assert.ok(seLee(libro, textos[frase].rotulo), textos[frase].rotulo);
    }
  });
  // Solo con las vocales no hay palabras; en catalán, hasta el jardín no hay con qué escribir «el» ni «una».
  assert.deepEqual(deOido, ["es bosque lee", "es bosque cuento", "ca bosque lee", "ca bosque cuento", "ca mar cuento"]);
  const [, mar] = LIBROS.es;
  assert.deepEqual(["SOL", "ISLA", "MAR", "PERRO"].map((palabra) => catalogoDe("es").seLee(mar, palabra)), [true, true, false, false]);
});

test("las letras dobles van juntas: al empezar una palabra y al quitarle una letra", () => {
  const { empiezaPor } = catalogoDe("es");
  assert.deepEqual([empiezaPor("llave"), empiezaPor("chocolate"), empiezaPor("loro")], ["ll", "ch", "l"]);
  const dinos = LIBROS.es.find(({ id }) => id === "dinos")!;
  for (let semilla = 1; semilla <= 20; semilla++) for (const ronda of rondasDe(dinos, "perdido", conSemilla(semilla))) {
    if (ronda.tipo === "elegir" && ronda.muestra.escrita === "chocolate") assert.deepEqual(ronda.opciones[ronda.buena], { letra: "ch" });
  }
});

test("la R suave no suena como la de ROSA al deletrear", () => {
  enCada((idioma, _, { letrasDe, sonidoAlDeletrear }) => {
    if (idioma === "en") return;
    const fuertes = new Set(["rana", "raton", "rosa", "rei", "jarra", "zorro"]);
    for (const palabra of new Set([...LIBROS[idioma].flatMap((libro) => libro.palabras), ...RIMAS[idioma].flat()])) {
      if (!letrasDe(palabra).some((letra) => letra.toLowerCase() === "r")) continue;
      assert.equal(sonidoAlDeletrear("R", palabra), fuertes.has(palabra) ? "sonido-r" : "nombre-r", `${idioma}: ${palabra}`);
    }
  });
});

test("cada palabra y cada escena a la vista tiene su dibujo en la lámina", () => {
  assert.equal(new Set(ARTE).size, ARTE.length);
  for (const idioma of IDIOMAS_A_LA_VISTA) {
    const { dibujoDe } = catalogoDe(idioma);
    const pedidos = [...LIBROS[idioma].flatMap(({ palabras, tapa }) => [...palabras.map(dibujoDe), tapa]), ...RIMAS[idioma].flat().map(dibujoDe), ...Object.values(CUENTOS[idioma]).flat().flatMap((escena) => escena.split(" "))];
    for (const dibujo of pedidos) assert.ok(ARTE.includes(dibujo), `${idioma}: ${dibujo}`);
  }
});

test("cada libro tiene su paisaje y su escena", () => {
  for (const libro of LIBROS.es) for (const nombre of [libro.paisaje, libro.escena]) assert.ok(existsSync(new URL(`../../../public/${paisajeDe(nombre)}`, import.meta.url)), nombre);
});

test("las sílabas de cada palabra forman la palabra, también en las rimas, y cada letra cae en la suya", () => {
  enCada((idioma, _, { escrita, letrasDe, silabaDeCadaLetra, silabasDe }) => {
    if (!IDIOMAS_A_LA_VISTA.includes(idioma)) return;
    for (const palabra of new Set([...LIBROS[idioma].flatMap((libro) => libro.palabras), ...RIMAS[idioma].flat()])) {
      assert.equal(silabasDe(palabra).join(""), escrita(palabra), `${idioma}: ${palabra}`);
      assert.equal(silabaDeCadaLetra(palabra).length, letrasDe(palabra).length);
      assert.ok(!silabaDeCadaLetra(palabra).includes(-1), palabra);
    }
  });
  assert.deepEqual(catalogoDe("es").silabaDeCadaLetra("ballena"), [0, 0, 1, 1, 2, 2]);
});

test("cada trazo se da por hecho al pintarlo, y no al pintar los demás", () => {
  for (const letra of "aeioumplstnrfcdgbjvhzx") {
    const trazos = trazosDe(letra);
    trazos.forEach((trazo, n) => {
      assert.ok(trazoHecho(trazo, [trazo]), letra);
      assert.ok(!trazoHecho(trazo, trazos.filter((_, otro) => otro !== n)), `${letra} ${n + 1}`);
    });
  }
});

test("cada historia acaba con una pregunta, y se responde con dibujos del cuento", () => {
  enCada((idioma, conocidos, { dibujoDe }) => {
    for (const libro of LIBROS[idioma]) {
      const escenas = CUENTOS[idioma][libro.id];
      const pregunta = PREGUNTAS[idioma][libro.id];
      assert.equal(!!pregunta, !!escenas, `${idioma}: ${libro.id}`);
      if (!escenas || !pregunta) continue;
      const ronda = rondasDe(libro, "cuento", conSemilla(1)).at(-1)!;
      assert.ok(ronda.tipo === "elegir" && ronda.opciones.length === 3);
      assert.deepEqual(ronda.opciones[ronda.buena], { palabra: pregunta.buena });
      assert.ok(escenas[pregunta.frase - 1].split(" ").includes(dibujoDe(pregunta.buena)), `${idioma}: ${libro.id}`);
      for (const palabra of pregunta.otras) assert.ok(escenas.join(" ").split(" ").includes(dibujoDe(palabra)), `${idioma}: ${palabra}`);
      for (const id of [ronda.voz!, ...ronda.alAcertar, ...pregunta.otras.map(sonidoDePalabra)]) assert.ok(conocidos.has(id), id);
    }
  });
});

test("las sílabas de cada consonante de los libros tienen su voz", () => {
  enCada((idioma, conocidos, { silabasCon }) => {
    if (!IDIOMAS_A_LA_VISTA.includes(idioma)) return;
    for (const libro of LIBROS[idioma].filter((suyo) => juegosDe(suyo).includes("silabas"))) for (const letra of libro.letras) {
      const silabas = silabasCon(letra);
      assert.ok(letra === "h" ? !silabas.length : silabas.length >= 3, letra);
      for (const silaba of silabas) assert.ok(conocidos.has(`silaba-${silaba}`), `${idioma}: ${silaba}`);
    }
  });
  assert.ok(!juegosDe(LIBROS.es[0]).includes("silabas"));
});

test("a mano se escriben tres palabras cortas que se saben trazar, y la primera de todas es NOA", () => {
  enCada((idioma, _, { escrita }) => {
    for (let semilla = 1; semilla <= 20; semilla++) for (const libro of LIBROS[idioma]) {
      const rondas = rondasDe(libro, "escribe", conSemilla(semilla));
      assert.equal(rondas.length, 3);
      for (const ronda of rondas) assert.ok(ronda.tipo === "escribir" && ronda.letras.every(tieneTrazo) && ronda.letras.join("") === escrita(ronda.palabra).toLowerCase() && ronda.letras.length <= 5);
    }
  });
  for (const idioma of ["es", "ca"] as const) { const [primera] = rondasDe(LIBROS[idioma][0], "escribe"); assert.ok(primera.tipo === "escribir" && primera.palabra === "noa"); }
});

test("el repaso: lo que cuesta sale primero y dos veces, solo con letras ya vistas", () => {
  let progreso = emptyProgress;
  assert.ok(!hayRepaso("es", {}));
  for (const letra of ["a", "e", "m", "ll"]) progreso = apuntarLetra(progreso, `es:${letra}`, true);
  progreso = apuntarLetra(progreso, "es:m", false);
  progreso = apuntarLetra(progreso, "ca:x", false);
  const cuentas = parseProgress(serializeProgress(progreso)).letrasSabidas!;
  assert.deepEqual(cuentas["es:m"], { bien: 1, cuesta: 2 });
  assert.equal(letrasVistas("es", cuentas)[0].letra, "m");
  assert.ok(hayRepaso("es", cuentas) && !hayRepaso("ca", cuentas));
  for (let semilla = 1; semilla <= 30; semilla++) {
    const partida = partidaDeRepaso("es", cuentas, conSemilla(semilla));
    assert.equal(partida.length, 6);
    const letras = partida.map(({ ronda }) => letraPuestaAPrueba(ronda));
    assert.ok(letras[0] === "m" && letras.filter((letra) => letra === "m").length >= 2);
    assert.ok(letras.every((letra) => ["a", "e", "m", "ll"].includes(letra!)));
    for (const { ronda } of partida) if (ronda.tipo === "elegir") assert.equal(ronda.opciones.length, 3);
  }
  // A la segunda vez bien, ya no cuesta.
  progreso = apuntarLetra(apuntarLetra(progreso, "es:m", true), "es:m", true);
  assert.equal(progreso.letrasSabidas!["es:m"].cuesta, 0);
  assert.equal(parseProgress(JSON.stringify({ version: 2, letrasSabidas: { "es:a": 3, raro: { bien: 1 } } })).letrasSabidas, undefined);
  assert.deepEqual(parseProgress(JSON.stringify({ version: 2, letrasSabidas: { "es:a": { bien: -4, cuesta: 900 } } })).letrasSabidas, { "es:a": { bien: 0, cuesta: 4 } });
});
