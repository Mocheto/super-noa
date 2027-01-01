/**
 * El estado de la partida (issue 699): en qué pantalla está el juego, qué nivel se juega, las vidas, la pausa y el
 * marcador. Cada cosa que pasa es una acción y aquí se decide todo lo que cambia con ella, para que ninguna se deje la
 * pausa puesta o las vidas a medias. Lógica pura: `App.tsx` manda las acciones y pinta.
 */
import type { DetourId, GameSnapshot } from "../comun/types";
import type { WorldId } from "../mapa/worldMapData";

export type Pantalla = "home" | "map" | "game" | "boss" | "complete" | "gameover" | "finished" | "secret-transition" | "cat-party" | "avioneta" | "casa" | "islas";
/** Las pantallas con reloj: se pueden pausar. */
export const conReloj = (pantalla: Pantalla) => pantalla === "game" || pantalla === "boss" || pantalla === "secret-transition" || pantalla === "cat-party" || pantalla === "avioneta";

export const VIDAS = 3;
export const MARCADOR_VACIO: GameSnapshot = { apples: 0, stickers: [], power: "normal", checkpoint: 0, paused: false };

export type Partida = {
  pantalla: Pantalla;
  /** Puesto del nivel en la lista de la campaña, los desvíos, los paseos y las islas. */
  nivel: number;
  /** Cambia en cada intento: vuelve a montar la partida y el duelo. */
  intento: number;
  vidas: number;
  pausa: boolean;
  marcador: GameSnapshot;
  /** Revancha desde el álbum, y a qué pantalla se vuelve. */
  revancha: boolean;
  vueltaRevancha: "home" | "map";
  /** Mundo en el que se abre el mapa al volver; sin él, el del último nivel. */
  mundoDelMapa: WorldId | undefined;
  enTienda: boolean;
  desvio: DetourId | null;
  /** Lo que enseña la ventana de pantalla superada. */
  invitacionFiesta: boolean;
  regaloNuevo: boolean;
  /** El vuelo es el regalo de la Reina Arcoíris. */
  avionetaRegalada: boolean;
};

export const partidaInicial = (pantalla: Pantalla): Partida => ({
  pantalla, nivel: 0, intento: 0, vidas: VIDAS, pausa: false, marcador: MARCADOR_VACIO, revancha: false, vueltaRevancha: "map", mundoDelMapa: undefined,
  enTienda: false, desvio: null, invitacionFiesta: false, regaloNuevo: false, avionetaRegalada: false,
});

export type AccionPartida =
  | { tipo: "ir"; a: Pantalla }
  /** Entra en un nivel desde el principio (también por la salida al agua o al cielo secreto). */
  | { tipo: "empezar"; nivel: number }
  /** OTRA VEZ desde la pausa. */
  | { tipo: "otra-vez" }
  /** Ha perdido el duelo: repite el nivel con las vidas que tenía. */
  | { tipo: "repetir-antes-del-guardian" }
  | { tipo: "perder-vida" }
  | { tipo: "marcador"; marcador: GameSnapshot }
  | { tipo: "guardian"; marcador: GameSnapshot }
  | { tipo: "gastar-manzana" }
  | { tipo: "subir-al-secreto" }
  /** Meta: `a` es la ventana o la pantalla que sigue. */
  | { tipo: "completar"; marcador: GameSnapshot; a: "map" | "complete" | "finished" | "avioneta"; invitacionFiesta?: boolean; regaloNuevo?: boolean }
  | { tipo: "revancha"; nivel: number }
  | { tipo: "fin-revancha" }
  /** Deja lo que estuviera haciendo. */
  | { tipo: "al-mapa"; mundo?: WorldId; /** Al de las islas. */ islas?: boolean }
  | { tipo: "fiesta" }
  | { tipo: "avioneta" }
  | { tipo: "pausa"; valor: boolean | ((antes: boolean) => boolean) }
  | { tipo: "tienda"; activa: boolean }
  | { tipo: "desvio"; desvio: DetourId | null }
  /** El progreso ha cambiado entero (borrado o copia cargada). */
  | { tipo: "de-cero" };

/** Un intento nuevo del mismo nivel. */
const intentoNuevo = (partida: Partida): Partida => ({ ...partida, pantalla: "game", intento: partida.intento + 1, marcador: MARCADOR_VACIO, pausa: false });

export function pasoDePartida(partida: Partida, accion: AccionPartida): Partida {
  switch (accion.tipo) {
    case "ir": return { ...partida, pantalla: accion.a };
    case "empezar": return { ...intentoNuevo(partida), nivel: accion.nivel, vidas: VIDAS, revancha: false, mundoDelMapa: undefined };
    case "otra-vez": return { ...intentoNuevo(partida), vidas: VIDAS, revancha: false, desvio: null };
    case "repetir-antes-del-guardian": return intentoNuevo(partida);
    case "perder-vida": {
      const vidas = Math.max(0, partida.vidas - 1);
      return { ...partida, vidas, pantalla: vidas ? partida.pantalla : "gameover" };
    }
    case "marcador": return { ...partida, marcador: accion.marcador };
    case "guardian": return { ...partida, pantalla: "boss", marcador: accion.marcador, pausa: false, revancha: false };
    case "gastar-manzana": {
      const { marcador } = partida, apples = Math.max(0, marcador.apples - 1);
      return { ...partida, marcador: { ...marcador, apples, power: apples === 0 && marcador.power === "apple" ? "normal" : marcador.power } };
    }
    case "subir-al-secreto": return { ...partida, pantalla: "secret-transition", pausa: false };
    case "completar": return {
      ...partida, pantalla: accion.a, marcador: accion.marcador, avionetaRegalada: accion.a === "avioneta",
      invitacionFiesta: accion.invitacionFiesta ?? partida.invitacionFiesta, regaloNuevo: accion.regaloNuevo ?? partida.regaloNuevo,
    };
    case "revancha": return {
      ...intentoNuevo(partida), pantalla: "boss", nivel: accion.nivel, vidas: VIDAS, revancha: true, vueltaRevancha: partida.pantalla === "home" ? "home" : "map", mundoDelMapa: undefined,
    };
    case "fin-revancha": return { ...partida, pantalla: partida.vueltaRevancha, revancha: false };
    case "al-mapa": return { ...partida, pantalla: accion.islas ? "islas" : "map", pausa: false, avionetaRegalada: false, mundoDelMapa: accion.mundo ?? partida.mundoDelMapa };
    case "fiesta": return { ...partida, pantalla: "cat-party", pausa: false, invitacionFiesta: false };
    case "avioneta": return { ...partida, pantalla: "avioneta", pausa: false, avionetaRegalada: false };
    case "pausa": return { ...partida, pausa: typeof accion.valor === "function" ? accion.valor(partida.pausa) : accion.valor };
    case "tienda": return { ...partida, enTienda: accion.activa };
    case "desvio": return { ...partida, desvio: accion.desvio };
    case "de-cero": return { ...partida, nivel: 0, intento: 0, vidas: VIDAS, mundoDelMapa: undefined };
  }
}
