import { ruta } from "../es/minijuegos/ruta.ts";
import { registrarZona } from "../index.ts";

/** Zona diferida `minijuegos.ruta`: la importan los módulos que usan sus claves, para que viaje en su bloque y no en el principal. */
registrarZona("minijuegos.ruta", ruta);
