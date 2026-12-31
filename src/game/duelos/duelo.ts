/**
 * Lo que comparten los duelos de una escena (la fruta, los cofres, el tiovivo, el puente, la nieve, la rueda, las piedras de lava y la ruta del tesoro; issue 697): empezar,
 * pausa, práctica, sonido, reloj del lienzo y avisos que se van solos. Las ventanas están en `MarcoDuelo.tsx` y las
 * reglas de cada juego, en su motor.
 */
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import type { SoundKind } from "../partida/GameCanvas";
import type { AjustesSonido, SonidoMinijuego } from "../minijuegos/sonidoMinijuego";
import type { TrajeId } from "../progreso/trajes";

/** Lo que recibe de la partida cada duelo que se puede ganar sin castigo (también los rítmicos y los de memoria). */
export type PropsDuelo = {
  paused: boolean;
  muted: boolean;
  musicVolume: number;
  effectsVolume: number;
  reduceMotion: boolean;
  levelCompleted: boolean;
  onAbandon: () => void;
  onWin: (challengeCompleted: boolean) => void;
  playSound: (kind: SoundKind) => void;
  friendlyReplay?: boolean;
};
export type PropsDueloConTraje = PropsDuelo & { traje: TrajeId };

export type ModoDuelo = "juego" | "practica";

type OpcionesDuelo<Suceso extends string> = Pick<PropsDuelo, "paused" | "muted" | "musicVolume" | "effectsVolume"> & {
  ganado: boolean;
  /** Función del módulo (no una nueva en cada dibujo): el sonido se crea al montar el duelo. */
  crearSonido: (ajustes: AjustesSonido) => SonidoMinijuego<Suceso>;
};

export function useDuelo<Suceso extends string>({ paused, muted, musicVolume, effectsVolume, ganado, crearSonido }: OpcionesDuelo<Suceso>) {
  const [modo, setModo] = useState<ModoDuelo | null>(null);
  const [practicado, setPracticado] = useState(false);
  const [mostrarSalir, setMostrarSalir] = useState(false);
  const detenido = paused || mostrarSalir;
  const jugando = modo !== null && !detenido && !ganado;

  const sonidoRef = useRef<SonidoMinijuego<Suceso> | null>(null);
  const ajustesRef = useRef<AjustesSonido>({ silencio: muted, musica: musicVolume / 100, efectos: effectsVolume / 100 });
  useEffect(() => {
    const sonido = crearSonido(ajustesRef.current);
    sonidoRef.current = sonido;
    return () => { sonido.cerrar(); sonidoRef.current = null; };
  }, [crearSonido]);
  useEffect(() => {
    ajustesRef.current = { silencio: muted, musica: musicVolume / 100, efectos: effectsVolume / 100 };
    sonidoRef.current?.ajustar(ajustesRef.current);
  }, [muted, musicVolume, effectsVolume]);
  // La canción suena mientras se juega: se para con la pausa y al terminar.
  useEffect(() => {
    if (jugando) sonidoRef.current?.empezarMusica();
    else sonidoRef.current?.pararMusica();
  }, [jugando]);

  const sonar = useCallback((suceso: Suceso) => sonidoRef.current?.efecto(suceso), []);
  /** Tras un toque de Noa: el navegador solo deja sonar después de uno. */
  const empezar = useCallback((nuevo: ModoDuelo) => { sonidoRef.current?.despertar(); setModo(nuevo); setMostrarSalir(false); }, []);
  /** Termina la práctica y vuelve a la ventana previa. */
  const dejar = useCallback(() => { setModo(null); setPracticado(true); }, []);
  return { modo, practicado, mostrarSalir, setMostrarSalir, detenido, jugando, ganado, sonar, empezar, dejar };
}
/** Lo que necesita `MarcoDuelo` del duelo en marcha. */
export type Duelo = Omit<ReturnType<typeof useDuelo>, "sonar">;

/** Algo que se enseña un momento y se va solo (un rótulo, un gesto). */
export function useAviso<T>(ms: number) {
  const [aviso, setAviso] = useState<T | null>(null);
  useEffect(() => {
    if (aviso === null) return;
    const temporizador = window.setTimeout(() => setAviso(null), ms);
    return () => window.clearTimeout(temporizador);
  }, [aviso, ms]);
  return [aviso, setAviso] as const;
}

export type CuadroLienzo = {
  lienzo: HTMLCanvasElement;
  g: CanvasRenderingContext2D;
  /** Desde el cuadro anterior, con tope: tras una pausa larga no se salta nada. */
  segundos: number;
  /** El lienzo acaba de cambiar de tamaño. */
  cambio: boolean;
  /** Pone la escala para dibujar en una escena de ese tamaño. */
  encajar: (ancho: number, alto: number) => void;
};

/** Un solo reloj por duelo: ajusta el lienzo a su hueco y llama a `paso` en cada cuadro. Con la pestaña oculta no llegan cuadros. Devuelve cómo pararlo. */
export function animarLienzo(lienzoRef: RefObject<HTMLCanvasElement | null>, paso: (cuadro: CuadroLienzo) => void): () => void {
  let id = 0, antes: number | null = null;
  const dar = (ahora: number) => {
    id = requestAnimationFrame(dar);
    const segundos = antes === null ? 0 : Math.min(0.05, (ahora - antes) / 1000);
    antes = ahora;
    const lienzo = lienzoRef.current, g = lienzo?.getContext("2d");
    if (!lienzo || !g || !lienzo.clientWidth) return;
    const densidad = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(lienzo.clientWidth * densidad), h = Math.round(lienzo.clientHeight * densidad);
    const cambio = lienzo.width !== w || lienzo.height !== h;
    if (cambio) { lienzo.width = w; lienzo.height = h; }
    paso({ lienzo, g, segundos, cambio, encajar: (ancho, alto) => g.setTransform(w / ancho, 0, 0, h / alto, 0, 0) });
  };
  id = requestAnimationFrame(dar);
  return () => cancelAnimationFrame(id);
}
