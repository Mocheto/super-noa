import { tiovivo } from "../es/minijuegos/tiovivo.ts";
import { registrarZona } from "../index.ts";

/** Zona diferida `minijuegos.tiovivo`: la importan los módulos que usan sus claves, para que viaje en su bloque y no en el principal. */
registrarZona("minijuegos.tiovivo", tiovivo);
