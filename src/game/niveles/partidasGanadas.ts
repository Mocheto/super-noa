/** Las pantallas que guardan una partida ganada en `partidasGanadas.json`: las horizontales de la campaña, las acuáticas incluidas. */
import type { Level } from "../comun/types.ts";
import { levels } from "./levels.ts";

export const PANTALLAS_CON_PARTIDA: readonly Level[] = levels.filter(({ orientation }) => !orientation || orientation === "horizontal");
