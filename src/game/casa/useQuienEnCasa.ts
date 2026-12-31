/**
 * Quién está en casa (cinco como mucho): la ventana «EN CASA» y, al cerrarla, la salida de los que se van de paseo y la
 * entrada de los que vuelven, uno tras otro y deprisa. Cómo anda cada gatito lo hace la casa (`mover`).
 */
import { useEffect, useRef, useState, type RefObject } from "react";
import { dePaseoDe, enCasaDe, mandarDePaseo, traerACasa, type CasaProgress } from "./casa";
import { VELOCIDAD_GATITO, type Punto } from "./casaDeambular";
import type { Temporizadores } from "../comun/temporizadores";

/** Al salir de paseo y volver: cada cuánto sale o entra uno, y cuánto más deprisa anda que al deambular. */
const PASO_PUERTA_MS = 900;
export const RAPIDO_PUERTA = 3;

/** Lo que la casa hace con cada gatito al salir o entrar por la puerta. */
type Mover = {
  /** Echa a andar hacia la puerta; devuelve dónde empieza. */
  irALaPuerta: (mundo: number, puerta: Punto) => Punto;
  /** Ya ha salido. */
  fuera: (mundo: number) => void;
  /** Entra por la puerta; devuelve adónde va. */
  entrar: (mundo: number, puerta: Punto) => Punto;
  /** Ya ha llegado a su sitio. */
  dentro: (mundo: number) => void;
};

export function useQuienEnCasa({ casaRef, guardar, temporizadores, reduceMotion, puerta, mover }: {
  casaRef: RefObject<CasaProgress>;
  guardar: (casa: CasaProgress) => void;
  temporizadores: Temporizadores;
  reduceMotion: boolean;
  puerta: Punto;
  mover: Mover;
}) {
  // Orden de las fichas, fijado al abrir (en casa primero, luego de paseo) para que no salten al tocarlas.
  const [eligiendo, setEligiendo] = useState<{ orden: number[]; antes: number[] } | null>(null);
  // Al cerrar la ventana: los que se van andan hasta la puerta y salen; los que vuelven esperan su turno y entran.
  const [saliendo, setSaliendo] = useState<number[]>([]);
  const [esperando, setEsperando] = useState<number[]>([]);
  const saliendoRef = useRef<number[]>([]);
  useEffect(() => { saliendoRef.current = saliendo; }, [saliendo]);
  /** Cambia cada vez que se intenta meter a uno con la casa llena, para que las huellas se meneen. */
  const [llena, setLlena] = useState(0);
  const moverRef = useRef(mover);
  useEffect(() => { moverRef.current = mover; });

  /** Abre la ventana con las fichas en `orden`; `antes`, los que estaban en casa. */
  const abrir = (orden = [...enCasaDe(casaRef.current), ...dePaseoDe(casaRef.current)], antes = enCasaDe(casaRef.current)) => setEligiendo({ orden, antes });
  /** Tocar a un gatito lo manda de paseo o lo trae, si cabe. */
  const cambiarDeSitio = (mundo: number) => {
    const actual = casaRef.current;
    if (enCasaDe(actual).includes(mundo)) { guardar(mandarDePaseo(actual, mundo)); return; }
    const traida = traerACasa(actual, mundo);
    if (traida === actual) { setLlena((veces) => veces + 1); return; }
    guardar(traida);
  };
  /**
   * Al cerrar la ventana: los que se han ido de paseo andan hasta la puerta y salen, uno tras otro; luego los que vuelven
   * entran por la puerta, con su luz, y van a su sitio. Todo el camino lo hacen deprisa.
   */
  const cerrar = () => {
    const antes = eligiendo?.antes ?? [];
    setEligiendo(null);
    const ahoraEnCasa = enCasaDe(casaRef.current);
    const salen = antes.filter((mundo) => !ahoraEnCasa.includes(mundo));
    const entran = ahoraEnCasa.filter((mundo) => !antes.includes(mundo));
    if (!salen.length && !entran.length) return;
    const paso = reduceMotion ? 0 : PASO_PUERTA_MS;
    const recorrido = (desde: Punto, hasta: Punto) =>
      reduceMotion ? 0 : (Math.hypot(hasta.x - desde.x, hasta.y - desde.y) / (VELOCIDAD_GATITO * RAPIDO_PUERTA)) * 1000 + 300;
    setSaliendo((actuales) => [...actuales, ...salen]);
    setEsperando((actuales) => [...actuales, ...entran]);
    salen.forEach((mundo, orden) => temporizadores.despues(orden * paso, () => {
      const desde = moverRef.current.irALaPuerta(mundo, puerta);
      temporizadores.despues(recorrido(desde, puerta), () => {
        setSaliendo((actuales) => actuales.filter((otro) => otro !== mundo));
        moverRef.current.fuera(mundo);
      });
    }));
    const empieza = salen.length ? salen.length * paso + (reduceMotion ? 0 : 1200) : 0;
    entran.forEach((mundo, orden) => temporizadores.despues(empieza + orden * paso, () => {
      const destino = moverRef.current.entrar(mundo, puerta);
      setEsperando((actuales) => actuales.filter((otro) => otro !== mundo));
      temporizadores.despues(recorrido(puerta, destino), () => moverRef.current.dentro(mundo));
    }));
  };

  return { eligiendo, saliendo, saliendoRef, esperando, llena, abrir, cambiarDeSitio, cerrar };
}
