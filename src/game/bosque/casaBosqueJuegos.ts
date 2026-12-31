/** Lo que comparten los juegos de los animales del bosque: quién va y cómo llega. Sin React, para probarlo suelto. */
import { estadoDe } from "../casa/casa.ts";
import { animalesDe, type Andarin, type BosqueProgress, type IdAnimalBosque } from "./casaBosque.ts";

/** A lo que corren tras un juego (px de escena por segundo). */
export const VELOCIDAD_JUEGO = 260;

type Punto = { x: number; y: number };

/** Un paso corriendo hacia `meta`; `directo` (movimiento tranquilo) llega sin carrera. */
export function acercar(andarin: Andarin, meta: Punto, ms: number, directo: boolean): { andarin: Andarin; llega: boolean } {
  const dx = meta.x - andarin.x, dy = meta.y - andarin.y;
  const distancia = Math.hypot(dx, dy), avance = (VELOCIDAD_JUEGO * ms) / 1000;
  if (distancia <= avance || directo) return { andarin: { ...andarin, x: meta.x, y: meta.y, destino: null }, llega: true };
  return { andarin: { ...andarin, x: andarin.x + (dx / distancia) * avance, y: andarin.y + (dy / distancia) * avance, mira: dx > 0 ? 1 : -1, destino: { x: meta.x, y: meta.y } }, llega: false };
}

/** El más cercano a `x`; con empate, el primero. */
export function masCercano(ids: readonly IdAnimalBosque[], x: number, donde: (id: IdAnimalBosque) => { x: number }): IdAnimalBosque | null {
  if (!ids.length) return null;
  return ids.reduce((mejor, otro) => Math.abs(donde(otro).x - x) < Math.abs(donde(mejor).x - x) ? otro : mejor);
}

export const tieneGanas = (bosque: BosqueProgress, id: IdAnimalBosque) => estadoDe(animalesDe(bosque)[id]!.necesidades.jugar) !== "bien";

/** Quien tiene ganas de jugar (o, si no hay, el que sea) más cerca de `x`. */
export function quienVaAJugar(bosque: BosqueProgress, ids: readonly IdAnimalBosque[], x: number, donde: (id: IdAnimalBosque) => { x: number }): IdAnimalBosque | null {
  const conGanas = ids.filter((id) => tieneGanas(bosque, id));
  return masCercano(conGanas.length ? conGanas : ids, x, donde);
}
