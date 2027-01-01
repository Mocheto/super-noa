/** La ratoncita de su isla: lo es siempre y, con el botón de la lana, roe los bloques de queso. Reglas puras; `GameCanvas` las dibuja y las hace sonar. */
import type { Platform, Rect } from "../comun/types";
import type { Player } from "./gameState.ts";
import { medir } from "./transformacion.ts";

/** Segundos entre mordiscos con el botón pulsado, y lo que dura una pulsación que aún no alcanza nada. */
const ENTRE_MORDISCOS = .2, PACIENCIA = .25;

export type EstadoRoer = { comidos: Set<number>; espera: number; ganas: number; migas: { x: number; y: number; vida: number }[] };
export const crearRoer = (): EstadoRoer => ({ comidos: new Set(), espera: 0, ganas: 0, migas: [] });

/** Los enemigos anchos de la isla son erizos gigantes: no se pisan y no caben por los huecos; los demás, hormigas. */
export const esErizo = ({ width }: Pick<Rect, "width">) => width > 100;

export const quesosEnteros = (quesos: readonly Rect[], estado: EstadoRoer): Platform[] =>
  quesos.filter((_, i) => !estado.comidos.has(i)).map((queso) => ({ ...queso, kind: "cheese-wall" as const }));

/** En la isla es ratoncita de principio a fin, también al reaparecer. */
export function hacerRatoncita(player: Player) {
  player.forma = "raton";
  medir(player, [28, 26], []);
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
  if (delante >= 0 || !abajo || !player.grounded || Math.abs(player.vx) > 70) return delante;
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
