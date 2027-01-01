/** Un duelo que se juega dentro de la partida, con sus mandos y su cámara. `GameCanvas` lo llama y las reglas se quedan en el bloque del duelo. */
import type { LiveEnemy, Player } from "./gameState.ts";
import type { EstadoRoer } from "./roer.ts";

export type DueloEnPartida = {
  /** Cada paso. `comido`, el bloque de queso recién roído, o -1; `lanzar`, una fuente de chispas. */
  avanzar: (mundo: { player: Player; enemies: LiveEnemy[]; roer: EstadoRoer; comido: number; delta: number; lanzar: (x: number, y: number) => void }) => void;
  /** Un enemigo ha tocado a Noa: aquí no se pierden corazones, solo la empuja. */
  empujon: () => void;
  dibujar: (context: CanvasRenderingContext2D, vista: { x: number; ancho: number }, segundos: number) => void;
};
