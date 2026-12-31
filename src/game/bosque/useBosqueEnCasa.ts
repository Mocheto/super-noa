/** El bosque visto desde la casa: la visita en curso y los anuncios en el jardín (el lobo que asoma, aullidos y ululatos). */
import { useEffect, useRef, useState, type RefObject } from "react";
import { anunciar, ASOMA_MS, type Anuncio, type IdAnimalBosque, type Vista } from "./casaBosque.ts";
import type { Temporizadores } from "../comun/temporizadores";
import { useEfimero } from "../comun/useTemporizadores";

/** Lo que dura el rótulo de un aullido o un ululato. */
const ANUNCIO_MS = 2400;

export type VisitaBosque = { irA?: IdAnimalBosque | null; vista?: Vista };

/**
 * `inicial` abre el bosque al entrar en la casa (para probar). Con `hayAnuncios` y fuera del bosque, cada 40 a 90 s
 * asoma un lobo o se oye un aullido o un ululato; `sonar` pone su sonido.
 */
export function useBosqueEnCasa({ temporizadores, inicial, hayAnuncios, nocheRef, sonar }: {
  temporizadores: Temporizadores;
  inicial: VisitaBosque | null;
  hayAnuncios: boolean;
  nocheRef: RefObject<boolean>;
  sonar: (tipo: Anuncio) => void;
}) {
  const [enBosque, setEnBosque] = useState<VisitaBosque | null>(inicial);
  const [anuncio, ponerAnuncio, quitarAnuncio] = useEfimero<{ tipo: Anuncio }>(temporizadores);
  const sonarAnuncioRef = useRef<(tipo: Anuncio) => void>(() => {});
  useEffect(() => {
    sonarAnuncioRef.current = (tipo) => {
      ponerAnuncio({ tipo }, tipo === "lobo" ? ASOMA_MS : ANUNCIO_MS);
      sonar(tipo);
    };
  });
  /** Cuántos anuncios van: cada uno programa el siguiente. */
  const [turnoAnuncio, setTurnoAnuncio] = useState(0);
  const proximoAnuncioRef = useRef<number | null>(null);
  // Dentro del bosque no hay anuncios en el jardín.
  const anunciando = hayAnuncios && !enBosque;
  useEffect(() => {
    if (!anunciando) return;
    const espera = window.setTimeout(() => {
      const nuevo = anunciar(Math.random, nocheRef.current);
      proximoAnuncioRef.current = nuevo.esperaMs;
      sonarAnuncioRef.current(nuevo.tipo);
      setTurnoAnuncio((turno) => turno + 1);
    }, proximoAnuncioRef.current ?? anunciar(Math.random, nocheRef.current).esperaMs / 4);
    return () => window.clearTimeout(espera);
  }, [anunciando, turnoAnuncio, nocheRef]);

  /** Entra en el bosque (con la vista en el animal que pide, si se viene de su aviso). */
  const entrar = (irA: IdAnimalBosque | null) => {
    quitarAnuncio();
    setEnBosque({ irA });
  };
  const salir = () => setEnBosque(null);

  return { enBosque, anuncio, quitarAnuncio, entrar, salir };
}
