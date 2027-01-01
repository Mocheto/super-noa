/** La pingüina de su isla: se hunde al soltar, sube cada vez más deprisa al mantener el salto y sale disparada tan alto como hondo estaba. Reglas puras; `GameCanvas` las dibuja y las hace sonar. */
import type { MarIsla, Platform, Rect } from "../comun/types";
import { rectanglesOverlap } from "./gameplay.ts";
import type { Player } from "./gameState.ts";

/** Lo que acelera hacia arriba por segundo: casi la gravedad, y por eso sale más o menos tan alto como hondo cogió impulso. */
export const IMPULSO = 1500;
/** Lo más deprisa que sube. */
export const TOPE_SUBIDA = 1150;
const HUNDE = 260, FRENA = 1300, NADA = 300, VIRA = 1700;
/** El saltito con el que siempre se puede salir de un agujero, y hasta qué hondura vale. */
const BROTE = 480, SOMERO = 70;
/** A esta velocidad se rompe el hielo fino: desde abajo, con impulso; desde arriba, cayendo de más alto que un doble salto. */
export const ROMPE_SUBIENDO = 620, ROMPE_CAYENDO = 880;

export type EstadoMar = {
  /** Segundos desde que se rompió cada hielo fino, o -1. */ rotos: number[];
  dentro: boolean;
  /** El hielo fino que ha aguantado el golpe, y cuánto le queda diciéndolo. */ toc: { fino: number; queda: number };
  salpica: { x: number; y: number; fuerza: number; edad: number }[];
};
export type SucesoMar = "entra" | "sale" | "disparo" | "rompe" | "toc";

export const crearMar = (mar: MarIsla): EstadoMar => ({ rotos: mar.finos.map(() => mar.abiertos ? 99 : -1), dentro: false, toc: { fino: -1, queda: 0 }, salpica: [] });
/** Dónde está la superficie del agua en la que tiene medio cuerpo, o null si está fuera. */
export function superficieEn(mar: MarIsla, { x, y, width, height }: Rect): number | null {
  const cx = x + width / 2, medio = y + height * .6;
  if (!mar.lagos) return medio >= mar.y ? mar.y : null;
  return mar.lagos.find((lago) => cx >= lago.x && cx <= lago.x + lago.width && medio >= lago.y && medio <= lago.y + lago.height + 20)?.y ?? null;
}
export const bajoElAgua = (mar: MarIsla, noa: Rect) => superficieEn(mar, noa) !== null;
const enteros = (mar: MarIsla, estado: EstadoMar) => mar.finos.filter((_, i) => estado.rotos[i] < 0);
export const solidosDelMar = (mar: MarIsla, estado: EstadoMar): Platform[] => [...mar.hielos, ...mar.fondo, ...enteros(mar, estado)].map((rect): Platform => ({ ...rect, kind: "puzzle-block" }));

/** El hueco de la superficie que queda encima de `x`; los hielos finos no lo tapan. */
export function huecoEn(mar: MarIsla, x: number, ancho: number, agua = mar.y): { x: number; width: number } | null {
  let desde = 0, hasta = ancho;
  for (const r of [...mar.hielos, ...mar.fondo]) {
    if (r.y > agua || r.y + r.height < agua) continue;
    if (x >= r.x && x <= r.x + r.width) return null;
    if (r.x + r.width < x) desde = Math.max(desde, r.x + r.width); else hasta = Math.min(hasta, r.x);
  }
  return { x: desde, width: hasta - desde };
}

/** La velocidad de este paso bajo el agua. */
export function bucear(mar: MarIsla, player: Player, mando: { left: boolean; right: boolean; jump: boolean; pulsado: boolean }, ancho: number, delta: number) {
  const agua = superficieEn(mar, player) ?? mar.y, { left, right, jump, pulsado } = mando, lado = Number(right) - Number(left);
  const hacia = (v: number, meta: number, paso: number) => v + Math.max(-paso, Math.min(paso, meta - v));
  const lleva = mar.corrientes?.find((r) => rectanglesOverlap({ x: player.x + player.width / 2, y: player.y + player.height / 2, width: 1, height: 1 }, r))?.empuja ?? 0;
  player.vx = hacia(player.vx, lado * NADA + lleva, VIRA * delta);
  if (lado) player.facing = lado as 1 | -1;
  player.vy = jump ? Math.max(-TOPE_SUBIDA, player.vy - IMPULSO * (player.vy > 0 ? 3 : 1) * delta) : hacia(player.vy, HUNDE, FRENA * delta);
  const centro = player.x + player.width / 2;
  if (pulsado && player.y + player.height * .6 - agua < SOMERO) player.vy = Math.min(player.vy, -BROTE);
  // Al subir por un agujero se mete sola: no hay que afinar con el borde.
  const hueco = player.vy < -60 ? huecoEn(mar, centro, ancho, agua) : null;
  if (hueco && hueco.width < 260) {
    const a = Math.max(hueco.x + 3, Math.min(hueco.x + hueco.width - player.width - 3, player.x)), paso = 420 * delta;
    player.x += Math.max(-paso, Math.min(paso, a - player.x));
  }
  player.grounded = false; player.coyote = 0; player.jumpBuffer = 0; player.jumpsUsed = 2; player.springLaunch = true;
}

/** Antes de mover a Noa: si va a chocar deprisa con un hielo fino, lo rompe y no la frena. */
export function romperHielo(mar: MarIsla, estado: EstadoMar, player: Player, delta: number): SucesoMar[] {
  const sucesos: SucesoMar[] = [], arriba = player.vy < 0, paso = Math.abs(player.vy) * delta * 2 + 4;
  const barrido = { y: player.y - (arriba ? paso : 0), alto: player.height + paso };
  mar.finos.forEach((fino, i) => {
    if (estado.rotos[i] >= 0 || player.x + player.width <= fino.x || player.x >= fino.x + fino.width || barrido.y >= fino.y + fino.height || barrido.y + barrido.alto <= fino.y) return;
    if (arriba ? player.y < fino.y + fino.height - 10 : player.y + player.height > fino.y + 10) return;
    if (arriba ? -player.vy >= ROMPE_SUBIENDO : player.vy >= ROMPE_CAYENDO) { estado.rotos[i] = 0; sucesos.push("rompe"); }
    else if (Math.abs(player.vy) > (arriba ? 120 : 420) && estado.toc.queda <= 0) { estado.toc = { fino: i, queda: 1.6 }; sucesos.push("toc"); }
  });
  return sucesos;
}

/** Después de moverla. */
export function avanzarMar(mar: MarIsla, estado: EstadoMar, player: Player, delta: number): SucesoMar[] {
  estado.rotos = estado.rotos.map((desde) => desde < 0 ? desde : desde + delta);
  estado.toc.queda = Math.max(0, estado.toc.queda - delta);
  for (const gota of estado.salpica) gota.edad += delta;
  estado.salpica = estado.salpica.filter(({ edad }) => edad < .8);
  const dentro = bajoElAgua(mar, player);
  if (dentro === estado.dentro) return [];
  estado.dentro = dentro;
  const y = mar.lagos?.find((lago) => player.x + player.width / 2 >= lago.x && player.x + player.width / 2 <= lago.x + lago.width && Math.abs(player.y + player.height / 2 - lago.y) < 80)?.y ?? mar.y;
  const fuerza = Math.abs(player.vy);
  if (fuerza > 150) estado.salpica.push({ x: player.x + player.width / 2, y, fuerza, edad: 0 });
  return [dentro ? "entra" : fuerza > 650 ? "disparo" : "sale"];
}
