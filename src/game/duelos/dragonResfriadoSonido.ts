/** Sonido del duelo del dragón resfriado, generado por código: un vals torpón en re menor que acaba en mayor y un sonido corto por cada cosa que pasa. */
import { crearSonidoMinijuego, type AjustesSonido, type SonidoCorto } from "../minijuegos/sonidoMinijuego.ts";
import type { SucesoDragon } from "./dragonResfriado.ts";

/** Corcheas de cada compás, a tres por cuatro y 132 pulsos por minuto. */
export const COMPAS = 6;
const CORCHEA = 60 / 132 / 2;
/** Dieciséis compases (MIDI; 0 es silencio) y la fundamental de cada uno. */
export const MELODIA = [
  62, 0, 65, 0, 69, 0, 70, 69, 65, 0, 62, 0, 67, 0, 70, 0, 74, 0, 73, 0, 69, 0, 0, 0,
  74, 0, 72, 70, 69, 0, 70, 0, 67, 0, 65, 0, 64, 0, 67, 0, 73, 0, 74, 0, 0, 0, 69, 0,
  77, 0, 76, 74, 72, 0, 74, 0, 70, 0, 67, 0, 72, 0, 70, 69, 67, 0, 69, 0, 65, 0, 0, 0,
  70, 0, 74, 0, 79, 0, 78, 0, 74, 0, 69, 0, 73, 0, 76, 0, 79, 0, 78, 0, 74, 0, 0, 0,
] as const;
export const BAJOS = [38, 38, 43, 45, 46, 43, 45, 38, 41, 43, 36, 41, 43, 38, 45, 38] as const;
/** Pum, chin, chin: la fundamental y la quinta, más arriba, dos veces. */
export const bajo = (paso: number) => paso % 2 ? 0 : BAJOS[Math.floor(paso / COMPAS) % BAJOS.length] + (paso % COMPAS ? 19 : 0);

export const EFECTOS: Record<SucesoDragon, SonidoCorto> = {
  aviso: { forma: "triangle", notas: [[57, 0, .25], [61, .3, .25], [66, .6, .4]] },
  achis: { forma: "sawtooth", notas: [[76, 0, .08], [50, .07, .3], [43, .15, .45]] },
  pillada: { forma: "triangle", notas: [[57, 0, .14], [50, .1, .22]] },
  derrite: { forma: "triangle", notas: [[84, 0, .07], [79, .05, .09]] },
  derretida: { notas: [[74, 0, .1], [81, .08, .18]] },
  coge: { notas: [[74, 0, .12], [78, .09, .12], [81, .18, .24]] },
  lanza: { forma: "triangle", notas: [[69, 0, .08], [76, .07, .12]] },
  traga: { notas: [[62, 0, .14], [69, .12, .14], [74, .24, .14], [78, .36, .4]] },
  contento: { notas: [[74, 0, .18], [78, .14, .18], [81, .28, .18], [86, .42, .6]] },
  gana: { notas: [[74, 0, .25], [78, .15, .25], [81, .3, .25], [86, .45, .9]] },
};

export const crearSonidoDragon = (ajustes: AjustesSonido) => crearSonidoMinijuego({ corchea: CORCHEA, melodia: MELODIA, bajo }, EFECTOS, ajustes);
