/**
 * Sonido de «La fruta del Rey Zarzal» (issue 634), todo generado por código: la «marcha del huerto» (alegre y suave, en
 * bucle mientras se juega, con el volumen de música) y un sonido corto por cada cosa que pasa (con el de efectos).
 */
import { crearSonidoMinijuego, type AjustesSonido, type SonidoCorto, type SonidoMinijuego } from "../minijuegos/sonidoMinijuego";

export type EfectoFruta = "coger" | "bien" | "casi" | "aviso" | "cambio" | "final";

/** Segundos de una corchea: la marcha va a 104 pulsos por minuto. */
const CORCHEA = 60 / 104 / 2;
/** Ocho compases de melodía en corcheas (MIDI; 0 es silencio) y la fundamental de cada compás. */
const MELODIA = [
  72, 0, 76, 79, 76, 0, 72, 0, 74, 0, 77, 81, 79, 0, 0, 0,
  76, 0, 79, 84, 81, 0, 79, 0, 77, 76, 74, 0, 72, 0, 0, 0,
] as const;
const BAJOS = [48, 53, 48, 55] as const;

const EFECTOS: Record<EfectoFruta, SonidoCorto> = {
  coger: { notas: [[79, 0, 0.12]] },
  bien: { notas: [[76, 0, 0.18], [83, 0.09, 0.3]] },
  casi: { forma: "triangle", notas: [[62, 0, 0.25], [58, 0.18, 0.4]] },
  aviso: { forma: "triangle", notas: [[55, 0, 0.18], [58, 0.2, 0.18], [55, 0.4, 0.18], [58, 0.6, 0.3]] },
  cambio: { notas: [[67, 0, 0.15], [71, 0.1, 0.15], [74, 0.2, 0.15], [79, 0.3, 0.25]] },
  final: { notas: [[72, 0, 0.25], [76, 0.15, 0.25], [79, 0.3, 0.25], [84, 0.45, 0.9]] },
};

/** El bajo camina: fundamental y quinta, una por pulso. */
const bajo = (paso: number) => paso % 2 ? 0 : BAJOS[Math.floor(paso / 8) % BAJOS.length] + (paso % 4 === 2 ? 7 : 0);

export const crearSonidoFruta = (ajustes: AjustesSonido) => crearSonidoMinijuego({ corchea: CORCHEA, melodia: MELODIA, bajo }, EFECTOS, ajustes);
export type SonidoFruta = SonidoMinijuego<EfectoFruta>;
