/** Lo que hacen juntos Noa y los gatitos: escuchar su cuento, subírsele en el cojín y acurrucarse en su cama; y su saludo al visitante. */
import { useEffect, useRef, type RefObject } from "react";
import type { Temporizadores } from "../comun/temporizadores";
import { useEfimero } from "../comun/useTemporizadores";
import { andando, type Andante, type Punto } from "./casaDeambular";
import { HABITACION_CASA as HABITACION } from "./casaHabitacion";
import { CAMA_NOA, CUENTO_MS, LEE_EN, PIES_DE_CAMA, SENTADA_MS } from "./casaNoa";
import type { Visita } from "./casaVisitante";
import type { useAndantes } from "./useAndantes";
import type { Cogido } from "./useDedoCasa";
import type { useNoa } from "./useNoa";

type Andantes = ReturnType<typeof useAndantes>;
type Datos = {
  noaEnCasa: ReturnType<typeof useNoa>;
  gatitos: readonly number[];
  lista: readonly Andante[];
  arropados: readonly number[];
  enJardin: boolean;
  visita: Visita | null;
  piesVisitante: Punto;
  temporizadores: Temporizadores;
  cogidoRef: RefObject<Cogido | null>;
  botandoRef: RefObject<readonly number[]>;
  saliendoRef: RefObject<readonly number[]>;
  seVanRef: Andantes["seVanRef"];
  rapidosRef: Andantes["rapidosRef"];
  irGatito: Andantes["ir"];
};

export function useConNoa({ noaEnCasa, gatitos, lista, arropados, enJardin, visita, piesVisitante, temporizadores, cogidoRef, botandoRef, saliendoRef, seVanRef, rapidosRef, irGatito }: Datos) {
  /** El gatito subido encima de Noa en el cojín. */
  const [subido, ponerSubido] = useEfimero<{ mundo: number }>(temporizadores);
  // Con un visitante dentro del jardín, va a saludarlo (una vez).
  const saludadoRef = useRef<string | null>(null);
  useEffect(() => {
    if (visita?.fase !== "dentro" || !enJardin || saludadoRef.current === visita.animal) return;
    saludadoRef.current = visita.animal;
    noaEnCasa.saludarA(piesVisitante);
  }, [visita, enJardin]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Los gatitos despiertos que pueden ir adonde Noa. */
  const paraIrConNoa = (mundo: number, indice: number) => !arropados.includes(mundo) && cogidoRef.current?.indice !== indice
    && !botandoRef.current.includes(mundo) && !saliendoRef.current.includes(mundo) && (andando(lista[indice]) || lista[indice].pose !== "dormir");
  /** Van deprisa adonde se les llama y luego vuelven a su paso. */
  const acudir = (mundos: readonly number[]) => {
    mundos.forEach((mundo) => { seVanRef.current.delete(mundo); rapidosRef.current.add(mundo); });
    temporizadores.despues(4000, () => mundos.forEach((mundo) => rapidosRef.current.delete(mundo)));
  };
  /** El cuento: los gatitos despiertos van a escuchar. */
  const contarCuento = () => {
    const oyentes = gatitos.filter(paraIrConNoa);
    acudir(oyentes);
    const sitios = [[-130, 505], [-230, 522], [-330, 503], [-430, 520], [-530, 503]].map(([dx, y]) => ({ x: LEE_EN.x + dx, y }));
    oyentes.forEach((mundo, orden) => irGatito(mundo, sitios[orden % sitios.length], "sentarse", CUENTO_MS / 1000, performance.now()));
  };
  const leerCuento = () => noaEnCasa.leer(contarCuento);
  /** Sentada en el cojín, un gatito se le sube. */
  const subirseANoa = () => {
    const { cojin } = HABITACION.sitios;
    const cerca = gatitos.filter(paraIrConNoa).sort((a, b) => Math.abs(lista[gatitos.indexOf(a)].x - cojin.x) - Math.abs(lista[gatitos.indexOf(b)].x - cojin.x))[0];
    if (cerca === undefined) return;
    acudir([cerca]);
    irGatito(cerca, { x: cojin.x + 66, y: cojin.y - 26 }, "sentarse", SENTADA_MS / 1000, performance.now());
    ponerSubido({ mundo: cerca }, SENTADA_MS);
  };
  /** Delante de lo que le tocaría: el que está subido en Noa y el que se acurruca en su cama. */
  const zDeGatito = (mundo: number, andante: Andante) => {
    if (andante.destino) return undefined;
    if (subido?.mundo === mundo) return Math.round(HABITACION.sitios.cojin.y);
    return !enJardin && Math.hypot(andante.x - PIES_DE_CAMA.x, andante.y - PIES_DE_CAMA.y) < 6 ? CAMA_NOA.z + 2 : undefined;
  };
  return { leerCuento, subirseANoa, zDeGatito };
}
