import { useLayoutEffect, useRef, type RefObject } from "react";
import type { Andarin, BosqueProgress, IdAnimalBosque, Vista } from "./casaBosque.ts";
import type { AnimalDibujo } from "./casaBosqueArte.ts";
import type { Escondite } from "./casaBosqueMejoras.ts";
import type { Clima } from "../casa/casaClima.ts";
import type { SonidoBosque } from "../casa/casaSonido.ts";
import type { Temporizadores } from "../comun/temporizadores";
import type { Cuidados } from "./useCuidadosBosque.ts";
import type { TrucoEnMarcha } from "./useMejorasBosque.ts";

export type Punto = { x: number; y: number };
export type Andarines = Partial<Record<IdAnimalBosque, Andarin>>;
export type SonarBosque = (sonido: SonidoBosque | "campanita" | "clic") => void;

/** Lo que los juegos de cada especie (`useCachorrosBosque`, `useCiervosBosque`, `useOsosBosque`) miran del bosque cuando Noa toca o el reloj avanza. */
export type Escenario = {
  bosque: BosqueProgress;
  bosqueRef: RefObject<BosqueProgress>;
  cambiar: (bosque: BosqueProgress) => void;
  vista: Vista;
  /** Los de la pantalla que se ve. */
  aqui: readonly IdAnimalBosque[];
  dibujos: readonly AnimalDibujo[];
  posicion: (id: IdAnimalBosque) => Punto;
  noche: boolean;
  dormidos: boolean;
  clima: Clima;
  malTiempo: boolean;
  reduceMotion: boolean;
  camara: { x: number; ancho: number };
  /** De píxeles de la pantalla a la escena. */
  enEscena: (clienteX: number, clienteY: number) => Punto;
  trucos: Partial<Record<IdAnimalBosque, TrucoEnMarcha>>;
  escondite: Escondite | null;
  hora: () => Date;
  sonar: SonarBosque;
  temporizadores: Temporizadores;
  cerrarMenu: () => void;
  /** Corta la escena, el truco o la visita en marcha. */
  cortar: () => void;
  cuidados: Cuidados;
};
/** Siempre al día para los manejadores y el reloj; mientras se dibuja no se lee. */
export type EscenarioRef = RefObject<Escenario | null>;

export function useEscenario(): EscenarioRef { return useRef<Escenario | null>(null); }
export function usePonerEscenario(ref: EscenarioRef, escenario: Escenario) {
  useLayoutEffect(() => { ref.current = escenario; });
}

/** El instante del reloj de animación y un número al azar, para los manejadores. */
export const instante = () => performance.now();
export const azar = () => Math.random();
