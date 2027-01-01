import { adultos } from "./adultos.ts";
import { minijuegos } from "./minijuegos.ts";
import { duelos } from "./duelos.ts";
import { guardianes } from "./guardianes.ts";
import { amigos } from "./amigos.ts";
import { pegatinas } from "./pegatinas.ts";
import { caminos } from "./caminos.ts";
import { mundos } from "./mundos.ts";
import { pantallas } from "./pantallas.ts";
import { paseos } from "./paseos.ts";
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
import { letras } from "./letras.ts";
import { revision } from "./revision.ts";
import { sonidos } from "./sonidos.ts";

/** Catálogo en español: una zona por archivo, unidas aquí. Es el idioma de referencia del que sale el tipo del catálogo. */
export const es = {
  coleccion,
  inicio,
  mapa,
  partida,
  adultos: { ...adultos, revision, sonidos },
  minijuegos,
  duelos,
  guardianes,
  amigos,
  pegatinas,
  caminos,
  mundos,
  pantallas,
  paseos,
  temas,
  ventanas,
  casa,
  encargos,
  trajes,
  islas,
  letras,
} as const;
