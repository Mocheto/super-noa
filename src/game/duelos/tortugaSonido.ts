/** Sonido del duelo de la tortuga, generado por código: una nana de mar en fa, lenta y mecida como las olas, y un sonido corto por cada cosa que pasa. */
import { crearSonidoMinijuego, type AjustesSonido, type SonidoCorto } from "../minijuegos/sonidoMinijuego.ts";
import type { SucesoTortuga } from "./tortuga.ts";

/** Corcheas de cada compás, a seis por ocho y 176 corcheas por minuto. */
export const COMPAS = 6;
const CORCHEA = 60 / 176;
/** Dieciséis compases (MIDI; 0 es silencio) y la fundamental de cada uno. */
export const MELODIA = [
  65, 0, 69, 72, 0, 69, 70, 0, 74, 77, 0, 0, 72, 0, 69, 67, 0, 65, 67, 0, 0, 0, 0, 0,
  65, 0, 69, 72, 0, 77, 74, 0, 70, 65, 0, 0, 67, 0, 69, 70, 0, 64, 65, 0, 0, 0, 0, 0,
  74, 0, 0, 77, 0, 74, 72, 0, 0, 69, 0, 0, 70, 0, 72, 74, 0, 70, 72, 0, 0, 0, 0, 0,
  81, 0, 77, 74, 0, 77, 79, 0, 76, 72, 0, 0, 70, 0, 67, 64, 0, 67, 65, 0, 72, 77, 0, 0,
] as const;
export const BAJOS = [41, 46, 41, 48, 41, 46, 48, 41, 38, 41, 46, 48, 38, 48, 48, 41] as const;
/** La ola: sube en la primera mitad del compás y baja en la segunda. */
export const bajo = (paso: number) => paso % 2 ? 0 : BAJOS[Math.floor(paso / COMPAS) % BAJOS.length] + [0, 7, 12][paso % COMPAS / 2];

export const EFECTOS: Record<SucesoTortuga | "pincha", SonidoCorto> = {
  sale: { forma: "triangle", notas: [[62, 0, .1], [58, .1, .2]] },
  quita: { notas: [[77, 0, .08], [81, .07, .1], [84, .15, .26]] },
  despierta: { forma: "sawtooth", notas: [[41, 0, .3], [46, .22, .3], [53, .46, .5]] },
  nuca: { forma: "triangle", notas: [[55, 0, .08], [50, .07, .16]] },
  pincha: { forma: "sawtooth", notas: [[70, 0, .07], [58, .06, .2]] },
  gana: { notas: [[65, 0, .25], [69, .15, .25], [72, .3, .25], [77, .45, .9]] },
};

export const crearSonidoTortuga = (ajustes: AjustesSonido) => crearSonidoMinijuego({ corchea: CORCHEA, melodia: MELODIA, bajo }, EFECTOS, ajustes);
