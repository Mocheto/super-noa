/**
 * Noa en la casa (`docs/casa/noa.md`): una más en la habitación y el jardín, sin necesidades ni premios. Aquí van las
 * medidas de su dibujo y de su alcoba, cómo anda, qué hace donde la sueltan y qué cuadro se ve. Solo lógica, con reloj
 * y azar de fuera.
 */
import type { CasaProgress } from "./casa.ts";
import type { Punto } from "./casaDeambular.ts";
import { HABITACION_CASA, sobreElEscondite } from "./casaHabitacion.ts";
import { sobreLaColchoneta, sobreLaPuerta, type Estancia } from "./casaJardin.ts";
import type { TrajeId } from "../progreso/trajes.ts";

/** El índice con el que el dedo de la casa la lleva (los gatitos son 0, 1, 2…, y -1 es nada). */
export const INDICE_NOA = -2;

export type RopaNoa = TrajeId | "pijama";
export const hojaDeNoa = (ropa: RopaNoa) => `./assets/sprites/casa-noa-${ropa}-v1.webp`;
/** Celdas de la hoja: 208 × 224, con los pies a 6 px del borde de abajo; la dormida (13) solo está en el pijama. */
export const CELDA_NOA = { ancho: 208, alto: 224 } as const;
export const PIES_NOA = 218;
export const ALTO_NOA = 190;

export type PoseNoaCasa = "quieta" | "andar" | "acaricia" | "saluda" | "salta" | "patada" | "sentada" | "lee" | "riega" | "duerme";
const CUADRO: Readonly<Record<Exclude<PoseNoaCasa, "andar" | "lee">, number>> = { quieta: 0, acaricia: 5, saluda: 6, salta: 7, patada: 8, sentada: 9, riega: 12, duerme: 13 };
/** Cuánto se ve cada página del cuento (la última parte, pasando la hoja) y cuánto dura el cuento entero. */
export const PAGINA_MS = 3000;
export const PAGINAS = 5;
export const CUENTO_MS = PAGINA_MS * PAGINAS;
const PASANDO_MS = 500;

/** Velocidades en px de escena por segundo: paseando va despacio; a por un gatito, como mucho tarda `LLEGA_MS`. */
export const VELOCIDAD_PASEO = 60;
export const VELOCIDAD_DEPRISA = 260;
export const LLEGA_MS = 1500;
/** Al acabar un paseo, se queda parada un rato. */
export const PARADA_S = [2, 6] as const;
/** Con esta probabilidad, en lugar de pasear, cruza sola la puerta. */
export const CRUZA_SOLA = 0.05;

/** La alcoba, a la derecha de la habitación: su dibujo, la cama (hecha y sin la manta) y la estantería de los cuentos. */
export const ALCOBA = { imagen: "./assets/worlds/casa-alcoba-v1.webp", left: HABITACION_CASA.ancho, width: HABITACION_CASA.ampliacionDerecha } as const;
export const CAMA_NOA = { imagen: "./assets/sprites/casa-cama-noa-v1.webp", left: 1278, top: 354, width: 248, height: 136, z: 490 } as const;
export const ESTANTERIA_NOA = { izquierda: 1488, derecha: 1630, arriba: 190, abajo: 450 } as const;
export const LAMPARITA = { x: 1462, y: 285 } as const;
/** Donde lee, delante de la estantería; donde duerme, con la cabeza en la almohada; y el gatito que se acurruca. */
export const LEE_EN: Punto = { x: 1565, y: 448 };
export const DUERME_EN: Punto = { x: 1360, y: 450 };
export const PIES_DE_CAMA: Punto = { x: 1468, y: 448 };
/** Dónde se sienta en el cojín, y cuánto se queda. */
export const SENTADA_MS = 8000;

export type TareaNoa =
  | { que: "acariciar"; mundo: number }
  | { que: "regar"; macetero: number }
  | { que: "saludar" | "cuento" | "cama" | "puerta" | "cojin" | "bota" | "mirar" };

export type Noa = Punto & {
  /** Adónde va; `null` si está quieta haciendo su pose. */
  destino: Punto | null;
  velocidad: number;
  /** Lo que hace al llegar (o lo que está haciendo). */
  pose: PoseNoaCasa;
  /** Cuánto dura la pose al llegar (ms). */
  dura: number;
  desde: number;
  hasta: number;
  mira: 1 | -1;
  tarea: TareaNoa | null;
};

export const nuevaNoa = (punto: Punto, ahora: number): Noa =>
  ({ ...punto, destino: null, velocidad: 0, pose: "quieta", dura: 0, desde: ahora, hasta: ahora + 2000, mira: 1, tarea: null });

/** La deja en el sitio haciendo `pose` durante `ms`. */
export const posar = (noa: Noa, pose: PoseNoaCasa, ms: number, ahora: number, tarea: TareaNoa | null = null): Noa =>
  ({ ...noa, destino: null, pose, dura: ms, desde: ahora, hasta: ahora + ms, tarea });

type Orden = { pose?: PoseNoaCasa; ms?: number; velocidad?: number; tarea?: TareaNoa | null };

/** La manda a `destino`; al llegar hará `pose` durante `ms`. */
export function mandarNoa(noa: Noa, destino: Punto, ahora: number, { pose = "quieta", ms = 0, velocidad = VELOCIDAD_PASEO, tarea = null }: Orden = {}): Noa {
  const mira: 1 | -1 = destino.x > noa.x ? 1 : destino.x < noa.x ? -1 : noa.mira;
  return { ...noa, destino, velocidad, pose, dura: ms, desde: ahora, hasta: ahora, mira, tarea };
}

/** La velocidad para llegar deprisa: la de siempre corriendo o la que haga falta para no tardar más de `LLEGA_MS`. */
export const deprisa = (desde: Punto, hasta: Punto) => Math.max(VELOCIDAD_DEPRISA, Math.hypot(hasta.x - desde.x, hasta.y - desde.y) / (LLEGA_MS / 1000));

/** Avanza `ms`; `llega` en el paso en que alcanza su destino. */
export function avanzarNoa(noa: Noa, ms: number, ahora: number): { noa: Noa; llega: boolean } {
  if (!noa.destino) return { noa, llega: false };
  const dx = noa.destino.x - noa.x;
  const dy = noa.destino.y - noa.y;
  const distancia = Math.hypot(dx, dy);
  const paso = (noa.velocidad * ms) / 1000;
  if (distancia <= paso) return { noa: { ...noa, ...noa.destino, destino: null, desde: ahora, hasta: ahora + noa.dura }, llega: true };
  return { noa: { ...noa, x: noa.x + (dx / distancia) * paso, y: noa.y + (dy / distancia) * paso }, llega: false };
}

/** ¿Ha acabado lo que hacía? */
export const libre = (noa: Noa, ahora: number) => !noa.destino && ahora >= noa.hasta;

/** Elige qué hacer al acabar: casi siempre, andar despacio a un punto cualquiera del suelo y pararse; a veces, a la puerta. */
export function pasear(noa: Noa, suelo: { fondo: number; delante: number; izquierda: number; derecha: number }, puerta: Punto, azar: () => number, ahora: number, noche: boolean): Noa {
  if (!noche && azar() < CRUZA_SOLA) return mandarNoa(noa, puerta, ahora, { tarea: { que: "puerta" } });
  const destino = { x: suelo.izquierda + azar() * (suelo.derecha - suelo.izquierda), y: suelo.fondo + azar() * (suelo.delante - suelo.fondo) };
  return mandarNoa(noa, destino, ahora, { ms: (PARADA_S[0] + azar() * (PARADA_S[1] - PARADA_S[0])) * 1000 });
}

/** El cuadro de su hoja en este momento. */
export function cuadroDeNoa(noa: Noa, ahora: number): number {
  if (noa.destino) return 1 + (Math.floor(Math.max(0, ahora - noa.desde) / (noa.velocidad > VELOCIDAD_PASEO ? 100 : 180)) % 4);
  if (noa.pose === "andar") return 1;
  if (noa.pose === "lee") return Math.max(0, ahora - noa.desde) % PAGINA_MS >= PAGINA_MS - PASANDO_MS ? 11 : 10;
  return CUADRO[noa.pose];
}

/** La página del cuento que toca. */
export const paginaDelCuento = (noa: Noa, ahora: number) => Math.max(0, Math.min(PAGINAS - 1, Math.floor((ahora - noa.desde) / PAGINA_MS)));

/** Junto a un gatito, a su lado izquierdo (o al derecho si no cabe), un poco por detrás para que se le vea. */
export function alLadoDe(gatito: Punto, izquierda: number): { punto: Punto; mira: 1 | -1 } {
  const mira: 1 | -1 = gatito.x - 80 >= izquierda ? 1 : -1;
  return { punto: { x: gatito.x - mira * 80, y: gatito.y - 2 }, mira };
}

export type SueltaNoa = "puerta" | "colchoneta" | "cojin" | "pecera" | "ventana" | "estanteria" | "cama" | "suelo";

/** Qué hace donde la sueltan, con el dedo en `dedo` y los pies en `pies`. */
export function dondeSeSueltaNoa(dedo: Punto, pies: Punto, { estancia, acostando }: { estancia: Estancia; acostando: boolean }): SueltaNoa {
  if (!acostando && sobreLaPuerta(estancia, pies.x, pies.y)) return "puerta";
  if (estancia === "jardin") return sobreLaColchoneta(pies.x, pies.y) ? "colchoneta" : "suelo";
  const en = (zona: { izquierda: number; derecha: number; arriba: number; abajo: number }, punto: Punto) =>
    punto.x >= zona.izquierda && punto.x <= zona.derecha && punto.y >= zona.arriba && punto.y <= zona.abajo;
  const cama = { izquierda: CAMA_NOA.left, derecha: CAMA_NOA.left + CAMA_NOA.width, arriba: CAMA_NOA.top, abajo: CAMA_NOA.top + CAMA_NOA.height };
  if (en(cama, pies)) return "cama";
  if (en(ESTANTERIA_NOA, pies) || en(ESTANTERIA_NOA, dedo)) return "estanteria";
  if (sobreElEscondite(HABITACION_CASA, pies.x, pies.y) || sobreElEscondite(HABITACION_CASA, dedo.x, dedo.y)) return "pecera";
  const { cojin } = HABITACION_CASA.sitios;
  if (Math.abs(pies.x - cojin.x) <= 90 && Math.abs(pies.y - cojin.y) <= 50) return "cojin";
  const ventana = HABITACION_CASA.ventanaNoche;
  if (pies.x >= ventana.left && pies.x <= ventana.left + ventana.width && pies.y <= HABITACION_CASA.suelo.fondo + 30) return "ventana";
  return "suelo";
}

/** ¿Está ya acostada en su cama (y no de camino), para poder arroparla? */
export const enSuCama = (noa: Noa) => noa.pose === "duerme" && !noa.destino;

/** ¿Toca el punto a Noa? Dormida, en la cabecera de su cama. */
export function sobreNoa(punto: Punto, noa: Noa, escala: number): boolean {
  if (enSuCama(noa)) return punto.x >= CAMA_NOA.left && punto.x <= CAMA_NOA.left + CAMA_NOA.width && punto.y >= CAMA_NOA.top && punto.y <= CAMA_NOA.top + CAMA_NOA.height;
  return Math.abs(punto.x - noa.x) <= 60 * escala && punto.y >= noa.y - ALTO_NOA * escala && punto.y <= noa.y + 15;
}

export const noaEn = (casa: CasaProgress): Estancia => casa.noaEnJardin ? "jardin" : "habitacion";

/** Guarda en qué estancia está. */
export function llevarNoa(casa: CasaProgress, estancia: Estancia): CasaProgress {
  if (noaEn(casa) === estancia) return casa;
  const resto = { ...casa };
  delete resto.noaEnJardin;
  return estancia === "jardin" ? { ...resto, noaEnJardin: true } : resto;
}
