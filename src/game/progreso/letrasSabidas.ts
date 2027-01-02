/** Campo opcional `letrasSabidas` del progreso: cómo va cada letra («es:r»), para el repaso. No mira el catálogo de los libros, que va en otro bloque. */
export type CuentaDeLetra = { /** Veces a la primera. */ bien: number; /** Sube al fallarla y baja al acertarla a la primera; a cero, ya no cuesta. */ cuesta: number };
export type LetrasSabidas = Record<string, CuentaDeLetra>;

const MAXIMO_BIEN = 99;
const MAXIMO_CUESTA = 4;
/** Un fallo pesa dos aciertos: la letra vuelve hasta que sale bien dos veces. */
const AL_FALLAR = 2;

const entre = (valor: unknown, maximo: number) => Number.isSafeInteger(valor) ? Math.min(maximo, Math.max(0, valor as number)) : 0;

export function normalizeLetrasSabidas(raw: unknown): LetrasSabidas | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const limpias = Object.entries(raw).flatMap(([clave, cuenta]): [string, CuentaDeLetra][] => {
    if (!/^[a-z]{2}:[a-zñç]{1,2}$/.test(clave) || !cuenta || typeof cuenta !== "object") return [];
    const { bien, cuesta } = cuenta as Record<string, unknown>;
    return [[clave, { bien: entre(bien, MAXIMO_BIEN), cuesta: entre(cuesta, MAXIMO_CUESTA) }]];
  });
  return limpias.length ? Object.fromEntries(limpias) : undefined;
}

export function apuntar(sabidas: LetrasSabidas | undefined, clave: string, aLaPrimera: boolean): LetrasSabidas {
  const { bien, cuesta } = sabidas?.[clave] ?? { bien: 0, cuesta: 0 };
  return { ...sabidas, [clave]: aLaPrimera ? { bien: entre(bien + 1, MAXIMO_BIEN), cuesta: entre(cuesta - 1, MAXIMO_CUESTA) } : { bien, cuesta: entre(cuesta + AL_FALLAR, MAXIMO_CUESTA) } };
}
