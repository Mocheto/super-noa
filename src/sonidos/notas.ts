import type { Idioma } from "../textos/zonas/letras.ts";
import { todosLosSonidos, type SonidoId } from "../game/letras/sonidos.ts";

/** Lo que se ha dicho de un sonido: si vale y, si no, cómo escribírselo a la voz o con qué audio (`data:`) cambiarlo. */
export type Nota = { estado?: "bien" | "cambiar"; voz?: string; audio?: string };
export type Notas = Partial<Record<SonidoId, Nota>>;

/** Dónde se guardan las de cada idioma. Las del castellano, donde estaban antes de haber otros. */
export const claveNotas = (idioma: Idioma) => `super-noa-sonidos${idioma === "es" ? "" : `-${idioma}`}`;
/** Un audio de unos segundos: por encima no cabe en el navegador junto a los demás. */
export const TAMANO_MAXIMO = 600_000;

/** Lectura tolerante: lo que no se entiende se descarta. */
export function leerNotas(guardado: string | null, idioma: Idioma = "es"): Notas {
  let datos: unknown;
  try { datos = JSON.parse(guardado ?? "{}"); } catch { return {}; }
  if (!datos || typeof datos !== "object") return {};
  const notas: Notas = {};
  for (const id of todosLosSonidos(idioma)) {
    const nota = (datos as Record<string, unknown>)[id];
    if (!nota || typeof nota !== "object") continue;
    const { estado, voz, audio } = nota as Record<string, unknown>;
    const limpia: Nota = {};
    if (estado === "bien" || estado === "cambiar") limpia.estado = estado;
    if (typeof voz === "string" && voz.trim()) limpia.voz = voz;
    if (typeof audio === "string" && audio.startsWith("data:audio/")) limpia.audio = audio;
    if (Object.keys(limpia).length) notas[id] = limpia;
  }
  return notas;
}

export function contarNotas(notas: Notas, idioma: Idioma = "es") {
  const de = (estado: Nota["estado"]) => todosLosSonidos(idioma).filter((id) => notas[id]?.estado === estado).length;
  return { bien: de("bien"), cambiar: de("cambiar"), quedan: de(undefined) };
}
