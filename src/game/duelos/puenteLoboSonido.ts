/**
 * Sonido de «El puente del Gran Lobo» (issue 672), todo generado por código: la «ronda de la luna» (a cuatro por cuatro,
 * con pasos de puntillas) y un sonido corto por cada cosa que pasa.
 */
import { crearSonidoMinijuego, type AjustesSonido, type SonidoCorto, type SonidoMinijuego } from "../minijuegos/sonidoMinijuego.ts";
import type { Suceso } from "./puenteLobo.ts";

/** Corcheas de cada compás. */
export const COMPAS = 8;
/** La ronda va a 112 pulsos por minuto. */
const CORCHEA = 60 / 112 / 2;
/** Ocho compases en re menor (MIDI; 0 es silencio) y la fundamental de cada uno. */
export const MELODIA = [
  74, 0, 0, 77, 0, 0, 81, 0, 79, 0, 77, 0, 76, 0, 0, 0, 74, 0, 0, 77, 0, 0, 74, 0, 72, 0, 69, 0, 0, 0, 0, 0,
  70, 0, 0, 74, 0, 0, 77, 0, 76, 0, 74, 0, 72, 0, 0, 0, 69, 0, 73, 0, 76, 0, 79, 0, 77, 0, 74, 0, 0, 0, 0, 0,
] as const;
export const BAJOS = [50, 48, 50, 45, 46, 48, 45, 50] as const;

/** De puntillas: la fundamental en los pulsos uno y tres, y la quinta en los otros dos. */
export const bajo = (paso: number) => paso % 2 ? 0 : BAJOS[Math.floor(paso / COMPAS) % BAJOS.length] + (paso % 4 ? 7 : 0);

export const EFECTOS: Record<Suceso, SonidoCorto> = {
  // «Toc, toc»: el lobito golpea su tronco antes de salir.
  avisa: { forma: "triangle", notas: [[55, 0, 0.07], [55, 0.16, 0.07]] },
  cruza: { notas: [[81, 0, 0.1], [86, 0.08, 0.2]] },
  // Un «chof» que baja: ni golpe ni susto.
  empuja: { forma: "triangle", notas: [[62, 0, 0.16], [57, 0.12, 0.16], [50, 0.3, 0.3]] },
  // El aullido del Gran Lobo: sube, se queda y baja.
  farol: { notas: [[62, 0, 0.2], [66, 0.12, 0.2], [69, 0.24, 0.9], [67, 0.95, 0.25], [64, 1.1, 0.35]] },
  final: { notas: [[74, 0, 0.25], [78, 0.15, 0.25], [81, 0.3, 0.25], [86, 0.45, 0.9]] },
};

export const crearSonidoPuente = (ajustes: AjustesSonido) => crearSonidoMinijuego({ corchea: CORCHEA, melodia: MELODIA, bajo }, EFECTOS, ajustes);
export type SonidoPuente = SonidoMinijuego<Suceso>;
