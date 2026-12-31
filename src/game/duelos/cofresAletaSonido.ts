/**
 * Sonido de «Los cofres de Don Aleta» (issue 642), todo generado por código: el «vals de la laguna» (a tres por cuatro,
 * tranquilo como las olas, en bucle mientras se juega) y un sonido corto por cada cosa que pasa.
 */
import { crearSonidoMinijuego, type AjustesSonido, type SonidoCorto, type SonidoMinijuego } from "../minijuegos/sonidoMinijuego.ts";
import type { Suceso } from "./cofresAleta.ts";

/** Corcheas de cada compás: es un vals. */
export const COMPAS = 6;
/** El vals va a 108 pulsos por minuto. */
const CORCHEA = 60 / 108 / 2;
/** Ocho compases en fa mayor (MIDI; 0 es silencio) y la fundamental de cada uno. */
export const MELODIA = [
  72, 0, 77, 0, 81, 0, 79, 0, 77, 0, 74, 0, 70, 0, 74, 0, 77, 0, 76, 0, 0, 0, 72, 0,
  72, 0, 77, 0, 81, 0, 82, 0, 81, 0, 77, 0, 79, 0, 76, 0, 72, 0, 77, 0, 0, 0, 0, 0,
] as const;
export const BAJOS = [53, 50, 46, 48, 53, 46, 48, 53] as const;

/** «Chum, pa, pa»: la fundamental en el primer pulso y la quinta en los otros dos. */
export const bajo = (paso: number) => paso % 2 ? 0 : BAJOS[Math.floor(paso / COMPAS) % BAJOS.length] + (paso % COMPAS ? 7 : 0);

export const EFECTOS: Record<Suceso, SonidoCorto> = {
  coge: { notas: [[77, 0, 0.12], [84, 0.08, 0.2]] },
  entrega: { notas: [[72, 0, 0.15], [77, 0.1, 0.15], [81, 0.2, 0.3]] },
  // Un «blup» que baja: ni golpe ni susto.
  choca: { forma: "triangle", notas: [[62, 0, 0.18], [57, 0.12, 0.3]] },
  travesura: { forma: "triangle", notas: [[53, 0, 0.18], [57, 0.2, 0.18], [53, 0.4, 0.18], [57, 0.6, 0.3]] },
  final: { notas: [[77, 0, 0.25], [81, 0.15, 0.25], [84, 0.3, 0.25], [89, 0.45, 0.9]] },
};

export const crearSonidoCofres = (ajustes: AjustesSonido) => crearSonidoMinijuego({ corchea: CORCHEA, melodia: MELODIA, bajo }, EFECTOS, ajustes);
export type SonidoCofres = SonidoMinijuego<Suceso>;
