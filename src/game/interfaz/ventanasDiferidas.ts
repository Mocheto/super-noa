import { lazy } from "react";

/**
 * Las ventanas que no hacen falta para arrancar: cada una viaja en su trozo y no en el principal. Se piden con el
 * navegador en reposo un poco antes de poder abrirlas (`PRECARGAS`), así que al abrirlas ya están.
 */
const cargarAlbum = () => import("./VentanaAlbum");
const cargarAjustes = () => import("./VentanaAjustes");
const cargarAyuda = () => import("./VentanaAyuda");
const cargarResultado = () => import("./VentanasDeResultado");

export const VentanaAlbum = lazy(() => cargarAlbum().then((modulo) => ({ default: modulo.VentanaAlbum })));
export const VentanaAjustes = lazy(() => cargarAjustes().then((modulo) => ({ default: modulo.VentanaAjustes })));
export const VentanaAyuda = lazy(() => cargarAyuda().then((modulo) => ({ default: modulo.VentanaAyuda })));
export const VentanaCreditos = lazy(() => import("./VentanaCreditos").then((modulo) => ({ default: modulo.VentanaCreditos })));
export const VentanaTablon = lazy(() => import("./VentanaTablon").then((modulo) => ({ default: modulo.VentanaTablon })));
export const VentanaCompletada = lazy(() => cargarResultado().then((modulo) => ({ default: modulo.VentanaCompletada })));
export const VentanaOtraOportunidad = lazy(() => cargarResultado().then((modulo) => ({ default: modulo.VentanaOtraOportunidad })));
export const VentanaFinal = lazy(() => cargarResultado().then((modulo) => ({ default: modulo.VentanaFinal })));

const enSilencio = (cargas: Array<() => Promise<unknown>>) => () => cargas.forEach((cargar) => void cargar().catch(() => {}));

/** Lo que se adelanta en cada pantalla. Si falla la red no pasa nada: se vuelve a pedir al abrir la ventana. */
export const PRECARGAS: Partial<Record<string, () => void>> = {
  home: enSilencio([cargarAyuda, cargarAlbum, cargarAjustes]),
  map: enSilencio([() => cargarAlbum().then((modulo) => modulo.cargarFotosCasa()), cargarAjustes, cargarResultado]),
  game: enSilencio([cargarResultado]),
};
