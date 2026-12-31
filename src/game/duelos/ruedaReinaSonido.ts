/**
 * Sonido de «La rueda de la Reina Arcoíris» (issue 731), todo generado por código: la «ronda de las nubes» (a tres por
 * cuatro y en mayor, como una caja de música) y un sonido corto por cada cosa que pasa. Cada color tiene su nota: al
 * acertar suena la suya, y un arcoíris entero es una escalera.
 */
import type { ColorId, Suceso } from "./ruedaReina.ts";
import { crearSonidoMinijuego, type AjustesSonido, type SonidoCorto } from "../minijuegos/sonidoMinijuego.ts";

/** Corcheas de cada compás: es una ronda a tres. */
export const COMPAS = 6;
/** A 126 pulsos por minuto. */
const CORCHEA = 60 / 126 / 2;
/** Dieciséis compases en re mayor (MIDI; 0 es silencio) y la fundamental de cada uno. */
export const MELODIA = [
  81, 0, 78, 0, 81, 0, 86, 0, 0, 0, 85, 83, 81, 0, 79, 0, 78, 0, 76, 0, 0, 0, 0, 0,
  79, 0, 76, 0, 79, 0, 85, 0, 0, 0, 83, 81, 79, 0, 78, 0, 76, 0, 78, 0, 0, 0, 0, 0,
  83, 0, 79, 0, 83, 0, 81, 0, 78, 0, 74, 0, 79, 0, 78, 79, 81, 83, 81, 0, 0, 0, 0, 0,
  83, 0, 85, 0, 86, 0, 81, 0, 78, 0, 74, 0, 76, 0, 79, 0, 73, 0, 74, 0, 0, 0, 0, 0,
] as const;
export const BAJOS = [50, 43, 50, 45, 45, 45, 45, 50, 43, 50, 43, 45, 43, 50, 45, 50] as const;

/** «Chum, pa, pa»: la fundamental en el primer pulso y la quinta, más arriba, en los otros dos. */
export const bajo = (paso: number) => paso % 2 ? 0 : BAJOS[Math.floor(paso / COMPAS) % BAJOS.length] + (paso % COMPAS ? 19 : 0);

export const NOTA_DE_COLOR: Record<ColorId, number> = { rojo: 74, naranja: 76, amarillo: 78, verde: 81, azul: 83, violeta: 86 };
export type Sonido = Exclude<Suceso, "acierta"> | ColorId;
const campana = (nota: number): SonidoCorto => ({ notas: [[nota, 0, 0.14], [nota + 12, 0.09, 0.3]] });

export const EFECTOS: Record<Sonido, SonidoCorto> = {
  rojo: campana(NOTA_DE_COLOR.rojo), naranja: campana(NOTA_DE_COLOR.naranja), amarillo: campana(NOTA_DE_COLOR.amarillo),
  verde: campana(NOTA_DE_COLOR.verde), azul: campana(NOTA_DE_COLOR.azul), violeta: campana(NOTA_DE_COLOR.violeta),
  cae: { forma: "triangle", notas: [[90, 0, 0.07], [86, 0.06, 0.1]] },
  gira: { forma: "triangle", notas: [[67, 0, 0.04]] },
  // El soplido sube y baja; la gota que rebota es un «pop» blando.
  sopla: { forma: "triangle", notas: [[62, 0, 0.12], [66, 0.08, 0.12], [69, 0.16, 0.12], [66, 0.26, 0.12], [62, 0.36, 0.2]] },
  falla: { forma: "triangle", notas: [[62, 0, 0.1], [57, 0.09, 0.2]] },
  arcoiris: { notas: [[74, 0.2, 0.2], [76, 0.3, 0.2], [78, 0.4, 0.2], [81, 0.5, 0.2], [83, 0.6, 0.2], [86, 0.7, 0.6]] },
  final: { notas: [[74, 0.2, 0.25], [78, 0.35, 0.25], [81, 0.5, 0.25], [86, 0.65, 0.25], [90, 0.8, 0.9]] },
};

export const crearSonidoRueda = (ajustes: AjustesSonido) => crearSonidoMinijuego({ corchea: CORCHEA, melodia: MELODIA, bajo }, EFECTOS, ajustes);
