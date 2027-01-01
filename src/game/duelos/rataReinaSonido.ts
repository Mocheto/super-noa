/** Sonido del duelo de la Rata Reina, generado por código: una marcha saltarina en sol mayor y un sonido corto por cada cosa que pasa. */
import { crearSonidoMinijuego, type AjustesSonido, type SonidoCorto } from "../minijuegos/sonidoMinijuego.ts";

/** Corcheas de cada compás, a dos por cuatro y 116 pulsos por minuto. */
export const COMPAS = 4;
const CORCHEA = 60 / 116 / 2;
/** Dieciséis compases (MIDI; 0 es silencio) y la fundamental de cada uno. */
export const MELODIA = [
  67, 0, 71, 74, 79, 0, 74, 0, 76, 74, 72, 76, 74, 0, 0, 0,
  67, 0, 71, 74, 79, 0, 83, 0, 81, 78, 74, 78, 79, 0, 0, 0,
  76, 0, 79, 76, 74, 0, 71, 0, 72, 0, 76, 72, 71, 0, 67, 0,
  76, 79, 76, 72, 74, 71, 67, 0, 69, 0, 78, 0, 79, 0, 0, 0,
] as const;
export const BAJOS = [43, 43, 48, 50, 43, 43, 50, 43, 48, 43, 48, 43, 48, 43, 50, 43] as const;
/** De puntillas: la fundamental en el primer pulso y la quinta, más arriba, en el otro. */
export const bajo = (paso: number) => paso % 2 ? 0 : BAJOS[Math.floor(paso / COMPAS) % BAJOS.length] + (paso % COMPAS ? 19 : 0);

export type SonidoRata = "pillada" | "huye" | "empujon" | "gana";
export const EFECTOS: Record<SonidoRata, SonidoCorto> = {
  pillada: { notas: [[76, 0, 0.14], [79, 0.1, 0.14], [83, 0.2, 0.14], [88, 0.3, 0.35]] },
  huye: { notas: [[74, 0, 0.1], [79, 0.07, 0.1], [83, 0.14, 0.1], [86, 0.21, 0.2]] },
  empujon: { forma: "triangle", notas: [[57, 0, 0.14], [50, 0.1, 0.22]] },
  gana: { notas: [[79, 0, 0.25], [83, 0.15, 0.25], [86, 0.3, 0.25], [91, 0.45, 0.9]] },
};

export const crearSonidoRata = (ajustes: AjustesSonido) => crearSonidoMinijuego({ corchea: CORCHEA, melodia: MELODIA, bajo }, EFECTOS, ajustes);
