import { useState } from "react";
import { bocadilloDe, type CasaProgress } from "./casa.ts";

/** Bocadillos grandes que se ven a la vez. */
const MAX_BOCADILLOS = 2;

/** El orden en que empezaron a pedir: se quita quien ya no necesita nada y los nuevos van detrás. */
export function ordenDePedir(antes: readonly number[], gatitos: CasaProgress["gatitos"], pidiendo: readonly number[]): readonly number[] {
  const siguen = antes.filter((mundo) => gatitos[mundo] && bocadilloDe(gatitos[mundo]));
  const nuevos = pidiendo.filter((mundo) => !siguen.includes(mundo));
  return nuevos.length || siguen.length !== antes.length ? [...siguen, ...nuevos] : antes;
}

/**
 * Qué gatitos llevan el bocadillo grande: los que hace más rato que piden. El progreso no guarda desde cuándo pide cada
 * uno, así que se recuerda el orden mientras la casa está abierta (quien se duerme pidiendo no pierde su turno).
 */
export function useBocadillos(gatitos: CasaProgress["gatitos"], pidiendo: readonly number[]): ReadonlySet<number> {
  const [orden, setOrden] = useState<readonly number[]>([]);
  const ahora = ordenDePedir(orden, gatitos, pidiendo);
  if (ahora !== orden) setOrden(ahora);
  return new Set(ahora.filter((mundo) => pidiendo.includes(mundo)).slice(0, MAX_BOCADILLOS));
}
