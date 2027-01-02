/**
 * La copia del progreso (mapa 564): un archivo de texto que una persona adulta guarda fuera de la tableta y vuelve a
 * cargar. Lleva una marca, su versión, la fecha y el progreso; ni los ajustes ni la identidad del tablón. Cargarla
 * sustituye lo que hay, y lo que había se aparta para poder deshacerlo una vez.
 */
import { lifetimeApples, parseProgress, SAVE_VERSION, serializeProgress, type Progress } from "./progress.ts";
import { readStorage, writeStorage } from "./storage.ts";

const MARCA = "super-noa-copia";
const VERSION_COPIA = 1;
/** El progreso apartado al cargar una copia, para deshacerlo; vacío si no hay nada que deshacer. */
export const CLAVE_ANTERIOR = "super-noa-copia-anterior";
/** La última partida borrada, con el formato de una copia, para recuperarla una vez; vacío si no hay. */
export const CLAVE_BORRADA = "super-noa-progress-borrado";
/** Cuándo se guardó la última copia (fecha ISO). */
export const CLAVE_ULTIMA = "super-noa-copia-ultima";

const esRegistro = (valor: unknown): valor is Record<string, unknown> => typeof valor === "object" && valor !== null && !Array.isArray(valor);
const dosCifras = (numero: number) => String(numero).padStart(2, "0");

export function crearCopia(progress: Progress, ahora: Date): { nombre: string; texto: string } {
  const dia = `${ahora.getFullYear()}-${dosCifras(ahora.getMonth() + 1)}-${dosCifras(ahora.getDate())}`;
  return {
    nombre: `${MARCA}-${dia}.txt`,
    texto: JSON.stringify({ tipo: MARCA, version: VERSION_COPIA, fecha: ahora.toISOString(), progreso: JSON.parse(serializeProgress(progress)) as unknown }),
  };
}

export type Lectura =
  | { ok: true; fecha: string; progress: Progress }
  /** `no-es-copia`: no lleva la marca; `mas-nueva`: la hizo una versión posterior del juego; `rota`: lleva la marca pero no se entiende. */
  | { ok: false; motivo: "no-es-copia" | "mas-nueva" | "rota" };

export function leerCopia(texto: string): Lectura {
  let copia: unknown;
  try { copia = JSON.parse(texto); } catch { return { ok: false, motivo: "no-es-copia" }; }
  if (!esRegistro(copia) || copia.tipo !== MARCA) return { ok: false, motivo: "no-es-copia" };
  const { version, fecha, progreso } = copia;
  if (typeof version !== "number" || typeof fecha !== "string" || !Number.isFinite(Date.parse(fecha))) return { ok: false, motivo: "rota" };
  if (version > VERSION_COPIA) return { ok: false, motivo: "mas-nueva" };
  // `parseProgress` convierte cualquier cosa en una partida vacía: antes se comprueba que haya una partida.
  if (!esRegistro(progreso) || !esRegistro(progreso.levelStats)) return { ok: false, motivo: "rota" };
  if (typeof progreso.version === "number" && progreso.version > SAVE_VERSION) return { ok: false, motivo: "mas-nueva" };
  return { ok: true, fecha, progress: parseProgress(JSON.stringify(progreso)) };
}

/** Lo que se enseña de una partida antes de sustituirla. */
export const resumenDe = (progress: Progress) => ({
  pantallas: Object.values(progress.levelStats).filter((nivel) => nivel.completed).length,
  manzanas: lifetimeApples(progress),
  pegatinas: progress.stickers.length,
});

/** Aparta el progreso actual antes de sustituirlo; `false` si el navegador no deja guardarlo. */
export const apartarAnterior = (progress: Progress) => writeStorage(CLAVE_ANTERIOR, serializeProgress(progress));
export function leerAnterior(): Progress | null {
  const texto = readStorage(CLAVE_ANTERIOR);
  return texto ? parseProgress(texto) : null;
}
export const olvidarAnterior = () => { writeStorage(CLAVE_ANTERIOR, ""); };

/** Aparta la partida antes de borrarla; `false` si el navegador no deja, y entonces no hay que borrar nada. Va aparte de la de las copias: cargar una no impide recuperar lo borrado. */
export const apartarBorrada = (progress: Progress, ahora: Date) => writeStorage(CLAVE_BORRADA, crearCopia(progress, ahora).texto);
export function leerBorrada(): { fecha: string; progress: Progress } | null {
  const lectura = leerCopia(readStorage(CLAVE_BORRADA) ?? "");
  return lectura.ok ? lectura : null;
}
export const olvidarBorrada = () => { writeStorage(CLAVE_BORRADA, ""); };
/** Si hay algo jugado que borrar: sin nada, un segundo borrado pisaría la partida apartada con una vacía. */
export const hayPartida = (progress: Progress) => Object.keys(progress.levelStats).length > 0 || progress.stickers.length > 0 || progress.casa !== undefined;

export const apuntarUltimaCopia = (ahora: Date) => { writeStorage(CLAVE_ULTIMA, ahora.toISOString()); };
export function ultimaCopia(): Date | null {
  const fecha = Date.parse(readStorage(CLAVE_ULTIMA) ?? "");
  return Number.isFinite(fecha) ? new Date(fecha) : null;
}
