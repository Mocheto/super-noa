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
    noa: "👧", naranja: "🍊", tomate: "🍅", tortuga: "🐢", rosa: "🌹", flor: "🌸", cometa: "☄️", cohete: "🚀", dragon: "🐉", dado: "🎲", globo: "🎈", gota: "💧", luna: "🌙", nube: "☁️", barco: "⛵", ballena: "🐳", bandera: "🏴‍☠️", joya: "💎", jarra: "🏺", jirafa: "🦒", llave: "🔑", lluvia: "🌧️", isla: "🏝️", loro: "🦜", dino: "🦖", volcan: "🌋", vaca: "🐮", huevo: "🥚", hueso: "🦴", hoja: "🍃", zorro: "🦊", chocolate: "🍫",
  },
  ca: {
    abella: "🐝", arbre: "🌳", esquirol: "🐿️", iguana: "🦎", os: "🐻", ulleres: "👓", bolet: "🍄", llop: "🐺", flor: "🌸",
    mar: "🌊", peix: "🐟", pop: "🐙", tortuga: "🐢", tauro: "🦈", sirena: "🧜‍♀️", sol: "☀️",
    cargol: "🐌", lleo: "🦁", camio: "🚚", melo: "🍈", ovella: "🐑", orella: "👂", granota: "🐸", pilota: "⚽",
    sabata: "👞", patata: "🥔", maduixa: "🍓", bruixa: "🧙‍♀️", cavall: "🐴", gall: "🐓",
    noa: "👧", nas: "👃", rosa: "🌹", rei: "🤴", formiga: "🐜", fulla: "🍃", gat: "🐱", gos: "🐶", cometa: "☄️", coet: "🚀", cor: "❤️", drac: "🐉", dau: "🎲", lupa: "🔍", globus: "🎈", nuvol: "☁️", lluna: "🌙", barca: "⛵", balena: "🐳", bandera: "🏴‍☠️", joia: "💎", joguina: "🧸", lloro: "🦜", llum: "💡", illa: "🏝️", mapa: "🗺️", clau: "🔑", dino: "🦖", volca: "🌋", vaca: "🐮", helicopter: "🚁", hipopotam: "🦛", zebra: "🦓", xocolata: "🍫", xai: "🐑", ou: "🥚",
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
/** El último, la historia del libro: lo aprendido, en frases. */
export const JUEGOS = [...JUEGOS_DEL_LIBRO, ...JUEGOS_COMUNES, "cuento"] as const;
export type JuegoId = (typeof JUEGOS)[number];

export type LibroId = "bosque" | "mar" | "jardin" | "cielo" | "piratas" | "dinos";
export type Libro = { id: LibroId; idioma: Idioma; tapa: string; color: string; letras: readonly string[]; palabras: readonly PalabraId[] };

/** Las tapas, en el orden de la balda. */
const TAPAS: readonly Pick<Libro, "id" | "tapa" | "color">[] = [
  { id: "bosque", tapa: "🌳", color: "#5fae4b" }, { id: "mar", tapa: "🌊", color: "#3aa4d8" }, { id: "jardin", tapa: "🌷", color: "#d9668f" },
  { id: "cielo", tapa: "☁️", color: "#7c83d6" }, { id: "piratas", tapa: "🏴‍☠️", color: "#a8643a" }, { id: "dinos", tapa: "🦕", color: "#3f9c86" },
];
type Contenido = Readonly<Partial<Record<LibroId, Pick<Libro, "letras" | "palabras">>>>;
const libros = (idioma: Idioma, contenido: Contenido): readonly Libro[] => TAPAS.flatMap((tapa) => {
  const suyo = contenido[tapa.id];
  return suyo ? [{ ...tapa, idioma, ...suyo }] : [];
});
const VOCALES = ["a", "e", "i", "o", "u"];
/** En orden: cada libro puede usar también las letras y palabras de los anteriores. */
export const LIBROS: Readonly<Record<Idioma, readonly Libro[]>> = {
  es: libros("es", {
    bosque: { letras: VOCALES, palabras: ["abeja", "erizo", "iguana", "oso", "uva", "seta", "lobo"] },
    mar: { letras: ["m", "p", "l", "s"], palabras: ["mar", "pez", "pulpo", "lancha", "sirena", "sol"] },
    jardin: { letras: ["t", "n", "r", "f"], palabras: ["noa", "naranja", "tomate", "tortuga", "rana", "rosa", "flor", "fresa"] },
    cielo: { letras: ["c", "d", "g"], palabras: ["cometa", "cohete", "dragon", "dado", "globo", "gota", "luna", "nube"] },
    piratas: { letras: ["b", "j", "ll"], palabras: ["barco", "ballena", "bandera", "joya", "jarra", "jirafa", "llave", "lluvia", "isla", "loro"] },
    dinos: { letras: ["v", "h", "z", "ch"], palabras: ["dino", "volcan", "vaca", "huevo", "hueso", "hoja", "zapato", "zorro", "chocolate"] },
  }),
  // La T y no la L: las palabras del mar con L empiezan por LL, que es otro sonido.
  ca: libros("ca", {
    bosque: { letras: VOCALES, palabras: ["abella", "arbre", "esquirol", "iguana", "os", "ulleres", "bolet", "llop", "flor"] },
    mar: { letras: ["m", "p", "t", "s"], palabras: ["mar", "peix", "pop", "tortuga", "tauro", "sirena", "sol"] },
    jardin: { letras: ["n", "r", "f", "g"], palabras: ["noa", "nas", "rosa", "rei", "formiga", "fulla", "granota", "gat", "gos"] },
    cielo: { letras: ["c", "d", "l"], palabras: ["cometa", "coet", "cor", "drac", "dau", "lupa", "globus", "nuvol", "lluna"] },
    piratas: { letras: ["b", "j", "ll"], palabras: ["barca", "balena", "bandera", "joia", "joguina", "lloro", "llum", "illa", "mapa", "clau"] },
    dinos: { letras: ["v", "h", "z", "x"], palabras: ["dino", "volca", "vaca", "helicopter", "hipopotam", "zebra", "xocolata", "xai", "ou"] },
  }),
  en: libros("en", {
    bosque: { letras: VOCALES, palabras: ["ant", "egg", "iguana", "otter", "umbrella", "fox", "frog", "nut"] },
    mar: { letras: ["m", "p", "l", "s"], palabras: ["map", "mermaid", "penguin", "lobster", "sun", "star", "crab", "fish"] },
  }),
};
/** Los que se ven cerrados en la balda: los que ese idioma aún no tiene. */
export const librosPronto = (idioma: Idioma) => TAPAS.filter(({ id }) => !LIBROS[idioma].some((libro) => libro.id === id));

/** La historia de cada libro: el dibujo de cada frase, que es el sonido `cuento-<libro>-<n>`. */
export const CUENTOS: Readonly<Record<Idioma, Readonly<Partial<Record<LibroId, readonly string[]>>>>> = {
  es: {
    bosque: ["👧 🐻", "🐻 🍇", "🐺 🍄", "👧 🐻 🐺"],
    mar: ["🧜‍♀️ ❓", "🚤 ❌", "🐙 🐟", "🧜‍♀️ 🐟 🐙 ☀️"],
    jardin: ["🐸 🍓", "🐢 🍅", "👧 🍊", "👧 🐸 🐢 ☀️"],
    cielo: ["👧 🚀", "🚀 🌙", "🌙 🐉", "🐉 🎈 👧"],
    piratas: ["⛵ 🏝️", "🦜 🔑", "🔑 📦", "💎 ✨"],
    dinos: ["🥚 🍃", "🥚 💫", "🐣 🦖", "🦖 🍫"],
  },
  ca: {
    bosque: ["👧 🐻", "🐻 🌸", "🐺 🍄", "👧 🐻 🐺"],
    mar: ["🧜‍♀️ ❓", "🐢 ❌", "🐙 🐟", "🧜‍♀️ 🐟 🐙 ☀️"],
    jardin: ["🐱 🐸", "🐸 🌹", "🌹 🐶", "👧 😄 🐱 🐸 🐶"],
    cielo: ["👧 🚀", "🚀 🌙", "🌙 🐉", "🐉 🎈 👧"],
    piratas: ["⛵ 🏝️", "🦜 🔑", "🔑 📦", "💎 ✨"],
    dinos: ["🥚 🌋", "🥚 💫", "🐣 🦖", "🦖 🍫"],
  },
  en: {},
};
/** Los juegos de un libro: la historia, solo si la tiene. */
export const juegosDe = ({ id, idioma }: Libro): readonly JuegoId[] => JUEGOS.filter((juego) => juego !== "cuento" || CUENTOS[idioma][id]);

/** Las palabras que acaban igual, para las ranas: de grupos distintos, ninguna rima. */
export const RIMAS: Readonly<Record<Idioma, readonly (readonly PalabraId[])[]>> = {
  es: [["gato", "pato", "zapato"], ["rana", "campana", "manzana"], ["sol", "caracol", "girasol"], ["leon", "raton", "camion"], ["abeja", "oveja", "oreja"], ["fresa", "princesa"]],
  ca: [["sol", "cargol"], ["lleo", "camio", "melo"], ["abella", "ovella", "orella"], ["granota", "pilota"], ["sabata", "patata"], ["maduixa", "bruixa"], ["cavall", "gall"]],
  en: [["cat", "hat", "bat"], ["frog", "dog"], ["fox", "box"], ["bee", "tree", "key"], ["moon", "spoon"], ["star", "car"], ["snake", "cake"], ["bear", "chair", "pear"]],
};
/** Letras que juntas suenan de otra forma: no se separan, y esas palabras no se construyen letra a letra. */
export const LETRAS_JUNTAS: Readonly<Record<Idioma, RegExp>> = {
  es: /ch|ll|qu|gu(?=[ei])|rr/,
  ca: /ll|ny|qu|gu(?=[eiéèí])|ix|rr|ss/,
  en: /sh|ch|th|ph|ng|oo|ee|ea|ai|ar|er|gu|(.)\1/,
};

/** Sin la tilde, que en catalán se ve, para comparar letras: la Ñ y la Ç son letras propias. */
export const sinTilde = (texto: string) => texto.toLowerCase().normalize("NFD").replace(/[\u0300\u0301\u0308]/g, "").normalize();

// Lo de aquí abajo lee los textos del idioma puesto (`ponerIdiomaDeLetras`).
export const dibujoDe = (palabra: PalabraId): string => DIBUJOS[idiomaDeLetras()][palabra];
export const silabasDe = (palabra: PalabraId) => tClave(`letras.palabras.${palabra}.silabas`).split(" ");
export const escrita = (palabra: PalabraId) => tClave(`letras.sonidos.${sonidoDePalabra(palabra)}.rotulo`);
/** La palabra en letras, con las dobles juntas: «LL A V E». */
export const letrasDe = (palabra: PalabraId): string[] => {
  const juntas = new RegExp(`${LETRAS_JUNTAS[idiomaDeLetras()].source}|.`, "gi");
  return escrita(palabra).match(juntas) ?? [];
};
export const empiezaPor = (palabra: PalabraId) => sinTilde(letrasDe(palabra)[0]);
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
