import { fruta } from "../es/minijuegos/fruta.ts";
import { registrarZona } from "../index.ts";

/** Zona diferida `minijuegos.fruta`: la importan los módulos que usan sus claves, para que viaje en su bloque y no en el principal. */
registrarZona("minijuegos.fruta", fruta);
