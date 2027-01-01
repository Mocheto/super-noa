import { levels } from "../../src/game/niveles/levels.ts";
import type { Level, Platform } from "../../src/game/comun/types";

const original = levels.find(({ id }) => id === "6-1")!;
const pared = (x: number, y: number, width: number, height: number): Platform => ({ x, y, width, height, kind: "castle-wall" });
const repisa = (x: number, y: number, width: number): Platform => ({ x, y, width, height: 24, kind: "castle-ledge" });
/** El tramo ocupa de 3030 a 4070 (el giro de la pantalla); fuera de ahí, nada cambia. */
const fuera = ({ x }: { x: number }) => x < 3040 || x > 4075;

/** Objeto fijo: `GameCanvas` monta la partida de nuevo si cambia el nivel. */
const hacer = (entera: boolean): Level => ({
  ...original,
  detourEntrance: undefined,
  start: entera ? original.start : { x: 2700, y: 380 },
  platforms: [
    ...original.platforms.filter((p) => p.kind === "castle-ground" || fuera(p)),
    // Muro con dos agujeros: el de abajo lo cruza; el de arriba no tiene salida y esconde el botón.
    pared(3290, -200, 200, 384), pared(3290, 184, 34, 46), pared(3290, 230, 200, 180),
    repisa(3555, 345, 95),
    pared(3710, -200, 60, 520),
  ],
  chainGuardians: original.chainGuardians?.filter(fuera),
  items: original.items.map((item) => item.id === "c1a5" ? { ...item, x: 3420, y: 188 } : item),
  checkpoints: [950, 2100, 3090, 3930, 4260],
  transformacion: {
    forma: "raton", desde: 3034,
    caldero: { x: 3205, y: 456 },
    boton: { x: 3352, y: 230 },
    puerta: { x: 3722, y: 320, width: 36, height: 136 },
    arco: { x: 3855, y: 456 },
    carteles: [{ x: 3390, y: 380 }, { x: 3455, y: 260 }],
  },
});
const caldero = hacer(false), pantalla = hacer(true);
export const nivelRatoncita = (entera: boolean) => entera ? pantalla : caldero;
