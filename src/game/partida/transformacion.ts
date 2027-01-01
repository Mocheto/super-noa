/**
 * Tramo con transformación en una pantalla de la campaña (mapa «Transformaciones en los mundos actuales»): el caldero
 * cambia a Noa, un botón abre la puerta y el arco la devuelve a ser ella. Reglas puras; `GameCanvas` las hace sonar.
 */
import type { Platform, TramoTransformacion } from "../comun/types";
import type { FormaCaldero } from "../taller/taller.ts";
import type { Player } from "./gameState.ts";

export type EstadoTransformacion = { /** Segundos desde que se abrió la puerta. */ abierta: number | null };
export type SucesoTransformacion = "forma" | "boton" | "noa";

const NOA = [42, 58] as const;
const TAMANOS: Partial<Record<FormaCaldero, readonly [number, number]>> = { raton: [28, 26] };

export const crearTransformacion = (): EstadoTransformacion => ({ abierta: null });

/** Cambia de tamaño sin mover los pies. */
function medir(player: Player, [width, height]: readonly [number, number]) {
  player.x += (player.width - width) / 2;
  player.y += player.height - height;
  player.width = width;
  player.height = height;
}

export function volverANoa(player: Player): boolean {
  if (!player.forma) return false;
  player.forma = undefined;
  medir(player, NOA);
  return true;
}

/** La puerta estorba hasta que se pisa el botón. */
export const puertaPuesta = (tramo: TramoTransformacion, estado: EstadoTransformacion): Platform[] =>
  estado.abierta === null ? [{ ...tramo.puerta, kind: "puzzle-block" }] : [];

export function avanzarTransformacion(tramo: TramoTransformacion, estado: EstadoTransformacion, player: Player, delta: number): SucesoTransformacion[] {
  const sucesos: SucesoTransformacion[] = [];
  const centro = player.x + player.width / 2, pies = player.y + player.height;
  if (estado.abierta !== null) estado.abierta += delta;
  if (!player.forma && Math.abs(centro - tramo.caldero.x) < 34 && pies > tramo.caldero.y - 60 && pies < tramo.caldero.y + 4) {
    player.forma = tramo.forma;
    medir(player, TAMANOS[tramo.forma] ?? NOA);
    sucesos.push("forma");
  }
  if (estado.abierta === null && player.grounded && Math.abs(centro - tramo.boton.x) < 26 && Math.abs(pies - tramo.boton.y) < 3) {
    estado.abierta = 0;
    sucesos.push("boton");
  }
  if (player.forma && (centro > tramo.arco.x || centro < tramo.desde) && volverANoa(player)) sucesos.push("noa");
  return sucesos;
}
