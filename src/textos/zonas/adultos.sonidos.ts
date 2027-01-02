import { sonidos } from "../es/sonidos.ts";
import { registrarZona } from "../index.ts";

/** Zona diferida `adultos.sonidos`: la importa la página de los sonidos, que es otra entrada y no carga el juego. */
registrarZona("adultos.sonidos", sonidos);
