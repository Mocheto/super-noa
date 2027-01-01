/**
 * Cada pantalla horizontal de la campaña se gana de principio a fin, sin perder una vida, con la partida apuntada en
 * `partidasGanadas.json`. Si un cambio hace que una ya no gane: `npm run partidas:ganadas` busca otra. Si tampoco la
 * encuentra, mira la pantalla: puede que ya no se pueda pasar.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { jugarRuta, type Ruta } from "../partida/jugadorAutomatico.ts";
import { PANTALLAS_CON_PARTIDA } from "./partidasGanadas.ts";

const partidas: Record<string, Ruta> = JSON.parse(readFileSync(new URL("./partidasGanadas.json", import.meta.url), "utf8"));

test("hay una partida ganada de cada pantalla horizontal, y ninguna de más", () => {
  assert.deepEqual(Object.keys(partidas).sort(), PANTALLAS_CON_PARTIDA.map(({ id }) => id).sort(), "npm run partidas:ganadas");
});

for (const nivel of PANTALLAS_CON_PARTIDA) {
  test(`${nivel.id} se gana sin perder una vida`, () => {
    const { ganada, vidas } = jugarRuta(nivel, partidas[nivel.id] ?? []);
    assert.deepEqual({ ganada, vidas }, { ganada: true, vidas: 0 }, `la partida apuntada de ${nivel.id} ya no gana: npm run partidas:ganadas`);
  });
}

test("si el camino se corta, la partida apuntada no gana", () => {
  const nivel = PANTALLAS_CON_PARTIDA[0];
  const cortada = { ...nivel, platforms: nivel.platforms.filter(({ x }) => x < 1200) };
  assert.equal(jugarRuta(cortada, partidas[nivel.id]).ganada, false);
});
