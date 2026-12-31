/** Los regalos en la casa (mapa «Ganar decoraciones de la casa»): lo que se tiene, la caja que se abre y su tarjeta. */
import { useEffect, useState } from "react";
import type { CasaProgress } from "./casa";
import { decoracionDe } from "./casa";
import { conRegaloDePrueba, type PruebasCasa } from "./casaPruebas";
import { abrirRegalo, esDelNido, regalosDe, type Premio, type RegalosProgress } from "../progreso/regalos";
import type { Temporizadores } from "../comun/temporizadores";
import { useEfimero } from "../comun/useTemporizadores";

/** El confeti del regalo y lo que tarda en salir su tarjeta. */
const CONFETI_MS = 1100;
const TARJETA_REGALO_MS = 500;

type Opciones = {
  /** Los regalos guardados en el progreso, si los hay. */
  guardados: RegalosProgress | undefined;
  onGuardar: ((regalos: RegalosProgress) => void) | undefined;
  encendidos: boolean;
  /** La casa al abrirla: sin regalos guardados, lo que lleva puesto cuenta como ya ganado. */
  inicial: CasaProgress;
  pruebas: PruebasCasa;
  temporizadores: Temporizadores;
  reduceMotion: boolean;
  /** Si Ulu ya ha llegado al bosque: sin él, no sale nada del nido. */
  hayUlu: () => boolean;
  /** La campanita al abrir la caja. */
  sonar: () => void;
};

/**
 * Con los regalos encendidos, lo ganado (`regalos`), lo que acaba de salir de la caja (`premio`, para su tarjeta) y el
 * confeti. `abrirCaja` saca un premio y lo guarda; `cerrarTarjeta` la quita y devuelve el premio para ponerlo en su sitio.
 */
export function useRegalosCasa({ guardados, onGuardar, encendidos, inicial, pruebas, temporizadores, reduceMotion, hayUlu, sonar }: Opciones) {
  const [regalos, setRegalos] = useState(() => encendidos ? conRegaloDePrueba(regalosDe(guardados, decoracionDe(inicial)), pruebas) : undefined);
  const [premio, setPremio] = useState<Premio | null>(null);
  const [confeti, ponerConfeti] = useEfimero<{ visto: true }>(temporizadores);

  // La primera vez se guarda enseguida lo que lleva puesto: así no lo pierde al cambiarlo.
  useEffect(() => { if (regalos && !guardados) onGuardar?.(regalos); }, [regalos, guardados, onGuardar]);

  /** Abre la caja: confeti y, enseguida, la tarjeta con lo que ha tocado. */
  const abrirCaja = () => {
    const ulu = hayUlu();
    const abierto = regalos && abrirRegalo(regalos, Math.random(), (premio) => ulu || !esDelNido(premio.mueble));
    if (!abierto) return;
    setRegalos(abierto.regalos);
    onGuardar?.(abierto.regalos);
    sonar();
    ponerConfeti({ visto: true }, CONFETI_MS);
    if (reduceMotion) setPremio(abierto.premio);
    else temporizadores.despues(TARJETA_REGALO_MS, () => setPremio(abierto.premio));
  };
  const cerrarTarjeta = () => {
    setPremio(null);
    return premio;
  };
  return { regalos, premio, confeti, abrirCaja, cerrarTarjeta };
}
