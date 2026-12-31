/**
 * El puesto de manzanas en la casa: dónde está el puestecito del jardín, los tres juguetes comprados en la habitación y
 * cómo los usan los gatitos, y qué hacen las tres comidas especiales. Solo datos y reglas; lo que se compra y se gasta
 * está en `progreso/puesto.ts`.
 */
import { cuidar, type CasaProgress, type ResultadoCuidado } from "./casa.ts";
import type { SitioInteres, SueloDeEstancia } from "./casaHabitacion.ts";
import type { Juguete } from "../progreso/puesto.ts";

type Punto = { x: number; y: number };
type Caja = { left: number; top: number; width: number; height: number };

export const HOJA_ESPECIALES = "./assets/sprites/casa-especiales-v1.webp";
/** Celdas de la lámina: tarta, helado, galleta, tarta a medias y migas. */
export const CELDAS_ESPECIALES = 5;

/** El puestecito, contra la tapia del jardín, detrás de la colchoneta. */
export const PUESTO: Caja & { imagen: string } = { imagen: "./assets/sprites/casa-puesto-v1.webp", left: 468, top: 212, width: 236, height: 232 };

/** Los juguetes en la habitación. Los que están en el suelo van a la profundidad de sus pies (`z`). */
export const CASTILLO: Caja & { imagen: string; z: number } = { imagen: "./assets/sprites/casa-castillo-v1.webp", left: -91, top: 364, width: 270, height: 164, z: 528 };
export const PROYECTOR: Caja & { imagen: string } = { imagen: "./assets/sprites/casa-proyector-v1.webp", left: 966, top: 148, width: 72, height: 75 };
export const TREN = {
  imagen: "./assets/sprites/casa-tren-v1.webp",
  /** Cada celda (la máquina y el vagón); las ruedas quedan `ruedas` px por encima de su borde. */
  ancho: 116, alto: 84, ruedas: 3,
  /** La vía, una elipse delante de la pecera. */
  via: { x: -240, y: 478, rx: 126, ry: 30 },
  vueltaMs: 8000,
  vueltas: 2,
  /** Cuánto por detrás de la máquina va el vagón, en radianes. */
  detras: 0.9,
  /** Los pies del gatito, dentro del vagón. */
  asiento: 20,
} as const;
export const VIAJE_MS = TREN.vueltaMs * TREN.vueltas;

/** Adónde va un gatito a usar cada juguete: a sentarse tras el muro del castillo o a subirse al tren. */
export const SITIO_CASTILLO: SitioInteres = { x: 44, y: 492, para: "sentarse" };
export const SITIO_TREN: SitioInteres = { x: TREN.via.x, y: TREN.via.y + TREN.via.ry - TREN.asiento, para: "jugarSolo" };
/** Donde queda al bajar del tren. */
export const BAJA_DEL_TREN: Punto = { x: -110, y: 519 };

/** Los sitios de interés que añaden los juguetes comprados. */
export const sitiosDeJuguetes = (juguetes: readonly Juguete[]): Record<string, SitioInteres> => ({
  ...(juguetes.includes("castillo") ? { castillo: SITIO_CASTILLO } : {}),
  ...(juguetes.includes("tren") ? { tren: SITIO_TREN } : {}),
});

const dentro = ({ left, top, width, height }: Caja, { x, y }: Punto, margen = 0) =>
  x >= left - margen && x <= left + width + margen && y >= top - margen && y <= top + height + margen;

export const sobreElPuesto = (punto: Punto) => dentro(PUESTO, punto);
/** El juguete comprado bajo el punto, o `null`. Del castillo cuenta de las almenas abajo: detrás está la puerta. */
export function jugueteBajo(punto: Punto, juguetes: readonly Juguete[]): Juguete | null {
  const { x, y, rx, ry } = TREN.via;
  if (juguetes.includes("castillo") && dentro(CASTILLO, punto) && punto.y >= CASTILLO.top + 60) return "castillo";
  if (juguetes.includes("tren") && dentro({ left: x - rx - 20, top: y - ry - 30, width: rx * 2 + 40, height: ry * 2 + 44 }, punto)) return "tren";
  if (juguetes.includes("proyector") && dentro(PROYECTOR, punto, 12)) return "proyector";
  return null;
}

export type Coche = Punto & { mira: 1 | -1 };
/** Dónde van la máquina y el vagón a los `ms` de salir; al empezar, el vagón está en su parada, delante. */
export function trenEn(ms: number): { maquina: Coche; vagon: Coche } {
  const { x, y, rx, ry } = TREN.via;
  const coche = (angulo: number): Coche => ({ x: x + rx * Math.cos(angulo), y: y + ry * Math.sin(angulo), mira: Math.sin(angulo) > 0 ? -1 : 1 });
  const angulo = Math.PI / 2 + (Math.max(0, ms) / TREN.vueltaMs) * Math.PI * 2;
  return { maquina: coche(angulo + TREN.detras), vagon: coche(angulo) };
}
/** Los pies del gatito que va en el vagón. */
export const enElVagon = (ms: number): Coche => {
  const { vagon } = trenEn(ms);
  return { ...vagon, y: vagon.y - TREN.asiento };
};

/** Las estrellas del proyector: sitio, tamaño, color y desfase de su parpadeo, siempre las mismas. */
const COLORES_ESTRELLA = ["#ffe96a", "#f7a9d4", "#9be7ff", "#c7f7b0"] as const;
export const ESTRELLAS = Array.from({ length: 44 }, (_, i) => ({
  x: -1120 + ((i * 619) % 2740), y: 16 + ((i * 97) % 330), lado: 14 + (i % 3) * 7, color: COLORES_ESTRELLA[i % COLORES_ESTRELLA.length], espera: (i % 7) * 0.4,
}));

// --- Las comidas especiales -------------------------------------------------------------------------------------------

/** Cuánto dura el color del helado, el brillo de la galleta y sus volteretas. */
export const ARCOIRIS_MS = 60_000;
export const BRILLO_MS = 20_000;
export const VOLTERETAS_MS = 3000;
/** Lo que espera la tarta a que lleguen todos, y lo que tardan en irse las migas. */
export const TARTA_MS = 25_000;
export const MIGAS_MS = 2500;

/** Una comida especial gusta siempre: con hambre cuenta como comer (y da su corazón); sin hambre, contento igual. */
export function comerEspecial(casa: CasaProgress, mundo: number, ahora: Date): ResultadoCuidado {
  const resultado = cuidar(casa, mundo, "comer", ahora);
  return resultado.respuesta === "ahoraNo" ? { casa, respuesta: "gracias", corazon: false } : resultado;
}

/** Dónde se deja la tarta (con sitio alrededor) y dónde se sienta cada uno de los cinco que caben en casa. */
export function mesaDeTarta({ suelo }: Pick<SueloDeEstancia, "suelo">, punto: Punto): { centro: Punto; asientos: Punto[] } {
  const centro = {
    x: Math.max(suelo.izquierda + 195, Math.min(suelo.derecha - 195, punto.x)),
    y: Math.max(suelo.fondo + 40, Math.min(suelo.delante - 6, punto.y)),
  };
  const asientos = [[-95, 0], [95, 0], [-185, -14], [185, -14], [0, -40]].map(([dx, dy]) => ({ x: centro.x + dx, y: centro.y + dy }));
  return { centro, asientos };
}

/** Cómo se ve la tarta: entera, a medias cuando alguien ha comido y migas cuando han comido todos. */
export const celdaDeTarta = (faltan: number, total: number) => faltan === 0 ? 4 : faltan < total ? 3 : 0;
