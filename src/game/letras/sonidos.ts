import { LETRAS_POR_IDIOMA, type Idioma } from "../../textos/zonas/letras.ts";

/**
 * Los sonidos de los cuentos para aprender a leer: cada letra, sílaba y palabra con su identificador estable, en castellano. Lo que se
 * ve y lo que lee la voz de la tableta está en la zona de textos `letras`.
 */
export const GRUPOS_DE_SONIDOS = {
  vocales: [
    "vocal-a", "vocal-e", "vocal-i", "vocal-o", "vocal-u",
  ],
  sonidos: [
    "sonido-m", "sonido-p", "sonido-l", "sonido-s", "sonido-n", "sonido-t",
    "sonido-d", "sonido-f", "sonido-r", "sonido-c", "sonido-b", "sonido-g",
    "sonido-j", "sonido-z", "sonido-enye", "sonido-ch", "sonido-ll",
    "sonido-v", "sonido-h",
  ],
  nombres: [
    "nombre-b", "nombre-c", "nombre-d", "nombre-f", "nombre-g", "nombre-h",
    "nombre-j", "nombre-k", "nombre-l", "nombre-m", "nombre-n", "nombre-enye",
    "nombre-p", "nombre-q", "nombre-r", "nombre-s", "nombre-t", "nombre-v",
    "nombre-w", "nombre-x", "nombre-y", "nombre-z",
  ],
  silabas: [
    "silaba-ma", "silaba-me", "silaba-mi", "silaba-mo", "silaba-mu", "silaba-pa",
    "silaba-pe", "silaba-pi", "silaba-po", "silaba-pu", "silaba-la", "silaba-le",
    "silaba-li", "silaba-lo", "silaba-lu", "silaba-sa", "silaba-se", "silaba-si",
    "silaba-so", "silaba-su",
    "silaba-be", "silaba-ja", "silaba-ri", "silaba-zo", "silaba-gua", "silaba-na",
    "silaba-va", "silaba-ta", "silaba-bo", "silaba-pul", "silaba-lan", "silaba-cha",
    "silaba-re",
    "silaba-no", "silaba-ran", "silaba-to", "silaba-te", "silaba-tor", "silaba-tu", "silaba-ga", "silaba-ra",
    "silaba-ro", "silaba-fre", "silaba-co", "silaba-he", "silaba-dra", "silaba-gon", "silaba-da", "silaba-do",
    "silaba-glo", "silaba-go", "silaba-nu", "silaba-bar", "silaba-ba", "silaba-lle", "silaba-ban", "silaba-de",
    "silaba-jo", "silaba-ya", "silaba-rra", "silaba-ji", "silaba-fa", "silaba-lla", "silaba-ve", "silaba-llu",
    "silaba-via", "silaba-is", "silaba-di", "silaba-vol", "silaba-can", "silaba-ca", "silaba-hue", "silaba-vo",
    "silaba-ho", "silaba-za", "silaba-rro", "silaba-cho",
  ],
  palabras: [
    "palabra-oso", "palabra-sol", "palabra-mapa", "palabra-mama", "palabra-papa", "palabra-mesa",
    "palabra-sala", "palabra-pala", "palabra-sopa", "palabra-paloma",
    "palabra-abeja", "palabra-erizo", "palabra-iguana", "palabra-uva", "palabra-seta", "palabra-lobo",
    "palabra-mar", "palabra-pez", "palabra-pulpo", "palabra-lancha", "palabra-sirena", "palabra-lupa",
    "palabra-gato", "palabra-pato", "palabra-zapato", "palabra-rana", "palabra-campana", "palabra-manzana",
    "palabra-caracol", "palabra-girasol", "palabra-leon", "palabra-raton", "palabra-camion", "palabra-oveja",
    "palabra-oreja", "palabra-fresa", "palabra-princesa",
    "palabra-noa", "palabra-naranja", "palabra-tomate", "palabra-tortuga", "palabra-rosa", "palabra-flor", "palabra-cometa", "palabra-cohete",
    "palabra-dragon", "palabra-dado", "palabra-globo", "palabra-gota", "palabra-luna", "palabra-nube", "palabra-barco", "palabra-ballena",
    "palabra-bandera", "palabra-joya", "palabra-jarra", "palabra-jirafa", "palabra-llave", "palabra-lluvia", "palabra-isla", "palabra-loro",
    "palabra-dino", "palabra-volcan", "palabra-vaca", "palabra-huevo", "palabra-hueso", "palabra-hoja", "palabra-zorro", "palabra-chocolate",
  ],
  /** Lo que guía a quien aún no lee: qué hay que hacer en cada sitio (`guia-<juego>`) y qué ha pasado. */
  guia: [
    "guia-balda", "guia-bosque", "guia-mar", "guia-jardin", "guia-cielo", "guia-piratas", "guia-dinos", "guia-libro",
    "guia-trazar", "guia-suena", "guia-empieza", "guia-juntar", "guia-lee", "guia-inicial", "guia-perdido", "guia-rimas", "guia-parejas", "guia-corral", "guia-cuento",
    "guia-falta", "guia-fuera", "guia-sola", "guia-otra-vez", "guia-brilla", "guia-premio",
    "guia-conoce", "guia-esta", "guia-de", "guia-bien", "guia-punto", "guia-esa",
    "guia-entero", "guia-oye-palabra", "guia-oye-cuento",
    "guia-eso", "guia-buscamos", "guia-va", "guia-animo", "guia-tocala", "guia-ahora", "guia-pregunta",
    // Qué juego toca ahora y cómo se hace cada trazo (`FRASES` de `trazos.ts`).
    "guia-juego-conoce", "guia-juego-trazar", "guia-juego-suena", "guia-juego-empieza", "guia-juego-parejas", "guia-juego-juntar",
    "guia-juego-rimas", "guia-juego-lee", "guia-juego-inicial", "guia-juego-perdido", "guia-juego-corral", "guia-juego-cuento",
    "guia-trazo-lado", "guia-trazo-otro", "guia-trazo-medio", "guia-trazo-baja", "guia-trazo-arriba", "guia-trazo-abajo",
    "guia-trazo-bajamedio", "guia-trazo-bajaotra", "guia-trazo-redonda", "guia-trazo-taza", "guia-trazo-valle", "guia-trazo-barriga",
    "guia-trazo-barrigota", "guia-trazo-otrabarriga", "guia-trazo-pata", "guia-trazo-ele", "guia-trazo-ese", "guia-trazo-torcida",
    "guia-trazo-curva", "guia-trazo-ge", "guia-trazo-gancho", "guia-trazo-uve", "guia-trazo-zeta",
  ],
  /** Las frases de la historia de cada libro (`CUENTOS`). */
  cuentos: [
    "cuento-bosque-1", "cuento-bosque-2", "cuento-bosque-3", "cuento-bosque-4", "cuento-bosque-pregunta",
    "cuento-mar-1", "cuento-mar-2", "cuento-mar-3", "cuento-mar-4", "cuento-mar-pregunta",
    "cuento-jardin-1", "cuento-jardin-2", "cuento-jardin-3", "cuento-jardin-4", "cuento-jardin-pregunta",
    "cuento-cielo-1", "cuento-cielo-2", "cuento-cielo-3", "cuento-cielo-4", "cuento-cielo-pregunta",
    "cuento-piratas-1", "cuento-piratas-2", "cuento-piratas-3", "cuento-piratas-4", "cuento-piratas-pregunta",
    "cuento-dinos-1", "cuento-dinos-2", "cuento-dinos-3", "cuento-dinos-4", "cuento-dinos-pregunta",
  ],
} as const;

export type GrupoDeSonidos = keyof typeof GRUPOS_DE_SONIDOS;
const PREFIJOS = { vocales: "vocal", sonidos: "sonido", nombres: "nombre", silabas: "silaba", palabras: "palabra", guia: "guia", cuentos: "cuento" } as const satisfies Record<GrupoDeSonidos, string>;
export type SonidoId = `${(typeof PREFIJOS)[GrupoDeSonidos]}-${string}`;

export const gruposDeSonidos = Object.keys(GRUPOS_DE_SONIDOS) as GrupoDeSonidos[];
/** Los sonidos de un grupo en un idioma. Los del catalán y el inglés salen de sus textos, en su orden. */
export const sonidosDe = (idioma: Idioma, grupo: GrupoDeSonidos): readonly SonidoId[] => idioma === "es"
  ? GRUPOS_DE_SONIDOS[grupo]
  : (Object.keys(LETRAS_POR_IDIOMA[idioma].sonidos) as SonidoId[]).filter((id) => id.startsWith(`${PREFIJOS[grupo]}-`));
export const todosLosSonidos = (idioma: Idioma = "es"): readonly SonidoId[] => gruposDeSonidos.flatMap((grupo) => sonidosDe(idioma, grupo));

type Grabaciones = Partial<Record<SonidoId, `./assets/audio/letras/${string}.${"mp3" | "wav"}`>>;
/** Las consonantes que suenan igual en castellano y en catalán, con la voz de Moche. */
const COMUNES: Grabaciones = {
  "sonido-m": "./assets/audio/letras/sonido-m.mp3",
  "sonido-l": "./assets/audio/letras/sonido-l.mp3",
  "sonido-s": "./assets/audio/letras/sonido-s.mp3",
  "sonido-n": "./assets/audio/letras/sonido-n.mp3",
  "sonido-t": "./assets/audio/letras/sonido-t.mp3",
  "sonido-f": "./assets/audio/letras/sonido-f.mp3",
  "sonido-r": "./assets/audio/letras/sonido-r.mp3",
  "sonido-c": "./assets/audio/letras/sonido-c.mp3",
};

/** Sonidos con una grabación propia en `public/assets/audio/letras/` (los de otro idioma, en su carpeta): suena ella y no la voz de la tableta. */
export const GRABADOS: Readonly<Record<Idioma, Grabaciones>> = {
  es: {
    ...COMUNES,
    "sonido-j": "./assets/audio/letras/sonido-j.mp3",
    "sonido-z": "./assets/audio/letras/sonido-z.mp3",
    "sonido-enye": "./assets/audio/letras/sonido-enye.mp3",
    "sonido-ch": "./assets/audio/letras/sonido-ch.mp3",
    "sonido-ll": "./assets/audio/letras/sonido-ll.mp3",
  },
  ca: {
    ...COMUNES,
    "sonido-p": "./assets/audio/letras/ca/sonido-p.mp3",
    "sonido-j": "./assets/audio/letras/ca/sonido-j.mp3",
    "sonido-v": "./assets/audio/letras/ca/sonido-v.mp3",
    "sonido-h": "./assets/audio/letras/ca/sonido-h.mp3",
    "sonido-z": "./assets/audio/letras/ca/sonido-z.mp3",
    "sonido-x": "./assets/audio/letras/ca/sonido-x.mp3",
    "guia-mar": "./assets/audio/letras/ca/guia-mar.mp3",
  },
  en: {},
};
