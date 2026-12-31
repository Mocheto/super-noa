/**
 * La pelota de la bandeja vista desde la casa: el impulso del dedo al soltarla, qué gatito va a por ella y cuándo sigue
 * el juego. El juego en sí (botes, carrera, abrazo) lo lleva `useJuegoPelota` con las reglas de `casaPelota.ts`.
 */
import { useEffect, useRef, type RefObject } from "react";
import type { CasaProgress, Cuidado } from "./casa";
import type { Andante, Punto } from "./casaDeambular";
import { modeloDibujado } from "./casaGatoArte";
import type { Estancia } from "./casaJardin";
import { ALTO_ABRAZO, patada, quienJuega } from "./casaPelota";
import { quiereLaPluma } from "./casaPluma";
import type { SonidoCasa } from "./casaSonido";
import { useJuegoPelota, type Lanzamiento } from "./useJuegoPelota";

/** Lo reciente del dedo que cuenta como impulso al lanzar la pelota. */
const IMPULSO_MS = 100;

export function usePelotaCasa({
  estancia, suelo, vista, gatitos, lista, casaRef, sonidoRef, reduceMotion, escalaDe, sigue, puede, despierto, ponerAndante, atender, alIrAPorElla,
}: {
  estancia: Estancia;
  /** El suelo de la estancia a la vista. */
  suelo: Lanzamiento["suelo"];
  /** Lo que se ve de la escena: la pelota no se sale de ahí. */
  vista: { x: number; ancho: number };
  gatitos: readonly number[];
  lista: readonly Andante[];
  casaRef: RefObject<CasaProgress>;
  sonidoRef: RefObject<SonidoCasa | null>;
  reduceMotion: boolean;
  escalaDe: (y: number) => number;
  /** El juego sigue (la casa a la vista, sin dormir, decorar ni bajar a la madriguera). */
  sigue: () => boolean;
  /** El gatito de `mundo` puede seguir jugando (nadie lo lleva, no está en el baño, el vestidor…). */
  puede: (mundo: number) => boolean;
  /** El gatito de `mundo` (en `indice`) está despierto y libre para ir a por ella. */
  despierto: (mundo: number, indice: number) => boolean;
  ponerAndante: (mundo: number, andante: Andante) => void;
  atender: (indice: number, cuidado: Cuidado) => void;
  /** Se le olvida adonde iba: ahora va a por la pelota. */
  alIrAPorElla: (mundo: number) => void;
}) {
  const capaRef = useRef<HTMLDivElement>(null);
  /** Lo último que hizo el dedo con la pelota, para su impulso. */
  const dedoRef = useRef<{ x: number; y: number; t: number }[]>([]);
  const atraparRef = useRef<(mundo: number) => void>(() => {});
  const estanciaRef = useRef<Estancia>(estancia);
  const juego = useJuegoPelota(capaRef, {
    reduceMotion,
    seSigue: () => estancia === estanciaRef.current && sigue(),
    puede: (mundo) => gatitos.includes(mundo) && puede(mundo),
    mover: ponerAndante,
    atrapa: (mundo) => atraparRef.current(mundo),
    bote: () => sonidoRef.current?.bote(),
    escalaDe,
  });
  useEffect(() => {
    atraparRef.current = (mundo) => {
      const indice = gatitos.indexOf(mundo);
      if (indice >= 0) atender(indice, "pelota");
    };
  });

  /** La pelota cae donde se suelta, con el impulso del dedo, y va a por ella un gatito despierto. */
  const lanzar = (x: number, y: number, dedo = { vx: 0, vy: 0 }) => {
    const candidatos = gatitos.map((mundo, indice) => ({
      clave: mundo, pies: lista[indice], ganas: quiereLaPluma(casaRef.current.gatitos[mundo]), despierto: despierto(mundo, indice),
    }));
    const mundo = quienJuega({ x, y }, candidatos);
    estanciaRef.current = estancia;
    juego.lanzar({
      punto: { x, y }, dedo, mundo, suelo, vista,
      abrazoDe: (quien) => ALTO_ABRAZO[modeloDibujado(quien)],
      andanteDe: (quien) => {
        alIrAPorElla(quien);
        return lista[gatitos.indexOf(quien)];
      },
    });
  };
  /** Cogerla de la bandeja: el dedo empieza sin impulso. */
  const coger = () => { dedoRef.current = []; };
  /** El dedo que la lleva se mueve. */
  const arrastrar = (punto: Punto, t: number) => {
    dedoRef.current = [...dedoRef.current.filter((antes) => t - antes.t < IMPULSO_MS), { ...punto, t }];
  };
  /** Soltarla: sale con el impulso de lo último que hizo el dedo. */
  const soltar = (punto: Punto, t: number) => {
    const antes = dedoRef.current.find((muestra) => t - muestra.t < IMPULSO_MS);
    const s = antes ? Math.max(16, t - antes.t) / 1000 : 0;
    lanzar(punto.x, punto.y, antes ? { vx: (punto.x - antes.x) / s, vy: (punto.y - antes.y) / s } : undefined);
  };

  const patear = (hacia: 1 | -1) => juego.cambiar((actual) => patada(actual, hacia));

  return { patear, capaRef, jugada: juego.jugada, enMarchaRef: juego.enMarchaRef, lanzar, coger, arrastrar, soltar };
}
