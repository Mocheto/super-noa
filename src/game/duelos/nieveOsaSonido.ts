/**
 * Sonido de «La nieve de la Osa Boreal» (issue 681), todo generado por código: la «polca de los copos» (a dos por cuatro
 * y en mayor, saltarina y con notas agudas como campanillas) y un sonido corto por cada cosa que pasa.
 */
import type { Suceso } from "./nieveOsa.ts";
import { crearSonidoMinijuego, type AjustesSonido, type SonidoCorto, type SonidoMinijuego } from "../minijuegos/sonidoMinijuego.ts";

/** Corcheas de cada compás: es una polca. */
export const COMPAS = 4;
/** La polca va a 116 pulsos por minuto. */
const CORCHEA = 60 / 116 / 2;
/** Dieciséis compases en sol mayor (MIDI; 0 es silencio) y la fundamental de cada uno. */
export const MELODIA = [
  79, 0, 83, 86, 84, 83, 81, 0, 78, 0, 81, 84, 83, 81, 79, 0,
  79, 0, 83, 86, 88, 86, 84, 0, 83, 86, 81, 84, 79, 0, 0, 0,
  88, 0, 84, 88, 86, 0, 83, 0, 84, 83, 81, 84, 83, 0, 79, 0,
  88, 0, 84, 88, 86, 83, 79, 83, 81, 84, 78, 81, 79, 0, 0, 0,
] as const;
export const BAJOS = [43, 45, 50, 43, 43, 48, 50, 43, 48, 43, 50, 43, 48, 43, 50, 43] as const;

/** «Chum, pa»: la fundamental en el primer pulso y la quinta, más arriba, en el otro. */
export const bajo = (paso: number) => paso % 2 ? 0 : BAJOS[Math.floor(paso / COMPAS) % BAJOS.length] + (paso % COMPAS ? 19 : 0);

export const EFECTOS: Record<Suceso, SonidoCorto> = {
  hecha: { forma: "triangle", notas: [[72, 0, 0.06]] },
  lanza: { forma: "triangle", notas: [[67, 0, 0.07], [74, 0.05, 0.1]] },
  falla: { forma: "triangle", notas: [[55, 0, 0.1]] },
  acierta: { notas: [[83, 0, 0.1], [90, 0.08, 0.22]] },
  avisa: { notas: [[78, 0, 0.09], [78, 0.14, 0.09]] },
  // La bola que viene baja de tono; el bolazo es un «puf» blando.
  tiran: { forma: "triangle", notas: [[76, 0, 0.12], [72, 0.1, 0.12], [68, 0.2, 0.16]] },
  bolazo: { forma: "triangle", notas: [[58, 0, 0.16], [53, 0.1, 0.28]] },
  // El muñeco terminado y la risa de la Osa.
  travesura: { forma: "triangle", notas: [[79, 0, 0.15], [83, 0.12, 0.15], [86, 0.24, 0.25], [55, 0.6, 0.12], [59, 0.75, 0.12], [55, 0.9, 0.12], [59, 1.05, 0.2]] },
  final: { notas: [[79, 0, 0.25], [83, 0.15, 0.25], [86, 0.3, 0.25], [91, 0.45, 0.9]] },
};

export const crearSonidoNieve = (ajustes: AjustesSonido) => crearSonidoMinijuego({ corchea: CORCHEA, melodia: MELODIA, bajo }, EFECTOS, ajustes);
export type SonidoNieve = SonidoMinijuego<Suceso>;
