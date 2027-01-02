import { letras as ca } from "../ca/letras.ts";
import { letras as en } from "../en/letras.ts";
import { letras } from "../es/letras.ts";
import { alCambiarIdioma, idiomaActivo, registrarZona, type Catalogo, type Idioma } from "../index.ts";

export { IDIOMAS_A_LA_VISTA } from "../idioma.ts";
export type { Idioma };

/** Una palabra: sus sílabas, su voz y su dibujo si no se llaman como ella. */
export type Ficha = { readonly silabas: string; readonly voz?: string; readonly dibujo?: string };
/** La forma de la zona en cualquier idioma. Los sonidos y las palabras son los propios de cada uno. */
export type TextosDeLetras = Omit<Catalogo["letras"], "sonidos" | "palabras"> & {
  readonly sonidos: Readonly<Record<string, { readonly rotulo: string; readonly voz: string }>>;
  readonly palabras: Readonly<Record<string, Ficha>>;
};

export const LETRAS_POR_IDIOMA = { es: letras, ca, en } as const satisfies Record<Idioma, TextosDeLetras>;
export const IDIOMAS = Object.keys(LETRAS_POR_IDIOMA) as Idioma[];

let idioma: Idioma = "es";
export const idiomaDeLetras = () => idioma;

/** Zona diferida `letras`: los sonidos de los cuentos para aprender a leer. */
registrarZona("letras", letras);

/** Cambia solo el idioma de esta zona: lo usan la página de los sonidos y las pruebas. En el juego, los libros siguen al idioma general. */
export function ponerIdiomaDeLetras(nuevo: Idioma) {
  idioma = nuevo;
  registrarZona("letras", LETRAS_POR_IDIOMA[nuevo]);
}

const seguirAlJuego = () => ponerIdiomaDeLetras(idiomaActivo());
seguirAlJuego();
alCambiarIdioma(seguirAlJuego);
