/** Lo que estrena cada pantalla nueva de las islas (R-4 a R-6 y H-4 a H-6). `GameCanvas` llama a estos ganchos y las reglas se quedan en su módulo. Reglas puras. */
import type { ExtraDeIsla, Level, Platform, Rect } from "../../comun/types";
import type { LiveEnemy, Player } from "../gameState.ts";
import type { EstadoRoer } from "../roer.ts";
import { crearBallena, type EstadoBallena } from "./ballena.ts";
import { crearCaen, type EstadoCaen } from "./caen.ts";
import { crearCrias, type EstadoCrias } from "./crias.ts";
import { crearGato, type EstadoGato } from "./gato.ts";
import { crearMiel, type EstadoMiel } from "./miel.ts";
import { crearNoche, type EstadoNoche } from "./noche.ts";
import { crearRatoneras, type EstadoRatoneras } from "./ratoneras.ts";
import { crearTobogan, type EstadoTobogan } from "./tobogan.ts";

export type PasoExtra = {
  player: Player; enemies: LiveEnemy[]; /** Todo lo que se pisa en este paso. */ solidos: readonly Platform[];
  /** Los pies de Noa antes de moverse. */ antes: { x: number; pies: number };
  left: boolean; right: boolean; /** Ha pulsado «entrar». */ entra: boolean; enElAgua: boolean; delta: number;
};
/** Lo que pasa en un paso: un sonido del juego y, si lo hay, dónde salta la fuente de chispas. */
export type SucesoExtra = { suena: "jump" | "checkpoint" | "block" | "stomp" | "yarn" | "countdown" | "snort" | "cannon" | "sticker" | "cat" | "goal"; x?: number; y?: number };
export type ReglasExtra<E> = {
  estado: E;
  solidos?: () => Platform[];
  /** Antes de mover a Noa: lo que la lleva encima. */
  lleva?: (paso: PasoExtra) => void;
  /** Después de moverla y de aterrizar. */
  avanza: (paso: PasoExtra) => SucesoExtra[];
  /** Hay algo en lo que entrar con el botón. */
  puedeEntrar?: (player: Player) => boolean;
  /** La bandera todavía no está. */
  sinMeta?: () => boolean;
  /** Mientras dure, las flechas no cambian la velocidad de Noa. */
  lanzada?: () => boolean;
  reaparece?: (player: Player) => void;
};
export type EstadoExtra = EstadoCaen | EstadoGato | EstadoRatoneras | EstadoTobogan | EstadoCrias | EstadoBallena | EstadoMiel | EstadoNoche;

export function crearExtra(level: Level, config: ExtraDeIsla, quesos: Rect[], roer: EstadoRoer | null): ReglasExtra<EstadoExtra> {
  if (config.tipo === "caen") return crearCaen(config, quesos, roer!, level.platforms);
  if (config.tipo === "gato") return crearGato(config, level.start);
  if (config.tipo === "ratoneras") return crearRatoneras(config);
  if (config.tipo === "tobogan") return crearTobogan(config);
  if (config.tipo === "crias") return crearCrias(config, level.isla?.mar?.y);
  if (config.tipo === "miel") return crearMiel(config, level.start);
  if (config.tipo === "noche") return crearNoche(config, level.start);
  return crearBallena(config, level.isla!.mar!.y);
}
