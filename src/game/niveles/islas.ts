/**
 * Las islas de transformaciones: qué forma toma Noa en cada una, qué pantalla de la campaña la abre (la primera en la que Noa
 * ya usa esa forma) y sus pantallas. La isla final no tiene forma propia: la abren los guardianes de las otras cuatro. Están en su propio mapa (`mapa/MapaIslas.tsx`), fuera de la campaña y de sus mundos.
 */
import type { IslaId } from "../comun/types";
import type { LevelStats } from "../progreso/progress.ts";
import type { FormaCaldero } from "../taller/taller.ts";
import { nivelesIslas } from "./nivelesIndice.ts";

export type IslaDeForma = { id: Exclude<IslaId, "final">; forma: FormaCaldero; abre: string; mundo: 6 | 10 | 11 | 12 };
export type IslaDeTodas = { id: "final"; forma?: undefined; abre: readonly string[]; mundo?: undefined };
export type Isla = IslaDeForma | IslaDeTodas;

export const islasDeForma: readonly IslaDeForma[] = [
  { id: "ratoncita", forma: "raton", abre: "6-1", mundo: 6 },
  { id: "dragoncita", forma: "dragona", abre: "10-1", mundo: 10 },
  { id: "abeja", forma: "abeja", abre: "11-1", mundo: 11 },
  { id: "pinguina", forma: "pinguina", abre: "12-1", mundo: 12 },
];
export const islaCatalog: readonly Isla[] = [...islasDeForma, { id: "final", abre: ["R-3", "D-3", "B-3", "H-3"] }];
const llega = ({ abre }: Isla, stats: LevelStats) => (typeof abre === "string" ? [abre] : abre).every((id) => stats[id]?.completed);

export const pantallasDeIsla = (id: IslaId) => nivelesIslas.filter(({ isla }) => isla?.id === id);

/** `pronto`: todavía no está hecha. `cerrada`: falta superar la pantalla que la abre. */
export function estadoDeIsla(isla: Isla, stats: LevelStats): "pronto" | "cerrada" | "abierta" | "hecha" {
  const suyas = pantallasDeIsla(isla.id);
  if (!suyas.length) return "pronto";
  if (!llega(isla, stats)) return "cerrada";
  return suyas.every(({ id }) => stats[id]?.completed) ? "hecha" : "abierta";
}

/** Una pantalla se abre con su isla y tras superar la anterior. */
export function pantallaDeIslaAbierta(id: string, stats: LevelStats): boolean {
  const isla = islaCatalog.find((otra) => pantallasDeIsla(otra.id).some((nivel) => nivel.id === id));
  if (!isla || !llega(isla, stats)) return false;
  const suyas = pantallasDeIsla(isla.id), puesto = suyas.findIndex((nivel) => nivel.id === id);
  return puesto === 0 || Boolean(stats[suyas[puesto - 1].id]?.completed);
}

/** La pantalla que sigue en la misma isla, o -1: su puesto en `nivelesIslas`. */
export function siguienteDeIsla(id: string): number {
  const puesto = nivelesIslas.findIndex((nivel) => nivel.id === id), siguiente = nivelesIslas[puesto + 1];
  return puesto >= 0 && siguiente?.isla?.id === nivelesIslas[puesto].isla?.id ? puesto + 1 : -1;
}

/** Hay alguna isla a la que ir: sale el botón ISLAS del mapa. */
export const hayIslaAbierta = (stats: LevelStats) => islaCatalog.some((isla) => ["abierta", "hecha"].includes(estadoDeIsla(isla, stats)));
