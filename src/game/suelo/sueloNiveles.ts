/** Las pantallas D-4 y D-5 de la isla de la dragoncita. No las juega `GameCanvas`, sino `SueloLavaGame.tsx`. */
import { conTextos } from "../../textos/index.ts";
import type { Level } from "../comun/types";
import { idGuindilla } from "./suelo.ts";
import { SUELOS } from "./sueloSalas.ts";

export const sueloLevels: Level[] = ([["D-4", 4], ["D-5", 5]] as const).map(([id, screen]) => {
  const suelo = SUELOS[id];
  return conTextos({
    id, world: 10, screen, theme: "dragon-volcano", width: 960, start: { x: 0, y: 0 }, goalX: 960,
    platforms: [], enemies: [], rewardBlocks: [], checkpoints: [],
    items: suelo.flatMap((sala) => sala.guindillas.map((_, n) => ({ id: idGuindilla(sala, n), kind: "apple", x: 0, y: 0 }))),
    suelo, isla: { id: "dragoncita", quesos: [], letreros: [] },
  }, { title: `pantallas.${id}.titulo.rotulo`, subtitle: `pantallas.${id}.pista.rotulo` }) as unknown as Level;
});
