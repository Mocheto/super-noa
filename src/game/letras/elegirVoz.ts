type Voz = { lang: string; localService: boolean };

/** La mejor voz en español: de España antes que de otro país y, a igualdad, la que no necesita conexión. Android escribe `es_ES`. */
export function elegirVoz<T extends Voz>(voces: readonly T[]): T | undefined {
  const puntos = (voz: T) => {
    const idioma = voz.lang.replace("_", "-").toLowerCase();
    if (idioma !== "es" && !idioma.startsWith("es-")) return 0;
    return (idioma === "es-es" ? 4 : 2) + (voz.localService ? 1 : 0);
  };
  return voces.reduce<T | undefined>((mejor, voz) => puntos(voz) > (mejor ? puntos(mejor) : 0) ? voz : mejor, undefined);
}
