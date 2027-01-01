/** La dragoncita de su isla: calienta globos con su llama, que suben por su camino, y al enfriarse vuelven despacio. Reglas puras; `GameCanvas` las dibuja y las hace sonar. */
import type { BraseroIsla, GloboIsla, Platform, Rect } from "../comun/types";
import type { Player } from "./gameState.ts";
import { rectanglesOverlap } from "./gameplay.ts";
import { cajaDeLlama, esPared, type Llama } from "./transformacion.ts";

/** La cesta del globo, donde se pisa; la tela queda por encima. */
export const CESTA = 96, TELA = 150;
/** Segundos que vuela una llama: llega a la otra orilla, no más allá. */
const VUELO = 1.6;
/** Segundos de calor de cada llama y los que guarda como mucho; y cuánto sube y baja por segundo. */
const SOPLO = 1.1, CALOR_MAXIMO = 2.6, SUBE = 130, BAJA = 62;

export type Globo = { /** De 0, frío y en su sitio, a 1, al final de su camino. */ p: number; calor: number; x: number; y: number };
export type EstadoGlobos = { globos: Globo[]; encendidos: number[]; llamas: Llama[] };
export type SucesoGlobos = "sube" | "brasero" | "globo";

export const crearGlobos = (globos: readonly GloboIsla[], braseros: readonly BraseroIsla[]): EstadoGlobos =>
  ({ globos: globos.map(({ x, y }) => ({ p: 0, calor: 0, x, y })), encendidos: braseros.map(() => -1), llamas: [] });

/** En qué globo está de pie, o -1. */
export const globoDe = (player: Player, estado: EstadoGlobos) => player.grounded
  ? estado.globos.findIndex(({ x, y }) => player.x + player.width > x && player.x < x + CESTA && Math.abs(player.y + player.height - y) < 3) : -1;

/** Lo que calienta una llama que llega de lejos: la tela y la cesta. */
const cajaDelGlobo = ({ x, y }: Globo): Rect => ({ x: x + 6, y: y - TELA - 40, width: CESTA - 12, height: TELA + 76 });

/** Mueve los globos, con Noa encima si va en uno. Antes de mover a Noa. */
export function moverGlobos(caminos: readonly GloboIsla[], estado: EstadoGlobos, player: Player, delta: number) {
  const montada = globoDe(player, estado);
  estado.globos.forEach((globo, i) => {
    const { x, y, hasta } = caminos[i], largo = Math.hypot(hasta.x - x, hasta.y - y);
    const antes = { x: globo.x, y: globo.y };
    globo.p = Math.max(0, Math.min(1, globo.p + (globo.calor > 0 ? SUBE : -(caminos[i].baja ?? BAJA)) * delta / largo));
    globo.calor = Math.max(0, globo.calor - delta);
    globo.x = x + (hasta.x - x) * globo.p;
    globo.y = y + (hasta.y - y) * globo.p;
    if (montada === i) { player.x += globo.x - antes.x; player.y += globo.y - antes.y; }
  });
}

/** Las cestas y las rejas de los braseros apagados. */
export const solidosDelVolcan = (braseros: readonly BraseroIsla[], estado: EstadoGlobos): Platform[] => [
  ...estado.globos.map(({ x, y }): Platform => ({ x, y, width: CESTA, height: 20, kind: "volcano-ledge" })),
  ...braseros.flatMap(({ reja }, i): Platform[] => reja && estado.encendidos[i] < 0 ? [{ ...reja, kind: "puzzle-block" }] : []),
];

/** Sopla hacia delante; si va en un globo, además lo calienta. */
export function soplarEnElVolcan(estado: EstadoGlobos, player: Player): SucesoGlobos | null {
  estado.llamas.push({ x: player.x + player.width / 2, y: player.y + 22, v: player.facing * 430, vida: VUELO });
  const globo = estado.globos[globoDe(player, estado)];
  if (!globo) return null;
  const frio = globo.calor === 0;
  globo.calor = Math.min(CALOR_MAXIMO, globo.calor + SOPLO);
  return frio ? "sube" : null;
}

/** Las llamas: encienden braseros, calientan los globos del aro dorado en los que no va Noa y se apagan en las paredes. */
export function avanzarLlamas(caminos: readonly GloboIsla[], braseros: readonly BraseroIsla[], estado: EstadoGlobos, player: Player, solidos: readonly Platform[], delta: number): SucesoGlobos[] {
  const sucesos: SucesoGlobos[] = [], suyo = globoDe(player, estado);
  estado.encendidos = estado.encendidos.map((desde) => desde < 0 ? desde : desde + delta);
  for (const llama of estado.llamas) {
    llama.x += llama.v * delta;
    llama.vida -= delta;
    const caja = cajaDeLlama(llama);
    braseros.forEach(({ x, y }, i) => {
      if (llama.vida <= 0 || estado.encendidos[i] >= 0 || Math.abs(llama.x - x) > 24 || Math.abs(llama.y - y) > 74) return;
      llama.vida = 0;
      estado.encendidos[i] = 0;
      sucesos.push("brasero");
    });
    estado.globos.forEach((globo, i) => {
      if (llama.vida <= 0 || i === suyo || !caminos[i].lejos || !rectanglesOverlap(caja, cajaDelGlobo(globo))) return;
      llama.vida = 0;
      if (globo.calor === 0) sucesos.push("globo");
      globo.calor = Math.min(CALOR_MAXIMO, globo.calor + SOPLO);
    });
    if (solidos.some((solido) => esPared(solido) && rectanglesOverlap(caja, solido))) llama.vida = 0;
  }
  estado.llamas = estado.llamas.filter(({ vida }) => vida > 0);
  return sucesos;
}
