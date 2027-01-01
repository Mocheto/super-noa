import { foca } from "../es/minijuegos/foca.ts";
import { registrarZona } from "../index.ts";

/** Zona diferida `minijuegos.foca`: la importan los módulos que usan sus claves, para que viaje en su bloque y no en el principal. */
registrarZona("minijuegos.foca", foca);
