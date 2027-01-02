import { useSyncExternalStore } from "react";
import { readStorage, writeStorage } from "../game/progreso/storage.ts";
import { alCambiarIdioma, idiomaActivo, ponerIdioma, type Idioma } from "./index.ts";

/**
 * El idioma de todo el juego. El castellano viaja con cada pantalla; los demás, en un trozo propio que solo se baja
 * quien lo elige. Para añadir uno: su carpeta en `src/textos/<idioma>/`, su línea aquí y su sitio en `IDIOMAS_A_LA_VISTA`.
 */
const CATALOGOS: Readonly<Partial<Record<Idioma, () => Promise<object>>>> = {
  ca: () => import("./ca/index.ts").then(({ ca }) => ca),
};

/** Los que se pueden elegir, en la portada y en LETRAS. El inglés solo tiene los libros de letras: Moche lo deja para más adelante. */
export const IDIOMAS_A_LA_VISTA: readonly Idioma[] = ["es", "ca"];

const CLAVE = "super-noa-idioma";
/** Donde se guardaba cuando solo cambiaba los libros de letras. */
const CLAVE_ANTIGUA = "super-noa-letras-idioma";

/** El elegido; si aún no se ha elegido, el que tuvieran los libros de letras o el catalán si el navegador está en catalán. */
export function idiomaInicial(delNavegador = globalThis.navigator?.language ?? ""): Idioma {
  const guardado = readStorage(CLAVE) ?? readStorage(CLAVE_ANTIGUA) ?? delNavegador.toLowerCase().split("-")[0];
  return IDIOMAS_A_LA_VISTA.find((uno) => uno === guardado) ?? "es";
}

async function poner(nuevo: Idioma) {
  ponerIdioma(nuevo, await CATALOGOS[nuevo]?.() ?? null);
  if (typeof document !== "undefined") document.documentElement.lang = nuevo;
}

/** Antes de pintar nada. Si sus textos no llegan, se juega en castellano y la próxima vez se vuelve a intentar. */
export const arrancarIdioma = () => poner(idiomaInicial()).catch((error: unknown) => { console.warn(error); });

let pedido = 0;
/** Cambia el idioma de todo el juego sin recargar la página. Si sus textos no llegan, se queda el que había. */
export async function cambiarIdioma(nuevo: Idioma) {
  const este = ++pedido;
  try { await CATALOGOS[nuevo]?.(); } catch (error) { console.warn(error); return; }
  // Con dos toques seguidos manda el último.
  if (este !== pedido) return;
  await poner(nuevo);
  writeStorage(CLAVE, nuevo);
}

/** El idioma puesto; quien lo usa se vuelve a pintar al cambiar. */
export const useIdioma = () => useSyncExternalStore(alCambiarIdioma, idiomaActivo);
