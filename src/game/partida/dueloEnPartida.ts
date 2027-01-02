/** Un duelo que se juega dentro de la partida, con sus mandos y su cámara. `GameCanvas` lo llama y las reglas se quedan en el bloque del duelo. */
import type { FormaIsla } from "../comun/types";
import type { LiveEnemy, Player } from "./gameState.ts";
import type { EstadoGlobos } from "./globos.ts";
import type { EstadoMar } from "./bucear.ts";
import type { EstadoPolen } from "./polen.ts";
import type { EstadoRoer } from "./roer.ts";

export type DueloEnPartida = {
  /** Cada paso. `comido`, el bloque de queso recién roído, o -1; `lanzar`, una fuente de chispas. */
  avanzar: (mundo: { player: Player; enemies: LiveEnemy[]; roer: EstadoRoer; comido: number; /** En el volcán, los globos, las hogueras y las llamas. */ volcan?: EstadoGlobos; /** En el jardín, el polen que lleva. */ polen?: EstadoPolen; /** En el mar helado, si está dentro del agua. */ mar?: EstadoMar; delta: number; lanzar: (x: number, y: number) => void }) => void;
  /** Un enemigo ha tocado a Noa: aquí no se pierden corazones, solo la empuja. */
  empujon: () => void;
  dibujar: (context: CanvasRenderingContext2D, vista: { x: number; ancho: number; camara: number }, segundos: number) => void;
  /** Por delante del escenario y de Noa. */
  rotular?: DueloEnPartida["dibujar"];
  /** Isla final: el animal cuyo botón late. En ese duelo, `rotular` pinta con el mundo, no con la pantalla. */
  pide?: () => FormaIsla | null;
};
