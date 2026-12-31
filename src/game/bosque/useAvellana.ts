/** Avellana, la ardilla de las copas: viene una vez por visita, coge algo de la cesta y, si no se la pilla, lo deja en la rama. */
import { useEffect, useRef, useState, type RefObject } from "react";
import type { SonarBosque } from "./bosqueEscenario.ts";
import { ARDILLA_ESCAPA_MS, cestaDe, COMIDAS_BOSQUE, devolver, ESCENA_BOSQUE, MAX_CESTA, robar, type BosqueProgress, type ComidaBosque } from "./casaBosque.ts";
import type { Temporizadores } from "../comun/temporizadores";
import { useEstadoRef } from "../comun/useEstadoRef.ts";

const AVELLANA_LLEGA_MS = 7000;
const VELOCIDAD_AVELLANA = 90;

type Ardilla = { x: number; fase: "viene" | "lleva"; lleva: ComidaBosque | null };
type Opciones = {
  bosque: BosqueProgress;
  bosqueRef: RefObject<BosqueProgress>;
  cambiar: (bosque: BosqueProgress) => void;
  sonar: SonarBosque;
  temporizadores: Temporizadores;
  /** En las copas y sin nada delante. */
  puedeVenir: boolean;
};

export function useAvellana({ bosque, bosqueRef, cambiar, sonar, temporizadores, puedeVenir }: Opciones) {
  const [ardilla, ponerArdilla, ardillaRef] = useEstadoRef<Ardilla | null>(null);
  const [dejado, ponerDejado, dejadoRef] = useEstadoRef<ComidaBosque | null>(null);
  const [pillada, setPillada] = useState(false);
  const vistaRef = useRef(false);
  /** Lo que lleva encima y aún no ha dejado. */
  const robadoRef = useRef<ComidaBosque | null>(null);

  // A los pocos segundos de estar en las copas y con algo en la cesta.
  useEffect(() => {
    if (!puedeVenir || vistaRef.current) return;
    const espera = window.setTimeout(() => {
      if (!COMIDAS_BOSQUE.some((c) => cestaDe(bosqueRef.current)[c] > 0)) return;
      vistaRef.current = true;
      ponerArdilla({ x: ESCENA_BOSQUE.rama.desde, fase: "viene", lleva: null });
      sonar("ardilla");
    }, AVELLANA_LLEGA_MS);
    return () => window.clearTimeout(espera);
  }, [puedeVenir]); // eslint-disable-line react-hooks/exhaustive-deps
  // Al salir del bosque, lo que tenga vuelve a la cesta: no hay castigo.
  const cambiarRef = useRef(cambiar);
  useEffect(() => { cambiarRef.current = cambiar; });
  useEffect(() => () => {
    const pendiente = robadoRef.current ?? dejadoRef.current;
    if (pendiente) cambiarRef.current(devolver(bosqueRef.current, pendiente));
  }, [bosqueRef, dejadoRef]);

  const soltar = (comida: ComidaBosque) => { if (robadoRef.current === comida) { robadoRef.current = null; ponerDejado(comida); } };
  const tocar = () => {
    const actual = ardillaRef.current;
    if (!actual?.lleva) { sonar("ardilla"); return; }
    robadoRef.current = null;
    cambiar(devolver(bosqueRef.current, actual.lleva));
    ponerArdilla(null);
    sonar("ardilla");
    sonar("campanita");
    setPillada(true);
    temporizadores.despues(1600, () => setPillada(false));
  };
  const recogerDejado = () => {
    const comida = dejadoRef.current;
    if (!comida) return;
    ponerDejado(null);
    cambiar(devolver(bosqueRef.current, comida));
    sonar("pop");
  };
  const paso = (ms: number) => {
    const actual = ardillaRef.current;
    if (!actual) return;
    const x = actual.x + (VELOCIDAD_AVELLANA * ms) / 1000;
    if (actual.fase === "viene" && x >= ESCENA_BOSQUE.roble + 60) {
      const robo = robar(bosqueRef.current, Math.random());
      if (!robo) { ponerArdilla({ ...actual, x }); return; }
      robadoRef.current = robo.comida;
      cambiar(robo.bosque);
      ponerArdilla({ x, fase: "lleva", lleva: robo.comida });
      sonar("ardilla");
      temporizadores.despues(ARDILLA_ESCAPA_MS, () => soltar(robo.comida));
    } else if (x > ESCENA_BOSQUE.rama.hasta) ponerArdilla(null);
    else ponerArdilla({ ...actual, x });
  };
  return { ardilla, dejado: dejado && cestaDe(bosque)[dejado] < MAX_CESTA ? dejado : null, pillada, tocar, recogerDejado, paso };
}
