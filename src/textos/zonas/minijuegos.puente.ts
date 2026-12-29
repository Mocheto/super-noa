import { puente } from "../es/minijuegos/puente.ts";
import { registrarZona } from "../index.ts";

/** Zona diferida `minijuegos.puente`: la importan los módulos que usan sus claves, para que viaje en su bloque y no en el principal. */
registrarZona("minijuegos.puente", puente);
