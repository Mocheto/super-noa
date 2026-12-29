import { nieve } from "../es/minijuegos/nieve.ts";
import { registrarZona } from "../index.ts";

/** Zona diferida `minijuegos.nieve`: la importan los módulos que usan sus claves, para que viaje en su bloque y no en el principal. */
registrarZona("minijuegos.nieve", nieve);
