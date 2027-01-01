/**
 * «Pilla a la rata en el queso», el duelo de la Rata Reina (issues 785 y 788). Se mete en un trozo del queso gigante; Noa, ratoncita, lo roe y la pilla.
 * Según la captura está quieta, se escapa cuando Noa se acerca o solo asoma a ratos. Lo roído vuelve a crecer: nunca se queda sin camino. No se pierde. Reglas puras.
 */
import type { Level, Platform, Rect } from "../comun/types";
import type { EstadoRoer } from "../partida/roer.ts";

export type Parte = { donde: "arriba" | "suelo"; huidas: number; asoma: boolean; erizo: number };
/** Las cinco capturas del duelo. `erizo` es su velocidad por el pasillo; 0, aún no ha salido. */
export const PARTES: readonly Parte[] = [
  { donde: "arriba", huidas: 0, asoma: false, erizo: 0 },
  { donde: "arriba", huidas: 1, asoma: false, erizo: 0 },
  { donde: "suelo", huidas: 0, asoma: false, erizo: 125 },
  { donde: "arriba", huidas: 2, asoma: true, erizo: 125 },
  { donde: "suelo", huidas: 1, asoma: true, erizo: 155 },
];
/** Para practicar: quieta, con una huida y con el erizo por el pasillo. */
export const PRACTICA: readonly Parte[] = PARTES.slice(0, 3);
/** El reto: como mucho estos empujones del erizo. */
export const EMPUJONES_RETO = 2;
/** Segundos que tarda en crecer lo roído, en cambiar de sitio y en volver a esconderse tras una captura; y a qué distancia se escapa. */
const CRECE = 9, VIAJE = 1.1, FESTEJO = 1.7, CERCA = 125;

export type EstadoRata = {
  partes: readonly Parte[];
  pillada: number; huidas: number; celda: number; desde: number; viaje: number; festejo: number; reloj: number; roidos: Map<number, number>;
};
export type SucesoRata = "pillada" | "huye" | "llega" | "gana";

const centro = (r: Rect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
const lejos = (a: Rect, b: Rect) => { const p = centro(a), q = centro(b); return Math.hypot(p.x - q.x, p.y - q.y); };
export const ganada = (rata: EstadoRata) => rata.pillada >= rata.partes.length;
export const esSuelo = (q: Rect) => q.y >= 456;
export const parteDe = (rata: EstadoRata) => rata.partes[Math.min(rata.pillada, rata.partes.length - 1)];
export const crearRata = (celda: number, partes = PARTES): EstadoRata => ({ partes, pillada: 0, huidas: 0, celda, desde: celda, viaje: 0, festejo: 0, reloj: 0, roidos: new Map() });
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
    if (rata.pillada >= rata.partes.length) return "gana";
    rata.huidas = 0;
    esconder(rata, noa, quesos, escondites, azar);
    return "huye";
  }
  if (rata.pillada >= rata.partes.length) return null;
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

/** El erizo del pasillo: entra por el lado en que no está Noa y, mientras se celebra una captura, se va. */
export function llevarErizo(rata: EstadoRata, erizo: { x: number; vx: number; width: number; minX: number; maxX: number; active: boolean }, noaX: number) {
  const velocidad = parteDe(rata).erizo;
  if (!velocidad || rata.festejo > 0 || ganada(rata)) { erizo.active = false; return; }
  if (!erizo.active) {
    const porLaDerecha = noaX < 480;
    erizo.active = true;
    erizo.x = porLaDerecha ? erizo.maxX - erizo.width : erizo.minX;
    erizo.vx = porLaDerecha ? -1 : 1;
  }
  erizo.vx = Math.sign(erizo.vx) * velocidad;
}

/** El queso gigante: dos escaleras de cucharas, el queso con sus escondites y el pasillo del erizo. */
const L = 48;
const quesos: Rect[] = [], galletas: Platform[] = [];
/** Los trozos de queso donde se mete, por su puesto en `quesos`. */
export const escondites: number[] = [];
// Q queso, E escondite, G galleta. Cada fila empieza en x 144; la última es el suelo del pasillo.
const filas: [number, string][] = [
  [72, "QQQQQQQEQQQQQQ"],
  [120, "QQEQQQQQQQEQQQ"],
  [168, "QQQQQGGQQQQQQQ"],
  [216, "QQQQQQQQQQQEQQ"],
  [264, "QEQQQQQEQQQQQQ"],
  [456, "GQEGGGQEGGGEQG"],
];
for (const [y, fila] of filas) [...fila].forEach((letra, c) => {
  const celda = { x: 144 + c * L, y, width: L, height: L };
  if (letra === "G") { galletas.push({ ...celda, kind: "castle-wall" }); return; }
  if (letra === "E") escondites.push(quesos.length);
  quesos.push(celda);
});
const cuchara = (x: number, y: number): Platform => ({ x, y, width: 92, height: 20, kind: "castle-ledge" });
const escalera = (a: number, b: number) => [cuchara(a, 360), cuchara(b, 264), cuchara(a, 168), cuchara(b, 72)];

export const quesoDeLaReina: Level = {
  id: "R-3", world: 6, screen: 3, title: "", subtitle: "", theme: "haunted-castle", width: 960, start: { x: 60, y: 400 }, goalX: 9000,
  beats: { development: 300, twist: 500, finale: 700, twistKind: "shape" },
  platforms: [
    { x: 0, y: 504, width: 960, height: 72, kind: "castle-ground" }, { x: 0, y: 456, width: 144, height: 48, kind: "castle-wall" }, { x: 816, y: 456, width: 144, height: 48, kind: "castle-wall" },
    ...galletas, ...escalera(0, 52), ...escalera(868, 816),
  ],
  enemies: [{ id: "erizo", kind: "ant", x: 690, y: 356, width: 110, height: 100, minX: 150, maxX: 810, speed: 125 }],
  items: [], rewardBlocks: [], checkpoints: [],
  isla: { id: "ratoncita", quesos, letreros: [] },
};
