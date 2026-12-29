/**
 * «LA FRUTA DEL REY ZARZAL» (issue 633; reglas decididas en #630): reglas puras. Por las cintas llegan frutas, cada una
 * va a su cesta, y cada dos aciertos el Rey Zarzal avisa y cambia dos cestas de sitio. Sin reloj y sin perder.
 * Las posiciones van en unidades de vuelta (0 a `VUELTA`), iguales en vertical y en apaisado.
 */
export const FRUTAS = ["manzana", "pera", "naranja"] as const;
export type Fruta = typeof FRUTAS[number];

export const CINTAS = 2;
export const POR_CINTA = 3;
export const POR_CESTA = 4;
export const TOTAL = FRUTAS.length * POR_CESTA;
/** Largo de la vuelta de una cinta y unidades que avanza por segundo. */
export const VUELTA = 930;
export const VELOCIDAD = 80;
export const ACIERTOS_POR_CAMBIO = 2;
/** El aviso del Rey antes de cambiar las cestas, en segundos. */
export const AVISO_CAMBIO = 1.5;
/** Con estos fallos como mucho se consigue el reto. */
export const FALLOS_DEL_RETO = 2;

export type FrutaEnCinta = { id: number; fruta: Fruta; cinta: number; x: number };
export type Cesta = { fruta: Fruta; sitio: number; llevadas: number };
export type EstadoFruta = {
  cestas: Cesta[];
  frutas: FrutaEnCinta[];
  cogida: number | null;
  aciertos: number;
  fallos: number;
  /** El cambio anunciado: segundos que faltan y las dos cestas que se cambian. */
  cambio: { resta: number; a: Fruta; b: Fruta } | null;
  /** Lo que queda por salir a las cintas, barajado. */
  bolsa: Fruta[];
  /** Identificador de la próxima fruta que salga. */
  siguiente: number;
  practica: boolean;
};
export type Azar = () => number;

const barajar = <T>(lista: readonly T[], azar: Azar): T[] => {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
};

const llena = (cesta: Cesta) => cesta.llevadas >= POR_CESTA;
export const completado = (estado: EstadoFruta) => estado.cestas.every(llena);
export const retoConseguido = (estado: EstadoFruta) => !estado.practica && estado.fallos <= FALLOS_DEL_RETO;

/** La siguiente fruta que sale: siempre de una cesta sin llenar, por turnos barajados. */
function sacar(cestas: Cesta[], bolsa: Fruta[], azar: Azar): { fruta: Fruta; bolsa: Fruta[] } {
  const sirven = cestas.filter((cesta) => !llena(cesta)).map((cesta) => cesta.fruta);
  let queda = bolsa.filter((fruta) => sirven.includes(fruta));
  if (!queda.length) queda = barajar(sirven, azar);
  return { fruta: queda[queda.length - 1], bolsa: queda.slice(0, -1) };
}

export function empezarFruta(practica: boolean, azar: Azar = Math.random): EstadoFruta {
  const cestas: Cesta[] = FRUTAS.map((fruta, sitio) => ({ fruta, sitio, llevadas: 0 }));
  let bolsa: Fruta[] = [];
  const frutas: FrutaEnCinta[] = [];
  for (let cinta = 0; cinta < CINTAS; cinta++) for (let i = 0; i < POR_CINTA; i++) {
    const salida = sacar(cestas, bolsa, azar);
    bolsa = salida.bolsa;
    frutas.push({ id: frutas.length, fruta: salida.fruta, cinta, x: (i * VUELTA / POR_CINTA + cinta * VUELTA / (POR_CINTA * CINTAS)) % VUELTA });
  }
  return { cestas, frutas, cogida: null, aciertos: 0, fallos: 0, cambio: null, bolsa, siguiente: frutas.length, practica };
}

/** Las cintas van en sentidos contrarios. */
export const sentido = (cinta: number): 1 | -1 => cinta % 2 ? -1 : 1;

/** Pasa el tiempo (`ritmo` ajusta las cintas al largo que tienen en pantalla, sin tocar el aviso): la fruta avanza (también la cogida, para no perder su hueco en la cinta) y, al acabar el aviso, las cestas cambian de sitio. */
export function avanzar(estado: EstadoFruta, segundos: number, ritmo = 1): EstadoFruta {
  if (completado(estado)) return estado;
  const frutas = estado.frutas.map((fruta) => ({ ...fruta, x: (((fruta.x + sentido(fruta.cinta) * VELOCIDAD * ritmo * segundos) % VUELTA) + VUELTA) % VUELTA }));
  let { cambio, cestas } = estado;
  if (cambio) {
    const resta = cambio.resta - segundos;
    if (resta > 0) cambio = { ...cambio, resta };
    else {
      const { a, b } = cambio;
      const sitioDe = (fruta: Fruta) => estado.cestas.find((cesta) => cesta.fruta === fruta)!.sitio;
      cestas = cestas.map((cesta) => cesta.fruta === a ? { ...cesta, sitio: sitioDe(b) } : cesta.fruta === b ? { ...cesta, sitio: sitioDe(a) } : cesta);
      cambio = null;
    }
  }
  return { ...estado, frutas, cambio, cestas };
}

export const coger = (estado: EstadoFruta, id: number): EstadoFruta =>
  estado.frutas.some((fruta) => fruta.id === id) ? { ...estado, cogida: id } : estado;

export const soltar = (estado: EstadoFruta): EstadoFruta => ({ ...estado, cogida: null });

export type Entrega = "bien" | "casi" | "nada";

/** Echa la fruta cogida en la cesta de esa fruta. Si no es la suya, vuelve a su cinta. */
export function entregar(estado: EstadoFruta, en: Fruta, azar: Azar = Math.random): { estado: EstadoFruta; entrega: Entrega } {
  const cogida = estado.frutas.find((fruta) => fruta.id === estado.cogida);
  if (!cogida) return { estado, entrega: "nada" };
  if (cogida.fruta !== en) return { estado: { ...estado, cogida: null, fallos: estado.fallos + 1 }, entrega: "casi" };
  const cestas = estado.cestas.map((cesta) => cesta.fruta === en ? { ...cesta, llevadas: cesta.llevadas + 1 } : cesta);
  const aciertos = estado.aciertos + 1;
  let bolsa = estado.bolsa;
  let siguiente = estado.siguiente;
  // La fruta nueva cae en el mismo hueco de la cinta, así nunca se amontonan.
  const nueva = (fruta: FrutaEnCinta): FrutaEnCinta[] => {
    if (cestas.every(llena)) return [];
    const salida = sacar(cestas, bolsa, azar);
    bolsa = salida.bolsa;
    return [{ ...fruta, id: siguiente++, fruta: salida.fruta }];
  };
  const acabaDeLlenarse = llena(cestas.find((cesta) => cesta.fruta === en)!);
  // Se repone la entregada; las que ya no caben en ninguna cesta cambian de fruta.
  const frutas = estado.frutas.flatMap((fruta) => fruta.id === cogida.id || (acabaDeLlenarse && fruta.fruta === en) ? nueva(fruta) : [fruta]);
  // Con las cestas llenas ya no queda cambio pendiente.
  let cambio = cestas.every(llena) ? null : estado.cambio;
  if (!estado.practica && !cambio && !cestas.every(llena) && aciertos % ACIERTOS_POR_CAMBIO === 0) {
    const [a, b] = barajar(FRUTAS, azar);
    cambio = { resta: AVISO_CAMBIO, a, b };
  }
  return { estado: { ...estado, cestas, frutas, bolsa, siguiente, aciertos, cambio, cogida: null }, entrega: "bien" };
}
