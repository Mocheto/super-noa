/**
 * BOCETO (#783): la ratoncita de las islas. Sale de las cajas como la gata, un golpe la quita y, con el botón de la
 * lana, roe los bloques de queso. Reglas puras; `GameCanvas` las dibuja y las hace sonar.
 */
import type { Platform, Rect } from "../comun/types";
import { rectanglesOverlap } from "./gameplay.ts";
import type { Player } from "./gameState.ts";
import { medir } from "./transformacion.ts";

/** Segundos entre mordiscos con el botón pulsado, y lo que dura una pulsación que aún no alcanza nada. */
const ENTRE_MORDISCOS = .2, PACIENCIA = .25;

export type EstadoRoer = { comidos: Set<number>; espera: number; ganas: number; migas: { x: number; y: number; vida: number }[] };
export const crearRoer = (): EstadoRoer => ({ comidos: new Set(), espera: 0, ganas: 0, migas: [] });

export const quesosEnteros = (quesos: readonly Rect[], estado: EstadoRoer): Platform[] =>
  quesos.filter((_, i) => !estado.comidos.has(i)).map((queso) => ({ ...queso, kind: "cheese-wall" as const }));

export function hacerRatoncita(player: Player) {
  player.power = "cat";
  player.forma = "raton";
  medir(player, [28, 26], []);
}

/** Tras un golpe vuelve a ser Noa, pero solo donde cabe y fuera del queso: dentro sigue pequeña hasta salir. */
export function volverSiCabe(player: Player, quesos: readonly Rect[], solidos: readonly Platform[]): boolean {
  if (!player.forma || player.power === "cat") return false;
  const grande = { x: player.x - 8, y: player.y - 34, width: 44, height: 59 };
  if (quesos.some((queso) => rectanglesOverlap(grande, queso))) return false;
  if (!medir(player, [42, 58], solidos)) return false;
  player.forma = undefined;
  return true;
}

/** Qué bloque alcanza: saltando, el de encima; si no, el de delante; y parada sin nada delante, el de debajo. */
export function alcance(player: Player, quesos: readonly Rect[], estado: EstadoRoer, abajo: boolean): number {
  const cx = player.x + player.width / 2, cy = player.y + player.height / 2, pies = player.y + player.height;
  const busca = (vale: (q: Rect) => boolean) => quesos.findIndex((q, i) => !estado.comidos.has(i) && vale(q));
  const enColumna = (q: Rect) => cx >= q.x && cx < q.x + q.width;
  if (!player.grounded) {
    const encima = busca((q) => enColumna(q) && player.y - (q.y + q.height) > -4 && player.y - (q.y + q.height) < 26);
    if (encima >= 0) return encima;
  }
  const delante = busca((q) => {
    const hueco = player.facing === 1 ? q.x - (player.x + player.width) : player.x - (q.x + q.width);
    return cy >= q.y && cy < q.y + q.height && hueco > -4 && hueco < 16;
  });
  if (delante >= 0 || !abajo || !player.grounded || Math.abs(player.vx) > 25) return delante;
  return busca((q) => enColumna(q) && Math.abs(q.y - pies) < 4);
}

/** Un paso. `pulsado`, recién pulsado; `mantiene`, lo sigue pulsando. Devuelve el bloque que se ha comido, o -1. */
export function avanzarRoer(player: Player, quesos: readonly Rect[], estado: EstadoRoer, pulsado: boolean, mantiene: boolean, delta: number): number {
  for (const miga of estado.migas) miga.vida -= delta;
  estado.migas = estado.migas.filter(({ vida }) => vida > 0);
  estado.espera = Math.max(0, estado.espera - delta);
  estado.ganas = pulsado ? PACIENCIA : Math.max(0, estado.ganas - delta);
  if (player.forma !== "raton" || estado.espera > 0 || (!mantiene && estado.ganas === 0)) return -1;
  const cual = alcance(player, quesos, estado, estado.ganas > 0);
  if (cual < 0) return -1;
  estado.comidos.add(cual);
  estado.espera = ENTRE_MORDISCOS;
  estado.ganas = 0;
  estado.migas.push({ x: quesos[cual].x + 24, y: quesos[cual].y + 24, vida: .5 });
  return cual;
}
