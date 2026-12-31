/** El clima de la casa y el portillo del bosque, pintados por código en sus lienzos sobre la escena. */
import { useEffect, useRef } from "react";
import { cargarArteBosque, pintarPortillo } from "../bosque/casaBosqueArte.ts";
import { climaDeAhora, climaQueSeVe, miranPorLaVentana, type Clima } from "./casaClima";
import { pintarClima, ZONA_HABITACION, ZONA_JARDIN } from "./casaClimaArte";
import { ESCENA_CASA } from "./casaInteraccion";
import { AMPLIACION_JARDIN } from "./casaConejos";

type Opciones = {
  /** El clima de `?casaClima=`, si se fuerza. */
  forzado: Clima | null | undefined;
  fecha: Date;
  noche: boolean;
  enJardin: boolean;
  /** Si se está en el bosque: al volver, el lienzo es otro y hay que pintarlo de nuevo. */
  enBosque: boolean;
  reduceMotion: boolean;
};

/**
 * El clima (mapa «Idea: clima en la ventana»): cambia cada pocos minutos con la hora (el reloj de la casa vuelve a
 * mirarla cada minuto); de noche, sin arcoíris. Se pinta en `lienzoRef`, en la ventana de la habitación o sobre el
 * jardín; lluvia y nieve se mueven en cada cuadro (salvo con «movimiento tranquilo») y el arcoíris se pinta una vez.
 * `miranFueraRef` dice al bucle de los gatitos si con este clima van a mirar por la ventana.
 */
export function useClimaCasa({ forzado, fecha, noche, enJardin, enBosque, reduceMotion }: Opciones) {
  const clima = climaQueSeVe(forzado ?? climaDeAhora(fecha), noche);
  const lienzoRef = useRef<HTMLCanvasElement | null>(null);
  const miranFueraRef = useRef(false);
  useEffect(() => {
    miranFueraRef.current = miranPorLaVentana(clima) && !enJardin;
    const lienzo = lienzoRef.current;
    const contexto = lienzo?.getContext("2d");
    if (!lienzo || !contexto) return;
    const zona = enJardin ? ZONA_JARDIN : ZONA_HABITACION;
    const pintar = (segundos: number) => {
      contexto.clearRect(zona.caida.x, zona.caida.y, zona.caida.ancho, zona.caida.alto);
      pintarClima(contexto, clima, zona, segundos, reduceMotion);
    };
    // En el jardín el lienzo empieza en la ampliación (x negativas).
    contexto.setTransform(1, 0, 0, 1, 0, 0);
    contexto.clearRect(0, 0, lienzo.width, lienzo.height);
    if (enJardin) contexto.setTransform(1, 0, 0, 1, AMPLIACION_JARDIN, 0);
    pintar(0);
    if (reduceMotion || (clima !== "lluvia" && clima !== "nieve")) return;
    let fotograma = requestAnimationFrame(function paso(momento) {
      pintar(momento / 1000);
      fotograma = requestAnimationFrame(paso);
    });
    return () => cancelAnimationFrame(fotograma);
  }, [clima, enJardin, reduceMotion, enBosque]);
  return { clima, lienzoRef, miranFueraRef };
}

/** El portillo del jardín: cerrado con hiedra o abierto, con el lobo asomando cuando toca. Solo se pinta en el jardín. */
export function usePortillo({ enJardin, abierto, asoma, enBosque }: { enJardin: boolean; abierto: boolean; asoma: number; enBosque: boolean }) {
  const portilloRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const g = portilloRef.current?.getContext("2d");
    if (!g || !enJardin) return;
    let vivo = true;
    const pintar = () => {
      if (!vivo) return;
      g.setTransform(1, 0, 0, 1, -ESCENA_CASA.ancho, 0);
      pintarPortillo(g, { abierto, asoma });
    };
    pintar();
    void cargarArteBosque().then(pintar);
    return () => { vivo = false; };
  }, [enJardin, abierto, asoma, enBosque]);
  return portilloRef;
}
