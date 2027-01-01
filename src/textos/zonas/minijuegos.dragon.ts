import { dragon } from "../es/minijuegos/dragon.ts";
import { registrarZona } from "../index.ts";

/** Zona diferida `minijuegos.dragon`: la importan los módulos que usan sus claves, para que viaje en su bloque y no en el principal. */
registrarZona("minijuegos.dragon", dragon);
