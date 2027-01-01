/** Cómo se ve cada gatito en casa ahora mismo: su animación, su cuadro y su sitio. Lo usan el dibujo, el menú y las fotos. */
import { bocadilloDe, type CasaProgress, type Cuidado, type EstadoVida, type RespuestaCuidado } from "./casa";
import { andando, type Andante } from "./casaDeambular";
import { ANIMACIONES_GATO, cuadroDe, type AnimacionGato } from "./casaGatoArte";
import { escalaEnSuelo, HABITACION_CASA } from "./casaHabitacion";
import { poseDeJuego } from "./casaPelota";
import type { AspectoGatito } from "./GatitoEnEscena";
import type { Jugada } from "./useJuegoPelota";
import { COGIDO_PIES, type Cogido } from "./useDedoCasa";

export type Respuesta = { gatito: number; tipo: RespuestaCuidado; cuidado: Cuidado; corazon: boolean; id: number; desde: number; dormido?: boolean; /** Comió su comida favorita: «¡ÑAM!». */ favorita?: boolean };

/** Animación de la hoja para la respuesta a un cuidado. */
function animacionDeRespuesta(respuesta: Respuesta): AnimacionGato {
  if (respuesta.dormido) return "dormir";
  if (respuesta.tipo === "ahoraNo") return respuesta.cuidado === "esponja" ? "sacudirse" : "ahoraNo";
  if (respuesta.cuidado === "comer") return "comer";
  if (respuesta.cuidado === "esponja") return "bano";
  if (respuesta.cuidado === "pelota") return "pelota";
  return "ronronear";
}

const ANIMACION_DE_VIDA: Record<EstadoVida, AnimacionGato> = { andar: "andar", sentarse: "sentado", dormir: "dormir", jugarSolo: "jugarSolo", cantar: "cantar", pedir: "pedir" };

type Datos = {
  casa: CasaProgress;
  /** Los gatitos a la vista, por mundo, y dónde está cada uno. */
  gatitos: readonly number[];
  lista: readonly Andante[];
  arropados: readonly number[];
  respuestas: readonly Respuesta[];
  jugada: Jugada | null;
  cogido: Cogido | null;
  /** Los que están entrando por la puerta. */
  llegan: readonly number[];
  pidenAhora: boolean;
  /** El índice del que mira nevar por la ventana, o -1. */
  mirandoLaNieve: number;
  ahora: number;
  reduceMotion: boolean;
  hojaDe: (mundo: number) => string | undefined;
  hojaPelotaDe: (mundo: number) => string | undefined;
};

export function aspectosDe({ casa, gatitos, lista, arropados, respuestas, jugada, cogido, llegan, pidenAhora, mirandoLaNieve, ahora, reduceMotion, hojaDe, hojaPelotaDe }: Datos): AspectoGatito[] {
  return gatitos.map((mundo, indice): AspectoGatito => {
    const quieto = lista[indice];
    const enBrazos = cogido?.indice === indice;
    const andante = enBrazos ? { ...quieto, x: cogido!.x, y: cogido!.y + COGIDO_PIES, destino: null } : quieto;
    const llegando = llegan.includes(mundo);
    const gatito = casa.gatitos[mundo];
    const pide = pidenAhora ? bocadilloDe(gatito) : null;
    const respuesta = respuestas.find((r) => r.gatito === indice);
    // Jugando con la pelota manda su fase, no la respuesta ni la vida propia.
    const jugando = jugada?.mundo === mundo ? jugada.fase : null;
    // Con movimiento tranquilo, siempre el primer cuadro de la fase.
    const pose = jugando ? poseDeJuego(jugando, reduceMotion ? 0 : Math.max(0, ahora - jugada!.desde)) : null;
    const hojaJuego = pose?.deJuego ? hojaPelotaDe(mundo) : undefined;
    const deJuego = hojaJuego ? pose!.deJuego : undefined;
    const anda = andando(andante);
    const tapado = arropados.includes(mundo) && !enBrazos;
    const dormido = tapado || (!anda && andante.pose === "dormir" && !respuesta);
    // Anda o hace su pose; si pide algo y está quieto, lloriquea. El bocadillo se ve también andando.
    const animacion: AnimacionGato = pose ? pose.animacion : respuesta ? animacionDeRespuesta(respuesta)
      : anda ? "andar" : dormido ? "dormir" : pide ? "pedir" : mirandoLaNieve === indice ? "cola" : ANIMACION_DE_VIDA[andante.pose];
    const desde = respuesta?.desde ?? andante.desde;
    const { fila } = ANIMACIONES_GATO[animacion];
    const cuadro = pose ? (reduceMotion ? ANIMACIONES_GATO[animacion].cuadros - 1 : pose.cuadro) : reduceMotion ? 0 : cuadroDe(animacion, (ahora - desde) / 1000);
    const hoja = hojaDe(mundo);
    const mira = andante.mira;
    const escala = escalaEnSuelo(HABITACION_CASA, andante.y);
    return { mundo, indice, enBrazos, andante, llegando, pide, respuesta, jugando, tapado, dormido, animacion, fila, cuadro, hoja, mira, escala, deJuego, hojaJuego };
  });
}
