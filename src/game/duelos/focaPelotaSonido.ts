/** Sonido del duelo de la foca, generado por código: una marcha de circo sobre hielo en do, con el bajo dando botes, y un sonido corto por cada cosa que pasa. */
import { crearSonidoMinijuego, type AjustesSonido, type SonidoCorto } from "../minijuegos/sonidoMinijuego.ts";
import type { SucesoFoca } from "./focaPelota.ts";

/** Corcheas de cada compás, a cuatro por cuatro y 112 pulsos por minuto. */
export const COMPAS = 8;
const CORCHEA = 60 / 112 / 2;
/** Dieciséis compases (MIDI; 0 es silencio) y la fundamental de cada uno. */
export const MELODIA = [
  72, 0, 76, 79, 0, 76, 72, 0, 74, 0, 77, 81, 0, 77, 74, 0, 71, 0, 74, 79, 0, 77, 74, 71, 72, 0, 67, 0, 72, 0, 0, 0,
  72, 0, 76, 79, 0, 76, 72, 0, 69, 0, 72, 76, 0, 72, 69, 0, 77, 76, 74, 0, 71, 0, 74, 0, 72, 0, 76, 0, 72, 0, 0, 0,
  69, 0, 72, 0, 76, 0, 0, 76, 77, 0, 76, 0, 74, 0, 0, 0, 67, 0, 71, 0, 74, 0, 0, 74, 76, 0, 74, 0, 72, 0, 0, 0,
  69, 69, 72, 0, 74, 74, 77, 0, 76, 76, 79, 0, 81, 0, 79, 0, 77, 0, 76, 0, 74, 0, 71, 0, 72, 79, 76, 79, 72, 0, 0, 0,
] as const;
export const BAJOS = [48, 50, 43, 48, 48, 45, 43, 48, 45, 50, 43, 48, 53, 48, 43, 48] as const;
/** Bota como la pelota: fundamental, octava, quinta y octava. */
export const bajo = (paso: number) => paso % 2 ? 0 : BAJOS[Math.floor(paso / COMPAS) % BAJOS.length] + [0, 12, 7, 12][paso % COMPAS / 2];

export const EFECTOS: Record<SucesoFoca, SonidoCorto> = {
  apunta: { forma: "triangle", notas: [[67, 0, .1], [67, .14, .12]] },
  lanza: { forma: "triangle", notas: [[60, 0, .08], [67, .07, .08], [74, .14, .18]] },
  sopla: { forma: "sawtooth", notas: [[62, 0, .1], [65, .08, .1], [60, .18, .26]] },
  cabezazo: { notas: [[72, 0, .07], [79, .06, .08], [84, .13, .12], [91, .22, .24]] },
  boing: { forma: "triangle", notas: [[55, 0, .08], [62, .07, .18]] },
  cae: { forma: "triangle", notas: [[64, 0, .12], [57, .1, .14], [50, .22, .28]] },
  hiela: { notas: [[88, 0, .06], [84, .07, .06], [91, .14, .1]] },
  pincha: { forma: "sawtooth", notas: [[70, 0, .07], [58, .06, .2]] },
  contenta: { notas: [[72, 0, .14], [76, .12, .14], [79, .24, .14], [84, .36, .5]] },
  gana: { notas: [[72, 0, .25], [76, .15, .25], [79, .3, .25], [84, .45, .9]] },
};

export const crearSonidoFoca = (ajustes: AjustesSonido) => crearSonidoMinijuego({ corchea: CORCHEA, melodia: MELODIA, bajo }, EFECTOS, ajustes);
