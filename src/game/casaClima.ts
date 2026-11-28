/**
 * El clima de la casa (mapa «Idea: clima en la ventana», issue 345, y «Revisión visual de la casa», issue 517): sol,
 * lluvia, nieve o arcoíris según la fecha y la hora locales, sin internet. El día se parte en tramos de 5 a 10 minutos
 * y cada tramo trae un clima distinto del anterior, el mismo para quien mire a esa hora (al volver o con dos pestañas).
 * Del 22 de diciembre al 31 de enero la lluvia puede ser nieve. Solo lógica: el dibujo está en `casaClimaArte.ts`.
 */
import { CLIMAS, esClima, fechaLocal, type Clima } from "./casaProgreso.ts";

export { CLIMAS, esClima };
export type { Clima };

/** Reparto del primer tramo del día: sol 6 de cada 10, lluvia 1 de cada 4 y arcoíris el resto. */
export const PARTE_SOL = 0.6;
export const PARTE_LLUVIA = 0.25;
/** Cuánto dura un tramo, en minutos. */
export const TRAMO_MIN = 5;
export const TRAMO_MAX = 10;

/** Con lluvia o nieve, al decidir qué hacer, un gatito va a la ventana con esta probabilidad (si está libre). */
export const IR_A_LA_VENTANA = 0.35;

/** Número en [0, 1) fijo para cada texto, como «AAAA-MM-DD» (FNV-1a con una mezcla final). */
export function azarDelDia(dia: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < dia.length; i++) {
    h ^= dia.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 2 ** 32;
}

/** Del 22 de diciembre al 31 de enero la lluvia puede ser nieve. */
export const temporadaDeNieve = (fecha: Date) => (fecha.getMonth() === 11 && fecha.getDate() >= 22) || fecha.getMonth() === 0;

/**
 * El clima que sigue a `anterior`, siempre distinto: tras la lluvia, la mitad de las veces arcoíris; tras la nieve, sol.
 * `mojado` es lo que cae cuando toca mojarse (lluvia, o nieve en su temporada).
 */
export function climaSiguiente(anterior: Clima, tirada: number, mojado: "lluvia" | "nieve"): Clima {
  if (anterior === "nieve") return "sol";
  if (anterior === "lluvia") return tirada < 0.5 ? "arcoiris" : "sol";
  if (anterior === "sol") return tirada < 0.7 ? mojado : "arcoiris";
  return tirada < 0.75 ? "sol" : mojado;
}

/** El clima a esa hora: se recorren los tramos del día desde las 0:00. */
export function climaDeAhora(fecha: Date): Clima {
  const dia = fechaLocal(fecha);
  const minuto = fecha.getHours() * 60 + fecha.getMinutes();
  const mojado = (tramo: number) => temporadaDeNieve(fecha) && azarDelDia(`${dia}:nieve${tramo}`) < 0.5 ? "nieve" : "lluvia";
  const primera = azarDelDia(dia);
  let clima: Clima = primera < PARTE_SOL ? "sol" : primera < PARTE_SOL + PARTE_LLUVIA ? mojado(0) : "arcoiris";
  let fin = 0;
  for (let tramo = 0; ; tramo++) {
    fin += TRAMO_MIN + Math.floor(azarDelDia(`${dia}:dura${tramo}`) * (TRAMO_MAX - TRAMO_MIN + 1));
    if (minuto < fin) return clima;
    clima = climaSiguiente(clima, azarDelDia(`${dia}:clima${tramo + 1}`), mojado(tramo + 1));
  }
}

/** De noche el arcoíris no se ve; la lluvia y la nieve siguen. */
export const climaQueSeVe = (clima: Clima, noche: boolean): Clima => noche && clima === "arcoiris" ? "sol" : clima;

/** Con lluvia o nieve los gatitos van más a mirar por la ventana. */
export const miranPorLaVentana = (clima: Clima) => clima === "lluvia" || clima === "nieve";

/** `?casaClima=lluvia` fuerza el clima para probarlo; si no, `null`. */
export function climaDePrueba(busqueda: string | null): Clima | null {
  const valor = new URLSearchParams(busqueda ?? "").get("casaClima");
  return esClima(valor) ? valor : null;
}
