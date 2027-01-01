/**
 * Los últimos errores del juego, apuntados solo en este aparato para que una persona adulta los vea en Ajustes y los
 * pueda copiar. No se envía nada a ningún sitio.
 */
import { readStorage, writeStorage } from "../progreso/storage.ts";

export const CLAVE_ERRORES = "super-noa-errores";
const MAXIMO = 10;
const LARGO = 300;

export type ErrorApuntado = { cuando: string; que: string; sitio: string; pantalla: string; version: string; veces: number };

/** El texto de un error y las primeras líneas de dónde pasó, recortados. */
export function describir(error: unknown): { que: string; sitio: string } {
  const fallo = error instanceof Error ? error : null;
  const que = (fallo ? `${fallo.name}: ${fallo.message}` : String(error)).slice(0, LARGO);
  const lineas = (fallo?.stack ?? "").split("\n").map((linea) => linea.trim()).filter((linea) => /:\d+:\d+/.test(linea));
  // Solo el nombre del archivo: la dirección entera no aporta nada.
  return { que, sitio: lineas.slice(0, 3).map((linea) => linea.replace(/https?:\/\/\S*\//g, "")).join(" < ").slice(0, LARGO) };
}

/** Lo que ya había más uno nuevo. El mismo error seguido no llena la lista: suma veces. */
export function sumarError(antes: readonly ErrorApuntado[], nuevo: Omit<ErrorApuntado, "veces">): ErrorApuntado[] {
  const ultimo = antes[0];
  if (ultimo && ultimo.que === nuevo.que && ultimo.sitio === nuevo.sitio && ultimo.pantalla === nuevo.pantalla && ultimo.version === nuevo.version)
    return [{ ...nuevo, veces: ultimo.veces + 1 }, ...antes.slice(1)];
  return [{ ...nuevo, veces: 1 }, ...antes].slice(0, MAXIMO);
}

const esApuntado = (dato: unknown): dato is ErrorApuntado => {
  const error = dato as Partial<ErrorApuntado> | null;
  return typeof error === "object" && error !== null && [error.cuando, error.que, error.sitio, error.pantalla, error.version].every((texto) => typeof texto === "string") && typeof error.veces === "number";
};

/** Los errores guardados, del más nuevo al más viejo. Lo que no se entienda se ignora. */
export function leerErrores(): ErrorApuntado[] {
  try {
    const datos: unknown = JSON.parse(readStorage(CLAVE_ERRORES) ?? "[]");
    return Array.isArray(datos) ? datos.filter(esApuntado).slice(0, MAXIMO) : [];
  } catch { return []; }
}

export const olvidarErrores = () => { writeStorage(CLAVE_ERRORES, "[]"); };

/** La lista como texto, para copiarla. */
export const textoDeErrores = (errores: readonly ErrorApuntado[]) =>
  errores.map(({ cuando, que, sitio, pantalla, version, veces }) => [`${cuando} · ${pantalla} · ${version}${veces > 1 ? ` · x${veces}` : ""}`, que, sitio].filter(Boolean).join("\n")).join("\n\n");

let pantalla = "inicio";
/** Dónde está el juego, para apuntarlo con el error. */
export const apuntarPantalla = (donde: string) => { pantalla = donde; };

/** La versión publicada: el archivo principal, que cambia de nombre con cada versión, y el día en que se publicó. */
const versionDelJuego = () => {
  const principal = document.querySelector<HTMLScriptElement>('script[type="module"][src]')?.src.split("/").pop() ?? "";
  return `${principal} ${document.lastModified}`.trim();
};

/** Como mucho, un apunte por segundo: un error que se repite en cada fotograma no puede frenar el juego. */
let ultimoApunte = -Infinity;
export function apuntarError(error: unknown) {
  const ahora = performance.now();
  if (ahora - ultimoApunte < 1000) return;
  ultimoApunte = ahora;
  writeStorage(CLAVE_ERRORES, JSON.stringify(sumarError(leerErrores(), { cuando: new Date().toISOString(), ...describir(error), pantalla, version: versionDelJuego() })));
}

/** Apunta los errores que nadie recoge: los del bucle del juego, los de los toques y las promesas que fallan. */
export function vigilarErrores() {
  // Un recurso que no carga también avisa aquí, pero sin `error`: de eso ya se ocupa la carga de imágenes.
  window.addEventListener("error", (evento) => { if (evento.error || evento.message) apuntarError(evento.error ?? evento.message); });
  window.addEventListener("unhandledrejection", (evento) => apuntarError(evento.reason));
}
