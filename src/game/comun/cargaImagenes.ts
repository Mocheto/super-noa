/**
 * Carga de imágenes que aguanta un corte de red (issue 696): si un dibujo falla, se vuelve a pedir con una espera que se
 * dobla cada vez, hasta que llega. Quien lo dibuja solo mira si ya está (`imagenLista`).
 */
const PRIMERA_ESPERA_MS = 1000;
const ESPERA_MAXIMA_MS = 30_000;

/** Lo que se espera tras el fallo número `fallos` (empieza en 1). */
export const esperaTrasFallo = (fallos: number) => Math.min(ESPERA_MAXIMA_MS, PRIMERA_ESPERA_MS * 2 ** (fallos - 1));

/** Una imagen que se vuelve a pedir sola mientras falle. */
export function cargarImagen(src: string): HTMLImageElement {
  const imagen = new Image();
  let fallos = 0;
  imagen.onerror = () => {
    fallos += 1;
    setTimeout(() => { imagen.src = src; }, esperaTrasFallo(fallos));
  };
  imagen.src = src;
  return imagen;
}

export const imagenLista = (imagen: HTMLImageElement) => imagen.complete && imagen.naturalWidth > 0;

/** Guarda una promesa por clave y olvida las que fallan, para que la próxima vez se vuelva a intentar. */
export function recordarPromesa<T>(guardadas: Map<string, Promise<T>>, clave: string, crear: () => Promise<T>): Promise<T> {
  const guardada = guardadas.get(clave);
  if (guardada) return guardada;
  const promesa = crear();
  guardadas.set(clave, promesa);
  promesa.catch(() => { if (guardadas.get(clave) === promesa) guardadas.delete(clave); });
  return promesa;
}

/** Una imagen ya cargada; falla si no llega, para quien la pinta una sola vez y tiene otra cosa que enseñar. */
export const esperarImagen = (src: string) => new Promise<HTMLImageElement>((resolver, fallar) => {
  const imagen = new Image();
  imagen.onload = () => resolver(imagen);
  imagen.onerror = () => fallar(new Error(`No ha llegado ${src}`));
  imagen.src = src;
});
