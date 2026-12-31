import "../../textos/zonas/juegos.ts";
import { conTextos } from "../../textos/index.ts";
import type { GuardianGameId } from "./guardianGameIds.ts";

/**
 * El duelo de elegir que sigue en `GuardianMiniGame`: los cañones del Capitán Celeste. La Reina Arcoíris, Aurora Celeste y
 * la Reina Tricera tienen los suyos propios; la fila de iconos de las cestas de la Reina Tricera se queda en el atlas
 * `guardian-game-icons-v1`.
 */
export { isGuardianGameId, type GuardianGameId } from "./guardianGameIds.ts";

type OpcionDatos = { id: string; sprite: readonly [row: number, column: number]; color: string };
export type GuardianOption = OpcionDatos & { label: string };
type JuegoDatos = { options: readonly OpcionDatos[] };
export type GuardianGame = {
  title: string;
  instruction: string;
  prompt: string;
  success: string;
  options: readonly GuardianOption[];
};

export const GUARDIAN_GAME_ROUNDS = 5;

const cannonOptions = [
  { id: "red", sprite: [2, 0], color: "#df5c62" },
  { id: "yellow", sprite: [2, 1], color: "#efc94f" },
  { id: "blue", sprite: [2, 2], color: "#58a9df" },
] as const;

/** Juegos tal como se declaran: sin textos. Título, instrucción, pista, éxito y nombre de cada opción salen de `juegos.<guardián>.…`. */
const datosJuegos: Record<GuardianGameId, JuegoDatos> = {
  "sky-captain": { options: cannonOptions },
};

export const guardianGames = Object.fromEntries(Object.entries(datosJuegos).map(([id, juego]) => [id, conTextos({
  ...juego,
  options: juego.options.map((opcion) => conTextos({ ...opcion }, { label: `juegos.${id}.opciones.${opcion.id}.rotulo` })),
}, { title: `juegos.${id}.titulo.rotulo`, instruction: `juegos.${id}.instruccion.juntos`, prompt: `juegos.${id}.pista.rotulo`, success: `juegos.${id}.exito.rotulo` })])) as unknown as Record<GuardianGameId, GuardianGame>;

/** La pista de una ronda: una de las opciones. */
export const makeGuardianTarget = (game: GuardianGame, randomValue: number) => game.options[randomValue % game.options.length];
