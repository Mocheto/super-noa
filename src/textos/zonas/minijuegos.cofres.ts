import { cofres } from "../es/minijuegos/cofres.ts";
import { registrarZona } from "../index.ts";

/** Zona diferida `minijuegos.cofres`: la importan los módulos que usan sus claves, para que viaje en su bloque y no en el principal. */
registrarZona("minijuegos.cofres", cofres);
