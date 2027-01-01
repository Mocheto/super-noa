/** La isla final: Noa cambia de animal cuando quiere. Aquí, el cambio, lo que flotan las que no bucean y las pistas. Reglas puras; `GameCanvas` las dibuja y las hace sonar. */
import type { MarIsla, Platform, PistaForma } from "../comun/types";
import type { FormaCaldero } from "../taller/taller.ts";
import { superficieEn } from "./bucear.ts";
import type { Player } from "./gameState.ts";
import { medir } from "./transformacion.ts";

/** En el orden de los botones y de las teclas 1 a 4. */
export const FORMAS: readonly FormaCaldero[] = ["raton", "dragona", "abeja", "pinguina"];
const TAMANO: Record<FormaCaldero, readonly [number, number]> = { raton: [28, 26], dragona: [42, 58], abeja: [42, 58], pinguina: [42, 58] };
/** Lo que tarda en salir la pista de un reto que no la enseña de entrada. */
const PACIENCIA = 9;

/** Dice si ha cambiado: donde solo cabe la ratoncita no puede ser otra. */
export function cambiarForma(player: Player, forma: FormaCaldero, solidos: readonly Platform[]): boolean {
  if (player.forma === forma || !medir(player, TAMANO[forma], solidos)) return false;
  player.forma = forma;
  // Quien ya ha salido disparada o va por el segundo salto no gana otro por cambiar.
  player.springLaunch = false;
  return true;
}

/** Las que no bucean flotan: suben solas y desde la superficie pueden saltar. Antes de `resolverSalto`. */
export function flotar(mar: MarIsla, player: Player, delta: number) {
  const agua = superficieEn(mar, player);
  if (agua === null) return;
  const hondo = player.y + player.height * .6 - agua, meta = hondo > 16 ? -260 : -40;
  player.vy += Math.max(-2200 * delta, Math.min(2200 * delta, meta - player.vy));
  player.springLaunch = false;
  if (hondo < 34) { player.coyote = .12; player.jumpsUsed = 0; }
}

/** La pista que toca, si ahora es otro animal: las que tienen `tarda` esperan a que le haga falta. */
export function pistaVisible(pistas: readonly PistaForma[], esperas: number[], player: Player, delta: number): number {
  const x = player.x + player.width / 2, y = player.y + player.height;
  const i = pistas.findIndex((p) => x >= p.desde && x < p.hasta && y >= (p.arriba ?? -Infinity) && y <= (p.abajo ?? Infinity));
  if (i < 0 || pistas[i].forma === player.forma) return -1;
  esperas[i] += delta;
  return !pistas[i].tarda || esperas[i] > PACIENCIA ? i : -1;
}
