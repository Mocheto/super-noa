/**
 * Decorar la casa: el modo de decorar, el mueble elegido, el destello al cambiarlo y el meneo de lo que falta por ganar.
 * Al estrenar un mueble, un hámster va a la jaula o un gatito va a olerlo (eso lo hace la casa con `alEstrenar`).
 */
import { useEffect, useRef, useState, type RefObject } from "react";
import { decoracionDe, type CasaProgress } from "./casa";
import { cambiarMueble, MUEBLES_CASA, type MuebleId, type Version } from "./casaDecoracion";
import type { SonidoCasa } from "./casaSonido";
import type { Temporizadores } from "../comun/temporizadores";
import { useEfimero } from "../comun/useTemporizadores";

/** Lo que dura el destello del mueble que se acaba de cambiar. */
const DESTELLO_MS = 900;

export function useDecorar({ temporizadores, casaRef, guardar, sonidoRef, alCambiarModo, alEstrenar }: {
  temporizadores: Temporizadores;
  casaRef: RefObject<CasaProgress>;
  guardar: (casa: CasaProgress) => void;
  sonidoRef: RefObject<SonidoCasa | null>;
  /** Entrar o salir de decorar suelta lo que se lleve en el dedo. */
  alCambiarModo: () => void;
  /** Un mueble recién cambiado: `oler` es el punto adonde iría un gatito a olerlo (si tiene). */
  alEstrenar: (mueble: MuebleId, oler: { x: number; y: number } | null, momento: number) => void;
}) {
  // Decorar: la bandeja cambia a los muebles; `elegido` es el mueble tocado, cuyas versiones salen en la bandeja.
  const [decorando, setDecorando] = useState(false);
  const [elegido, setElegido] = useState<MuebleId | null>(null);
  /** La versión por ganar que acaba de tocar. */
  const [meneo, ponerMeneo] = useEfimero<{ mueble: MuebleId; version: Version }>(temporizadores);
  const [destello, ponerDestello] = useEfimero<{ mueble: MuebleId }>(temporizadores);
  const estrenarRef = useRef(alEstrenar);
  useEffect(() => { estrenarRef.current = alEstrenar; });

  /** Entra o sale del modo de decorar. */
  const alternar = () => {
    setDecorando((antes) => !antes);
    setElegido(null);
    alCambiarModo();
  };
  /** Sale de decorar sin más (a la hora de dormir). */
  const dejar = () => {
    setDecorando(false);
    setElegido(null);
  };
  /** Cambia el mueble a `version` en el momento `momento` (el del toque): destello, campanita y su estreno. */
  const ponerVersion = (mueble: MuebleId, version: Version, momento: number) => {
    if (decoracionDe(casaRef.current)[mueble] === version) return;
    guardar({ ...casaRef.current, decoracion: cambiarMueble(decoracionDe(casaRef.current), mueble, version) });
    ponerDestello({ mueble }, DESTELLO_MS);
    sonidoRef.current?.golpeBano("campanita");
    estrenarRef.current(mueble, MUEBLES_CASA[mueble].oler, momento);
  };

  return { decorando, elegido, elegir: setElegido, meneo, menear: ponerMeneo, destello, alternar, dejar, ponerVersion };
}
