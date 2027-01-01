/**
 * Los trajes de Noa (mapa «Trajes para los viajes de Noa», issue 471): ropa entera que solo cambia su aspecto. Aquí
 * están el catálogo, qué lleva puesto y qué archivo dibuja cada pose; va en el bloque principal, con el progreso, y
 * no carga ninguna imagen: cada pantalla pide solo las rutas que le salen de aquí, así que nunca llega el arte de un
 * traje que no está puesto.
 */

/** Identificadores que se guardan en el progreso: no se cambian ni se reutilizan. */
export const TRAJES = ["peto", "exploradora", "pirata", "caballera", "astronauta", "bombera", "maga"] as const;
export type TrajeId = (typeof TRAJES)[number];
export const TRAJE_DE_SIEMPRE: TrajeId = "peto";
/** Los que se compran con manzanas en la ventana TRAJES (mapa «Más trajes para Noa», issue 762); los demás son libres. */
export const TRAJES_DE_PAGO: readonly TrajeId[] = ["astronauta", "bombera", "maga"];
export const esDePago = (traje: TrajeId) => TRAJES_DE_PAGO.includes(traje);

/** Lectura tolerante del campo `traje` del progreso: lo que no se entiende es como no haber elegido. */
export const normalizeTraje = (raw: unknown): TrajeId | undefined => TRAJES.find((id) => id === raw);


const DEL_PETO = {
  /** Hoja de poses: quieta, andar, salto y gata, en cuatro columnas. También el mapa y las batallas. */
  hoja: "noa-sprite-sheet",
  salto: "noa-jump-v2",
  gataQuieta: "noa-cat-yarn-v2",
  /** Cuatro pasos en fila, en celdas cuadradas (`prototypes/tools/gata-pasos.py`). */
  gataCorrer: "noa-cat-walk-v1",
  gataSalto: "noa-cat-jump-v2",
  gataTirar: "noa-cat-throw-v1",
  /** Dos brazadas y tres filas: normal, protegida y gata. */
  nadar: "noa-swim-v1",
  /** Gestos del duelo contra los guardianes. */
  piedra: "noa-rps-0",
  papel: "noa-rps-1",
  tijera: "noa-rps-2",
  victoria: "noa-rps-3",
} as const;

/** Lado de cada celda de `gataCorrer`: cuatro en fila. */
export const GATA_CELDA = 360;

export type PoseNoa = keyof typeof DEL_PETO;
export const POSES_NOA = Object.keys(DEL_PETO) as PoseNoa[];

/** El peto es el único con versión dorada dibujada para la protección de la manzana. */
const DORADAS: Partial<Record<PoseNoa, string>> = {
  hoja: "noa-sprite-sheet-gold-armor-v1",
  salto: "noa-jump-gold-armor-v1",
  piedra: "noa-rps-0-gold-armor-v1",
  papel: "noa-rps-1-gold-armor-v1",
  tijera: "noa-rps-2-gold-armor-v1",
  victoria: "noa-rps-3-gold-armor-v1",
};

/** Arte ya montado de los trajes nuevos (nombre del archivo, sin carpeta ni extensión). Lo que falte sale del peto. */
export type ArteTrajes = Partial<Record<TrajeId, Partial<Record<PoseNoa, string>>>>;
/** Los once archivos de un traje, como los deja `prototypes/tools/trajes-recorte.py`. */
const montado = (traje: string): Record<PoseNoa, string> => ({
  hoja: `noa-${traje}-sheet-v1`,
  salto: `noa-${traje}-jump-v1`,
  gataQuieta: `noa-${traje}-cat-yarn-v1`,
  gataCorrer: `noa-${traje}-cat-walk-v1`,
  gataSalto: `noa-${traje}-cat-jump-v1`,
  gataTirar: `noa-${traje}-cat-throw-v1`,
  nadar: `noa-${traje}-swim-v1`,
  piedra: `noa-${traje}-rps-0-v1`,
  papel: `noa-${traje}-rps-1-v1`,
  tijera: `noa-${traje}-rps-2-v1`,
  victoria: `noa-${traje}-rps-3-v1`,
});
export const ARTE_TRAJES: ArteTrajes = {
  exploradora: montado("exploradora"), pirata: montado("pirata"), caballera: montado("caballera"),
  astronauta: montado("astronauta"), bombera: montado("bombera"), maga: montado("maga"),
};

/** Los que se pueden elegir: el peto y los que ya tienen su arte montado. */
export const trajesDisponibles = (arte: ArteTrajes = ARTE_TRAJES): TrajeId[] => TRAJES.filter((id) => id === TRAJE_DE_SIEMPRE || Boolean(arte[id]));

/** El traje que se ve: con los trajes apagados (`funciones.trajes`) o si el elegido no tiene arte, el peto. */
export const trajePuesto = (elegido: TrajeId | undefined, encendidos: boolean, arte: ArteTrajes = ARTE_TRAJES): TrajeId =>
  encendidos && elegido && trajesDisponibles(arte).includes(elegido) ? elegido : TRAJE_DE_SIEMPRE;

const ruta = (nombre: string) => `./assets/sprites/${nombre}.webp`;

export type DibujoNoa = {
  src: string;
  /** Protegida con un traje sin versión dorada: hay que ponerle el brillo dorado por encima. */
  brillo: boolean;
};

/** Qué dibujo toca para una pose con un traje, protegida o no por la manzana. */
export function dibujoDeNoa(traje: TrajeId, pose: PoseNoa, protegida = false, arte: ArteTrajes = ARTE_TRAJES): DibujoNoa {
  const propio = traje === TRAJE_DE_SIEMPRE ? undefined : arte[traje]?.[pose];
  if (propio) return { src: ruta(propio), brillo: protegida };
  return { src: ruta((protegida ? DORADAS[pose] : undefined) ?? DEL_PETO[pose]), brillo: false };
}
