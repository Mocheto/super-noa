/**
 * Abrir el progreso sin perder un guardado dañado (issue 695). Al abrir el juego, un guardado que se entiende se copia
 * en el respaldo; si no se entiende, se aparta su texto tal cual y se sigue desde el respaldo.
 */
import { guardadoDanado, parseProgress, STORAGE_KEY, type Progress } from "./progress.ts";
import { readStorage, writeStorage } from "./storage.ts";

/** El último guardado que se entendió al abrir el juego. */
export const CLAVE_RESPALDO = "super-noa-progress-respaldo";
/** El texto de un guardado que no se entendió, sin tocar, por si alguien puede rescatarlo a mano. */
export const CLAVE_DANADO = "super-noa-progress-danado";

/** `recuperado`: se sigue desde el respaldo; `perdido`: tampoco había respaldo y se empieza de cero. */
export type Apertura = { progress: Progress; aviso: "recuperado" | "perdido" | null };

export function abrirGuardado(): Apertura {
  const texto = readStorage(STORAGE_KEY);
  if (!guardadoDanado(texto)) {
    if (texto) writeStorage(CLAVE_RESPALDO, texto);
    return { progress: parseProgress(texto), aviso: null };
  }
  writeStorage(CLAVE_DANADO, texto!);
  const respaldo = readStorage(CLAVE_RESPALDO);
  return respaldo && !guardadoDanado(respaldo)
    ? { progress: parseProgress(respaldo), aviso: "recuperado" }
    : { progress: parseProgress(null), aviso: "perdido" };
}
