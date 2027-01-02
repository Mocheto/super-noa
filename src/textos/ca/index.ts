import type { Catalogo } from "../index.ts";
import { adultos } from "./adultos.ts";
import { minijuegos } from "./minijuegos.ts";
import { duelos } from "./duelos.ts";
import { guardianes } from "./guardianes.ts";
import { amigos } from "./amigos.ts";
import { pegatinas } from "./pegatinas.ts";
import { caminos } from "./caminos.ts";
import { mundos } from "./mundos.ts";
import { pantallas } from "./pantallas.ts";
import { temas } from "./temas.ts";
import { coleccion } from "./coleccion.ts";
import { inicio } from "./inicio.ts";
import { mapa } from "./mapa.ts";
import { partida } from "./partida.ts";
import { ventanas } from "./ventanas.ts";
import { casa } from "./casa.ts";
import { encargos } from "./encargos.ts";
import { islas } from "./islas.ts";
import { trajes } from "./trajes.ts";

/**
 * Catálogo en catalán: las mismas zonas que el castellano, en un solo trozo que se carga al elegirlo (`idioma.ts`). Sin `letras`,
 * que va con sus libros (`zonas/letras.ts`), ni las páginas aparte para la persona adulta, que siguen en castellano.
 */
export const ca = {
  coleccion,
  inicio,
  mapa,
  partida,
  adultos,
  minijuegos,
  duelos,
  guardianes,
  amigos,
  pegatinas,
  caminos,
  mundos,
  pantallas,
  temas,
  ventanas,
  casa,
  encargos,
  trajes,
  islas,
} as const satisfies Omit<Catalogo, "letras" | "adultos"> & { adultos: Omit<Catalogo["adultos"], "revision" | "sonidos"> };
