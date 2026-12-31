import { mago } from "../es/minijuegos/mago.ts";
import { registrarZona } from "../index.ts";

/** Zona diferida `minijuegos.mago`: la importan los módulos que usan sus claves, para que viaje en su bloque y no en el principal. */
registrarZona("minijuegos.mago", mago);
