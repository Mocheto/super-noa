/** Los cuidados del bosque: caricias, comida y juego, con la respuesta que se ve sobre cada animal. */
import { useEffect, useRef, useState } from "react";
import { instante, type EscenarioRef } from "./bosqueEscenario.ts";
import { acariciarBosque, ANIMALES, darDeComerBosque, jugarBosque, type ComidaBosque, type IdAnimalBosque, type ResultadoBosque } from "./casaBosque.ts";
import type { PoseBosque } from "./casaBosqueArte.ts";
import type { SonidoBosque } from "../casa/casaSonido.ts";
import { VOCES } from "./useMejorasBosque.ts";

/** Cuánto se ven las respuestas («¡ÑAM!», corazón). */
const RESPUESTA_MS = 1600;
/** Cuánto mastica antes de ponerse contento. */
const MASTICA_MS = 2200;

export type Reaccion = { pose: PoseBosque; hasta: number; nam?: boolean; corazon?: boolean; ahoraNo?: boolean; comida?: ComidaBosque | "miel"; abrazo?: boolean };
export type Reacciones = Partial<Record<IdAnimalBosque, Reaccion>>;
export const vozDe = (id: IdAnimalBosque): SonidoBosque => VOCES[ANIMALES[id].especie];

export type Cuidados = ReturnType<typeof useCuidadosBosque>;

export function useCuidadosBosque(escenario: EscenarioRef) {
  const [reacciones, setReacciones] = useState<Reacciones>({});
  const reaccionesRef = useRef(reacciones);
  useEffect(() => { reaccionesRef.current = reacciones; }, [reacciones]);

  const reaccionar = (id: IdAnimalBosque, reaccion: Omit<Reaccion, "hasta">, ms = RESPUESTA_MS) => {
    const hasta = instante() + ms;
    setReacciones((antes) => ({ ...antes, [id]: { ...reaccion, hasta } }));
    reaccionesRef.current = { ...reaccionesRef.current, [id]: { ...reaccion, hasta } };
  };
  const aplicar = (id: IdAnimalBosque, resultado: ResultadoBosque, pose: PoseBosque) => {
    const { cambiar, sonar } = escenario.current!;
    cambiar(resultado.bosque);
    const ahoraNo = resultado.respuesta === "ahoraNo" || resultado.respuesta === "noQueda";
    reaccionar(id, { pose: ahoraNo ? "sentado" : pose, nam: resultado.favorita, corazon: resultado.corazon, ahoraNo });
    if (ahoraNo) sonar("nada");
    else if (resultado.respuesta === "gracias") sonar(vozDe(id));
    if (resultado.favorita || resultado.corazon) sonar("campanita");
  };
  /** Ha acabado un juego con él. */
  const haJugado = (id: IdAnimalBosque) => {
    const { bosqueRef, hora } = escenario.current!;
    aplicar(id, jugarBosque(bosqueRef.current, id, hora()), "feliz");
  };
  const acariciar = (id: IdAnimalBosque) => {
    const { bosqueRef, hora, cerrarMenu, cortar } = escenario.current!;
    cerrarMenu();
    cortar();
    aplicar(id, acariciarBosque(bosqueRef.current, id, hora()), "feliz");
  };
  /** Come: primero mastica con la comida delante (y «¡ÑAM!» si es su favorita) y luego se pone contento, con su corazón. */
  const masticar = (id: IdAnimalBosque, comida: ComidaBosque | "miel", resultado: ResultadoBosque) => {
    const { cambiar, cerrarMenu, sonar, temporizadores } = escenario.current!;
    cambiar(resultado.bosque);
    cerrarMenu();
    reaccionar(id, { pose: "comer", comida, nam: resultado.favorita }, MASTICA_MS);
    for (const cuando of [0, 500, 1000, 1500]) temporizadores.despues(cuando, () => sonar("palo"));
    temporizadores.despues(MASTICA_MS, () => {
      reaccionar(id, { pose: "feliz", corazon: resultado.corazon });
      sonar(vozDe(id));
      if (resultado.favorita || resultado.corazon) sonar("campanita");
    });
  };
  const darDeComer = (id: IdAnimalBosque, comida: ComidaBosque) => {
    const { bosqueRef, hora, cortar } = escenario.current!;
    cortar();
    const resultado = darDeComerBosque(bosqueRef.current, id, comida, hora());
    if (resultado.respuesta !== "gracias") { aplicar(id, resultado, "comer"); return; }
    masticar(id, comida, resultado);
  };
  return { reacciones, reaccionesRef, reaccionar, aplicar, haJugado, acariciar, masticar, darDeComer };
}
