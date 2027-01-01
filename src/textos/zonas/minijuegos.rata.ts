import { rata } from "../es/minijuegos/rata.ts";
import { registrarZona } from "../index.ts";

/** Zona diferida `minijuegos.rata`: la importan los módulos que usan sus claves, para que viaje en su bloque y no en el principal. */
registrarZona("minijuegos.rata", rata);
