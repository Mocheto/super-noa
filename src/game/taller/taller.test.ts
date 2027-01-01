import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { mundoCompleto } from "../casa/casaRescate.ts";
import { campaignLevels } from "../niveles/routes.ts";
import { conTaller, nivelesCampana, pantallasDeLaPostal, resumenDeNivel } from "../niveles/nivelesIndice.ts";
import { datosCampana } from "../niveles/nivelesIndiceDatos.ts";
import { emptyProgress, parseProgress, serializeProgress } from "../progreso/progress.ts";
import { rankingProgress } from "../progreso/ranking.ts";
import { getStickerSprite, todasLasPegatinas } from "../progreso/stickers.ts";
import { ALTO_BASE, empezarSala, pasoSala, SUELO, totalLuces, type EstadoSala, type Mandos, type SalaTaller, type SucesoSala } from "./taller.ts";
import { LAMINAS_TALLER } from "./tallerArte.ts";
import { tallerLevels } from "./tallerNiveles.ts";
import { sala, SALAS_TALLER } from "./tallerSalas.ts";
import { todosLosMundos, TORRE_DEL_MAPA, worldAvailable } from "../mapa/worldMapData.ts";

const salas = Object.values(SALAS_TALLER).flat();
const soluciones = JSON.parse(readFileSync(new URL("./tallerSoluciones.json", import.meta.url), "utf8")) as Record<string, [number, string][]>;
const mandos = (letras = ""): Mandos => ({ derecha: letras.includes("d"), izquierda: letras.includes("i"), salto: letras.includes("s"), fuego: letras.includes("f") });
const jugar = (donde: SalaTaller, s: EstadoSala, pasos: number, letras = ""): SucesoSala[] => Array.from({ length: pasos }, () => pasoSala(donde, s, mandos(letras))).flat();
const suelo = { x: 0, y: SUELO, width: 960, height: 400 };

test("cada sala se acaba con la jugada apuntada, y ninguna se queda sin jugada", () => {
  assert.deepEqual(Object.keys(soluciones).sort(), salas.map(({ id }) => id).sort());
  for (const una of salas) {
    const s = empezarSala(una);
    for (const [pasos, letras] of soluciones[una.id]) jugar(una, s, pasos, letras);
    assert.ok(s.fin, `${una.id}: la jugada ya no sale (prototypes/tools/taller-explorador.ts ${una.id} "" --guardar)`);
    assert.equal(s.luces.length, totalLuces(una), una.id);
  }
});

test("la puerta no se abre hasta encender todas sus luces, y las formas son las que pide la sala", () => {
  for (const una of salas) {
    assert.ok(una.puerta && totalLuces(una) > 0, una.id);
    for (const { forma } of una.carteles) assert.ok(una.calderos.some((caldero) => caldero.forma === forma), `${una.id} pide ${forma}`);
    const s = { ...empezarSala(una), x: una.puerta.x - 21, y: una.puerta.y - 66 };
    jugar(una, s, 5);
    assert.equal(s.fin, false, una.id);
  }
});

test("los tamaños de cada forma: la pingüina no cabe por el agujero de la ratoncita ni Noa por el túnel", () => {
  const conTecho = (hueco: number) => sala({ id: "prueba", calderos: [], solidos: [suelo, { x: 300, y: -200, width: 200, height: SUELO - hueco + 200 }] });
  const pasa = (forma: "raton" | "pinguina", hueco: number) => {
    const una = { ...conTecho(hueco), calderos: [{ x: 120, y: SUELO, forma }] }, s = empezarSala(una);
    jugar(una, s, 240, "d");
    return s.x > 500;
  };
  assert.equal(pasa("raton", 30), true); assert.equal(pasa("pinguina", 30), false); assert.equal(pasa("pinguina", 42), true);
  const una = conTecho(42), s = empezarSala(una);
  jugar(una, s, 240, "d");
  assert.ok(s.x < 300, "Noa se queda fuera");
});

test("la abeja planea con el salto pulsado y Noa no", () => {
  const una = sala({ id: "prueba", calderos: [], solidos: [suelo] }), caer = (forma: "abeja" | "noa") => {
    const s = { ...empezarSala(una), forma, y: -300, pisa: false, saltos: 2, saltoAntes: true };
    jugar(una, s, 60, "s");
    return s.y;
  };
  assert.ok(caer("abeja") < -230); assert.ok(caer("noa") > 300);
});

test("la dragoncita derrite un muro con dos llamas y la pingüina manda el hielo a su placa", () => {
  const fuego = sala({ id: "prueba", calderos: [], solidos: [suelo], muros: [{ x: 300, y: -200, width: 80, height: 656 }] });
  const s: EstadoSala = { ...empezarSala(fuego), forma: "dragona" };
  jugar(fuego, s, 1, "f"); jugar(fuego, s, 60); assert.deepEqual(s.muros, [1]);
  jugar(fuego, s, 1, "f"); jugar(fuego, s, 60); assert.deepEqual(s.muros, [0]);
  const hielo = sala({ id: "prueba", calderos: [{ x: 150, y: SUELO, forma: "pinguina" }], solidos: [suelo], hielos: [{ x: 400, placa: 600 }] }), p = empezarSala(hielo);
  assert.ok(jugar(hielo, p, 200, "d").includes("abre"));
  assert.equal(p.hielos[0].listo, true);
});

test("las pompas suben a la ratoncita hasta su borde y a las demás no", () => {
  const una = sala({ id: "prueba", calderos: [], solidos: [suelo], pompas: [{ x: 300, y: 0, width: 90, height: SUELO }, { x: 600, y: 0, width: 90, height: SUELO, con: "b0" }] });
  const pies = (forma: "raton" | "noa", x: number, letras = "") => {
    const [width, height] = forma === "raton" ? [28, 26] : [42, 66], s = { ...empezarSala(una), forma, x, width, height, y: SUELO - height };
    jugar(una, s, 240, letras);
    return s.y + s.height;
  };
  assert.ok(Math.abs(pies("raton", 330)) < 4, "llega arriba y se queda");
  assert.equal(pies("noa", 330), SUELO);
  assert.equal(pies("raton", 630), SUELO, "sin su luz, la columna está apagada");
});

test("la bandeja voladora lleva a Noa, y por un túnel bajo solo pasa la ratoncita", () => {
  const una = sala({ id: "prueba", calderos: [], solidos: [suelo, { x: 400, y: -200, width: 100, height: 462 }, { x: 400, y: 326, width: 100, height: 130 }], repisas: [{ x: 100, y: 300, width: 120, height: 20, va: { x: 500, ciclo: 8 } }] });
  const montar = (forma: "raton" | "noa") => {
    const [width, height] = forma === "raton" ? [28, 26] : [42, 66], s = { ...empezarSala(una), forma, x: 140, width, height, y: 300 - height };
    jugar(una, s, 240);
    return s;
  };
  const raton = montar("raton"), noa = montar("noa");
  assert.ok(raton.x > 600 && raton.y + raton.height === 300, "sigue encima, al otro lado");
  assert.ok(noa.x < 400 && noa.y + noa.height === SUELO, "el muro la deja en el suelo");
  const sube = sala({ id: "prueba", calderos: [], solidos: [suelo], repisas: [{ x: 20, y: 400, width: 120, height: 20, va: { y: -500, ciclo: 8 } }] }), s = { ...empezarSala(sube), y: 400 - 66 };
  jugar(sube, s, 240); assert.ok(Math.abs(s.y + s.height + 100) < 1, "sube");
  jugar(sube, s, 120); assert.ok(s.pisa && s.y + s.height > 100, "y baja con ella encima");
});

test("la 18-13 no encierra a nadie: desde el suelo, con cualquier forma, se vuelve a la ratoncita y a sus pompas", () => {
  const una = SALAS_TALLER["18-13"][0], MEDIDAS = { noa: [42, 66], abeja: [42, 66], dragona: [42, 66], pinguina: [42, 58] } as const;
  for (const forma of ["noa", "abeja", "dragona", "pinguina"] as const) for (const x of [20, 700, 1200, 1850]) for (const luces of [["h0", "a0"], ["h0", "a0", "f0"]]) {
    const [width, height] = MEDIDAS[forma], s: EstadoSala = { ...empezarSala(una), forma, x, width, height, y: SUELO - height, luces };
    s.hielos[0] = { ...s.hielos[0], x: 1111, listo: true };
    for (let i = 0; i < 40 && s.forma !== "raton"; i++) jugar(una, s, 20, `${s.x < 346 ? "d" : "i"}${i % 2 ? "s" : ""}`);
    assert.equal(s.forma, "raton", `${forma} desde ${x}`);
    for (let i = 0; i < 300 && s.x > 110; i++) jugar(una, s, 1, "i");
    jugar(una, s, 400);
    assert.ok(s.y + s.height < -400, "las pompas la suben");
  }
});

test("los pisos nuevos no quitan la postal ni el gatito a quien ya había ganado al mago", () => {
  const seis = Object.fromEntries(["18-1", "18-2", "18-3", "18-4", "18-5", "18-6"].map((id) => [id, { completed: true, bestApples: 0 }]));
  assert.ok(mundoCompleto(seis, 18));
  assert.equal(mundoCompleto({ ...seis, "18-6": undefined }, 18), false);
  for (const { id } of todosLosMundos.filter(({ id }) => id !== 18)) assert.equal(pantallasDeLaPostal(id).length, nivelesCampana.filter(({ world }) => world === id).length, `mundo ${id}`);
  // Y tiene abierta la primera del piso nuevo.
  const leido = parseProgress(JSON.stringify({ version: 1, unlocked: 0, levelStats: seis }));
  assert.ok(leido.unlocked >= campaignLevels.findIndex(({ id }) => id === "18-7"));
});

test("la 18-9 no encierra a nadie: la madriguera tiene techo y la abeja que cae junto a las pompas vuelve a subir", () => {
  const torre = SALAS_TALLER["18-9"][0], MEDIDAS = { noa: [42, 66], abeja: [42, 66], dragona: [42, 66], raton: [28, 26], pinguina: [42, 58] } as const;
  const puesta = (forma: keyof typeof MEDIDAS, x: number, pies: number, luces: string[] = []): EstadoSala => {
    const [width, height] = MEDIDAS[forma];
    return { ...empezarSala(torre), forma, x, width, height, y: pies - height, luces };
  };
  for (const forma of ["noa", "raton", "pinguina", "dragona", "abeja"] as const) {
    const s = puesta(forma, 440, 126);
    for (let i = 0; i < 12; i++) jugar(torre, s, 30, i % 2 ? "i" : "is");
    assert.ok(s.y + s.height <= 126, `${forma} pasa por encima del hielo y cae en la madriguera`);
  }
  const abeja = puesta("abeja", 1700, -400, ["h0", "b0"]);
  jugar(torre, abeja, 60);
  jugar(torre, abeja, 60, "i");
  assert.equal(abeja.forma, "raton");
  for (let i = 0; i < 90 && abeja.x < 1790; i++) jugar(torre, abeja, 1, "d");
  jugar(torre, abeja, 240);
  assert.ok(abeja.y + abeja.height < -560, "las pompas la suben otra vez");
});

test("caerse no cuesta nada: Noa vuelve al último suelo firme, y al empezar la sala conserva lo recogido", () => {
  const una = SALAS_TALLER["18-1"][1], s = empezarSala(una);
  let cae = false;
  for (let i = 0; i < 200 && !cae; i++) cae = jugar(una, s, 1, "d").includes("caida");
  assert.ok(cae);
  jugar(una, s, 30);
  assert.ok(s.x < 270 && s.pisa);
  assert.deepEqual(empezarSala(una, ["c18a3"]).recogidos, ["c18a3"]);
});

test("las pantallas del taller: trece, con el mago en la sexta, la novena y la última, y sus cosas dentro de la sala", () => {
  assert.deepEqual(tallerLevels.map(({ id }) => id), ["18-1", "18-2", "18-3", "18-4", "18-5", "18-6", "18-7", "18-8", "18-9", "18-10", "18-11", "18-12", "18-13"]);
  assert.deepEqual(tallerLevels.filter(({ boss, route }) => boss || route?.finale).map(({ id }) => id), ["18-6", "18-9", "18-13"]);
  const ids = salas.flatMap(({ items }) => items.map(({ id }) => id));
  assert.equal(new Set(ids).size, ids.length);
  for (const nivel of tallerLevels) assert.deepEqual(nivel.items.filter(({ kind }) => kind === "sticker").map(({ id }) => id), [`sticker-${nivel.id}`]);
  for (const una of salas) for (const { id, x, y } of una.items) {
    assert.ok(x > 20 && x < una.ancho - 20 && y > ALTO_BASE - una.alto && y < SUELO, id);
    assert.ok(!una.solidos.some((r) => x > r.x && x < r.x + r.width && y > r.y && y < r.y + r.height), `${id} dentro de un bloque`);
  }
});

test("el arte del taller existe", () => {
  const existe = (ruta: string) => assert.ok(existsSync(new URL(`../../../public/${ruta.slice(2)}`, import.meta.url)), ruta);
  existe(todosLosMundos.find(({ id }) => id === 18)!.catAsset);
  for (const ruta of [...Object.values(LAMINAS_TALLER), "./assets/worlds/taller-fondo-apaisado-v1.webp", "./assets/sprites/boss-mago-puf-v1-0.webp", "./assets/sprites/boss-mago-puf-v1-1.webp", TORRE_DEL_MAPA.src]) existe(ruta);
  const suyas = todasLasPegatinas.filter(({ world }) => world === 18).map(({ id }) => getStickerSprite(id)!);
  suyas.forEach(({ src }) => existe(src));
  assert.equal(new Set(suyas.map(({ src, column }) => `${src}${column}`)).size, 13);
});

test("encendido, el taller va tras el Reino Celeste sin mover ningún índice guardado", () => {
  const campana = conTaller(datosCampana, tallerLevels.map(resumenDeNivel)), ids = campana.map(({ id }) => id), final = ids.indexOf("17-3");
  assert.deepEqual(nivelesCampana.map(({ id }) => id), ids);
  assert.deepEqual(ids.slice(0, final + 1), datosCampana.slice(0, final + 1).map(({ id }) => id));
  assert.deepEqual(ids.slice(final + 1), ["18-1", "18-2", "18-3", "18-4", "18-5", "18-6", "18-7", "18-8", "18-9", "18-10", "18-11", "18-12", "18-13", "S-1"]);
  assert.deepEqual(campana[final].route, { next: "18-1" });
  assert.deepEqual(campana.filter(({ route }) => route?.finale).map(({ id }) => id), ["18-13"]);
});

test("apagado, la campaña acabaría en el Reino Celeste", () => {
  assert.equal(conTaller(datosCampana, []).find(({ id }) => id === "17-3")?.route?.finale, true);
});

test("quien ya había superado la 17-3 tiene abierto el taller, y su progreso cuenta en el tablón", () => {
  const antes = parseProgress(JSON.stringify({ version: 1, unlocked: 0, levelStats: { "17-3": { completed: true, bestApples: 0 } } }));
  assert.ok(worldAvailable(18, antes));
  const jugado = { ...emptyProgress, levelStats: { "18-1": { completed: true, bestApples: 3, flawless: true } }, stickers: ["sticker-18-1", "sticker-1-1"], bossChallenges: { "mago-puf": true } };
  const leido = parseProgress(serializeProgress(jugado));
  assert.equal(leido.levelStats["18-1"]?.completed, true);
  const { completedLevels, stickers, bossChallenges, world } = rankingProgress(leido);
  assert.deepEqual({ completedLevels, stickers, bossChallenges, world }, { completedLevels: 1, stickers: 2, bossChallenges: 1, world: 18 });
});
