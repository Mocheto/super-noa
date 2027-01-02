import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { leerFunciones } from "../comun/funciones.ts";
import { calderoDe } from "../progreso/calderos.ts";
import { ARTE_ISLA } from "../partida/despensaRendering.ts";
import { getStickerSprite } from "../progreso/stickers.ts";
import { completarPantalla } from "../progreso/progressAcciones.ts";
import { emptyProgress, parseProgress } from "../progreso/progress.ts";
import { estadoDeIsla, hayIslaAbierta, islaCatalog, islasDeForma, pantallaDeIslaAbierta, siguienteDeIsla } from "./islas.ts";
import { islaLevels } from "./islaRatoncita.ts";
import { nivelCompleto } from "./nivelCompleto.ts";
import { nivelesCampana, nivelesIslas } from "./nivelesIndice.ts";

const hecha = { completed: true, bestApples: 0 };

test("las islas están encendidas para todos", () => {
  assert.equal(leerFunciones(null).islas, true);
});

test("cada isla la abre la pantalla de la campaña donde Noa ya usa su forma", () => {
  for (const isla of islasDeForma) {
    assert.equal(calderoDe(isla.abre, true)?.forma, isla.forma);
    assert.equal(nivelesCampana.find(({ id }) => id === isla.abre)?.world, isla.mundo);
  }
  const [ratoncita, dragoncita] = islasDeForma;
  assert.equal(estadoDeIsla(ratoncita, {}), "cerrada");
  assert.equal(hayIslaAbierta({}), false);
  assert.equal(estadoDeIsla(ratoncita, { "6-1": hecha }), "abierta");
  assert.ok(hayIslaAbierta({ "6-1": hecha }));
  assert.equal(estadoDeIsla(dragoncita, { "10-1": hecha }), "abierta");
  assert.equal(estadoDeIsla(islaCatalog[2], { "11-1": hecha }), "abierta");
  assert.equal(estadoDeIsla(islaCatalog[3], { "12-1": hecha }), "abierta");
  assert.equal(pantallaDeIslaAbierta("R-1", {}), false);
  assert.ok(pantallaDeIslaAbierta("R-1", { "6-1": hecha }));
  assert.equal(pantallaDeIslaAbierta("R-2", { "6-1": hecha }), false, "en orden");
  assert.ok(pantallaDeIslaAbierta("R-2", { "6-1": hecha, "R-1": hecha }));
  assert.equal(nivelesIslas[siguienteDeIsla("R-1")].id, "R-2");
  assert.equal(siguienteDeIsla("R-6"), -1, "de una isla no se pasa a otra");
  assert.ok(pantallaDeIslaAbierta("D-1", { "10-1": hecha }), "sin hacer la ratoncita");
  assert.equal(estadoDeIsla(ratoncita, { "6-1": hecha, ...Object.fromEntries(nivelesIslas.map(({ id }) => [id, hecha])) }), "hecha");
  assert.equal(siguienteDeIsla(nivelesIslas.at(-1)!.id), -1);
});

test("la isla final se abre al ganar a los cuatro guardianes, sin pedir las pantallas de detrás", () => {
  const final = islaCatalog.at(-1)!, guardianes = nivelesIslas.filter(({ boss, isla }) => boss && isla?.id !== "final").map(({ id }) => id);
  assert.equal(final.id, "final"); assert.deepEqual(final.abre, guardianes);
  const con = (...ids: string[]) => Object.fromEntries(ids.map((id) => [id, hecha]));
  assert.equal(estadoDeIsla(final, con(...guardianes.slice(0, 3))), "cerrada");
  assert.equal(pantallaDeIslaAbierta("Z-1", con(...guardianes.slice(1))), false);
  assert.equal(estadoDeIsla(final, con(...guardianes)), "abierta");
  assert.ok(pantallaDeIslaAbierta("Z-1", con(...guardianes))); assert.equal(pantallaDeIslaAbierta("Z-2", con(...guardianes)), false);
});

test("superar una pantalla de isla se guarda sin mover la campaña", () => {
  const antes = { ...emptyProgress, unlocked: 15, levelStats: { "6-1": hecha } };
  const despues = completarPantalla(antes, nivelesIslas[0], { stickers: [], apples: 9 }, { sinCaer: true, reto: false });
  assert.equal(despues.unlocked, 15);
  assert.equal(despues.levelStats["R-1"].bestApples, 9);
  assert.equal(nivelesCampana.some(({ id }) => id === "R-1"), false);
  assert.ok(parseProgress(JSON.stringify(despues)).levelStats["R-1"]?.completed, "también con las islas apagadas");
});

test("el resumen y la geometría van juntos, y los objetos no se repiten", () => {
  assert.deepEqual(nivelesIslas.map(({ id }) => id), islaLevels.map(({ id }) => id));
  for (const nivel of nivelesIslas) {
    const completa = nivelCompleto(nivel);
    assert.ok(completa.isla?.quesos.length || completa.isla?.globos?.length || completa.suelo?.length || completa.isla?.jardin || completa.isla?.mar || completa.isla?.extra);
    assert.equal(new Set(completa.items.map(({ id }) => id)).size, completa.items.length);
  }
});

test("cada pantalla de la abeja tiene su pegatina, con su lámina, y su arte existe", () => {
  const suyas = islaLevels.filter(({ isla }) => isla?.id === "abeja").flatMap((nivel) => nivel.items.filter(({ kind }) => kind === "sticker").map(({ id }) => id));
  assert.deepEqual(suyas, [1, 2, 3, 4, 5, 6].map((n) => `sticker-b-${n}`));
  assert.deepEqual(suyas.map((id) => getStickerSprite(id)), ["21", "21b"].flatMap((hoja) => [0, 1, 2].map((column) => ({ src: `./assets/stickers/world-${hoja}-v1.webp`, column }))));
  for (const ruta of ["atlases/isla-jardin-v1", "sprites/isla-oso-v1", "stickers/world-21-v1", "stickers/world-21b-v1", "atlases/isla-miel-v1", "sprites/world-cat-21-v1"]) assert.ok(existsSync(new URL(`../../../public/assets/${ruta}.webp`, import.meta.url)), ruta);
});

test("cada pantalla de la pingüina tiene su pegatina, con su lámina, y su arte existe", () => {
  const suyas = islaLevels.filter(({ isla }) => isla?.id === "pinguina").flatMap((nivel) => nivel.items.filter(({ kind }) => kind === "sticker").map(({ id }) => id));
  assert.deepEqual(suyas, [1, 2, 3, 4, 5, 6].map((n) => `sticker-h-${n}`));
  assert.deepEqual(suyas.map((id) => getStickerSprite(id)), ["22", "22b"].flatMap((hoja) => [0, 1, 2].map((column) => ({ src: `./assets/stickers/world-${hoja}-v1.webp`, column }))));
  for (const ruta of ["atlases/isla-mar-v1", "sprites/isla-foca-v1", "stickers/world-22-v1", "stickers/world-22b-v1", "atlases/isla-ballena-v1", "sprites/world-cat-22-v1"]) assert.ok(existsSync(new URL(`../../../public/assets/${ruta}.webp`, import.meta.url)), ruta);
});

test("cada pantalla de la dragoncita tiene su pegatina, con su lámina, y su arte existe", () => {
  const suyas = islaLevels.filter(({ isla }) => isla?.id === "dragoncita").flatMap((nivel) => nivel.items.filter(({ kind }) => kind === "sticker").map(({ id }) => id));
  assert.deepEqual(suyas, ["sticker-d-1", "sticker-d-2", "sticker-d-3"]);
  assert.deepEqual(suyas.map((id) => getStickerSprite(id)), [0, 1, 2].map((column) => ({ src: "./assets/stickers/world-20-v1.webp", column })));
  for (const ruta of ["atlases/isla-volcan-v1", "sprites/isla-dragon-v1", "stickers/world-20-v1", "sprites/world-cat-20-v1"]) assert.ok(existsSync(new URL(`../../../public/assets/${ruta}.webp`, import.meta.url)), ruta);
});

test("cada pantalla de la ratoncita tiene su pegatina, con su lámina, y el arte de la isla existe", () => {
  const existe = (ruta: string) => assert.ok(existsSync(new URL(`../../../public/${ruta.slice(2)}`, import.meta.url)), ruta);
  const suyas = islaLevels.filter(({ isla }) => isla?.id === "ratoncita").flatMap((nivel) => nivel.items.filter(({ kind }) => kind === "sticker").map(({ id }) => id));
  assert.deepEqual(suyas, [1, 2, 3, 4, 5, 6].map((n) => `sticker-r-${n}`));
  assert.deepEqual(suyas.map((id) => getStickerSprite(id)), ["19", "19b"].flatMap((hoja) => [0, 1, 2].map((column) => ({ src: `./assets/stickers/world-${hoja}-v1.webp`, column }))));
  for (const ruta of [...ARTE_ISLA, "./assets/sprites/isla-islas-v1.webp", "./assets/atlases/isla-gato-v1.webp", "./assets/stickers/world-19b-v1.webp", "./assets/sprites/world-cat-19-v1.webp"]) existe(ruta);
});

test("cada pantalla de la isla final tiene su pegatina, con su lámina, y su arte existe", () => {
  const suyas = islaLevels.filter(({ isla }) => isla?.id === "final").map((nivel) => nivel.items.filter(({ kind }) => kind === "sticker").map(({ id }) => id));
  assert.deepEqual(suyas, [1, 2, 3, 4, 5].map((n) => [`sticker-z-${n}`]));
  assert.deepEqual(suyas.flat().map((id) => getStickerSprite(id)), [["23", 0], ["23", 1], ["23", 2], ["23b", 0], ["23b", 1]].map(([hoja, column]) => ({ src: `./assets/stickers/world-${hoja}-v1.webp`, column })));
  for (const ruta of ["sprites/isla-tortuga-v1", "sprites/isla-final-v1", "sprites/boss-tortuga-isla-v1-0", "sprites/boss-tortuga-isla-v1-1", "stickers/world-23-v1", "stickers/world-23b-v1", "sprites/world-cat-23-v1"]) assert.ok(existsSync(new URL(`../../../public/assets/${ruta}.webp`, import.meta.url)), ruta);
});
