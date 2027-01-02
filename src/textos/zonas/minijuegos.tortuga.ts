import { tortuga } from "../es/minijuegos/tortuga.ts";
import { registrarZona } from "../index.ts";

/** Zona diferida `minijuegos.tortuga`: la importan los módulos que usan sus claves, para que viaje en su bloque y no en el principal. */
registrarZona("minijuegos.tortuga", tortuga);
