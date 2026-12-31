/**
 * Sonido de «La ruta del tesoro» (issue 751), todo generado por código: la «giga de la flota» (una canción de marineros a
 * seis por ocho) y un sonido corto por cada cosa que pasa. Cada moneda del viaje suena más aguda que la anterior.
 */
import { crearSonidoMinijuego, type AjustesSonido, type SonidoCorto } from "../minijuegos/sonidoMinijuego.ts";
import type { Suceso } from "./rutaCapitan.ts";

/** Corcheas de cada compás: seis por ocho, dos pulsos de tres. */
export const COMPAS = 6;
/** A 104 pulsos (de tres corcheas) por minuto. */
const CORCHEA = 60 / 104 / 3;
/** Dieciséis compases en re dórico (MIDI; 0 es silencio) y la fundamental de cada uno. */
export const MELODIA = [
  74, 0, 77, 76, 0, 74, 81, 0, 81, 79, 0, 77, 76, 0, 72, 76, 77, 79, 77, 0, 76, 74, 0, 0,
  74, 0, 77, 76, 0, 74, 81, 0, 83, 84, 0, 81, 79, 77, 76, 72, 0, 76, 74, 0, 0, 74, 0, 0,
  81, 0, 84, 83, 0, 81, 84, 83, 81, 79, 0, 77, 79, 0, 83, 81, 0, 79, 81, 0, 0, 77, 0, 0,
  81, 0, 81, 79, 0, 77, 76, 77, 79, 76, 0, 72, 74, 76, 77, 76, 0, 73, 74, 0, 0, 74, 0, 0,
] as const;
export const BAJOS = [50, 50, 48, 50, 50, 53, 48, 50, 53, 53, 43, 50, 50, 48, 45, 50] as const;

/** «Pum, pa»: la fundamental en el primer pulso y la quinta en el segundo, como remando. */
export const bajo = (paso: number) => {
  const fundamental = BAJOS[Math.floor(paso / COMPAS) % BAJOS.length];
  return paso % COMPAS === 0 ? fundamental : paso % COMPAS === 3 ? fundamental + 7 : 0;
};

export const MONEDAS = ["moneda1", "moneda2", "moneda3", "moneda4", "moneda5"] as const;
const NOTAS = [74, 77, 79, 81, 84];
export type Sonido = Exclude<Suceso, "moneda"> | typeof MONEDAS[number];
const moneda = (nota: number): SonidoCorto => ({ notas: [[nota, 0, 0.09], [nota + 12, 0.07, 0.28]] });

export const EFECTOS: Record<Sonido, SonidoCorto> = {
  moneda1: moneda(NOTAS[0]), moneda2: moneda(NOTAS[1]), moneda3: moneda(NOTAS[2]), moneda4: moneda(NOTAS[3]), moneda5: moneda(NOTAS[4]),
  abre: { notas: [[81, 0.2, 0.12], [86, 0.3, 0.3]] },
  tesoro: { notas: [[74, 0, 0.16], [78, 0.12, 0.16], [81, 0.24, 0.16], [86, 0.36, 0.6]] },
  final: { notas: [[74, 0, 0.2], [78, 0.14, 0.2], [81, 0.28, 0.2], [86, 0.42, 0.25], [81, 0.6, 0.18], [86, 0.74, 0.9]] },
  // El cañonazo es un «pum» grave y un silbido que baja; la bala que no toca hace «plof» en las nubes.
  dispara: { forma: "triangle", notas: [[40, 0, 0.22], [88, 0.16, 0.12], [85, 0.28, 0.12], [81, 0.4, 0.16]] },
  salpica: { forma: "triangle", notas: [[55, 0, 0.09], [48, 0.06, 0.14]] },
  choca: { forma: "triangle", notas: [[60, 0, 0.1], [54, 0.09, 0.12], [49, 0.18, 0.2]] },
  tocada: { forma: "triangle", notas: [[45, 0, 0.14], [66, 0.08, 0.1], [62, 0.18, 0.1], [57, 0.28, 0.2]] },
};

export const crearSonidoRuta = (ajustes: AjustesSonido) => crearSonidoMinijuego({ corchea: CORCHEA, melodia: MELODIA, bajo }, EFECTOS, ajustes);
