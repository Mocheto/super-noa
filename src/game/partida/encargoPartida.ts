/**
 * Lo que ha perdido un amigo, dentro de la partida: cuándo se enseña la pista y cuándo se encuentra. Cuentas puras; lo
 * pinta `encargoRendering.ts`. Encontrarlo basta: no hace falta llegar a la bandera.
 */
export type EncargoEnPartida = { id: string; x: number; y: number };
export type EstadoEncargo = EncargoEnPartida & { hallado: boolean; buscando: number; flecha: number };

/** Desde cuánto se acuerda de lo que busca, y desde cuánto se señala con una flecha. */
export const LEJOS = 900;
export const CERCA = 420;
export const LADO_ENCARGO = 60;
/** Si tarda, la flecha sale sola un rato; también al llegar a la bandera sin ello. */
const TARDA_SEGUNDOS = 45;
const FLECHA_SEGUNDOS = 6;
const ANTES_DE_META = 420;

export const crearEncargo = (encargo: EncargoEnPartida): EstadoEncargo => ({ ...encargo, hallado: false, buscando: 0, flecha: 0 });

type Cuerpo = { x: number; y: number; width: number; height: number };
const distancia = (estado: EstadoEncargo, noa: Cuerpo) =>
  Math.hypot(estado.x - noa.x - noa.width / 2, estado.y - LADO_ENCARGO / 2 - noa.y - noa.height / 2);

/** Avanza un paso y dice si lo acaba de encontrar. */
export function avanzarEncargo(estado: EstadoEncargo, noa: Cuerpo, metaX: number, delta: number): boolean {
  if (estado.hallado) return false;
  const medio = LADO_ENCARGO / 2;
  if (noa.x < estado.x + medio && noa.x + noa.width > estado.x - medio && noa.y < estado.y && noa.y + noa.height > estado.y - LADO_ENCARGO) {
    estado.hallado = true;
    return true;
  }
  estado.flecha = Math.max(0, estado.flecha - delta);
  estado.buscando += delta;
  if (estado.buscando > TARDA_SEGUNDOS) { estado.buscando = TARDA_SEGUNDOS / 2; estado.flecha = FLECHA_SEGUNDOS; }
  if (metaX - noa.x < ANTES_DE_META) estado.flecha = Math.max(estado.flecha, 1);
  return false;
}

/** El bocadillo sobre Noa: nada, el recuerdo tenue o, cerca, el objeto con la flecha hacia él. */
export function pistaDelEncargo(estado: EstadoEncargo, noa: Cuerpo): "nada" | "piensa" | "apunta" {
  if (estado.hallado) return "nada";
  const lejos = distancia(estado, noa);
  return estado.flecha > 0 || lejos < CERCA ? "apunta" : lejos < LEJOS ? "piensa" : "nada";
}
