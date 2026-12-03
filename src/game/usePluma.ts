/**
 * La caña de pluma de la bandeja (mapa «Idea: juego de la pluma»): mientras se arrastra, la pluma sigue al dedo con su
 * hilo en cada cuadro (sin volver a pintar la casa), suena un «fiu» al moverla deprisa y, quieta al alcance de un
 * gatito con ganas de jugar, la atrapa. Las reglas son de `casaPluma.ts`; aquí van su reloj y su capa.
 */
import { useEffect, useRef, type RefObject } from "react";
import { LANZAMIENTOS_PARA_JUGAR, type CasaProgress, type Cuidado } from "./casa";
import type { Andante } from "./casaDeambular";
import { DESCANSO_MS, moverPluma, nuevaPluma, plumaSoltada, puntaDeCana, quienAtrapa, quiereLaPluma, type Pluma } from "./casaPluma";
import { pintarPluma } from "./casaPlumaArte";
import type { SonidoCasa } from "./casaSonido";

export function usePluma({ dedo, gatitos, lista, sitios, casaRef, sonidoRef, reduceMotion, abierta, centrar, atender }: {
  /** Dónde está el dedo que lleva la caña, o `null` si no se lleva. */
  dedo: { x: number; y: number } | null;
  gatitos: readonly number[];
  lista: readonly Andante[];
  sitios: readonly number[];
  casaRef: RefObject<CasaProgress>;
  sonidoRef: RefObject<SonidoCasa | null>;
  reduceMotion: boolean;
  /** La casa está a la vista (no en la llegada). */
  abierta: boolean;
  centrar: (x: number) => void;
  atender: (indice: number, cuidado: Cuidado) => void;
}) {
  // La pluma vive en una referencia: la capa se mueve en cada cuadro sin volver a pintar la casa.
  const plumaRef = useRef<Pluma | null>(null);
  const capaPlumaRef = useRef<SVGSVGElement | null>(null);
  /** Hasta cuándo descansa cada gatito (por mundo) tras atrapar la pluma. */
  const descansoRef = useRef(new Map<number, number>());

  /** Si el gatito de `mundo` corre tras la pluma: tiene ganas de jugar y no está descansando. */
  const quierePerseguir = (mundo: number, momento: number) =>
    quiereLaPluma(casaRef.current.gatitos[mundo]) && (descansoRef.current.get(mundo) ?? 0) <= momento;

  /** Atrapar la pluma: salta (animación de la pelota), maúlla y cuenta como una pelota atrapada; luego descansa un poco. */
  const atraparLaPluma = (indice: number, momento: number) => {
    const mundo = gatitos[indice];
    if (mundo === undefined) return;
    descansoRef.current.set(mundo, momento + DESCANSO_MS);
    // El maullido de «gracias» ya lo pone `atender` en la tercera; en las otras, uno aquí.
    if ((casaRef.current.gatitos[mundo]?.lanzamientos ?? 0) + 1 < LANZAMIENTOS_PARA_JUGAR) sonidoRef.current?.maullar(mundo, "gracias");
    atender(indice, "pelota");
  };
  /** Con el teclado, la caña juega con el primer gatito que tiene ganas (o el primero). */
  const plumaConTeclado = () => {
    if (!abierta || !gatitos.length) return;
    const indice = Math.max(0, gatitos.findIndex((mundo) => quiereLaPluma(casaRef.current.gatitos[mundo])));
    centrar(sitios[indice]);
    atraparLaPluma(indice, performance.now());
  };

  const conPluma = dedo !== null;
  const dedoRef = useRef(dedo);
  useEffect(() => { dedoRef.current = dedo; });
  const atraparRef = useRef(atraparLaPluma);
  useEffect(() => { atraparRef.current = atraparLaPluma; });
  const listaRef = useRef(lista);
  useEffect(() => { listaRef.current = lista; });
  useEffect(() => {
    if (!conPluma) { plumaRef.current = null; return; }
    let anterior = performance.now();
    let ultimoFiu = -Infinity;
    let fotograma = 0;
    const paso = () => {
      const momento = performance.now();
      const ms = momento - anterior;
      anterior = momento;
      const ahoraDedo = dedoRef.current;
      if (ahoraDedo) {
        const punta = puntaDeCana(ahoraDedo);
        const antes = plumaRef.current;
        const pluma = antes ? moverPluma(antes, punta, reduceMotion ? 10_000 : ms, momento) : nuevaPluma(punta, momento);
        if (antes && ms > 0 && Math.hypot(pluma.x - antes.x, pluma.y - antes.y) / ms > 0.8 && momento - ultimoFiu > 350) {
          ultimoFiu = momento;
          sonidoRef.current?.fiu();
        }
        const candidatos = gatitos.flatMap((mundo, indice) => quierePerseguir(mundo, momento) && listaRef.current[indice]
          ? [{ clave: indice, pies: listaRef.current[indice] }] : []);
        const atrapa = quienAtrapa(pluma, candidatos, momento);
        plumaRef.current = atrapa === null ? pluma : plumaSoltada(pluma, momento);
        if (atrapa !== null) atraparRef.current(atrapa, momento);
        pintarPluma(capaPlumaRef.current, ahoraDedo, punta, plumaRef.current);
      }
      fotograma = requestAnimationFrame(paso);
    };
    fotograma = requestAnimationFrame(paso);
    return () => { cancelAnimationFrame(fotograma); plumaRef.current = null; };
    // `quierePerseguir` solo lee referencias.
  }, [conPluma, gatitos, reduceMotion, sonidoRef]); // eslint-disable-line react-hooks/exhaustive-deps

  return { plumaRef, capaPlumaRef, quierePerseguir, plumaConTeclado };
}
