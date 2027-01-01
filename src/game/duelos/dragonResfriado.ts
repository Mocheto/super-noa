/**
 * «El dragón resfriado», el guardián de la isla de la dragoncita (issue 795). Un dragón enorme tirita; Noa enciende las hogueras de alrededor y se calienta.
 * Antes de estornudar avisa: detrás de una roca no llega el viento. Si la pilla, la empuja y apaga una hoguera. No se pierde. Reglas puras.
 */
import type { Level, Platform, Rect } from "../comun/types";
import type { Player } from "../partida/gameState.ts";
import type { EstadoGlobos } from "../partida/globos.ts";

/** Segundos de calma antes de cada aviso, según las hogueras encendidas. */
const CALMA = [7, 6.5, 6, 5.5, 5];
export const AVISO = 3, ACHIS = 1.1, FIESTA = 2.4;
/** El reto: como mucho estos estornudos encima. */
export const PILLADAS_RETO = 1;

export type Fase = "calma" | "aviso" | "achis" | "fiesta" | "fin";
export type EstadoDragon = {
  practica: boolean; /** Hogueras que hacen falta. */ total: number;
  fase: Fase; reloj: number; estornudos: number; /** Al final no estornuda. */ amago: boolean; pillada: boolean; /** En el orden en que se encendieron. */ orden: number[];
};
export type SucesoDragon = "aviso" | "achis" | "amago" | "pillada" | "contento" | "gana";

export const crearDragon = (practica: boolean): EstadoDragon => ({ practica, total: practica ? 3 : hogueras.length, fase: "calma", reloj: 0, estornudos: 0, amago: false, pillada: false, orden: [] });

const ROCA = 372;
/** Detrás de las rocas: lo que queda más allá, por debajo de su borde. */
export const refugios: readonly Rect[] = [{ x: 0, y: ROCA, width: 262, height: 84 }, { x: 1178, y: ROCA, width: 262, height: 84 }];
export const aCubierto = (noa: Rect) => refugios.some((r) => noa.x + noa.width / 2 > r.x && noa.x + noa.width / 2 < r.x + r.width && noa.y + noa.height > r.y + 12);

/** Un paso, después de mover a Noa y las llamas. */
export function avanzarDragon(dragon: EstadoDragon, noa: Player, volcan: EstadoGlobos, delta: number): SucesoDragon | null {
  if (dragon.fase === "fin") return null;
  dragon.reloj += delta;
  const pasa = (fase: Fase) => { dragon.fase = fase; dragon.reloj = 0; };
  if (dragon.fase === "fiesta") { if (dragon.reloj < FIESTA) return null; pasa("fin"); return "gana"; }
  volcan.encendidos.forEach((desde, i) => { if (desde >= 0 && !dragon.orden.includes(i)) dragon.orden.push(i); });
  if (dragon.orden.length >= dragon.total) { pasa("fiesta"); return "contento"; }
  if (dragon.fase === "calma") {
    if (dragon.reloj < CALMA[dragon.orden.length] + (dragon.practica ? 1.5 : 0)) return null;
    // De vez en cuando se le pasan las ganas.
    dragon.amago = !dragon.practica && dragon.estornudos > 0 && dragon.estornudos % 3 === 2;
    dragon.estornudos += 1; dragon.pillada = false;
    pasa("aviso"); return "aviso";
  }
  if (dragon.fase === "aviso") {
    if (dragon.reloj < AVISO) return null;
    pasa(dragon.amago ? "calma" : "achis");
    return dragon.amago ? "amago" : "achis";
  }
  if (dragon.reloj >= ACHIS) { pasa("calma"); return null; }
  // El viento sopla desde el dragón hacia los lados.
  if (aCubierto(noa)) return null;
  noa.vx = noa.x + noa.width / 2 < 720 ? -340 : 340;
  if (dragon.pillada) return null;
  dragon.pillada = true;
  noa.vy = Math.min(noa.vy, -220);
  const apaga = dragon.practica ? undefined : dragon.orden.pop();
  if (apaga !== undefined) volcan.encendidos[apaga] = -1;
  return "pillada";
}

const roca = (x: number): Platform => ({ x, y: ROCA, width: 62, height: 84, kind: "volcano-wall" });
/** La de delante, la de detrás de cada roca, la del saliente y la de encima de su lomo. */
export const hogueras = [
  { x: 720, y: 400, pie: 456 }, { x: 110, y: 400, pie: 456 }, { x: 1330, y: 400, pie: 456 }, { x: 125, y: 150, pie: 212 }, { x: 720, y: 62, pie: 120 },
];
export const cuevaDelDragon: Level = {
  id: "D-3", world: 10, screen: 3, title: "", subtitle: "", theme: "dragon-volcano", width: 1440, start: { x: 420, y: 380 }, goalX: 9000,
  beats: { development: 300, twist: 600, finale: 900, twistKind: "shape" },
  platforms: [
    { x: 0, y: 456, width: 1440, height: 120, kind: "volcano-ground" }, roca(262), roca(1116),
    { x: 90, y: 212, width: 110, height: 24, kind: "volcano-ledge" }, { x: 650, y: 120, width: 140, height: 24, kind: "volcano-ledge" },
  ],
  enemies: [], items: [], rewardBlocks: [], checkpoints: [],
  isla: {
    id: "dragoncita", quesos: [], letreros: [], braseros: hogueras,
    globos: [{ x: 350, y: 448, hasta: { x: 350, y: 196 } }, { x: 1010, y: 448, hasta: { x: 850, y: 110 } }],
  },
};
