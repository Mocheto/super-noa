/**
 * Sonido de «Las piedras de lava» (issue 741), todo generado por código: la «marcha del volcán» (a cuatro, en re menor que
 * acaba en mayor, con el bajo a saltos como las piedras) y un sonido corto por cada cosa que pasa.
 */
import type { Suceso } from "./lavaRubi.ts";
import { crearSonidoMinijuego, type AjustesSonido, type SonidoCorto } from "../minijuegos/sonidoMinijuego.ts";

/** Corcheas de cada compás. */
export const COMPAS = 8;
/** La marcha va a 104 pulsos por minuto. */
const CORCHEA = 60 / 104 / 2;
/** Ocho compases (MIDI; 0 es silencio) y la fundamental de cada uno. */
export const MELODIA = [
  74, 0, 74, 77, 81, 0, 77, 0, 79, 0, 77, 76, 74, 0, 0, 0,
  72, 0, 72, 76, 79, 0, 76, 0, 77, 0, 76, 72, 69, 0, 0, 0,
  74, 0, 74, 77, 81, 0, 82, 81, 79, 0, 82, 0, 81, 0, 77, 0,
  79, 77, 76, 0, 77, 76, 73, 0, 74, 0, 78, 0, 81, 0, 0, 0,
] as const;
export const BAJOS = [38, 43, 36, 41, 38, 43, 45, 38] as const;

/** La fundamental y su octava a saltos, en los pulsos. */
export const bajo = (paso: number) => paso % 2 ? 0 : BAJOS[Math.floor(paso / COMPAS) % BAJOS.length] + (paso % 4 ? 12 : 0);

export const EFECTOS: Record<Suceso, SonidoCorto> = {
  carga: { forma: "triangle", notas: [[62, 0, 0.08], [66, 0.07, 0.1]] },
  salta: { forma: "triangle", notas: [[69, 0, 0.07], [76, 0.06, 0.07], [81, 0.12, 0.12]] },
  llega: { notas: [[78, 0, 0.08], [86, 0.07, 0.2]] },
  // «Plop» y unas burbujas que suben: la pompa que la recoge.
  cae: { forma: "triangle", notas: [[60, 0, 0.12], [53, 0.09, 0.16], [72, 0.4, 0.08], [77, 0.55, 0.08], [81, 0.7, 0.14]] },
  // El rubí y el aleteo de la Dragona.
  travesura: { forma: "triangle", notas: [[74, 0, 0.15], [78, 0.12, 0.15], [81, 0.24, 0.15], [86, 0.36, 0.3], [50, 0.75, 0.12], [54, 0.93, 0.12], [50, 1.11, 0.12], [54, 1.29, 0.2]] },
  final: { notas: [[74, 0, 0.25], [78, 0.15, 0.25], [81, 0.3, 0.25], [86, 0.45, 0.9]] },
};

export const crearSonidoLava = (ajustes: AjustesSonido) => crearSonidoMinijuego({ corchea: CORCHEA, melodia: MELODIA, bajo }, EFECTOS, ajustes);
