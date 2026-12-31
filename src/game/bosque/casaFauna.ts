/**
 * Los animales que solo se miran en el bosque (`docs/casa/mas-animales.md`, «Tortugas» y «Águila»): las dos tortugas del
 * estanque y el águila del claro y las copas. Solo lógica, con el reloj (ms) y el azar de fuera; no se guarda nada.
 */
import type { Clima } from "../casa/casaClima.ts";
import type { Punto } from "./casaEstanque.ts";

const entre = (min: number, max: number, azar: number) => Math.round(min + azar * (max - min));

// --- Las tortugas -----------------------------------------------------------------------------------------------------

export type IdTortuga = "orilla" | "agua";
/** Por dónde pasea la de la orilla y el círculo de la del agua. */
export const ORILLA = { desde: 1345, hasta: 1420, y: 480 } as const;
export const NADO = { x: 1505, y: 470, rx: 55, ry: 8 } as const;
export const PASO_TORTUGA = 14;
export const VUELTA_MS = 14_000;
export const BUCEO_MS = 2200;
/** Escondida en el caparazón, y luego asomando. */
export const ESCONDIDA_MS = 2500;
export const ASOMA_MS = 1500;
/** La del agua: primero se mete en el caparazón, luego se hunde. */
export const CAPARAZON_MS = 500;
export const HUNDIDA_MS = 3500;

export type Tortugas = {
  orilla: { x: number; destino: number | null; descansaHasta: number; mira: 1 | -1; tocada: number | null };
  agua: { angulo: number; proxBuceo: number; bucea: number | null; tocada: number | null };
};
export type ContextoFauna = { noche: boolean; clima: Clima; /** Con movimiento tranquilo no pasea ni nada. */ quieto: boolean };

export const tortugasNuevas = (momento: number, azar: () => number): Tortugas => ({
  orilla: { x: 1370, destino: null, descansaHasta: momento + entre(3000, 8000, azar()), mira: -1, tocada: null },
  agua: { angulo: Math.PI / 2, proxBuceo: momento + entre(12_000, 25_000, azar()), bucea: null, tocada: null },
});

export function pasoTortugas(t: Tortugas, ms: number, momento: number, { noche, clima, quieto }: ContextoFauna, azar: () => number): { tortugas: Tortugas; chapoteo: boolean } {
  let { orilla, agua } = t;
  let chapoteo = false;
  const paradas = noche || clima === "nieve";
  if (orilla.tocada !== null && momento - orilla.tocada >= ESCONDIDA_MS + ASOMA_MS) orilla = { ...orilla, tocada: null };
  if (!paradas && !quieto && orilla.tocada === null) {
    if (orilla.destino === null) {
      if (momento >= orilla.descansaHasta) {
        const destino = entre(ORILLA.desde, ORILLA.hasta, azar());
        orilla = { ...orilla, destino, mira: destino >= orilla.x ? 1 : -1 };
      }
    } else {
      const avance = (PASO_TORTUGA * ms) / 1000;
      orilla = Math.abs(orilla.destino - orilla.x) <= avance
        ? { ...orilla, x: orilla.destino, destino: null, descansaHasta: momento + entre(5000, 12_000, azar()) }
        : { ...orilla, x: orilla.x + Math.sign(orilla.destino - orilla.x) * avance };
    }
  }
  if (agua.tocada !== null && momento - agua.tocada >= HUNDIDA_MS) {
    // Sale cerca de los juncos, en lo más a la derecha de su círculo.
    agua = { ...agua, tocada: null, angulo: 0, proxBuceo: momento + entre(12_000, 25_000, azar()) };
    chapoteo = true;
  }
  if (agua.bucea !== null && momento - agua.bucea >= BUCEO_MS) agua = { ...agua, bucea: null };
  if (!paradas && agua.tocada === null) {
    if (!quieto && agua.bucea === null && momento >= agua.proxBuceo) {
      agua = { ...agua, bucea: momento, proxBuceo: momento + entre(12_000, 25_000, azar()) };
      chapoteo = true;
    } else if (!quieto && agua.bucea === null) agua = { ...agua, angulo: (agua.angulo + (Math.PI * 2 * ms) / VUELTA_MS) % (Math.PI * 2) };
  }
  return { tortugas: { orilla, agua }, chapoteo };
}

/** Tocar una tortuga: se esconde en el caparazón. La del agua además se hunde (si no hay hielo). */
export function tocarTortuga(t: Tortugas, id: IdTortuga, momento: number): Tortugas {
  if (t[id].tocada !== null) return t;
  return id === "orilla" ? { ...t, orilla: { ...t.orilla, destino: null, tocada: momento } } : { ...t, agua: { ...t.agua, bucea: null, tocada: momento } };
}

/** Celdas: 0 al sol, 1 andando, 2 escondida, 3 asomando, 4 nadando, 5 buceando, 6 escondida en el agua. */
export type TortugaDibujo = {
  id: IdTortuga; x: number; y: number; cuadro: number; mira: 1 | -1; zetas: boolean;
  /** Con nieve, un ojo asoma del caparazón de la del agua. */
  ojo?: boolean;
  /** Burbujas, de 0 a 1. */
  burbujas?: number;
  /** Bajo el agua: no se ve. */
  hundida?: boolean;
};

export function tortugasEnEscena(t: Tortugas, momento: number, { noche, clima }: { noche: boolean; clima: Clima }): TortugaDibujo[] {
  const { orilla, agua } = t;
  const nieve = clima === "nieve";
  const tocada = orilla.tocada === null ? null : momento - orilla.tocada;
  const cuadro = tocada !== null ? (tocada < ESCONDIDA_MS ? 2 : 3) : nieve ? 3 : noche || orilla.destino === null ? 0 : 1;
  const x = NADO.x + Math.cos(agua.angulo) * NADO.rx;
  const y = NADO.y + Math.sin(agua.angulo) * NADO.ry;
  // Nada en el sentido de las agujas del reloj: por delante va hacia la izquierda.
  const mira: 1 | -1 = Math.sin(agua.angulo) >= 0 ? -1 : 1;
  const hundida = agua.tocada === null ? null : momento - agua.tocada;
  const bucea = agua.bucea === null ? null : (momento - agua.bucea) / BUCEO_MS;
  return [
    { id: "orilla", x: Math.round(orilla.x), y: ORILLA.y, cuadro, mira: orilla.mira, zetas: noche && !nieve && tocada === null },
    {
      id: "agua", x: Math.round(x), y: Math.round(y), mira, zetas: noche && !nieve && hundida === null,
      cuadro: nieve || noche || (hundida !== null && hundida < CAPARAZON_MS) ? 6 : bucea !== null ? 5 : 4,
      ...(nieve && hundida === null ? { ojo: true } : {}),
      ...(bucea !== null ? { burbujas: Math.max(0, Math.min(1, bucea)) } : {}),
      ...(hundida !== null && hundida >= CAPARAZON_MS ? { hundida: true, ...(nieve ? {} : { burbujas: Math.min(1, (hundida - CAPARAZON_MS) / BUCEO_MS) }) } : {}),
    },
  ];
}

/** Para las fotos: las dos en una pose fija. */
export const tortugasDeFoto = (noche: boolean, clima: Clima): TortugaDibujo[] =>
  tortugasEnEscena(tortugasNuevas(0, () => 0.5), 0, { noche, clima });

// --- El águila --------------------------------------------------------------------------------------------------------

export const MUNDO_AGUILA = 5;
export const VELOCIDAD_AGUILA = 150;
export const POSADA_MS = 6000;
export const RIZO_MS = 1100;
export const PLUMA_MS = 4000;
export const PRIMERA_PASADA_MS = [5000, 10_000] as const;
export const ENTRE_PASADAS_MS = [20_000, 40_000] as const;
/** Las puntas de los pinos del claro, donde se posa (los pies). */
export const PINOS: readonly Punto[] = [{ x: 119, y: 146 }, { x: 1181, y: 110 }, { x: 1261, y: 212 }];
/** Sin vuelo (movimiento tranquilo), en las copas aparece quieta aquí. */
const QUIETA_COPAS: Punto = { x: 860, y: 200 };

export type VistaAguila = "claro" | "copas";
type Vuelo = { vista: VistaAguila; desde: number; dura: number; de: Punto; a: Punto; posa: Punto | null };
export type Aguila = { proxima: number; vuelo: Vuelo | null; rizo: number | null; pluma: (Punto & { desde: number }) | null };

export const aguilaNueva = (momento: number, azar: () => number): Aguila =>
  ({ proxima: momento + entre(PRIMERA_PASADA_MS[0], PRIMERA_PASADA_MS[1], azar()), vuelo: null, rizo: null, pluma: null });

const tramo = (de: Punto, a: Punto) => Math.round((Math.hypot(a.x - de.x, a.y - de.y) / VELOCIDAD_AGUILA) * 1000);

function despegar(vista: VistaAguila, ancho: number, momento: number, quieto: boolean, azar: () => number): Vuelo {
  const posada = vista === "claro" && (quieto || azar() < 0.35) ? PINOS[Math.min(PINOS.length - 1, Math.floor(azar() * PINOS.length))] : null;
  if (quieto) { const p = posada ?? QUIETA_COPAS; return { vista, desde: momento, dura: POSADA_MS, de: p, a: p, posa: p }; }
  const altura = entre(110, 170, azar());
  const izquierda = azar() < 0.5;
  const de = { x: izquierda ? -100 : ancho + 100, y: altura };
  const a = { x: izquierda ? ancho + 100 : -100, y: altura };
  return { vista, desde: momento, dura: posada ? tramo(de, posada) + POSADA_MS + tramo(posada, a) : tramo(de, a), de, a, posa: posada };
}

export type ContextoAguila = { vista: VistaAguila | null; ancho: number; noche: boolean; quieto: boolean; presente: boolean };

/** De día y en el claro o las copas, pasa cada 20–40 s. Al cambiar de vista o hacerse de noche, se va. */
export function pasoAguila(a: Aguila, momento: number, { vista, ancho, noche, quieto, presente }: ContextoAguila, azar: () => number): { aguila: Aguila; sale: boolean } {
  let { proxima, vuelo, rizo, pluma } = a;
  let sale = false;
  if (rizo !== null && momento - rizo >= RIZO_MS) rizo = null;
  if (pluma && momento - pluma.desde >= PLUMA_MS) pluma = null;
  const siguiente = () => momento + entre(ENTRE_PASADAS_MS[0], ENTRE_PASADAS_MS[1], azar());
  if (vuelo && (noche || vuelo.vista !== vista)) { vuelo = null; rizo = null; pluma = null; proxima = momento + entre(PRIMERA_PASADA_MS[0], PRIMERA_PASADA_MS[1], azar()); }
  else if (vuelo && momento - vuelo.desde >= vuelo.dura) { vuelo = null; proxima = siguiente(); }
  else if (!vuelo && vista && presente && !noche && momento >= proxima) { vuelo = despegar(vista, ancho, momento, quieto, azar); sale = true; }
  return { aguila: { proxima, vuelo, rizo, pluma }, sale };
}

/** Celdas: 0 alas rectas, 1 arriba, 2 abajo, 3 rizo, 4 posada, 5 pluma. `giro`, en radianes. */
export type AguilaDibujo = { x: number; y: number; cuadro: number; giro: number };

const entrePuntos = (de: Punto, a: Punto, p: number): Punto => ({ x: de.x + (a.x - de.x) * p, y: de.y + (a.y - de.y) * p });

export function aguilaEnEscena(a: Aguila, momento: number, quieto: boolean): AguilaDibujo | null {
  const v = a.vuelo;
  if (!v) return null;
  const lleva = momento - v.desde;
  let punto: Punto;
  let posada = false;
  if (v.posa) {
    const ida = v.de === v.posa ? 0 : tramo(v.de, v.posa);
    if (lleva < ida) punto = entrePuntos(v.de, v.posa, lleva / ida);
    else if (lleva < ida + POSADA_MS) { punto = v.posa; posada = true; }
    else punto = entrePuntos(v.posa, v.a, Math.min(1, (lleva - ida - POSADA_MS) / Math.max(1, v.dura - ida - POSADA_MS)));
  } else {
    punto = entrePuntos(v.de, v.a, Math.min(1, lleva / v.dura));
    punto = { x: punto.x, y: punto.y + Math.sin(punto.x / 140) * 14 };
  }
  // El rizo: una vuelta entera hacia arriba.
  const p = a.rizo === null ? null : (momento - a.rizo) / RIZO_MS;
  if (p !== null && p < 1) {
    const vuelta = quieto ? 0 : p * Math.PI * 2;
    return { x: punto.x + Math.sin(vuelta) * 46, y: punto.y - (1 - Math.cos(vuelta)) * 34, cuadro: 3, giro: vuelta };
  }
  return { ...punto, cuadro: posada ? 4 : [0, 1, 0, 2][Math.floor(lleva / 220) % 4], giro: 0 };
}

/** Al tocarla hace un rizo y deja caer una pluma. */
export function tocarAguila(a: Aguila, momento: number, quieto: boolean): Aguila {
  const donde = aguilaEnEscena(a, momento, quieto);
  if (!donde || a.rizo !== null) return a;
  return { ...a, rizo: momento, pluma: { x: donde.x, y: donde.y, desde: momento } };
}

/** La pluma cae meciéndose y se desvanece. */
export function plumaEnEscena(a: Aguila, momento: number): (Punto & { giro: number; alfa: number }) | null {
  if (!a.pluma) return null;
  const p = Math.min(1, (momento - a.pluma.desde) / PLUMA_MS);
  return { x: a.pluma.x + Math.sin(p * 14) * 26, y: a.pluma.y - 40 + p * 260, giro: Math.cos(p * 14) * 0.6, alfa: Math.min(1, (1 - p) * 4) };
}
