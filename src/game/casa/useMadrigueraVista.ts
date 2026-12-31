/** La madriguera vista desde la casa: si se mira bajo tierra, el paso entre una vista y otra y lo de su bandeja. */
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import type { ParteCueva } from "./casaProgreso";
import type { MandosConejos } from "./ConejosCasa";
import type { Temporizadores } from "../comun/temporizadores";
import { useEfimero } from "../comun/useTemporizadores";

/** Lo que dura el paso de una vista a otra (bajar, subir o deslizarse con la flecha del borde). */
export const PASO_MADRIGUERA_MS = 600;

/**
 * `cerrarAbanicos` cierra los abanicos de la bandeja de la casa al bajar o subir; la madriguera cierra los suyos
 * (comidas de los conejos y decorar las cuevas).
 */
export function useMadrigueraVista(temporizadores: Temporizadores, cerrarAbanicos: () => void) {
  const [bajoTierra, setBajoTierra] = useState(false);
  const [paso, ponerPaso] = useEfimero<{ visto: true }>(temporizadores);
  const conejosRef = useRef<MandosConejos | null>(null);
  /** El abanico de comidas de los conejos y el modo de decorar las cuevas (con la parte elegida). */
  const [abanicoConejos, setAbanicoConejos] = useState(false);
  const [decorandoCuevas, setDecorandoCuevas] = useState(false);
  const [parteCueva, setParteCueva] = useState<ParteCueva>("cama");
  const cerrarRef = useRef(cerrarAbanicos);
  useEffect(() => { cerrarRef.current = cerrarAbanicos; });

  /** El paso de una vista a otra (un fundido con movimiento tranquilo). */
  const marcarPaso = useCallback(() => ponerPaso({ visto: true }, PASO_MADRIGUERA_MS), [ponerPaso]);
  /** Baja o sube la vista, con todo cerrado. */
  const mirar = useCallback((abajo: boolean) => {
    setBajoTierra(abajo);
    setAbanicoConejos(false);
    setDecorandoCuevas(false);
    cerrarRef.current();
    marcarPaso();
  }, [marcarPaso]);
  /** Los conejos ya escondidos: la vista baja con ellos. */
  const bajarConEllos = useCallback(() => mirar(true), [mirar]);
  /** «Atrás» bajo tierra: sube. */
  const subir = useCallback(() => { setBajoTierra(false); marcarPaso(); }, [marcarPaso]);

  return {
    bajoTierra, setBajoTierra, paso, marcarPaso, mirar, bajarConEllos, subir, conejosRef,
    abanicoConejos, setAbanicoConejos, decorandoCuevas, setDecorandoCuevas, parteCueva, setParteCueva,
  };
}

/** Con teclado, el foco pasa a la flecha de la vista a la que se llega. */
export function useFocoFlechaMadriguera(bajoTierra: boolean, seccionRef: RefObject<HTMLElement | null>) {
  const flechaRef = useRef(bajoTierra);
  useEffect(() => {
    if (flechaRef.current === bajoTierra) return;
    flechaRef.current = bajoTierra;
    seccionRef.current?.querySelector<HTMLButtonElement>(".casa-flecha-madriguera")?.focus({ preventScroll: true });
  }, [bajoTierra, seccionRef]);
}
