import type { Idioma } from "../../textos/zonas/letras.ts";

type Voz = { lang: string; localService: boolean };

/** El acento que se busca en cada idioma: castellano de España, catalán e inglés británico. */
export const ACENTO: Readonly<Record<Idioma, string>> = { es: "es-ES", ca: "ca-ES", en: "en-GB" };

/** La mejor voz en el idioma: con su acento antes que con otro y, a igualdad, la que no necesita conexión. Android escribe `es_ES`. */
export function elegirVoz<T extends Voz>(voces: readonly T[], idioma: Idioma = "es"): T | undefined {
  const puntos = (voz: T) => {
    const suyo = voz.lang.replace("_", "-").toLowerCase();
    if (suyo !== idioma && !suyo.startsWith(`${idioma}-`)) return 0;
    return (suyo === ACENTO[idioma].toLowerCase() ? 4 : 2) + (voz.localService ? 1 : 0);
  };
  return voces.reduce<T | undefined>((mejor, voz) => puntos(voz) > (mejor ? puntos(mejor) : 0) ? voz : mejor, undefined);
}
