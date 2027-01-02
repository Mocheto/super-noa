import { LETRAS_POR_IDIOMA, type Idioma } from "../../textos/zonas/letras.ts";

/**
 * Los sonidos de los libros de letras: cada letra, sílaba, palabra y frase, con su identificador estable. Lo que se ve y lo que lee
 * la voz están en la zona de textos `letras` de cada idioma; aquí no hay lista aparte, así que uno que no exista no compila.
 */
type Textos = typeof LETRAS_POR_IDIOMA;
export type PalabraDe<I extends Idioma> = keyof Textos[I]["palabras"] & string;
export type PalabraId = { [I in Idioma]: PalabraDe<I> }[Idioma];
export type SonidoId = { [I in Idioma]: keyof Textos[I]["sonidos"] & string }[Idioma] | `palabra-${PalabraId}`;

const PREFIJOS = { vocales: "vocal", sonidos: "sonido", nombres: "nombre", silabas: "silaba", palabras: "palabra", guia: "guia", cuentos: "cuento" } as const;
export type GrupoDeSonidos = keyof typeof PREFIJOS;
export const gruposDeSonidos = Object.keys(PREFIJOS) as GrupoDeSonidos[];
/** Los sonidos de un grupo en un idioma, en el orden de sus textos. */
export const sonidosDe = (idioma: Idioma, grupo: GrupoDeSonidos): readonly SonidoId[] => grupo === "palabras"
  ? (Object.keys(LETRAS_POR_IDIOMA[idioma].palabras) as PalabraId[]).map((palabra): SonidoId => `palabra-${palabra}`)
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
