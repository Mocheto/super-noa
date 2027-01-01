/**
 * BOCETO (#785): «Pilla a la rata en el queso». La Rata Reina se mete en un trozo del queso gigante; Noa lo roe y la pilla. Según la
 * captura está quieta, se escapa cuando Noa se acerca o solo asoma a ratos. Lo roído vuelve a crecer: nunca se queda sin camino. Reglas puras.
 */
import type { Rect } from "../comun/types";
import type { EstadoRoer } from "./roer.ts";

type Parte = { donde: "arriba" | "suelo"; huidas: number; asoma: boolean; erizo: number };
/** Cinco capturas. `erizo` es su velocidad por el pasillo; 0, aún no ha salido. */
export const PARTES: readonly Parte[] = [
  { donde: "arriba", huidas: 0, asoma: false, erizo: 0 },
  { donde: "arriba", huidas: 1, asoma: false, erizo: 0 },
  { donde: "suelo", huidas: 0, asoma: false, erizo: 125 },
  { donde: "arriba", huidas: 2, asoma: true, erizo: 125 },
  { donde: "suelo", huidas: 1, asoma: true, erizo: 155 },
];
/** Segundos que tarda en crecer lo roído, en cambiar de sitio y en volver a esconderse tras una captura; y a qué distancia se escapa. */
const CRECE = 9, VIAJE = 1.1, FESTEJO = 1.7, CERCA = 125;

export type EstadoRata = {
  pillada: number; huidas: number; celda: number; desde: number; viaje: number; festejo: number; reloj: number; golpes: number; roidos: Map<number, number>;
};
export type SucesoRata = "pillada" | "huye" | "llega" | "gana";

const centro = (r: Rect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
const lejos = (a: Rect, b: Rect) => { const p = centro(a), q = centro(b); return Math.hypot(p.x - q.x, p.y - q.y); };
export const esSuelo = (q: Rect) => q.y >= 456;
export const parteDe = (rata: EstadoRata) => PARTES[Math.min(rata.pillada, PARTES.length - 1)];
export const crearRata = (celda: number): EstadoRata => ({ pillada: 0, huidas: 0, celda, desde: celda, viaje: 0, festejo: 0, reloj: 0, golpes: 0, roidos: new Map() });
/** De 0 (en `desde`) a 1 (en `celda`). */
export const avanceViaje = (rata: EstadoRata) => 1 - rata.viaje / VIAJE;
/** Si se le ve la cara; si no, solo tiembla su trozo de queso. */
export const seAsoma = (rata: EstadoRata) => !parteDe(rata).asoma || rata.reloj % 3 < 1.3;

function esconder(rata: EstadoRata, noa: Rect, quesos: readonly Rect[], escondites: readonly number[], azar: () => number) {
  const suelo = parteDe(rata).donde === "suelo";
  const orden = escondites.filter((i) => i !== rata.celda && esSuelo(quesos[i]) === suelo).sort((a, b) => lejos(noa, quesos[b]) - lejos(noa, quesos[a]));
  const buenos = orden.filter((i) => lejos(noa, quesos[i]) > 260), lista = buenos.length ? buenos : orden.slice(0, 1);
  rata.desde = rata.celda;
  rata.celda = lista[Math.min(lista.length - 1, Math.floor(azar() * lista.length))];
  rata.viaje = VIAJE;
}

/** Un paso. `comido`, el bloque que Noa acaba de roer, o -1. */
export function avanzarRata(rata: EstadoRata, noa: Rect, quesos: readonly Rect[], escondites: readonly number[], roer: EstadoRoer, comido: number, delta: number, azar = Math.random): SucesoRata | null {
  rata.reloj += delta;
  if (comido >= 0) rata.roidos.set(comido, rata.reloj);
  for (const [i, hora] of rata.roidos) {
    const q = quesos[i], tapa = noa.x < q.x + q.width + 6 && noa.x + noa.width > q.x - 6 && noa.y < q.y + q.height + 6 && noa.y + noa.height > q.y - 6;
    if (!tapa && (rata.reloj - hora > CRECE || (i === rata.celda && rata.viaje > 0))) { rata.roidos.delete(i); roer.comidos.delete(i); }
  }
  if (rata.festejo > 0) {
    rata.festejo = Math.max(0, rata.festejo - delta);
    if (rata.festejo > 0) return null;
    if (rata.pillada >= PARTES.length) return "gana";
    rata.huidas = 0;
    esconder(rata, noa, quesos, escondites, azar);
    return "huye";
  }
  if (rata.pillada >= PARTES.length) return null;
  if (rata.viaje > 0) {
    rata.viaje = Math.max(0, rata.viaje - delta);
    return rata.viaje === 0 ? "llega" : null;
  }
  if (roer.comidos.has(rata.celda)) { rata.pillada += 1; rata.festejo = FESTEJO; return "pillada"; }
  if (rata.huidas < parteDe(rata).huidas && lejos(noa, quesos[rata.celda]) < CERCA) {
    rata.huidas += 1;
    esconder(rata, noa, quesos, escondites, azar);
    return "huye";
  }
  return null;
}
