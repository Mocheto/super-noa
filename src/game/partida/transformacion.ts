/**
 * Tramo con transformación en una pantalla de la campaña (mapa «Transformaciones en los mundos actuales»): el caldero
 * cambia a Noa, con su forma resuelve lo que corta el paso y el arco la devuelve a ser ella. Lo resuelto se queda hecho
 * aunque pierda una vida. Reglas puras; `GameCanvas` las hace sonar.
 */
import type { Platform, Rect, TramoTransformacion } from "../comun/types";
import type { FormaCaldero } from "../taller/taller.ts";
import { rectanglesOverlap } from "./gameplay.ts";
import type { Player } from "./gameState.ts";

export type Llama = { x: number; y: number; v: number; vida: number };
export type EstadoTransformacion = {
  /** Segundos desde que se abrió la puerta. */
  abierta: number | null;
  encendidas: boolean[];
  /** Lleva el polen, o ya lo ha dado. */
  polen: boolean;
  llamas: Llama[];
  bloque: (Rect & { vx: number; vy: number; fase: "quieto" | "resbala" | "cae" | "flota" }) | null;
};
export type SucesoTransformacion = "forma" | "boton" | "antorcha" | "polen" | "flor" | "hielo" | "flota" | "noa";
export type MandosForma = { izquierda: boolean; derecha: boolean };

const NOA = [42, 58] as const;
const TAMANOS: Record<FormaCaldero, readonly [number, number]> = { raton: [28, 26], abeja: NOA, dragona: NOA, pinguina: NOA };
/** La pingüina tumbada: cabe por los túneles por los que de pie no. */
const TUMBADA = [54, 34] as const;
/** Lo que baja la abeja por segundo con el salto pulsado. */
export const PLANEAR = 50;
/** Segundos que vuela una llama. */
export const VIDA_LLAMA = 2.2;
const VELOCIDAD_LLAMA = 430, VELOCIDAD_BLOQUE = 320;

export const crearTransformacion = (tramo: TramoTransformacion): EstadoTransformacion => ({
  abierta: null, encendidas: (tramo.antorchas ?? []).map(() => false), polen: false, llamas: [],
  bloque: tramo.bloque ? { x: tramo.bloque.x, y: tramo.bloque.y, width: tramo.bloque.width, height: tramo.bloque.height, vx: 0, vy: 0, fase: "quieto" } : null,
});

export const esPared = ({ kind }: Platform) => Boolean(kind?.endsWith("wall")) || kind === "puzzle-block";

/** Cambia de tamaño sin mover los pies; si choca con una pared, se aparta lo justo y, si ni así cabe, se queda como está. */
export function medir(player: Player, [width, height]: readonly [number, number], solidos: readonly Platform[]): boolean {
  const centrada = { x: player.x + (player.width - width) / 2, y: player.y + player.height - height, width, height };
  const sobra = Math.abs(width - player.width) / 2;
  const nueva = [0, -sobra, sobra].map((aparta) => ({ ...centrada, x: centrada.x + aparta }))
    .find((rect) => !solidos.some((solido) => esPared(solido) && rectanglesOverlap(rect, solido)));
  if (!nueva) return false;
  Object.assign(player, nueva);
  return true;
}

export function volverANoa(player: Player): boolean {
  if (!player.forma) return false;
  player.forma = undefined;
  player.tumbada = false;
  medir(player, NOA, []);
  return true;
}

/** Lo que hay de más en la pantalla según lo resuelto: la puerta cerrada, las piedras encendidas y el bloque de hielo. */
export function solidosDelTramo(tramo: TramoTransformacion, estado: EstadoTransformacion): Platform[] {
  return [
    ...(tramo.puerta && estado.abierta === null ? [{ ...tramo.puerta, kind: "puzzle-block" as const }] : []),
    ...(tramo.antorchas ?? []).filter((_, i) => estado.encendidas[i]).map(({ piedra }) => piedra),
    ...(estado.bloque ? [{ x: estado.bloque.x, y: estado.bloque.y, width: estado.bloque.width, height: estado.bloque.height, kind: "puzzle-block" as const }] : []),
  ];
}

/** La abeja, con el salto pulsado, baja despacio. Se llama después de la gravedad. */
export function planear(player: Player, salto: boolean, baja = PLANEAR) {
  if (player.forma === "abeja" && salto && player.vy > baja) player.vy = baja;
}

/** La dragoncita sopla una llama recta hacia donde mira. */
export function soplar(estado: EstadoTransformacion, player: Player) {
  estado.llamas.push({ x: player.x + player.width / 2, y: player.y + 22, v: player.facing * VELOCIDAD_LLAMA, vida: VIDA_LLAMA });
}

export const cajaDeLlama = ({ x, y }: Llama): Rect => ({ x: x - 12, y: y - 12, width: 24, height: 24 });

function avanzarBloque(tramo: TramoTransformacion, estado: EstadoTransformacion, delta: number): SucesoTransformacion[] {
  const { bloque } = estado, datos = tramo.bloque;
  if (!bloque || !datos || bloque.fase === "quieto" || bloque.fase === "flota") return [];
  bloque.x = Math.min(datos.flota.x, bloque.x + bloque.vx * delta);
  if (bloque.fase === "resbala" && bloque.x >= datos.orilla) bloque.fase = "cae";
  if (bloque.fase !== "cae") return [];
  bloque.vy += 1400 * delta;
  bloque.y = Math.min(datos.flota.y, bloque.y + bloque.vy * delta);
  if (bloque.y < datos.flota.y || bloque.x < datos.flota.x) return [];
  bloque.fase = "flota";
  return ["flota"];
}

/** Un paso, después de mover a Noa. `solidos`: las paredes de la pantalla y las del tramo. */
export function avanzarTransformacion(
  tramo: TramoTransformacion, estado: EstadoTransformacion, player: Player, mandos: MandosForma, solidos: readonly Platform[], delta: number,
): SucesoTransformacion[] {
  const sucesos: SucesoTransformacion[] = [];
  const centro = player.x + player.width / 2, pies = player.y + player.height;
  const { caldero, boton, polen, flor, antorchas = [] } = tramo;
  if (estado.abierta !== null) estado.abierta += delta;
  if (!player.forma && Math.abs(centro - caldero.x) < 34 && pies > caldero.y - 60 && pies < caldero.y + 4) {
    player.forma = tramo.forma;
    medir(player, TAMANOS[tramo.forma], solidos);
    sucesos.push("forma");
  }

  if (player.forma === "pinguina") {
    // Se tumba sola al andar y se levanta al parar, si cabe.
    const anda = player.grounded && (mandos.izquierda !== mandos.derecha || Math.abs(player.vx) > 40);
    if (anda && !player.tumbada) player.tumbada = medir(player, TUMBADA, solidos);
    else if (!anda && player.tumbada && medir(player, TAMANOS.pinguina, solidos)) player.tumbada = false;
    const { bloque } = estado;
    if (bloque?.fase === "quieto" && mandos.derecha && !mandos.izquierda && pies > bloque.y + 8 && player.y < bloque.y + bloque.height
      && Math.abs(player.x + player.width - bloque.x) < 4) {
      bloque.fase = "resbala"; bloque.vx = VELOCIDAD_BLOQUE;
      sucesos.push("hielo");
    }
  }
  sucesos.push(...avanzarBloque(tramo, estado, delta));

  if (boton && estado.abierta === null && player.grounded && Math.abs(centro - boton.x) < 26 && Math.abs(pies - boton.y) < 3) {
    estado.abierta = 0;
    sucesos.push("boton");
  }
  if (polen && !estado.polen && player.forma === "abeja" && Math.abs(centro - polen.x) < 50 && Math.abs(player.y + player.height / 2 - polen.y) < 70) {
    estado.polen = true;
    sucesos.push("polen");
  }
  if (flor && estado.polen && estado.abierta === null && Math.abs(centro - flor.x) < 60 && pies > flor.y - 190) {
    estado.abierta = 0;
    sucesos.push("flor");
  }

  for (const llama of estado.llamas) {
    llama.x += llama.v * delta;
    llama.vida -= delta;
    if (solidos.some((solido) => esPared(solido) && rectanglesOverlap(cajaDeLlama(llama), solido))) llama.vida = 0;
    antorchas.forEach((antorcha, i) => {
      if (llama.vida <= 0 || estado.encendidas[i] || Math.abs(llama.x - antorcha.x) > 24 || Math.abs(llama.y - antorcha.y) > 50) return;
      llama.vida = 0;
      estado.encendidas[i] = true;
      sucesos.push("antorcha");
    });
  }
  estado.llamas = estado.llamas.filter(({ vida }) => vida > 0);

  const medio = player.x + player.width / 2;
  if (player.forma && (medio > tramo.arco.x || medio < tramo.desde) && volverANoa(player)) sucesos.push("noa");
  return sucesos;
}
