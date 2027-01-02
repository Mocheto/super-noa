import "../../textos/zonas/letras.ts";
import { existeClave, tClave } from "../../textos/index.ts";
import { idiomaDeLetras, type Idioma } from "../../textos/zonas/letras.ts";
import type { SonidoId } from "./sonidos.ts";

/**
 * Los libros de letras, por temáticas (las de los mundos) y por idioma: en cada uno, las letras y palabras que le van bien.
 * Para añadir uno: su entrada aquí con sus letras y palabras, el trazo de sus letras en `trazos.ts` y sus textos en la
 * zona `letras` de ese idioma (el nombre, las sílabas y los sonidos nuevos).
 */
const DIBUJOS: Readonly<Record<Idioma, Readonly<Record<string, string>>>> = {
  es: {
    abeja: "🐝", erizo: "🦔", iguana: "🦎", oso: "🐻", uva: "🍇", seta: "🍄", lobo: "🐺",
    mar: "🌊", pez: "🐟", pulpo: "🐙", lancha: "🚤", sirena: "🧜‍♀️", sol: "☀️",
    gato: "🐱", pato: "🦆", zapato: "👞", rana: "🐸", campana: "🔔", manzana: "🍎", caracol: "🐌", girasol: "🌻",
    leon: "🦁", raton: "🐭", camion: "🚚", oveja: "🐑", oreja: "👂", fresa: "🍓", princesa: "👸",
  },
  ca: {
    abella: "🐝", arbre: "🌳", esquirol: "🐿️", iguana: "🦎", os: "🐻", ulleres: "👓", bolet: "🍄", llop: "🐺", flor: "🌸",
    mar: "🌊", peix: "🐟", pop: "🐙", tortuga: "🐢", tauro: "🦈", sirena: "🧜‍♀️", sol: "☀️",
    cargol: "🐌", lleo: "🦁", camio: "🚚", melo: "🍈", ovella: "🐑", orella: "👂", granota: "🐸", pilota: "⚽",
    sabata: "👞", patata: "🥔", maduixa: "🍓", bruixa: "🧙‍♀️", cavall: "🐴", gall: "🐓",
  },
  en: {
    ant: "🐜", egg: "🥚", iguana: "🦎", otter: "🦦", umbrella: "☂️", fox: "🦊", frog: "🐸", nut: "🌰",
    map: "🗺️", mermaid: "🧜‍♀️", penguin: "🐧", lobster: "🦞", sun: "☀️", star: "⭐", crab: "🦀", fish: "🐟",
    cat: "🐱", hat: "🎩", bat: "🦇", dog: "🐶", box: "📦", bee: "🐝", tree: "🌳", key: "🔑", moon: "🌙", spoon: "🥄",
    car: "🚗", snake: "🐍", cake: "🎂", bear: "🐻", chair: "🪑", pear: "🍐",
  },
};
export type PalabraId = string;

/** Los del propio libro, con sus letras, y los comunes a todos, con sus palabras. Uno nuevo se añade aquí y en `rondas.ts`. */
export const JUEGOS_DEL_LIBRO = ["trazar", "suena", "empieza", "parejas", "juntar"] as const;
export const JUEGOS_COMUNES = ["rimas", "lee", "inicial", "perdido", "corral"] as const;
export const JUEGOS = [...JUEGOS_DEL_LIBRO, ...JUEGOS_COMUNES] as const;
export type JuegoId = (typeof JUEGOS)[number];

type LibroId = "bosque" | "mar";
export type Libro = { id: LibroId; idioma: Idioma; tapa: string; color: string; letras: readonly string[]; palabras: readonly PalabraId[] };

const libros = (idioma: Idioma, contenido: Readonly<Record<LibroId, Pick<Libro, "letras" | "palabras">>>): readonly Libro[] => [
  { id: "bosque", idioma, tapa: "🌳", color: "#5fae4b", ...contenido.bosque },
  { id: "mar", idioma, tapa: "🌊", color: "#3aa4d8", ...contenido.mar },
];
const VOCALES = ["a", "e", "i", "o", "u"];
/** En orden: cada libro puede usar también las letras y palabras de los anteriores. */
export const LIBROS: Readonly<Record<Idioma, readonly Libro[]>> = {
  es: libros("es", {
    bosque: { letras: VOCALES, palabras: ["abeja", "erizo", "iguana", "oso", "uva", "seta", "lobo"] },
    mar: { letras: ["m", "p", "l", "s"], palabras: ["mar", "pez", "pulpo", "lancha", "sirena", "sol"] },
  }),
  // La T y no la L: las palabras del mar con L empiezan por LL, que es otro sonido.
  ca: libros("ca", {
    bosque: { letras: VOCALES, palabras: ["abella", "arbre", "esquirol", "iguana", "os", "ulleres", "bolet", "llop", "flor"] },
    mar: { letras: ["m", "p", "t", "s"], palabras: ["mar", "peix", "pop", "tortuga", "tauro", "sirena", "sol"] },
  }),
  en: libros("en", {
    bosque: { letras: VOCALES, palabras: ["ant", "egg", "iguana", "otter", "umbrella", "fox", "frog", "nut"] },
    mar: { letras: ["m", "p", "l", "s"], palabras: ["map", "mermaid", "penguin", "lobster", "sun", "star", "crab", "fish"] },
  }),
};
/** Los que se ven cerrados en la balda. */
export const LIBROS_PRONTO = [{ id: "jardin", tapa: "🌷" }, { id: "cielo", tapa: "☁️" }, { id: "piratas", tapa: "🏴‍☠️" }, { id: "dinos", tapa: "🦕" }] as const;

/** Las palabras que acaban igual, para las ranas: de grupos distintos, ninguna rima. */
export const RIMAS: Readonly<Record<Idioma, readonly (readonly PalabraId[])[]>> = {
  es: [["gato", "pato", "zapato"], ["rana", "campana", "manzana"], ["sol", "caracol", "girasol"], ["leon", "raton", "camion"], ["abeja", "oveja", "oreja"], ["fresa", "princesa"]],
  ca: [["sol", "cargol"], ["lleo", "camio", "melo"], ["abella", "ovella", "orella"], ["granota", "pilota"], ["sabata", "patata"], ["maduixa", "bruixa"], ["cavall", "gall"]],
  en: [["cat", "hat", "bat"], ["frog", "dog"], ["fox", "box"], ["bee", "tree", "key"], ["moon", "spoon"], ["star", "car"], ["snake", "cake"], ["bear", "chair", "pear"]],
};
/** Letras que juntas suenan de otra forma: esas palabras no se construyen letra a letra. */
export const LETRAS_JUNTAS: Readonly<Record<Idioma, RegExp>> = {
  es: /ch|ll|qu|gu|rr/,
  ca: /ll|ny|qu|gu|ix|rr|ss/,
  en: /sh|ch|th|ph|ng|oo|ee|ea|ai|ar|er|gu|(.)\1/,
};

/** Sin la tilde, que en catalán se ve, para comparar letras: la Ñ y la Ç son letras propias. */
export const sinTilde = (texto: string) => texto.toLowerCase().normalize("NFD").replace(/[\u0300\u0301\u0308]/g, "").normalize();

// Lo de aquí abajo lee los textos del idioma puesto (`ponerIdiomaDeLetras`).
export const dibujoDe = (palabra: PalabraId): string => DIBUJOS[idiomaDeLetras()][palabra];
export const silabasDe = (palabra: PalabraId) => tClave(`letras.palabras.${palabra}.silabas`).split(" ");
export const escrita = (palabra: PalabraId) => tClave(`letras.sonidos.${sonidoDePalabra(palabra)}.rotulo`);
export const empiezaPor = (palabra: PalabraId) => sinTilde(escrita(palabra)[0]);
export const sonidoDePalabra = (palabra: PalabraId): SonidoId => `palabra-${palabra}`;
const haySonido = (id: SonidoId) => existeClave(`letras.sonidos.${id}.voz`);
/** La letra por cómo suena: la vocal o la consonante suelta. */
export const sonidoDeLetra = (letra: string): SonidoId => `${VOCALES.includes(sinTilde(letra)) ? "vocal" : "sonido"}-${sinTilde(letra)}`;
/** La letra dentro de una palabra: por cómo suena y, si no tiene ese sonido o es en inglés («A, for ant»), por su nombre. */
export const sonidoAlDeletrear = (letra: string): SonidoId =>
  idiomaDeLetras() !== "en" && haySonido(sonidoDeLetra(letra)) ? sonidoDeLetra(letra) : `nombre-${sinTilde(letra) === "ñ" ? "enye" : sinTilde(letra)}`;
/** Una sílaba de una letra suena como su vocal, si no tiene sonido propio. */
export const sonidoDeSilaba = (silaba: string): SonidoId => {
  const suya: SonidoId = `silaba-${sinTilde(silaba)}`;
  return silaba.length > 1 || haySonido(suya) ? suya : sonidoDeLetra(silaba);
};

/** Lo guardado de cada juego acabado, en el campo opcional `letras` del progreso. En castellano, sin idioma delante. */
export const marcaDe = ({ id, idioma }: Libro, juego: JuegoId) => `${idioma === "es" ? "" : `${idioma}-`}${id}:${juego}`;
