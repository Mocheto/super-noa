/** Sonido del duelo del Oso Goloso, generado por código: una polca de puntillas en sol, con el oso en el bajo, y un sonido corto por cada cosa que pasa. */
import { crearSonidoMinijuego, type AjustesSonido, type SonidoCorto } from "../minijuegos/sonidoMinijuego.ts";
import type { SucesoOso } from "./osoGoloso.ts";

/** Corcheas de cada compás, a cuatro por cuatro y 116 pulsos por minuto. */
export const COMPAS = 8;
const CORCHEA = 60 / 116 / 2;
/** Dieciséis compases (MIDI; 0 es silencio) y la fundamental de cada uno. */
export const MELODIA = [
  67, 0, 71, 0, 74, 74, 71, 0, 69, 0, 72, 0, 76, 0, 0, 0, 74, 0, 71, 0, 67, 67, 71, 0, 69, 0, 66, 0, 62, 0, 0, 0,
  67, 0, 71, 0, 74, 74, 71, 0, 72, 0, 76, 0, 79, 0, 0, 0, 78, 76, 74, 72, 71, 0, 69, 0, 67, 0, 71, 0, 67, 0, 0, 0,
  64, 0, 67, 0, 71, 0, 67, 0, 64, 0, 66, 0, 67, 0, 0, 0, 60, 0, 64, 0, 67, 0, 72, 0, 71, 0, 69, 0, 66, 0, 0, 0,
  76, 76, 74, 0, 72, 72, 71, 0, 72, 72, 71, 0, 69, 0, 0, 0, 66, 67, 69, 71, 72, 74, 76, 78, 79, 0, 74, 0, 67, 0, 0, 0,
] as const;
export const BAJOS = [43, 45, 43, 38, 43, 48, 38, 43, 40, 40, 48, 38, 48, 45, 38, 43] as const;
/** El oso camina: la fundamental y la quinta, y un toque arriba a contratiempo. */
export const bajo = (paso: number) => paso % 2 ? 0 : BAJOS[Math.floor(paso / COMPAS) % BAJOS.length] + [0, 12, 7, 12][paso % COMPAS / 2];

export const EFECTOS: Record<SucesoOso, SonidoCorto> = {
  mira: { forma: "triangle", notas: [[48, 0, .16], [52, .14, .22]] },
  duda: { forma: "triangle", notas: [[64, 0, .1], [60, .12, .1], [67, .26, .2]] },
  tantea: { forma: "triangle", notas: [[72, 0, .08], [72, .14, .08], [72, .28, .08]] },
  roba: { forma: "sawtooth", notas: [[55, 0, .14], [50, .12, .18], [46, .26, .3]] },
  cosquillas: { notas: [[79, 0, .07], [83, .07, .07], [79, .14, .07], [86, .21, .08], [83, .28, .08], [91, .36, .22]] },
  no: { forma: "triangle", notas: [[58, 0, .1], [55, .1, .16]] },
  gota: { forma: "triangle", notas: [[62, 0, .1], [56, .07, .24]] },
  contento: { notas: [[67, 0, .14], [71, .12, .14], [74, .24, .14], [79, .36, .5]] },
  gana: { notas: [[67, 0, .25], [71, .15, .25], [74, .3, .25], [79, .45, .9]] },
};

export const crearSonidoOso = (ajustes: AjustesSonido) => crearSonidoMinijuego({ corchea: CORCHEA, melodia: MELODIA, bajo }, EFECTOS, ajustes);
