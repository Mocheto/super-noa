/** Lo que se coge de la bandeja del bosque: sigue al dedo por toda la pantalla y, al soltarlo, hace lo suyo. También con el teclado. */
import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import { esComida, type Cogido } from "./BosqueBandeja";
import { instante, type EscenarioRef, type Punto } from "./bosqueEscenario.ts";
import { animalesDe, ESCENA_BOSQUE, type ComidaBosque, type IdAnimalBosque } from "./casaBosque.ts";
import { estadoDe } from "../casa/casa.ts";
import type { useCachorrosBosque } from "./useCachorrosBosque.ts";
import type { useCiervosBosque } from "./useCiervosBosque.ts";
import type { useOsosBosque } from "./useOsosBosque.ts";

/** La linterna va un poco por encima del dedo, para que no la tape. */
const SOBRE_EL_DEDO = 55;

type Opciones = {
  escenario: EscenarioRef;
  visorRef: RefObject<HTMLDivElement | null>;
  escala: number;
  anchoEscena: number;
  cesta: Readonly<Record<ComidaBosque, number>>;
  cachorros: ReturnType<typeof useCachorrosBosque>;
  ciervos: ReturnType<typeof useCiervosBosque>;
  osos: ReturnType<typeof useOsosBosque>;
  /** A quién se le puede dar algo aquí. */
  alcance: { dedo: readonly IdAnimalBosque[]; teclado: readonly IdAnimalBosque[] };
  ulu: { hay: boolean; despierto: boolean; enRama: boolean; despertar: () => void };
  linterna: { alumbrar: (punto: Punto) => void; apagar: () => void };
  /** No queda de esa comida: enseñar dónde la hay. */
  onFalta: (comida: ComidaBosque) => void;
  /** Un toque: la música ya puede sonar. */
  onToque: () => void;
};

export function useArrastreBosque({ escenario, visorRef, escala, anchoEscena, cesta, cachorros, ciervos, osos, alcance, ulu, linterna, onFalta, onToque }: Opciones) {
  const [arrastre, setArrastre] = useState<{ cosa: Cogido; x: number; y: number } | null>(null);
  /** Con el teclado, la linterna se queda encendida y se mueve con las flechas. */
  const [linternaFija, setLinternaFija] = useState(false);
  const [giroUlu, setGiroUlu] = useState(0);
  const vueltaRef = useRef({ angulo: 0, total: 0 });
  /** Los últimos puntos del dedo, para el impulso de la pelota al soltar. */
  const rastroRef = useRef<{ x: number; y: number; t: number }[]>([]);

  const jugarConPluma = () => {
    const { cuidados, sonar } = escenario.current!;
    sonar("ulu");
    cuidados.reaccionar("ulu", { pose: "jugar" }, 900);
    cuidados.haJugado("ulu");
  };
  /** La linterna alumbra donde va el dedo (dentro de la escena). */
  const alumbrarCon = (clienteX: number, clienteY: number) => {
    const caja = visorRef.current?.getBoundingClientRect();
    if (!caja || clienteY > caja.bottom + 20) { linterna.apagar(); return; }
    const punto = escenario.current!.enEscena(clienteX, clienteY);
    linterna.alumbrar({ x: Math.max(0, Math.min(anchoEscena, punto.x)), y: Math.max(40, Math.min(520, punto.y - SOBRE_EL_DEDO)) });
  };
  /** La pluma delante de Ulu: dormido lo despierta; despierto, la sigue y con una vuelta entera juega. */
  const moverPluma = (punto: Punto) => {
    const { nido } = ESCENA_BOSQUE;
    if (!ulu.despierto) {
      if (Math.hypot(punto.x - nido.x, punto.y - (nido.y - 40)) < 150) { ulu.despertar(); escenario.current!.sonar("ulu"); }
      return;
    }
    const angulo = Math.atan2(punto.y - (nido.y - 60), punto.x - nido.x);
    let delta = angulo - vueltaRef.current.angulo;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    vueltaRef.current = { angulo, total: vueltaRef.current.total + delta };
    setGiroUlu(Math.max(-1, Math.min(1, Math.cos(angulo))));
    if (Math.abs(vueltaRef.current.total) >= Math.PI * 2) { vueltaRef.current = { angulo, total: 0 }; jugarConPluma(); }
  };
  /** El impulso es lo que se movía el dedo en los últimos instantes (px de escena por segundo). */
  const impulso = () => {
    const rastro = rastroRef.current.filter((r) => instante() - r.t < 140);
    const primero = rastro[0], ultimo = rastro.at(-1);
    if (!primero || !ultimo) return { vx: 0, vy: 0 };
    const dt = Math.max(30, ultimo.t - primero.t);
    return { vx: ((ultimo.x - primero.x) / dt) * 1000 / escala, vy: ((ultimo.y - primero.y) / dt) * 1000 / escala };
  };
  const darA = (id: IdAnimalBosque, cosa: ComidaBosque | "miel") => {
    if (cosa === "miel") osos.darTarrito(id);
    else escenario.current!.cuidados.darDeComer(id, cosa);
  };
  const soltarSobreAlguien = (cosa: ComidaBosque | "miel", punto: Punto) => {
    const { cuidados, dormidos, posicion, sonar } = escenario.current!;
    const sobre = alcance.dedo.find((id) => { const { x, y } = posicion(id); return Math.hypot(punto.x - x, punto.y - (y - 50)) <= 95; });
    if (!sobre) return;
    if (sobre === "ulu") { if (!ulu.despierto && !ulu.enRama) ulu.despertar(); }
    else if (dormidos) { cuidados.reaccionar(sobre, { pose: "dormir", ahoraNo: true }); sonar("nada"); if (cosa === "miel") osos.retirarTarrito(); return; }
    darA(sobre, cosa);
  };

  useEffect(() => {
    if (!arrastre) return;
    const { cosa } = arrastre;
    const mover = (event: PointerEvent) => {
      setArrastre((actual) => actual && { ...actual, x: event.clientX, y: event.clientY });
      rastroRef.current = [...rastroRef.current.slice(-5), { x: event.clientX, y: event.clientY, t: instante() }];
      if (cosa === "linterna") alumbrarCon(event.clientX, event.clientY);
      else if (cosa === "pluma" && escenario.current!.vista === "copas" && ulu.hay) moverPluma(escenario.current!.enEscena(event.clientX, event.clientY));
    };
    const soltar = (event: PointerEvent) => {
      setArrastre(null);
      setGiroUlu(0);
      if (cosa === "linterna") { linterna.apagar(); return; }
      const caja = visorRef.current?.getBoundingClientRect();
      if (!caja || event.clientX < caja.left || event.clientX > caja.right || event.clientY < caja.top || event.clientY > caja.bottom) return;
      const punto = escenario.current!.enEscena(event.clientX, event.clientY);
      if (cosa === "palo") cachorros.lanzarPalo(punto);
      else if (cosa === "pelota") cachorros.lanzarPelota(punto, impulso());
      else if (cosa === "aro") ciervos.soltarAro(punto);
      else if (cosa === "corona") ciervos.soltarCorona(punto);
      else if (cosa !== "pluma") soltarSobreAlguien(cosa, punto);
    };
    window.addEventListener("pointermove", mover);
    window.addEventListener("pointerup", soltar);
    window.addEventListener("pointercancel", soltar);
    return () => {
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerup", soltar);
      window.removeEventListener("pointercancel", soltar);
    };
  });

  const coger = (cosa: Cogido, event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return;
    onToque();
    if (esComida(cosa) && cesta[cosa] <= 0) { onFalta(cosa); return; }
    event.preventDefault();
    const { cerrarMenu, cortar } = escenario.current!;
    cerrarMenu();
    cortar();
    setLinternaFija(false);
    rastroRef.current = [];
    if (cosa === "pluma") vueltaRef.current = { angulo: 0, total: 0 };
    setArrastre({ cosa, x: event.clientX, y: event.clientY });
  };
  /** Con el teclado, la comida va al que tiene hambre (o al primero); el palo y la pluma juegan. */
  const usarConTeclado = (cosa: Cogido, event: ReactMouseEvent<HTMLButtonElement>) => {
    if (event.detail !== 0) return;
    const { bosque, camara } = escenario.current!;
    const medio = camara.x + camara.ancho / 2;
    if (cosa === "linterna") {
      if (linternaFija) linterna.apagar();
      else linterna.alumbrar({ x: medio, y: 430 });
      setLinternaFija(!linternaFija);
    } else if (cosa === "pelota") cachorros.lanzarPelota({ x: medio, y: 470 }, { vx: 0, vy: 0 });
    else if (cosa === "palo") cachorros.lanzarPalo({ x: ESCENA_BOSQUE.palo.x, y: ESCENA_BOSQUE.palo.y });
    else if (cosa === "aro") ciervos.soltarAro({ x: ESCENA_BOSQUE.roble, y: 515 });
    else if (cosa === "corona") ciervos.coronarAlPrimero();
    else if (cosa === "pluma") { if (ulu.hay && ulu.despierto) jugarConPluma(); }
    else {
      const conHambre = alcance.teclado.find((id) => estadoDe(animalesDe(bosque)[id]!.necesidades.comer) !== "bien") ?? alcance.teclado[0];
      if (conHambre) darA(conHambre, cosa);
    }
  };
  const dejar = () => setArrastre(null);
  const apagarFija = () => { setLinternaFija(false); linterna.apagar(); };
  return { arrastre, linternaFija, giroUlu, coger, usarConTeclado, dejar, apagarFija };
}
