import assert from "node:assert/strict";
import test from "node:test";
import { levels } from "../niveles/levels.ts";
import { conTransformacion, PANTALLAS_CON_TRANSFORMACION } from "../niveles/transformaciones.ts";
import { mountEngine } from "./engineTestHarness.ts";
import { ENCARGOS } from "../progreso/encargos.ts";
import { createInitialPlayer } from "./gameState.ts";
import { avanzarTransformacion, crearTransformacion, puertaPuesta } from "./transformacion.ts";
import type { Level } from "../comun/types";

const original = levels.find(({ id }) => id === "6-1")!;
const castillo = conTransformacion(original);
const tramo = castillo.transformacion!;

/** Juega con pasos de 50 ms: `i`, `d` y `s` (salto) mantenidos; cada `s` es una pulsación nueva. */
function jugar(level: Level, jugada: readonly (readonly [tics: number, letras: string])[]) {
  const motor = mountEngine(level);
  let ahora = 1000;
  const recorrido: { x: number; y: number; height: number }[] = [];
  motor.tick(ahora);
  for (const [tics, letras] of jugada) {
    if (letras.includes("s")) motor.input.jumpQueued = true;
    motor.input.jump = letras.includes("s");
    motor.input.left = letras.includes("i");
    motor.input.right = letras.includes("d");
    for (let tic = 0; tic < tics; tic++) { motor.tick(ahora += 50); recorrido.push({ ...motor.worldPlayerRect! }); }
  }
  motor.unmount();
  return { final: recorrido.at(-1)!, recorrido, sucesos: motor.events.filter((evento) => evento !== "snapshot") };
}
const desde = (x: number): Level => ({ ...castillo, start: { x, y: 380 }, enemies: [] });

test("el cambio conserva objetos, número de banderas, suelo y lo de fuera del tramo", () => {
  for (const id of PANTALLAS_CON_TRANSFORMACION) {
    const antes = levels.find((level) => level.id === id)!, ahora = conTransformacion(antes);
    assert.deepEqual(ahora.items.map((item) => item.id), antes.items.map((item) => item.id), id);
    assert.equal(ahora.checkpoints.length, antes.checkpoints.length, id);
    assert.deepEqual(ahora.beats, antes.beats, id);
    const { caldero, arco } = ahora.transformacion!;
    for (const sitio of ENCARGOS.filter(({ pantalla }) => pantalla === id).flatMap(({ sitios }) => sitios))
      assert.ok(ahora.platforms.some((p) => p.y === sitio.y && p.x < sitio.x && p.x + p.width > sitio.x), `${id}: el encargo queda en el aire`);
    // Antes del caldero hay una bandera cerca, y otra después del arco.
    assert.ok(ahora.checkpoints.some((x) => x < caldero.x - 34 && x > caldero.x - 200), id);
    assert.ok(ahora.checkpoints.some((x) => x > arco.x && x < arco.x + 200), id);
  }
  assert.equal(conTransformacion(levels[0]), levels[0]);
});

test("el caldero la transforma, el botón abre la puerta y el arco la devuelve a ser Noa", () => {
  const player = createInitialPlayer(castillo), estado = crearTransformacion();
  const poner = (x: number, pies: number) => Object.assign(player, { x: x - player.width / 2, y: pies - player.height, grounded: true });
  poner(tramo.caldero.x, 456);
  assert.deepEqual(avanzarTransformacion(tramo, estado, player, .016), ["forma"]);
  assert.deepEqual([player.forma, player.width, player.height, player.y + player.height], ["raton", 28, 26, 456]);
  assert.deepEqual(avanzarTransformacion(tramo, estado, player, .016), []);
  assert.equal(puertaPuesta(tramo, estado).length, 1);
  poner(tramo.boton.x, tramo.boton.y);
  assert.deepEqual(avanzarTransformacion(tramo, estado, player, .016), ["boton"]);
  assert.equal(puertaPuesta(tramo, estado).length, 0);
  poner(tramo.arco.x + 5, 456);
  assert.deepEqual(avanzarTransformacion(tramo, estado, player, .016), ["noa"]);
  assert.deepEqual([player.forma, player.width, player.height, player.y + player.height], [undefined, 42, 58, 456]);
});

test("la 6-1 se pasa de ratoncita: agujero, repisa, botón, puerta y arco", () => {
  const { final, recorrido } = jugar(desde(3100), [
    [52, "d"], [6, "i"], [4, ""], [10, "s"], [8, ""], [6, "is"], [1, "i"], [7, "is"], [24, "i"], [60, "d"],
  ]);
  assert.ok(recorrido.some(({ height }) => height === 26), "no se ha transformado");
  assert.ok(final.x > tramo.arco.x, `se ha quedado en ${JSON.stringify(final)}`);
  assert.equal(final.height, 58);
});

test("sin el caldero, Noa no pasa del muro; sin el botón, la ratoncita no pasa de la puerta", () => {
  // La cámara redondea: un píxel de margen.
  const saltos = Array.from({ length: 24 }, (_, i) => [5, i % 3 === 2 ? "d" : "ds"] as const);
  const sinCaldero = { ...desde(3100), transformacion: { ...tramo, caldero: { x: -500, y: 456 } } };
  assert.ok(Math.max(...jugar(sinCaldero, saltos).recorrido.map(({ x }) => x)) <= 3290 - 42 + 1);
  assert.ok(Math.max(...jugar(desde(3100), [[40, "d"], ...saltos]).recorrido.map(({ x }) => x)) <= tramo.puerta.x - 28 + 1);
});

test("al perder una vida en el tramo vuelve como Noa a la bandera de antes del caldero", () => {
  const conPeligro: Level = { ...desde(3060), spikePits: [{ x: 3520, y: 425, width: 60, height: 40 }] };
  const { recorrido, sucesos } = jugar(conPeligro, [[38, "d"], [2, ""]]);
  assert.ok(sucesos.includes("life"));
  const vuelta = recorrido.find((lugar, i) => i > 0 && recorrido[i - 1].x - lugar.x > 200)!;
  assert.ok(vuelta.height === 58 && Math.abs(vuelta.x - 3112) < 30, JSON.stringify(vuelta));
});
