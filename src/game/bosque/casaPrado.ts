/**
 * El prado de los ciervos (`docs/casa/mas-animales.md`, «Corona, arroyo y ¡Ven!»): el arroyo, las margaritas y el
 * paseo en fila. Solo lógica, con reloj de fuera; no guarda nada.
 */
import { ARROYO } from "./casaBosque.ts";
import type { IdAnimalBosque, PoseBosque } from "../casa/casaProgreso.ts";

/** Lo que hace un ciervo en un momento: dónde está, cómo y cuánto ha saltado (px hacia arriba). */
export type PasoPrado = { x: number; y: number; pose: PoseBosque; mira: 1 | -1; salto?: number };
export type Pasos = Partial<Record<IdAnimalBosque, PasoPrado>>;
type Punto = { x: number; y: number };

export const SITIOS_ARROYO = ["orilla", "agua", "paso"] as const;
export type SitioArroyo = (typeof SITIOS_ARROYO)[number];
export const FILA = { izquierda: 330, derecha: 950, arriba: 455, abajo: 535 } as const;

const entre = (min: number, valor: number, max: number) => Math.max(min, Math.min(max, valor));
const enLaFila = (p: Punto): Punto => ({ x: entre(FILA.izquierda, p.x, FILA.derecha), y: entre(FILA.arriba, p.y, FILA.abajo) });
/** Dónde acaban los ciervos al volver del arroyo. */
const HIERBA = 505;

// --- El arroyo -------------------------------------------------------------------------------------------------------

export type EnElArroyo = {
  tipo: "arroyo"; sitio: SitioArroyo;
  /** Quien va y, si es Castaña, Trébol detrás. */
  quienes: IdAnimalBosque[]; desde: Punto[]; inicio: number; hielo: boolean;
  /** Trébol salta corto y cae al agua. */
  chapuzon: boolean; pasos: Pasos;
};

export const IDA_MS = 900;
export const EN_EL_AGUA_MS = 2400;
export const VUELTA_MS = 800;
/** Trébol va un poco más tarde que su madre. */
export const DETRAS_MS = 500;

export const duraArroyo = (a: Pick<EnElArroyo, "quienes">) => IDA_MS + EN_EL_AGUA_MS + VUELTA_MS + (a.quienes.length - 1) * DETRAS_MS;

/** Donde va el primero el que está más cerca del sitio; si es Castaña, Trébol la sigue. */
export function quienVaAlArroyo(sitio: SitioArroyo, ciervos: readonly { id: IdAnimalBosque; x: number }[]): IdAnimalBosque[] {
  if (!ciervos.length) return [];
  const primero = ciervos.reduce((mejor, otro) => Math.abs(otro.x - ARROYO[sitio]) < Math.abs(mejor.x - ARROYO[sitio]) ? otro : mejor).id;
  return primero === "castana" && ciervos.some((c) => c.id === "trebol") ? ["castana", "trebol"] : [primero];
}

const mezcla = (a: Punto, b: Punto, p: number): Punto => ({ x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p });
const hacia = (de: number, a: number): 1 | -1 => a >= de ? 1 : -1;

/** Dónde está cada uno en `momento`; con movimiento tranquilo llega y se va sin recorrido. */
export function pasosDelArroyo(a: EnElArroyo, momento: number, quieto: boolean): Pasos {
  const pasos: Pasos = {};
  a.quienes.forEach((id, i) => {
    const t = momento - a.inicio - i * DETRAS_MS;
    const origen = a.desde[i];
    const x = ARROYO[a.sitio] + i * (a.sitio === "paso" ? 80 : 120);
    const orilla = { x, y: a.sitio === "orilla" ? 455 : a.sitio === "agua" ? 432 : 458 };
    if (t < 0) { pasos[id] = { ...origen, pose: "sentado", mira: hacia(origen.x, x) }; return; }
    if (t < IDA_MS && !quieto) { pasos[id] = { ...mezcla(origen, orilla, t / IDA_MS), pose: "andar", mira: hacia(origen.x, x) }; return; }
    const u = Math.max(0, t - IDA_MS);
    if (u >= EN_EL_AGUA_MS) {
      const p = quieto ? 1 : Math.min(1, (u - EN_EL_AGUA_MS) / VUELTA_MS);
      pasos[id] = { ...mezcla(orilla, { x, y: HIERBA }, p), pose: p < 1 ? "andar" : "sentado", mira: -1 };
      return;
    }
    if (a.sitio === "orilla") {
      // Con hielo, primero lo rompen con la pezuña.
      pasos[id] = { ...orilla, pose: a.hielo && u < 700 ? "chapoteo2" : "comer", mira: -1 };
    } else if (a.sitio === "agua") {
      pasos[id] = a.hielo
        ? { x: x + (quieto ? 0 : Math.sin(u / 260) * 45), y: orilla.y, pose: "resbala", mira: Math.cos(u / 260) >= 0 ? 1 : -1 }
        : { ...orilla, pose: Math.floor(u / 300) % 2 ? "chapoteo2" : "chapoteo1", mira: i ? 1 : -1 };
    } else if (a.chapuzon && id === "trebol") {
      // Salta corto, cae al agua y al sacudirse salpica.
      if (u < 700) { const p = u / 700; pasos[id] = { ...mezcla(orilla, { x, y: ARROYO.y + 14 }, p), pose: "jugar", mira: -1, salto: quieto ? 0 : Math.sin(p * Math.PI) * 60 }; }
      else if (u < 1300) pasos[id] = { x, y: ARROYO.y + 14, pose: "chapoteo2", mira: -1 };
      else pasos[id] = { x, y: ARROYO.y + 14, pose: "sacude", mira: Math.floor(u / 200) % 2 ? -1 : 1 };
    } else {
      // Salta al otro lado, se queda un momento y vuelve.
      const lejos = { x, y: 372 };
      const p = u < 800 ? u / 800 : u > 1500 ? Math.max(0, 1 - (u - 1500) / 800) : 1;
      const enElAire = p > 0 && p < 1;
      pasos[id] = { ...mezcla(orilla, lejos, p), pose: enElAire ? "jugar" : "feliz", mira: u < 1200 ? 1 : -1, salto: enElAire && !quieto ? Math.sin(p * Math.PI) * 70 : 0 };
    }
  });
  return pasos;
}

// --- «¡Ven!» ---------------------------------------------------------------------------------------------------------

export type EnFila = {
  tipo: "fila"; inicio: number;
  /** Adonde va la primera: el dedo de Noa o el siguiente punto del paseo solo. */
  dedo: Punto;
  /** El paseo solo del botón «¡VEN!»: los puntos que faltan. */
  ruta?: Punto[];
  /** Desde cuándo ha soltado el dedo. */
  soltado?: number; pasos: Pasos;
};

export const VELOCIDAD_FILA = 210;
export const SEPARACION_FILA = 115;
export const PASEO_CUENTA_MS = 2500;
export const AL_PARAR_MS = 1100;
export const RUTA_VEN: readonly Punto[] = [{ x: 350, y: 500 }, { x: 930, y: 500 }, { x: 600, y: 505 }];
const FILA_DE: readonly IdAnimalBosque[] = ["castana", "trebol"];

export function empezarFila(presentes: readonly IdAnimalBosque[], desde: Pasos, dedo: Punto, inicio: number, ruta?: readonly Punto[]): EnFila {
  const pasos: Pasos = {};
  for (const id of FILA_DE) if (presentes.includes(id) && desde[id]) pasos[id] = { ...desde[id]!, ...enLaFila(desde[id]!) };
  return { tipo: "fila", inicio, dedo: enLaFila(ruta ? ruta[0] : dedo), ...(ruta ? { ruta: ruta.slice(1) } : {}), pasos };
}

function anda(paso: PasoPrado, meta: Punto, ms: number, velocidad = VELOCIDAD_FILA): PasoPrado {
  const dx = meta.x - paso.x;
  const dy = meta.y - paso.y;
  const d = Math.hypot(dx, dy);
  if (d < 6) return { x: paso.x, y: paso.y, mira: paso.mira, pose: "sentado" };
  const avance = Math.min(d, (velocidad * ms) / 1000);
  return { x: paso.x + (dx / d) * avance, y: paso.y + (dy / d) * avance, mira: Math.abs(dx) > 8 ? hacia(paso.x, meta.x) : paso.mira, pose: "andar" };
}

/** Un paso de la fila; `null` cuando el paseo ha terminado. */
export function pasoDeFila(f: EnFila, ms: number, momento: number, quieto: boolean): EnFila | null {
  const [primera, ...resto] = FILA_DE.filter((id) => f.pasos[id]);
  if (!primera) return null;
  const pasos = { ...f.pasos };
  if (f.soltado !== undefined) {
    const t = momento - f.soltado;
    if (quieto || t >= AL_PARAR_MS) return null;
    // Se paran, miran, dan un saltito y Trébol choca suave con su madre.
    const salto = t < 450 ? Math.sin((t / 450) * Math.PI) * 30 : 0;
    const madre = pasos[primera]!;
    pasos[primera] = { x: madre.x, y: madre.y, mira: madre.mira, pose: "feliz", salto };
    for (const id of resto) {
      const cria = pasos[id]!;
      pasos[id] = t < 450
        ? { x: cria.x, y: cria.y, mira: cria.mira, pose: "feliz", salto }
        : { ...anda(cria, { x: madre.x - madre.mira * 75, y: madre.y }, ms, 140), mira: hacia(cria.x, madre.x), pose: "empuja" };
    }
    return { ...f, pasos };
  }
  pasos[primera] = anda(pasos[primera]!, f.dedo, ms);
  const madre = pasos[primera]!;
  for (const id of resto) {
    const cria = pasos[id]!;
    const lejos = Math.hypot(madre.x - cria.x, madre.y - cria.y) > SEPARACION_FILA;
    pasos[id] = lejos || madre.pose === "andar" ? anda(cria, { x: madre.x - madre.mira * SEPARACION_FILA, y: madre.y }, ms, VELOCIDAD_FILA * 1.15) : { x: cria.x, y: cria.y, mira: cria.mira, pose: "sentado" };
  }
  // El paseo solo va al punto siguiente y, al acabarlos, se suelta.
  if (f.ruta && madre.pose === "sentado") {
    const [siguiente, ...quedan] = f.ruta;
    return siguiente ? { ...f, pasos, dedo: enLaFila(siguiente), ruta: quedan } : { ...f, pasos, soltado: momento };
  }
  return { ...f, pasos };
}

export const moverDedoDeFila = (f: EnFila, dedo: Punto): EnFila => ({ ...f, dedo: enLaFila(dedo) });

export type EnElPrado = EnElArroyo | EnFila;
