/**
 * Sonido de «El tiovivo del Conde Vampiro» (issue 650), todo generado por código: el «vals del castillo» (a tres por
 * cuatro y en menor, como el organillo de una feria: misterioso pero juguetón) y un sonido corto por cada cosa que pasa.
 */
import { crearSonidoMinijuego, type AjustesSonido, type SonidoCorto, type SonidoMinijuego } from "../minijuegos/sonidoMinijuego.ts";
import type { Suceso } from "./tiovivoConde.ts";

/** Corcheas de cada compás: es un vals. */
export const COMPAS = 6;
/** El vals va a 132 pulsos por minuto. */
const CORCHEA = 60 / 132 / 2;
/** Ocho compases en la menor (MIDI; 0 es silencio) y la fundamental de cada uno. */
export const MELODIA = [
  69, 0, 72, 0, 76, 0, 77, 76, 74, 0, 72, 0, 71, 0, 74, 0, 77, 0, 76, 0, 0, 0, 0, 0,
  69, 0, 72, 0, 76, 0, 81, 79, 77, 0, 74, 0, 76, 0, 74, 72, 71, 0, 69, 0, 0, 0, 0, 0,
] as const;
export const BAJOS = [45, 50, 52, 45, 45, 50, 52, 45] as const;

/** «Chum, pa, pa»: la fundamental en el primer pulso y, más arriba, la quinta en los otros dos. */
export const bajo = (paso: number) => paso % 2 ? 0 : BAJOS[Math.floor(paso / COMPAS) % BAJOS.length] + (paso % COMPAS ? 19 : 0);

export const EFECTOS: Record<Suceso, SonidoCorto> = {
  salta: { forma: "triangle", notas: [[64, 0, 0.08], [71, 0.06, 0.12]] },
  pasa: { notas: [[81, 0, 0.1], [88, 0.08, 0.2]] },
  // Un «blup» que baja: ni golpe ni susto.
  choca: { forma: "triangle", notas: [[62, 0, 0.18], [57, 0.12, 0.3]] },
  // La luna llena y la risita del Conde.
  travesura: { forma: "triangle", notas: [[76, 0, 0.15], [81, 0.12, 0.25], [60, 0.45, 0.12], [64, 0.6, 0.12], [60, 0.75, 0.12], [64, 0.9, 0.2]] },
  final: { notas: [[76, 0, 0.25], [81, 0.15, 0.25], [85, 0.3, 0.25], [88, 0.45, 0.9]] },
};

export const crearSonidoTiovivo = (ajustes: AjustesSonido) => crearSonidoMinijuego({ corchea: CORCHEA, melodia: MELODIA, bajo }, EFECTOS, ajustes);
export type SonidoTiovivo = SonidoMinijuego<Suceso>;
