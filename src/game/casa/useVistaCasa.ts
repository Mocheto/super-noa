/** La vista de la casa: cuánto mide la habitación en pantalla, qué trozo se ve, deslizarla con el dedo o sola, y la cámara. */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AMPLIACION_PORTILLO } from "../bosque/casaBosqueArte.ts";
import { AMPLIACION_JARDIN, CORTE } from "./casaConejos";
import { HABITACION_CASA } from "./casaHabitacion";
import { aEscena, autodeslizar, centrarEn, ESCENA_CASA, escalaCasa, limitarVista, VISTA_MINIMA_HABITACION } from "./casaInteraccion";

/** Espacio de pantalla que no es habitación: botón de salir arriba, márgenes y marco. */
const MARGEN_ARRIBA = 64;
const MARCO_MOVIL = 16;
/** En el móvil vertical la bandeja va debajo de la habitación. */
const ALTO_BANDEJA_VERTICAL = 130;
/** Con la ventana más baja que esto (móvil apaisado), la bandeja va al lado de la habitación, sin taparla. */
const ALTO_PARA_BANDEJA_DEBAJO = 500;
/** En vertical, lo que ocupan la fila de modos y el tablero encima de la habitación (móvil, fichas pequeñas). */
const ALTO_TABLERO = 430;
const ALTO_TABLERO_MOVIL = 280;
/** Ancho que ocupa la bandeja al lado de la habitación (dos columnas de botones y su margen). */
const ANCHO_BANDEJA_LADO = 150;
/** Más cerca del borde que esto, el gatito cuenta como fuera de la vista. */
const MARGEN_VISTA = 40;
/** Un arrastre que empieza fuera de un gatito desliza la habitación a partir de este movimiento, en px de pantalla. */
const UMBRAL_DESLIZAR = 6;
/** Velocidad con que se desliza sola la vista al llevar un objeto al borde, en px de escena por fotograma. */
const AUTODESLIZAR_PX = 9;

export type Medidas = { escala: number; anchoVisor: number; vertical: boolean; retrato: boolean; medido: boolean };
type Punto = { x: number; y: number };
type Desliz = { clienteX: number; vista: number; moviendo: boolean; punto?: Punto };

/**
 * La vista de la habitación o del jardín. `vista` es `null` hasta que la casa la coloca al entrar; `vistaX` es la que
 * se ve, ya dentro de los límites de la estancia. Bajo tierra la cámara se centra en el corte de la madriguera.
 */
export function useVistaCasa({ enJardin, bajoTierra }: { enJardin: boolean; bajoTierra: boolean }) {
  const [medidas, setMedidas] = useState<Medidas>({ escala: 0.75, anchoVisor: 600, vertical: false, retrato: false, medido: false });
  const [vista, setVista] = useState<number | null>(null);
  const seccionRef = useRef<HTMLElement>(null);
  const visorRef = useRef<HTMLDivElement>(null);
  const escenaRef = useRef<HTMLDivElement>(null);
  const deslizRef = useRef<Desliz | null>(null);
  /** Hacia dónde se desliza sola la vista mientras se lleva algo cerca del borde. */
  const autoRef = useRef<-1 | 0 | 1>(0);

  const anchoVisible = medidas.anchoVisor / medidas.escala;
  // Las dos estancias se deslizan también por su ampliación de la izquierda (x negativas).
  const vistaMin = enJardin ? -AMPLIACION_JARDIN : VISTA_MINIMA_HABITACION;
  // Por la derecha, el jardín se amplía con el portillo del bosque y la habitación con la alcoba de Noa.
  const vistaMax = ESCENA_CASA.ancho + (enJardin ? AMPLIACION_PORTILLO : HABITACION_CASA.ampliacionDerecha);
  const vistaX = limitarVista(vista ?? 0, anchoVisible, vistaMin, vistaMax);

  // La habitación cabe a lo alto; en pantallas estrechas no baja de 0,75 y se desliza.
  useLayoutEffect(() => {
    const seccion = seccionRef.current;
    if (!seccion) return;
    const medir = () => {
      // La bandeja va debajo de la habitación, en fila, salvo en pantallas bajas (móvil apaisado): ahí, al lado.
      const vertical = window.innerHeight >= ALTO_PARA_BANDEJA_DEBAJO || window.matchMedia("(orientation: portrait)").matches;
      // El margen real de la sección: en pantallas bajas deja sitio al botón de volver (más ancho a la izquierda).
      const estilo = getComputedStyle(seccion);
      const margen = parseFloat(estilo.paddingLeft) + parseFloat(estilo.paddingRight);
      const ancho = seccion.clientWidth - margen - MARCO_MOVIL - (vertical ? 0 : ANCHO_BANDEJA_LADO);
      // La sección crece con su contenido: el alto disponible es el de la ventana desde donde empieza.
      // En vertical, el tablero de los gatitos va encima de la habitación.
      const retrato = window.matchMedia("(orientation: portrait)").matches;
      const alto = window.innerHeight - Math.max(0, seccion.getBoundingClientRect().top) - MARGEN_ARRIBA - MARCO_MOVIL - (vertical ? ALTO_BANDEJA_VERTICAL : 0) - (retrato ? (window.innerWidth < 600 ? ALTO_TABLERO_MOVIL : ALTO_TABLERO) : 0);
      const escala = escalaCasa(ancho, alto, retrato);
      setMedidas({ escala, anchoVisor: Math.min(ancho, ESCENA_CASA.ancho * escala), vertical, retrato, medido: true });
    };
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(seccion);
    window.addEventListener("resize", medir);
    return () => { observador.disconnect(); window.removeEventListener("resize", medir); };
  }, []);

  /** Deja `x` en el centro (por defecto, en el jardín, sin pasar hasta el portillo). */
  const centrar = (x: number, minimo = vistaMin, maximo: number = enJardin ? ESCENA_CASA.ancho : vistaMax) => setVista(centrarEn(x, anchoVisible, minimo, maximo));
  /** La flecha del borde: la vista pasa a lo siguiente. */
  const deslizar = (hacia: -1 | 1) => setVista(limitarVista(vistaX + hacia * anchoVisible * 0.6, anchoVisible, vistaMin, vistaMax));
  const quedaIzquierda = !bajoTierra && vistaX > vistaMin + 1;
  const quedaDerecha = !bajoTierra && vistaX < vistaMax - anchoVisible - 1;
  const fueraDeVista = (x: number) => x < vistaX + MARGEN_VISTA || x > vistaX + anchoVisible - MARGEN_VISTA;
  const camara = bajoTierra ? { x: CORTE.x + CORTE.ancho / 2 - anchoVisible / 2, y: CORTE.y } : { x: vistaX, y: 0 };

  /** Un punto de la pantalla en px de escena (o `null` si la escena aún no está). */
  const enEscena = (event: { clientX: number; clientY: number }) => {
    const caja = escenaRef.current?.getBoundingClientRect();
    return caja ? aEscena(event.clientX, event.clientY, caja) : null;
  };
  /** Hacia dónde se desliza sola la vista con el dedo en `clienteX`. */
  const autoEn = (clienteX: number) => {
    const caja = visorRef.current?.getBoundingClientRect();
    autoRef.current = caja ? autodeslizar(clienteX, caja.left, caja.right) : 0;
  };

  /** El dedo que desliza la habitación (o que la toca sin moverse: `punto`). */
  const desliz = {
    empezar: (clienteX: number, punto: Punto) => { deslizRef.current = { clienteX, vista: vistaX, moviendo: false, punto }; },
    mover: (clienteX: number) => {
      const actual = deslizRef.current;
      if (!actual || bajoTierra) return;
      const distancia = clienteX - actual.clienteX;
      if (actual.moviendo || Math.abs(distancia) > UMBRAL_DESLIZAR) {
        actual.moviendo = true;
        setVista(limitarVista(actual.vista - distancia / medidas.escala, anchoVisible, vistaMin, vistaMax));
      }
    },
    /** Termina el gesto y devuelve el punto tocado si no se movió. */
    acabar: () => {
      const actual = deslizRef.current;
      deslizRef.current = null;
      return actual && !actual.moviendo ? actual.punto : undefined;
    },
  };

  return {
    medidas, vista, setVista, vistaX, anchoVisible, vistaMin, vistaMax, camara,
    centrar, deslizar, quedaIzquierda, quedaDerecha, fueraDeVista, enEscena, autoEn, autoRef, desliz,
    seccionRef, visorRef, escenaRef,
  };
}

/**
 * Llevando algo cerca del borde, la vista se desliza sola hacia ese lado; `alDeslizar` mueve lo que va en el dedo
 * (el hámster, el gatito cogido) para que siga bajo él. En el jardín no se desliza sola a la ampliación.
 */
export function useAutodeslizar({ activo, autoRef, setVista, anchoVisible, vistaMin, enJardin, alDeslizar }: {
  activo: boolean;
  autoRef: { readonly current: -1 | 0 | 1 };
  setVista: (cambio: (actual: number | null) => number | null) => void;
  anchoVisible: number;
  vistaMin: number;
  enJardin: boolean;
  alDeslizar: () => void;
}) {
  const alDeslizarRef = useRef(alDeslizar);
  useEffect(() => { alDeslizarRef.current = alDeslizar; });
  useEffect(() => {
    if (!activo) return;
    let fotograma = 0;
    const paso = () => {
      if (autoRef.current) {
        setVista((actual) => limitarVista((actual ?? 0) + autoRef.current * AUTODESLIZAR_PX, anchoVisible, enJardin ? Math.min(0, actual ?? 0) : vistaMin, Math.max(enJardin ? ESCENA_CASA.ancho : ESCENA_CASA.ancho + HABITACION_CASA.ampliacionDerecha, (actual ?? 0) + anchoVisible)));
        alDeslizarRef.current();
      }
      fotograma = requestAnimationFrame(paso);
    };
    fotograma = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(fotograma);
  }, [activo, autoRef, setVista, anchoVisible, vistaMin, enJardin]);
}
