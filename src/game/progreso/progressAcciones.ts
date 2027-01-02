import { apuntar } from "./letrasSabidas.ts";
/**
 * Todo lo que el juego escribe en el progreso, como funciones puras `(progreso, …) => progreso`. `useProgreso.ts` las
 * envuelve en `setProgress`; aquí se prueban sin React.
 */
import { recordFlight } from "../minijuegos/avioneta.ts";
import { DECORACION_DE_SIEMPRE, type CasaProgress } from "../casa/casaProgreso.ts";
import { casaAbierta } from "../casa/casaRescate.ts";
import { ganarRegalo, type RegalosProgress } from "./regalos.ts";
import { comprar, comprarTraje as cobrarTraje, puestoDe, sacarEspecial, tieneTraje, type Articulo, type Especial } from "./puesto.ts";
import { devolver, encontrar, MANZANAS_ENCARGO } from "./encargos.ts";
import { completeSecretShop, visitSecretShop } from "../minijuegos/secretShopProgress.ts";
import { visitDetour } from "../niveles/detourProgress.ts";
import type { NivelResumen } from "../niveles/nivelesIndice.ts";
import { collectLifetimeApples, lifetimeApples, progressMilestone, resetCampaignProgress, type Progress } from "./progress.ts";
import { funciones } from "../comun/funciones.ts";
import { campaignUnlockIndex } from "../niveles/routes.ts";
import type { TrajeId } from "./trajes.ts";
import type { BossId, DetourId } from "../comun/types.ts";

/** Pegatinas recogidas durante la partida: solo cuenta (y fecha el logro) si alguna es nueva. */
export function conPegatinas(current: Progress, ids: readonly string[]): Progress {
  const nuevas = ids.filter((id) => !current.stickers.includes(id));
  return nuevas.length > 0 ? progressMilestone(current, { ...current, stickers: [...current.stickers, ...nuevas] }) : current;
}

/** Desvíos que el mapa ya ha enseñado: deja de mostrarse su aviso. Sin cambios, el mismo objeto. */
export function revelarDesvios(current: Progress, ids: readonly DetourId[]): Progress {
  const detours = { ...current.detours };
  let changed = false;
  for (const id of ids) {
    const previous = detours[id];
    if (!previous || previous.revealed) continue;
    detours[id] = { ...previous, revealed: true };
    changed = true;
  }
  return changed ? { ...current, detours } : current;
}

/** Una pantalla de campaña superada: pegatinas, desbloqueo, mejor marca de manzanas, «sin caer» y reto del jefe. */
export function completarPantalla(
  current: Progress,
  level: Pick<NivelResumen, "id" | "boss"> & Parameters<typeof campaignUnlockIndex>[0],
  final: { stickers: readonly string[]; apples: number },
  { sinCaer, reto, transformada = false }: { sinCaer: boolean; reto: boolean; /** Con el tramo de su caldero. */ transformada?: boolean },
): Progress {
  const previous = current.levelStats[level.id];
  return progressMilestone(current, {
    ...current,
    stickers: [...new Set([...current.stickers, ...final.stickers])],
    unlocked: Math.max(current.unlocked, campaignUnlockIndex(level)),
    levelStats: {
      ...current.levelStats,
      [level.id]: { completed: true, bestApples: Math.max(previous?.bestApples ?? 0, final.apples), flawless: previous?.flawless || sinCaer },
    },
    bossChallenges: level.boss && reto ? { ...current.bossChallenges, [level.boss]: true } : current.bossChallenges,
    ...(transformada ? { transformadas: [...new Set([...current.transformadas ?? [], level.id])] } : {}),
  });
}

/** Tras superar una pantalla: llega un regalo si la casa ya está abierta y toca. Si no, el mismo objeto. */
export function ganarRegaloDePantalla(current: Progress, ahora: Date): Progress {
  if (!casaAbierta(current.levelStats)) return current;
  const regalos = ganarRegalo(current.regalos, current.casa?.decoracion ?? DECORACION_DE_SIEMPRE, ahora);
  return regalos === current.regalos ? current : { ...current, regalos };
}

export const desbloquearAgua = (current: Progress): Progress => progressMilestone(current, { ...current, waterUnlocked: true });
export const desbloquearSecreto = (current: Progress): Progress => progressMilestone(current, { ...current, secretUnlocked: true });

/** El reto de un guardián conseguido en una revancha. */
export const retoDeJefe = (current: Progress, boss: BossId): Progress =>
  progressMilestone(current, { ...current, bossChallenges: { ...current.bossChallenges, [boss]: true } });

/**
 * Salir de la avioneta: rendirse (`null`) no pierde nada y deja el marcador abierto; cruzar el arcoíris guarda la mejor
 * marca.
 */
export const terminarVuelo = (current: Progress, stars: number | null): Progress =>
  stars === null ? { ...current, avioneta: { bestStars: current.avioneta?.bestStars ?? 0, flown: true } } : recordFlight(current, stars);

export const conCasa = (current: Progress, casa: CasaProgress): Progress => ({ ...current, casa });
export const conRegalos = (current: Progress, regalos: RegalosProgress): Progress => ({ ...current, regalos });

/** Apunta el saldo de bienvenida del puesto con las manzanas de ahora, si no estaba: las que lleguen después cuentan enteras. */
export const abrirPuesto = (current: Progress): Progress =>
  current.puesto ? current : { ...current, puesto: puestoDe(undefined, lifetimeApples(current)) };
const conPuesto = (current: Progress, puesto: Progress["puesto"]): Progress => puesto === current.puesto ? current : { ...current, puesto };
/** Comprar en el puesto de manzanas; si no llega el saldo o ya lo tiene, el mismo objeto. */
export const comprarEnPuesto = (current: Progress, articulo: Articulo): Progress => conPuesto(current, comprar(current.puesto, lifetimeApples(current), articulo));
export const darEspecialDelPuesto = (current: Progress, especial: Especial): Progress => conPuesto(current, sacarEspecial(current.puesto, especial));

/** Ha encontrado lo que perdió un amigo; lo lleva encima hasta devolvérselo en el mapa. */
export function encontrarEncargo(current: Progress, id: string): Progress {
  const encargos = encontrar(current.encargos, id);
  return encargos === current.encargos ? current : { ...current, encargos };
}
/** Se lo devuelve: recibe sus manzanas y el recuerdo. Sin nada que dar, el mismo objeto. */
export function devolverEncargo(current: Progress, ahora: Date): Progress {
  const encargos = devolver(current.encargos, ahora);
  return encargos === current.encargos ? current : { ...collectLifetimeApples(funciones.puesto ? abrirPuesto(current) : current, MANZANAS_ENCARGO), encargos };
}

/** El traje elegido en el mapa; elegir el que ya lleva, o uno de pago sin comprar, no cambia nada. */
/** Un juego acabado de un libro de letras (`marcaDe`). */
export const hacerJuegoDeLetras = (current: Progress, marca: string): Progress =>
  current.letras?.includes(marca) ? current : { ...current, letras: [...current.letras ?? [], marca] };
/** Cómo ha salido una letra («es:r») en una ronda. */
export const apuntarLetra = (current: Progress, clave: string, aLaPrimera: boolean): Progress => ({ ...current, letrasSabidas: apuntar(current.letrasSabidas, clave, aLaPrimera) });

export const ponerTraje = (current: Progress, traje: TrajeId): Progress =>
  current.traje === traje || !tieneTraje(current.puesto, traje) ? current : { ...current, traje };
/** Comprar un traje con manzanas: queda puesto. Si no llegan, el mismo objeto. */
export function comprarTraje(current: Progress, traje: TrajeId): Progress {
  const puesto = cobrarTraje(current.puesto, lifetimeApples(current), traje);
  return puesto === current.puesto ? current : ponerTraje({ ...current, puesto }, traje);
}

/** Las acciones con nombre que usa la interfaz; cada una recibe el progreso actual y devuelve el siguiente. */
export const accionesProgreso = {
  pegatinas: conPegatinas,
  manzanas: (current: Progress, count: number) => collectLifetimeApples(funciones.puesto ? abrirPuesto(current) : current, count),
  visitarTienda: (current: Progress, id: string) => visitSecretShop(current, id),
  ganarTienda: (current: Progress, id: string) => completeSecretShop(current, id),
  visitarDesvio: (current: Progress, id: DetourId) => visitDetour(current, id),
  completarDesvio: (current: Progress, id: DetourId) => visitDetour(current, id, true),
  revelarDesvios,
  completarPantalla,
  ganarRegaloDePantalla,
  desbloquearAgua,
  desbloquearSecreto,
  retoDeJefe,
  terminarVuelo,
  guardarCasa: conCasa,
  guardarRegalos: conRegalos,
  comprarEnPuesto,
  darEspecialDelPuesto,
  encontrarEncargo,
  devolverEncargo,
  ponerTraje,
  hacerJuegoDeLetras,
  apuntarLetra,
  comprarTraje,
  borrar: resetCampaignProgress,
  /** Cargar una copia (o deshacerlo): el progreso entero es otro. */
  sustituir: (_current: Progress, nuevo: Progress) => nuevo,
};
