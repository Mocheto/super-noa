import { suelo } from "../es/minijuegos/suelo.ts";
import { registrarZona } from "../index.ts";

/** Zona diferida `minijuegos.suelo`: la importan los módulos que usan sus claves, para que viaje en su bloque y no en el principal. */
registrarZona("minijuegos.suelo", suelo);
