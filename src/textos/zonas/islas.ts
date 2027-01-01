import { islas } from "../es/islas.ts";
import { registrarZona } from "../index.ts";

/** Zona diferida `islas`: la importan el mapa de las islas y el dibujo de la despensa, para que viaje en sus bloques y no en el principal. */
registrarZona("islas", islas);
