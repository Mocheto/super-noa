import { encargos } from "../es/encargos.ts";
import { registrarZona } from "../index.ts";

/** Zona diferida `encargos`: la importan las ventanas de los encargos en el mapa, la partida y la casa. */
registrarZona("encargos", encargos);
