import { oso } from "../es/minijuegos/oso.ts";
import { registrarZona } from "../index.ts";

/** Zona diferida `minijuegos.oso`: la importan los módulos que usan sus claves, para que viaje en su bloque y no en el principal. */
registrarZona("minijuegos.oso", oso);
