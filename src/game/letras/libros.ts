import "../../textos/zonas/letras.ts";
import { tClave } from "../../textos/index.ts";
import type { SonidoId } from "./sonidos.ts";

/**
 * Los libros de letras, por temáticas (las de los mundos). Para añadir uno: su entrada aquí con sus letras y palabras, el
 * trazo de sus letras en `trazos.ts` y sus textos en la zona `letras` (el nombre, las sílabas y los sonidos nuevos).
 */
const DIBUJOS = {
  abeja: "🐝",
  erizo: "🦔",
  iguana: "🦎",
  oso: "🐻",
  uva: "🍇",
  seta: "🍄",
  lobo: "🐺",
  mar: "🌊",
  pez: "🐟",
  pulpo: "🐙",
  lancha: "🚤",
  sirena: "🧜‍♀️",
  sol: "☀️",
} as const;
export type PalabraId = keyof typeof DIBUJOS;

/** Los del propio libro, con sus letras, y los comunes a todos, con sus palabras. Uno nuevo se añade aquí y en `rondas.ts`. */
export const JUEGOS_DEL_LIBRO = ["trazar", "suena", "empieza", "juntar"] as const;
export const JUEGOS_COMUNES = ["lee", "inicial", "perdido"] as const;
export const JUEGOS = [...JUEGOS_DEL_LIBRO, ...JUEGOS_COMUNES] as const;
export type JuegoId = (typeof JUEGOS)[number];

export type Libro = { id: "bosque" | "mar"; tapa: string; color: string; letras: readonly string[]; palabras: readonly PalabraId[] };

/** En orden: cada libro puede usar también las letras y palabras de los anteriores. */
export const LIBROS: readonly Libro[] = [
  { id: "bosque", tapa: "🌳", color: "#5fae4b", letras: ["a", "e", "i", "o", "u"], palabras: ["abeja", "erizo", "iguana", "oso", "uva", "seta", "lobo"] },
  { id: "mar", tapa: "🌊", color: "#3aa4d8", letras: ["m", "p", "l", "s"], palabras: ["mar", "pez", "pulpo", "lancha", "sirena", "sol"] },
];
/** Los que se ven cerrados en la balda. */
export const LIBROS_PRONTO = [{ id: "jardin", tapa: "🌷" }, { id: "cielo", tapa: "☁️" }, { id: "piratas", tapa: "🏴‍☠️" }, { id: "dinos", tapa: "🦕" }] as const;

export const dibujoDe = (palabra: PalabraId): string => DIBUJOS[palabra];
export const silabasDe = (palabra: PalabraId) => tClave(`letras.palabras.${palabra}.silabas`).split(" ");
export const escrita = (palabra: PalabraId) => silabasDe(palabra).join("");
export const empiezaPor = (palabra: PalabraId) => escrita(palabra)[0].toLowerCase();
export const sonidoDePalabra = (palabra: PalabraId) => `palabra-${palabra}` as SonidoId;
/** La letra por cómo suena: la vocal o la consonante suelta. */
export const sonidoDeLetra = (letra: string) => `${"aeiou".includes(letra) ? "vocal" : "sonido"}-${letra}` as SonidoId;
/** Una sílaba de una letra suena como su vocal. */
export const sonidoDeSilaba = (silaba: string) => silaba.length === 1 ? sonidoDeLetra(silaba.toLowerCase()) : `silaba-${silaba.toLowerCase()}` as SonidoId;

/** Lo guardado de cada juego acabado, en el campo opcional `letras` del progreso. */
export const marcaDe = (libro: Libro["id"], juego: JuegoId) => `${libro}:${juego}`;
