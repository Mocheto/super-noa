/**
 * El contrato de los rincones de la casa (la jaula de hámsters, la madriguera y la pecera): lo que la casa le pide a
 * cualquiera de ellos. Cada rincón conoce sus zonas y dice si un toque era suyo; el orden en que se le ofrece está en
 * `queSeToca` (`casaInteraccion.ts`). Lo propio de cada uno (rellenar, dar de comer…) va aparte, en sus mandos.
 */
import { AMPLIACION_JARDIN } from "../casa/casaConejos.ts";
import { SITIO_JAULA } from "../casa/casaHamsters.ts";

type Punto = { x: number; y: number };

/** Lo que hace todo rincón; los puntos van en px de escena. */
export type MandosRincon = {
  /** Un toque sin mover el dedo. `false` si ahí no hay nada suyo. */
  tocar: (punto: Punto) => boolean;
};
/** Un rincón del que se puede coger algo y llevarlo con el dedo. */
export type RinconArrastrable = {
  /** Coge lo que haya bajo el dedo; `false` si no hay nada que coger. */
  coger: (punto: Punto) => boolean;
  mover: (punto: Punto) => void;
  soltar: () => void;
};
/** Un rincón con partes que se decoran: al cambiar una, alguien va a estrenarla. */
export type RinconEstrenable<Parte> = { estrenar: (parte: Parte) => void };

export type RinconId = "jaula" | "madriguera" | "pecera";

/** Dónde está la vista: la estancia, si se ha bajado a la madriguera y el trozo de escena que se ve. */
export type Mirada = { enJardin: boolean; bajoTierra: boolean; vistaX: number; anchoVisible: number };

/** ¿Está Noa mirando el rincón? Con ello la casa elige la bandeja. */
export const MIRANDO: Readonly<Record<RinconId, (mirada: Mirada) => boolean>> = {
  jaula: ({ enJardin, vistaX, anchoVisible }) => !enJardin && vistaX + anchoVisible / 2 < SITIO_JAULA.zona.hasta,
  madriguera: ({ enJardin, bajoTierra, vistaX }) => enJardin && (bajoTierra || vistaX <= -AMPLIACION_JARDIN / 2),
  // No tiene bandeja propia: mirarla no cambia nada.
  pecera: () => false,
};
