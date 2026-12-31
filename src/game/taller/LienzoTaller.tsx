import { useEffect, useRef, useState, type ReactNode } from "react";
import { getImage } from "../comun/assets";
import { Emblema } from "../interfaz/Emblema";
import { firstConnectedGamepad, readGameplayPad } from "../comun/gamepad";
import { useGameInput } from "../comun/input";
import type { EstadoMago } from "./magoPuf";
import { marcoMundo } from "../partida/marcoMundo";
import { PASO, type EstadoSala, type Mandos, type SalaTaller } from "./taller";
import { LAMINAS_TALLER, type LaminasTaller } from "./tallerArte";
import { camaraDe, chispasEn, enGeneral, moverCamara, moverChispas, pintarTaller, SEGUNDOS_DESPEDIDA, vistaPara, type ArteTaller, type CamaraTaller, type Chispa, type Despedida } from "./tallerPintura";
import { TouchControls } from "../partida/TouchControls";
import { dibujoDeNoa, type TrajeId } from "../progreso/trajes";
import "../minijuegos/puzzleRooms.css";
import "./taller.css";

/** Lo que se pinta en cada cuadro. Al cambiar `sala` o `noa` por otros objetos, la cámara vuelve a enseñar la sala entera. */
export type EscenaTaller = { sala: SalaTaller; noa: EstadoSala; mago?: EstadoMago; /** De 0 (nada) a 1 (todo oscuro), al cambiar de sala. */ telon?: number };
type Props = {
  running: boolean;
  escena: () => EscenaTaller;
  /** Avanza el juego un paso; `true`, saltan estrellas alrededor de Noa. */
  onPaso: (mandos: Mandos) => boolean;
  etiqueta: string;
  traje: TrajeId;
  reduceMotion: boolean;
  /** Columna de la pegatina de la pantalla y su lámina. */
  pegatina?: { src: string; column: number };
  hud?: ReactNode;
  children?: ReactNode;
};
const MARCO = { world: 18, theme: "potion-workshop" } as const;

/** Marco, lienzo y mandos del Taller: lo comparten las salas (`TallerGame`) y el duelo del mago (`MagoPufGame`). */
export function LienzoTaller({ running, escena, onPaso, etiqueta, traje, reduceMotion, pegatina, hud, children }: Props) {
  const lienzoRef = useRef<HTMLCanvasElement>(null);
  const [trajePartida] = useState(traje);
  const [conFuego, setConFuego] = useState(false);
  const { inputRef, handleTouchStart, handleTouchEnd, handleTouchCancel } = useGameInput(running);
  const vivo = useRef({ escena, onPaso, running, reduceMotion });
  useEffect(() => { vivo.current = { escena, onPaso, running, reduceMotion }; }, [escena, onPaso, running, reduceMotion]);
  useEffect(() => { if (running) lienzoRef.current?.focus({ preventScroll: true }); }, [running]);
  const { src: lamina, column: columna } = pegatina ?? { src: undefined, column: 0 };

  useEffect(() => {
    const lienzo = lienzoRef.current, contexto = lienzo?.getContext("2d");
    if (!lienzo || !contexto) return;
    const arte: ArteTaller = {
      hoja: getImage(dibujoDeNoa(trajePartida, "hoja").src), salto: getImage(dibujoDeNoa(trajePartida, "salto").src),
      taller: Object.fromEntries(Object.entries(LAMINAS_TALLER).map(([nombre, ruta]) => [nombre, getImage(ruta)])) as LaminasTaller, objetos: getImage("./assets/atlases/collectibles-v1.webp"),
      ...(lamina ? { pegatinas: getImage(lamina) } : {}), columna,
    };
    let cuadro = 0, antes = 0, resto = 0, chispas: Chispa[] = [], camara: CamaraTaller | null = null, noaDeCamara: EstadoSala | null = null, despedida: Despedida | null = null;
    // El botón del mando con el que se cerró una ventana no cuenta como salto hasta que se suelta.
    let mandoSuelto = false;
    // Parado (en pausa, o detrás del duelo) no cambia nada: se pinta un rato, por si faltan láminas, y se deja.
    let parados = 0;
    const pintar = (ahora: number) => {
      cuadro = requestAnimationFrame(pintar);
      const { clientWidth, clientHeight } = lienzo;
      if (!clientWidth || !clientHeight) return;
      const { running: corre, reduceMotion: quieto } = vivo.current, vista = vistaPara(clientWidth, clientHeight);
      const densidad = Math.min(2, window.devicePixelRatio || 1), w = Math.round(clientWidth * densidad), h = Math.round(clientHeight * densidad);
      if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; parados = 0; }
      parados = corre ? 0 : parados + 1;
      if (parados > 180) return;
      let actual = vivo.current.escena();
      const encuadrar = () => { if (!camara || noaDeCamara !== actual.noa) { camara = camaraDe(actual.sala, vista); noaDeCamara = actual.noa; chispas = []; } return camara; };
      encuadrar();
      if (!corre) { antes = 0; resto = 0; mandoSuelto = false; }
      else {
        resto += antes ? Math.min(.1, (ahora - antes) / 1000) : 0;
        antes = ahora;
        const mando = readGameplayPad(firstConnectedGamepad()), entrada = inputRef.current;
        if (!mando.jump && !mando.shoot) mandoSuelto = true;
        while (resto >= PASO) {
          resto -= PASO;
          // Un toque más corto que un cuadro también cuenta.
          if (entrada.jumpQueued) actual.noa.saltoAntes = false;
          if (entrada.shootQueued) actual.noa.fuegoAntes = false;
          const mandos: Mandos = {
            izquierda: entrada.left || mando.left, derecha: entrada.right || mando.right,
            salto: entrada.jump || entrada.jumpQueued || (mandoSuelto && mando.jump), fuego: entrada.shoot || entrada.shootQueued || (mandoSuelto && mando.shoot),
          };
          entrada.jumpQueued = entrada.shootQueued = false;
          const { sitio, pillado } = actual.mago ?? {};
          const brilla = vivo.current.onPaso(mandos);
          actual = vivo.current.escena();
          const { mago } = actual;
          if (mago && sitio && (mago.sitio !== sitio || mago.pillado !== pillado)) despedida = { sitio, pillado: mago.pillado !== pillado, vida: SEGUNDOS_DESPEDIDA };
          else if (despedida && (despedida.vida -= PASO) <= 0) despedida = null;
          const camaraAhora = encuadrar();
          if (brilla && !quieto) chispas.push(...chispasEn(actual.noa));
          moverCamara(camaraAhora, actual.sala, actual.noa, vista, { fija: Boolean(actual.mago), moviendo: Object.values(mandos).some(Boolean) || !enGeneral(camaraAhora), quieto, dt: PASO });
          chispas = moverChispas(chispas, PASO);
        }
        setConFuego(actual.noa.forma === "dragona");
      }
      contexto.setTransform(w / vista.ancho, 0, 0, h / vista.alto, 0, 0);
      pintarTaller(contexto, { sala: actual.sala, noa: actual.noa, camara: encuadrar(), vista, arte, chispas, quieto, margen: vista.ancho > vista.alto ? 92 : 16, mago: actual.mago, despedida });
      if (actual.telon) { contexto.fillStyle = `rgba(37, 24, 63, ${Math.min(1, actual.telon)})`; contexto.fillRect(0, 0, vista.ancho, vista.alto); }
    };
    cuadro = requestAnimationFrame(pintar);
    return () => cancelAnimationFrame(cuadro);
  }, [inputRef, trajePartida, lamina, columna]);

  return <div className="game-frame" style={marcoMundo(MARCO)}>
    <span className="marco-emblema" aria-hidden="true"><Emblema world={18} /></span>
    <div className="game-stage">
      <div className="taller-vista"><canvas ref={lienzoRef} tabIndex={0} aria-label={etiqueta} /></div>
      {hud}
      {children}
    </div>
    <TouchControls onPress={handleTouchStart} onRelease={handleTouchEnd} onCancel={handleTouchCancel} showYarn={conFuego} fuego />
  </div>;
}
