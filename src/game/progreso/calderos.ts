/**
 * Las pantallas de la campaña con transformación, para el mapa: qué caldero lleva cada una y si Noa ya la ha superado
 * transformada. Solo datos y reglas; los tramos están en `niveles/transformaciones.ts`.
 */
import type { FormaCaldero } from "../taller/taller.ts";

export const CALDEROS: Readonly<Record<string, FormaCaldero>> = { "6-1": "raton", "10-1": "dragona", "11-1": "abeja", "12-1": "pinguina" };

export const pantallaConCaldero = (id: string) => Object.hasOwn(CALDEROS, id);

/** Campo opcional `transformadas` del progreso: las superadas con su transformación, no las de antes de que la tuvieran. */
export function normalizeTransformadas(raw: unknown): string[] | undefined {
  const ids = Array.isArray(raw) ? [...new Set(raw.filter((id): id is string => typeof id === "string" && pantallaConCaldero(id)))] : [];
  return ids.length ? ids : undefined;
}

export type Caldero = { forma: FormaCaldero; /** Aún no la ha superado transformada. */ burbujea: boolean };

/** El caldero de una pantalla, o `null` si no tiene o todavía no se puede jugar. */
export const calderoDe = (id: string, abierta: boolean, transformadas: readonly string[] = []): Caldero | null =>
  abierta && pantallaConCaldero(id) ? { forma: CALDEROS[id], burbujea: !transformadas.includes(id) } : null;
