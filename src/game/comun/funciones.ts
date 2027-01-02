/**
 * Interruptores de funciones del juego. Una función apagada desaparece de la interfaz, pero su progreso
 * guardado se conserva tal cual para cuando vuelva. Las apagadas se pueden probar con `?funciones=<nombre>` en la dirección.
 *
 * - `casa`: la casa de los gatitos (botón CASA del mapa y A CASA de la ventana de mundo completado). Encendida desde
 *   que la v1 está entera.
 * - `regalos`: las versiones de lo que se decora se ganan con regalos (mapa «Ganar decoraciones de la casa»).
 * - `trajes`: los trajes de Noa (botón TRAJES del mapa y su dibujo). Encendidos desde que está montado el arte.
 * - `taller`: el mundo 18, el Taller de las Pociones, con las transformaciones. Encendido desde que tiene su arte.
 * - `puesto`: el puesto de manzanas del jardín de la casa y lo que se compra en él. Encendido desde que tiene su arte.
 * - `encargos`: un amigo pide en el mapa algo que ha perdido, y sus recuerdos en la casa. Encendido desde que tiene su arte.
 * - `transformaciones`: los tramos con caldero en pantallas de los demás mundos (`niveles/transformaciones.ts`). Encendidos.
 * - `islas`: el mapa de las islas de transformaciones (botón ISLAS del mapa) y sus pantallas. Encendido: la ratoncita, la dragoncita, la abeja y la pingüina.
 * - `letras`: los libros para aprender a leer (botón LETRAS del mapa). Encendidos desde que hay seis.
 * - `librosVivos`: el aspecto nuevo de esos libros (paisaje, camino, cuento en página, letra que cobra vida y sílabas). Apagado hasta que Moche lo pruebe.
 */
export type Funcion = "casa" | "regalos" | "trajes" | "taller" | "puesto" | "encargos" | "transformaciones" | "islas" | "letras" | "librosVivos";

export const FUNCIONES_POR_DEFECTO: Readonly<Record<Funcion, boolean>> = { casa: true, regalos: true, trajes: true, taller: true, puesto: true, encargos: true, transformaciones: true, islas: true, letras: true, librosVivos: false };

/** Funciones activas: las de por defecto más las que pide `?funciones=`. */
export function leerFunciones(busqueda: string | null, base: Readonly<Record<Funcion, boolean>> = FUNCIONES_POR_DEFECTO): Record<Funcion, boolean> {
  const activas = { ...base };
  if (!busqueda) return activas;
  const pedidas = new URLSearchParams(busqueda).get("funciones");
  for (const nombre of pedidas?.split(",") ?? []) {
    const limpia = nombre.trim();
    if (limpia in activas) activas[limpia as Funcion] = true;
  }
  return activas;
}

// En las pruebas del motor hay `window`, pero no dirección.
const busqueda = typeof window !== "undefined" ? window.location?.search ?? null : null;

export const funciones: Readonly<Record<Funcion, boolean>> = leerFunciones(busqueda);
