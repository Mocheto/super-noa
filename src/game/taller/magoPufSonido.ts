/**
 * Sonido de «Pilla al mago», todo generado por código: una marcha de puntillas, en menor y juguetona, y un sonido corto
 * por cada cosa que pasa.
 */
import type { SucesoMago } from "./magoPuf.ts";
import { crearSonidoMinijuego, type AjustesSonido, type SonidoCorto, type SonidoMinijuego } from "../minijuegos/sonidoMinijuego.ts";

/** Corcheas de cada compás: a dos por cuatro. */
export const COMPAS = 4;
/** La marcha va a 104 pulsos por minuto. */
const CORCHEA = 60 / 104 / 2;
/** Dieciséis compases en la menor (MIDI; 0 es silencio) y la fundamental de cada uno. */
export const MELODIA = [
  69, 0, 72, 0, 76, 0, 72, 0, 71, 68, 71, 74, 72, 0, 0, 0,
  69, 0, 72, 0, 76, 0, 81, 0, 80, 77, 74, 71, 69, 0, 0, 0,
  77, 0, 76, 74, 76, 0, 72, 0, 74, 0, 72, 71, 72, 0, 69, 0,
  77, 76, 74, 72, 71, 0, 76, 0, 80, 0, 76, 0, 69, 0, 0, 0,
] as const;
export const BAJOS = [45, 45, 40, 45, 45, 45, 40, 45, 50, 45, 40, 45, 50, 40, 40, 45] as const;
/** De puntillas: la fundamental en el primer pulso y la quinta, más arriba, en el otro. */
export const bajo = (paso: number) => paso % 2 ? 0 : BAJOS[Math.floor(paso / COMPAS) % BAJOS.length] + (paso % COMPAS ? 19 : 0);

export const EFECTOS: Record<SucesoMago, SonidoCorto> = {
  salto: { forma: "triangle", notas: [[64, 0, 0.06], [71, 0.04, 0.09]] },
  forma: { notas: [[72, 0, 0.18], [76, 0.07, 0.18], [79, 0.14, 0.18], [84, 0.21, 0.25]] },
  luz: { notas: [[79, 0, 0.2]] },
  abre: { notas: [[76, 0, 0.2], [81, 0.11, 0.25]] },
  pompas: { notas: [[79, 0, 0.1], [83, 0.06, 0.1], [88, 0.12, 0.2]] },
  polen: { notas: [[83, 0, 0.2]] },
  fuego: { forma: "sawtooth", notas: [[50, 0, 0.1], [43, 0.06, 0.16]] },
  derrite: { notas: [[77, 0, 0.1], [65, 0.08, 0.2]] },
  hielo: { notas: [[71, 0, 0.12], [83, 0.1, 0.25]] },
  caida: { forma: "triangle", notas: [[62, 0, 0.12], [55, 0.1, 0.22]] },
  manzana: { notas: [[84, 0, 0.12]] },
  pegatina: { notas: [[84, 0, 0.12], [88, 0.1, 0.25]] },
  sale: { notas: [[79, 0, 0.2]] },
  pillado: { notas: [[76, 0, 0.14], [81, 0.1, 0.14], [84, 0.2, 0.14], [88, 0.3, 0.35]] },
  // Se escapa hacia arriba, y el humo se deshace hacia abajo.
  huye: { notas: [[71, 0, 0.1], [76, 0.08, 0.1], [81, 0.16, 0.1], [86, 0.24, 0.2]] },
  humo: { forma: "triangle", notas: [[60, 0, 0.14], [56, 0.1, 0.14], [51, 0.2, 0.25]] },
  gana: { notas: [[81, 0, 0.25], [84, 0.15, 0.25], [88, 0.3, 0.25], [93, 0.45, 0.9]] },
};

export const crearSonidoMago = (ajustes: AjustesSonido) => crearSonidoMinijuego({ corchea: CORCHEA, melodia: MELODIA, bajo }, EFECTOS, ajustes);
export type SonidoMago = SonidoMinijuego<SucesoMago>;
