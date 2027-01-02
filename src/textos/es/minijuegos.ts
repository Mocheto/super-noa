import { comun } from "./minijuegos/comun.ts";
import { abeja } from "./minijuegos/abeja.ts";
import { tambor } from "./minijuegos/tambor.ts";
import { merienda } from "./minijuegos/merienda.ts";
import { gatitos } from "./minijuegos/gatitos.ts";
import { avioneta } from "./minijuegos/avioneta.ts";
import { tienda } from "./minijuegos/tienda.ts";
import { vuelo } from "./minijuegos/vuelo.ts";
import { nido } from "./minijuegos/nido.ts";
import { fruta } from "./minijuegos/fruta.ts";
import { cofres } from "./minijuegos/cofres.ts";
import { tiovivo } from "./minijuegos/tiovivo.ts";
import { puente } from "./minijuegos/puente.ts";
import { mago } from "./minijuegos/mago.ts";
import { dragon } from "./minijuegos/dragon.ts";
import { foca } from "./minijuegos/foca.ts";
import { tortuga } from "./minijuegos/tortuga.ts";
import { oso } from "./minijuegos/oso.ts";
import { suelo } from "./minijuegos/suelo.ts";
import { rata } from "./minijuegos/rata.ts";
import { nieve } from "./minijuegos/nieve.ts";
import { rueda } from "./minijuegos/rueda.ts";
import { lava } from "./minijuegos/lava.ts";
import { ruta } from "./minijuegos/ruta.ts";

/**
 * Textos de los cuatro minijuegos rítmicos (la abeja ninja, el tambor de Armonía, la merienda de los jabatos y la fiesta de los gatitos),
 * de los duelos de memoria (el vuelo de Aurora y el nido de la Reina), de la fruta del Rey Zarzal, de los cofres de Don Aleta, del tiovivo del Conde Vampiro, del puente del Gran Lobo, de la nieve de la Osa Boreal, de la rueda de la Reina Arcoíris, de las piedras de lava de la Dragona Rubí, de la ruta del Capitán Celeste, del escondite del Mago Puf, del queso de la Rata Reina, de la avioneta de las nubes y de la tienda secreta.
 * Las claves salen del propio texto (`minijuegos.abeja.practica.rotulo`). Hojas reservadas: `rotulo` (texto para Noa), `juntos` (para leer juntos) y `oculto` (lector de pantalla).
 * Cada minijuego tiene su archivo en `minijuegos/`, para que sus textos viajen solo en el bloque de su pantalla.
 */
export const minijuegos = { comun, abeja, tambor, merienda, vuelo, nido, fruta, cofres, tiovivo, puente, nieve, rueda, lava, ruta, mago, dragon, foca, tortuga, oso, suelo, rata, gatitos, avioneta, tienda } as const;
