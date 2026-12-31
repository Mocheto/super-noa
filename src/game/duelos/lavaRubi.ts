/**
 * «LAS PIEDRAS DE LAVA» (issue 740; propuesta de #737): reglas puras del duelo de la Dragona Rubí. Noa cruza la lava de
 * piedra en piedra: mientras se aprieta, una marca se va hacia delante y vuelve, y al soltar salta justo ahí. La marca va
 * más despacio encima de la piedra. Tras las dos primeras, todas las piedras se mecen menos las del rubí, que está cada
 * cuatro. Con cada rubí la Dragona hace una travesura: se mecen más deprisa y, después, sube además lava entre ellas. Mientras Noa vuela todo lo demás espera, así que lo que se ve al
 * soltar es lo que pasa. Si no llega, una pompa la devuelve a su piedra: ni reloj ni perder.
 */
export const RUBIES = 3;
export const PIEDRAS_POR_RUBI = 4;
/** Con estas caídas como mucho se consigue el reto. */
export const CAIDAS_DEL_RETO = 2;

/** Lo que mide media piedra, y media de las que llevan rubí. */
export const MEDIA = 78;
export const MEDIA_RUBI = 104;
/** Lo que se perdona al caer junto al borde. */
export const MARGEN = 26;
const SEPARADAS = [300, 390] as const;
/** Cuánto se pasa la marca de la piedra siguiente antes de volver. */
const DE_MAS = 44;
/** Lo que corre la marca, en unidades por segundo, y lo que se frena encima de la piedra. */
export const VEL_MARCA = 330;
const FRENO = 0.4;
/** Lo que se mece una piedra y lo que tarda en ir y volver. */
export const VAIVEN = 44;
export const SEGUNDOS_VAIVEN = { tranquilo: 4.6, deprisa: 3.4 } as const;
/** Las que se quedan quietas al empezar, para aprender a saltar. */
const QUIETAS = 2;
/** Un chorro: descansa, avisa con burbujas y sube. */
export const CHORRO = { quieto: 2.4, avisa: 0.8, sube: 1.3 } as const;
const CICLO = CHORRO.quieto + CHORRO.avisa + CHORRO.sube;
export const SEGUNDOS_POMPA = 1.7;
const CAIDAS_PARA_PISTA = 2;
/** Con la marca yendo y viniendo tanto rato sin soltar, también se ayuda. */
const RATO_CON_MARCA = 8;
/** Tras este rato parada, se recuerda que hay que apretar. */
const RATO_PARADA = 5;

export type Piedra = { x: number; media: number; rubi: boolean; mece: keyof typeof SEGUNDOS_VAIVEN | null; /** Sube lava en el hueco de antes. */ chorro: boolean };
export type Salto = { cae: "propia" | "piedra" | "lava" | "chorro"; de: number; a: number; desde: number; dura: number };
export type EstadoLava = {
  practica: boolean;
  piedras: Piedra[];
  /** La piedra donde está Noa. */
  en: number;
  tiempo: number;
  /** El reloj de las piedras y los chorros: no corre mientras Noa vuela o va en la pompa. */
  reloj: number;
  /** Dónde cae la marca, contando desde Noa, y hacia dónde va. */
  marca: { lejos: number; va: 1 | -1; desde: number } | null;
  salto: Salto | null;
  /** La pompa la recoge en `de` y la lleva a su piedra. */
  pompa: { de: number; desde: number } | null;
  /** Dónde se ha quedado dentro de su piedra, desde el centro. */
  aparte: number;
  caidas: number;
  /** Caídas en este mismo hueco. */
  seguidas: number;
  /** Cuándo cogió el último rubí. */
  travesura: number;
  /** Desde cuándo está parada en su piedra. */
  parada: number;
};
export type Orden = { aprieta?: boolean; /** Se ha interrumpido (pausa, otro dedo): la marca desaparece sin saltar. */ cancela?: boolean };
export type Suceso = "carga" | "salta" | "llega" | "cae" | "travesura" | "final";

const ultima = ({ piedras }: Pick<EstadoLava, "piedras">) => piedras.length - 1;
export const meta = ({ practica }: { practica: boolean }) => practica ? PIEDRAS_POR_RUBI : RUBIES * PIEDRAS_POR_RUBI;
export const rubies = (estado: EstadoLava) => Math.floor(estado.en / PIEDRAS_POR_RUBI);
export const completado = (estado: EstadoLava) => estado.en === ultima(estado);
export const retoConseguido = (estado: EstadoLava) => !estado.practica && completado(estado) && estado.caidas <= CAIDAS_DEL_RETO;

export function empezarLava(practica: boolean, azar: () => number = Math.random): EstadoLava {
  const piedras: Piedra[] = [{ x: 0, media: MEDIA_RUBI, rubi: false, mece: null, chorro: false }];
  for (let i = 1; i <= meta({ practica }); i++) {
    const tramo = Math.floor((i - 1) / PIEDRAS_POR_RUBI), rubi = i % PIEDRAS_POR_RUBI === 0;
    // La primera de cada tramo está cerca, para ver sin apuros lo que ha cambiado.
    const cerca = i % PIEDRAS_POR_RUBI === 1 ? 0.35 : 1;
    piedras.push({ x: piedras[i - 1].x + Math.round(SEPARADAS[0] + azar() * (SEPARADAS[1] - SEPARADAS[0]) * cerca), media: rubi ? MEDIA_RUBI : MEDIA, rubi, mece: rubi || i <= QUIETAS ? null : tramo === 1 ? "deprisa" : "tranquilo", chorro: tramo === 2 });
  }
  return { practica, piedras, en: 0, tiempo: 0, reloj: 0, marca: null, salto: null, pompa: null, aparte: 0, caidas: 0, seguidas: 0, travesura: -99, parada: 0 };
}

export function xDe({ piedras, reloj }: EstadoLava, i: number) {
  const { x, mece } = piedras[i];
  return mece ? x + Math.sin(reloj * Math.PI * 2 / SEGUNDOS_VAIVEN[mece] + i * 1.7) * VAIVEN : x;
}
/** El chorro no se mece: sale siempre del mismo sitio, a mitad del hueco. */
export const xDeChorro = ({ piedras }: EstadoLava, i: number) => (piedras[i - 1].x + piedras[i - 1].media + piedras[i].x - piedras[i].media) / 2;
/** Cómo está el chorro de antes de la piedra `i` y cuánto lleva así. */
export function chorroDe({ piedras, reloj }: EstadoLava, i: number): { fase: keyof typeof CHORRO; lleva: number } | null {
  if (!piedras[i]?.chorro) return null;
  const lleva = (reloj + i * 1.3) % CICLO;
  if (lleva < CHORRO.quieto) return { fase: "quieto", lleva };
  if (lleva < CHORRO.quieto + CHORRO.avisa) return { fase: "avisa", lleva: lleva - CHORRO.quieto };
  return { fase: "sube", lleva: lleva - CHORRO.quieto - CHORRO.avisa };
}
const tapado = (estado: EstadoLava) => chorroDe(estado, estado.en + 1)?.fase === "sube";

/** Dónde está Noa sobre su piedra (sin contar saltos ni pompas). */
export const sitio = (estado: EstadoLava) => xDe(estado, estado.en) + estado.aparte;
const dentro = (estado: EstadoLava, i: number, x: number) => i <= ultima(estado) && Math.abs(x - xDe(estado, i)) <= estado.piedras[i].media + MARGEN;
/** Lo que hay donde está la marca. */
export function diana(estado: EstadoLava): { x: number; cae: Salto["cae"] } | null {
  if (!estado.marca) return null;
  const x = sitio(estado) + estado.marca.lejos;
  if (dentro(estado, estado.en, x)) return { x, cae: "propia" };
  // La marca nunca llega más allá de la piedra siguiente.
  if (tapado(estado) && x > xDeChorro(estado, estado.en + 1)) return { x, cae: "chorro" };
  return { x, cae: dentro(estado, estado.en + 1, x) ? "piedra" : "lava" };
}

/** Con ayuda, la marca se queda quieta encima de la piedra hasta que se suelta. */
export const conAyuda = ({ practica, en, seguidas, marca, tiempo }: EstadoLava) =>
  (practica && en < 2) || seguidas >= CAIDAS_PARA_PISTA || (marca !== null && tiempo - marca.desde > RATO_CON_MARCA);
/** Qué conviene hacer ahora: solo con ayuda, o si lleva un rato parada. */
export function dice(estado: EstadoLava): "aprieta" | "suelta" | "espera" | null {
  if (completado(estado) || estado.salto || estado.pompa) return null;
  const cae = diana(estado)?.cae;
  if (!cae) return conAyuda(estado) || estado.tiempo - estado.parada > RATO_PARADA ? "aprieta" : null;
  if (!conAyuda(estado)) return null;
  return cae === "piedra" ? "suelta" : cae === "chorro" ? "espera" : null;
}

function moverMarca(estado: EstadoLava, segundos: number) {
  const marca = estado.marca!, siguiente = estado.en + 1, noa = sitio(estado), centro = xDe(estado, siguiente) - noa;
  const encima = dentro(estado, siguiente, noa + marca.lejos);
  if (encima && conAyuda(estado) && Math.abs(marca.lejos - centro) < 40) {
    // Sigue a la piedra, por si se mece.
    estado.marca = { ...marca, lejos: centro };
    return;
  }
  const tope = centro + estado.piedras[siguiente].media + DE_MAS;
  let { lejos, va } = marca;
  lejos += va * VEL_MARCA * (encima ? FRENO : 1) * segundos;
  if (lejos >= tope) { lejos = tope; va = -1; } else if (lejos <= 0) { lejos = 0; va = 1; }
  estado.marca = { ...marca, lejos, va };
}

function soltar(estado: EstadoLava): Salto {
  const { x, cae } = diana(estado)!, de = sitio(estado);
  // Junto al borde, cae ya con los dos pies en la piedra.
  const apoyo = (i: number) => { const medio = xDe(estado, i), cabe = estado.piedras[i].media - 26; return Math.max(medio - cabe, Math.min(medio + cabe, x)); };
  const a = cae === "propia" ? apoyo(estado.en) : cae === "piedra" ? apoyo(estado.en + 1) : cae === "chorro" ? xDeChorro(estado, estado.en + 1) : x;
  return { cae, de, a, desde: estado.tiempo, dura: 0.4 + Math.abs(a - de) / 1100 };
}

export function avanzar(antes: EstadoLava, segundos: number, { aprieta = false, cancela = false }: Orden = {}): { estado: EstadoLava; sucesos: Suceso[] } {
  const estado: EstadoLava = { ...antes, tiempo: antes.tiempo + segundos }, sucesos: Suceso[] = [];
  const { salto, pompa } = estado;
  if (salto) {
    if (estado.tiempo < salto.desde + salto.dura) return { estado, sucesos };
    estado.salto = null;
    estado.parada = estado.tiempo;
    if (salto.cae === "lava" || salto.cae === "chorro") {
      estado.pompa = { de: salto.a, desde: estado.tiempo };
      estado.caidas += 1; estado.seguidas += 1;
      return { estado, sucesos: ["cae"] };
    }
    if (salto.cae === "piedra") { estado.en += 1; estado.seguidas = 0; }
    estado.aparte = salto.a - xDe(estado, estado.en);
    sucesos.push("llega");
    if (completado(estado)) sucesos.push("final");
    else if (salto.cae === "piedra" && estado.piedras[estado.en].rubi) { estado.travesura = estado.tiempo; sucesos.push("travesura"); }
    return { estado, sucesos };
  }
  if (pompa) {
    if (estado.tiempo >= pompa.desde + SEGUNDOS_POMPA) { estado.pompa = null; estado.aparte = 0; estado.parada = estado.tiempo; }
    return { estado, sucesos };
  }
  if (completado(estado)) return { estado, sucesos };
  if (estado.marca && !aprieta && !cancela) {
    estado.salto = soltar(estado);
    estado.marca = null;
    return { estado, sucesos: ["salta"] };
  }
  estado.reloj += segundos;
  if (cancela) { estado.marca = null; return { estado, sucesos }; }
  if (!aprieta) return { estado, sucesos };
  if (estado.marca) moverMarca(estado, segundos);
  else { estado.marca = { lejos: 0, va: 1, desde: estado.tiempo }; sucesos.push("carga"); }
  return { estado, sucesos };
}
