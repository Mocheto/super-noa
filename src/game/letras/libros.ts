import "../../textos/zonas/letras.ts";
import { existeClave, tClave } from "../../textos/index.ts";
import { idiomaDeLetras, type Idioma } from "../../textos/zonas/letras.ts";
import type { SonidoId } from "./sonidos.ts";

/**
 * Los libros de letras, por temáticas (las de los mundos) y por idioma: en cada uno, las letras y palabras que le van bien.
 * Para añadir uno: su entrada aquí con sus letras y palabras, el trazo de sus letras en `trazos.ts` y sus textos en la
 * zona `letras` de ese idioma (el nombre, las sílabas y los sonidos nuevos).
 */
/** El dibujo de cada palabra en la lámina (`arte.ts`), si no se llama igual. En inglés, los que no están en ella siguen en emoji. */
const DIBUJOS: Readonly<Record<Idioma, Readonly<Record<string, string>>>> = {
  es: {},
  ca: {
    abella: "abeja", arbre: "arbol", esquirol: "ardilla", os: "oso", ulleres: "gafas", bolet: "seta", llop: "lobo", peix: "pez",
    pop: "pulpo", tauro: "tiburon", cargol: "caracol", lleo: "leon", camio: "camion", melo: "melon", ovella: "oveja", orella: "oreja",
    granota: "rana", pilota: "pelota", sabata: "zapato", maduixa: "fresa", bruixa: "bruja", cavall: "caballo", gall: "gallo", nas: "nariz",
    rei: "rey", formiga: "hormiga", fulla: "hoja", gat: "gato", gos: "perro", coet: "cohete", cor: "corazon", drac: "dragon",
    dau: "dado", globus: "globo", nuvol: "nube", lluna: "luna", barca: "barco", balena: "ballena", joia: "joya", joguina: "peluche",
    lloro: "loro", llum: "bombilla", illa: "isla", clau: "llave", volca: "volcan", helicopter: "helicoptero", hipopotam: "hipopotamo", zebra: "cebra",
    xocolata: "chocolate", xai: "oveja", ou: "huevo", poma: "manzana",
  },
  en: {
    ant: "hormiga", egg: "huevo", otter: "🦦", umbrella: "☂️", fox: "zorro", frog: "rana", nut: "🌰", map: "mapa",
    mermaid: "sirena", penguin: "🐧", lobster: "🦞", sun: "sol", star: "⭐", crab: "🦀", fish: "pez", cat: "gato",
    hat: "🎩", bat: "🦇", dog: "perro", box: "caja", bee: "abeja", tree: "arbol", key: "llave", moon: "luna",
    spoon: "🥄", car: "🚗", snake: "🐍", cake: "🎂", bear: "oso", chair: "🪑", pear: "🍐",
  },
};
export type PalabraId = string;

/** Los del propio libro, con sus letras, y los comunes a todos, con sus palabras. Uno nuevo se añade aquí y en `rondas.ts`. */
export const JUEGOS_DEL_LIBRO = ["conoce", "trazar", "suena", "empieza", "parejas", "juntar"] as const;
export const JUEGOS_COMUNES = ["rimas", "lee", "inicial", "perdido", "corral"] as const;
/** El último, la historia del libro: lo aprendido, en frases. */
export const JUEGOS = [...JUEGOS_DEL_LIBRO, ...JUEGOS_COMUNES, "cuento"] as const;
export type JuegoId = (typeof JUEGOS)[number];

export type LibroId = "bosque" | "mar" | "jardin" | "cielo" | "piratas" | "dinos";
export type Libro = { id: LibroId; idioma: Idioma; tapa: string; color: string; /** Quien asoma por la tapa al acabarlo. */ amigo: string; /** Su paisaje, detrás de todo, y el de las escenas de su historia. */ paisaje: string; escena: string; letras: readonly string[]; palabras: readonly PalabraId[] };

/** Las tapas, en el orden de la balda. */
const TAPAS: readonly Pick<Libro, "id" | "tapa" | "amigo" | "color" | "paisaje" | "escena">[] = [
  { id: "bosque", tapa: "arbol", amigo: "oso", color: "#5fae4b", paisaje: "world-1-hd-v1", escena: "casa-bosque-claro-v2" },
  { id: "mar", tapa: "mar", amigo: "pulpo", color: "#3aa4d8", paisaje: "cofres-aleta-fondo-v1", escena: "world-8" },
  { id: "jardin", tapa: "flor", amigo: "rana", color: "#d9668f", paisaje: "world-11", escena: "camino-molino-v2" },
  { id: "cielo", tapa: "nube", amigo: "dragon", color: "#7c83d6", paisaje: "rueda-fondo-v1", escena: "rueda-fondo-apaisado-v1" },
  { id: "piratas", tapa: "bandera", amigo: "loro", color: "#a8643a", paisaje: "world-5-hd-v1", escena: "world-9" },
  { id: "dinos", tapa: "dino", amigo: "dino", color: "#3f9c86", paisaje: "world-9", escena: "lava-fondo-apaisado-v1" },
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
    mar: { letras: ["m", "p", "l", "s"], palabras: ["mar", "pez", "pulpo", "lancha", "sirena", "sol", "mapa", "lupa", "isla"] },
    jardin: { letras: ["t", "n", "r", "f"], palabras: ["noa", "naranja", "tomate", "tortuga", "rana", "rosa", "flor", "fresa"] },
    cielo: { letras: ["c", "d", "g"], palabras: ["cometa", "cohete", "dragon", "dado", "globo", "gota", "luna", "nube"] },
    piratas: { letras: ["b", "j", "ll"], palabras: ["barco", "ballena", "bandera", "joya", "jarra", "jirafa", "llave", "lluvia", "loro"] },
    dinos: { letras: ["v", "h", "z", "ch"], palabras: ["dino", "volcan", "vaca", "huevo", "hueso", "hoja", "zapato", "zorro", "chocolate"] },
  }),
  // La T y no la L: las palabras del mar con L empiezan por LL, que es otro sonido.
  ca: libros("ca", {
    bosque: { letras: VOCALES, palabras: ["abella", "arbre", "esquirol", "iguana", "os", "ulleres", "bolet", "llop", "flor"] },
    mar: { letras: ["m", "p", "t", "s"], palabras: ["mar", "peix", "pop", "tortuga", "tauro", "sirena", "sol", "mapa", "patata", "poma"] },
    jardin: { letras: ["n", "r", "f", "g"], palabras: ["noa", "nas", "rosa", "rei", "formiga", "fulla", "granota", "gat", "gos"] },
    cielo: { letras: ["c", "d", "l"], palabras: ["cometa", "coet", "cor", "drac", "dau", "lupa", "globus", "nuvol", "lluna"] },
    piratas: { letras: ["b", "j", "ll"], palabras: ["barca", "balena", "bandera", "joia", "joguina", "lloro", "llum", "illa", "clau"] },
    dinos: { letras: ["v", "h", "z", "x"], palabras: ["dino", "volca", "vaca", "helicopter", "hipopotam", "zebra", "xocolata", "xai", "ou"] },
  }),
  en: libros("en", {
    bosque: { letras: VOCALES, palabras: ["ant", "egg", "iguana", "otter", "umbrella", "fox", "frog", "nut"] },
    mar: { letras: ["m", "p", "l", "s"], palabras: ["map", "mermaid", "penguin", "lobster", "sun", "star", "crab", "fish"] },
  }),
};
/** Dónde está un paisaje. */
export const paisajeDe = (nombre: string) => `./assets/worlds/${nombre}.webp`;
/** Los que se ven cerrados en la balda: los que ese idioma aún no tiene. */
export const librosPronto = (idioma: Idioma) => TAPAS.filter(({ id }) => !LIBROS[idioma].some((libro) => libro.id === id));

/** La historia de cada libro: los dibujos de cada frase, que es el sonido `cuento-<libro>-<n>`. */
export const CUENTOS: Readonly<Record<Idioma, Readonly<Partial<Record<LibroId, readonly string[]>>>>> = {
  es: {
    bosque: ["noa oso", "oso uva", "lobo seta", "noa oso lobo"],
    mar: ["pulpo sol", "pulpo mapa", "isla", "pulpo isla sol"],
    jardin: ["rana fresa", "raton tomate", "noa flor", "noa rana raton sol"],
    cielo: ["noa luna", "dragon luna", "dragon cometa", "dragon cometa noa"],
    piratas: ["barco isla", "loro mapa", "mapa caja", "caja bandera"],
    dinos: ["huevo hoja", "huevo", "pollito dino", "dino chocolate"],
  },
  ca: {
    bosque: ["noa oso", "oso flor", "lobo seta", "noa oso lobo"],
    mar: ["sirena lupa", "sirena tortuga", "pulpo pez", "sirena pez pulpo sol"],
    jardin: ["noa rana", "gato rosa", "perro manzana", "noa gato rana perro"],
    cielo: ["noa cometa", "dragon cohete", "noa dragon cohete", "noa corazon dragon"],
    piratas: ["barco isla", "loro llave", "llave caja", "caja joya"],
    dinos: ["huevo hoja", "huevo", "pollito dino", "dino chocolate"],
  },
  en: {},
};
/** Lo que se pregunta al acabar cada historia (`cuento-<libro>-pregunta`): el dibujo bueno, otros dos del cuento y en qué frase se contaba. */
type Pregunta = { buena: PalabraId; otras: readonly [PalabraId, PalabraId]; frase: number };
export const PREGUNTAS: Readonly<Record<Idioma, Readonly<Partial<Record<LibroId, Pregunta>>>>> = {
  es: {
    bosque: { buena: "lobo", otras: ["oso", "noa"], frase: 3 },
    mar: { buena: "mapa", otras: ["sol", "isla"], frase: 2 },
    jardin: { buena: "noa", otras: ["rana", "raton"], frase: 3 },
    cielo: { buena: "cometa", otras: ["luna", "noa"], frase: 3 },
    piratas: { buena: "bandera", otras: ["mapa", "loro"], frase: 4 },
    dinos: { buena: "chocolate", otras: ["hoja", "huevo"], frase: 4 },
  },
  ca: {
    bosque: { buena: "llop", otras: ["os", "noa"], frase: 3 },
    mar: { buena: "pop", otras: ["tortuga", "sol"], frase: 3 },
    jardin: { buena: "gos", otras: ["gat", "granota"], frase: 3 },
    cielo: { buena: "coet", otras: ["cometa", "cor"], frase: 2 },
    piratas: { buena: "joia", otras: ["clau", "lloro"], frase: 4 },
    dinos: { buena: "xocolata", otras: ["ou", "fulla"], frase: 4 },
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
export const dibujoDe = (palabra: PalabraId): string => DIBUJOS[idiomaDeLetras()][palabra] ?? palabra;
export const silabasDe = (palabra: PalabraId) => tClave(`letras.palabras.${palabra}.silabas`).split(" ");
export const escrita = (palabra: PalabraId) => tClave(`letras.sonidos.${sonidoDePalabra(palabra)}.rotulo`);
/** En qué sílaba cae cada letra de `letrasDe`, para darle su color. */
export function silabaDeCadaLetra(palabra: PalabraId): number[] {
  const finales: number[] = [];
  for (const silaba of silabasDe(palabra)) finales.push((finales.at(-1) ?? 0) + silaba.length);
  let sitio = 0;
  return letrasDe(palabra).map((letra) => {
    const silaba = finales.findIndex((final) => sitio < final);
    sitio += letra.length;
    return silaba;
  });
}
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
/** Si en esa palabra la R no es la de ROSA, sino la de LORO o FLOR: fuerte solo al empezar y tras N, L o S. */
const tieneErreSuave = (palabra: PalabraId) => /[^nls]r/.test(escrita(palabra).toLowerCase().replaceAll("rr", ""));
/**
 * La letra dentro de una palabra: por cómo suena y, si no tiene ese sonido o es en inglés («A, for ant»), por su nombre.
 * La R suave también: su grabación es la de la fuerte, y L-O-R-O sonaría «lorro».
 */
export const sonidoAlDeletrear = (letra: string, palabra: PalabraId): SonidoId =>
  idiomaDeLetras() !== "en" && !(sinTilde(letra) === "r" && tieneErreSuave(palabra)) && haySonido(sonidoDeLetra(letra)) ? sonidoDeLetra(letra) : `nombre-${sinTilde(letra) === "ñ" ? "enye" : sinTilde(letra)}`;
/** Una sílaba de una letra suena como su vocal, si no tiene sonido propio. */
export const sonidoDeSilaba = (silaba: string): SonidoId => {
  const suya: SonidoId = `silaba-${sinTilde(silaba)}`;
  return silaba.length > 1 || haySonido(suya) ? suya : sonidoDeLetra(silaba);
};

/** Si un texto se puede leer con las letras de ese libro y de los anteriores; las que van juntas (RR, QU) cuentan como otra letra. */
export function seLee({ id, idioma }: Libro, texto: string) {
  const hasta = LIBROS[idioma].findIndex((libro) => libro.id === id) + 1;
  const sabidas = new Set(LIBROS[idioma].slice(0, hasta).flatMap(({ letras }) => letras));
  const trozos = texto.toLowerCase().match(new RegExp(`${LETRAS_JUNTAS[idioma].source}|\\p{L}`, "gu")) ?? [];
  return trozos.every((trozo) => sabidas.has(sinTilde(trozo)));
}

/** Una palabra despacio, por sílabas; si no se puede partir, letra a letra (`deletreada`) o entera. */
export function despacio(palabra: PalabraId, deletreada = false): SonidoId[] {
  const silabas = silabasDe(palabra).map(sonidoDeSilaba);
  if (silabas.length > 1 && silabas.every(haySonido)) return silabas;
  const letras = letrasDe(palabra).map((letra) => sonidoAlDeletrear(letra, palabra));
  return deletreada && letras.every(haySonido) ? letras : [sonidoDePalabra(palabra)];
}

/** Despacio y luego entera. */
export const despacioYEntera = (palabra: PalabraId): SonidoId[] => [...new Set([...despacio(palabra), sonidoDePalabra(palabra)])];

/** Lo guardado de cada juego acabado, en el campo opcional `letras` del progreso. En castellano, sin idioma delante. */
export const marcaDe = ({ id, idioma }: Libro, juego: JuegoId) => `${idioma === "es" ? "" : `${idioma}-`}${id}:${juego}`;
