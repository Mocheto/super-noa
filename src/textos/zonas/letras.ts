import { letras as ca } from "../ca/letras.ts";
import { letras as en } from "../en/letras.ts";
import { letras } from "../es/letras.ts";
import { registrarZona, type Catalogo } from "../index.ts";

/** La forma de la zona en cualquier idioma. Los sonidos y las palabras son los propios de cada uno. */
export type TextosDeLetras = Omit<Catalogo["letras"], "sonidos" | "palabras"> & {
  readonly sonidos: Readonly<Record<string, { readonly rotulo: string; readonly voz: string }>>;
  readonly palabras: Readonly<Record<string, { readonly silabas: string }>>;
};

export const LETRAS_POR_IDIOMA = { es: letras, ca, en } as const satisfies Record<string, TextosDeLetras>;
export type Idioma = keyof typeof LETRAS_POR_IDIOMA;
export const IDIOMAS = Object.keys(LETRAS_POR_IDIOMA) as Idioma[];
/** Los que se pueden elegir. El inglés está hecho, pero Moche lo deja para más adelante: para enseñarlo, añádelo aquí. */
export const IDIOMAS_A_LA_VISTA: readonly Idioma[] = ["es", "ca"];

let idioma: Idioma = "es";
export const idiomaDeLetras = () => idioma;

/** Zona diferida `letras`: los sonidos de los cuentos para aprender a leer. */
registrarZona("letras", letras);

/** Cambia el idioma de los libros (solo esta zona). Quien los muestre tiene que volver a pintarse. */
export function ponerIdiomaDeLetras(nuevo: Idioma) {
  idioma = nuevo;
  registrarZona("letras", LETRAS_POR_IDIOMA[nuevo]);
}
