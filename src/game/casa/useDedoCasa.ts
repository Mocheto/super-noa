/**
 * El dedo en la casa: llevar un objeto de la bandeja (por toda la pantalla, aunque salga de la escena), coger a un
 * gatito moviendo el dedo sobre él (o abrir su menú si se levanta sin moverlo), llevar a un hámster escapado, deslizar la
 * habitación y tocar. Aquí van los gestos; lo que pasa al tocar o soltar (qué se toca, dónde cae) lo decide la casa con
 * `queSeToca` y `dondeSeSuelta` de `casaInteraccion.ts`.
 */
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import type { Comida } from "./casaComida";
import type { ComidaConejo } from "./casaMadrigueraMejoras";
import { aEscena, MOVER_PARA_COGER, type Herramienta } from "./casaInteraccion";
import type { FriendFood } from "../progreso/friends";
import type { Especial } from "../progreso/puesto";
import { useAutodeslizar } from "./useVistaCasa";

type Punto = { x: number; y: number };
type EnPantalla = { clienteX: number; clienteY: number };

/** Lo que se lleva de la bandeja con el dedo, y dónde va (en la escena). */
export type Arrastre = {
  herramienta: Herramienta | "mantita" | "regadera" | "plato" | "pluma" | "zanahoria" | "especial";
  /** Con la comida de los conejos: la elegida en su abanico. */
  comidaConejo?: ComidaConejo;
  /** Con el plato: la comida de los amigos elegida. */
  comidaAmigo?: FriendFood;
  x: number;
  y: number;
  /** Con el cuenco: la comida elegida en el abanico. */
  comida?: Comida;
  /** De la cesta del puesto de manzanas: la comida especial elegida. */
  especial?: Especial;
};
/** Gatito cogido con el dedo: cuelga del dedo (`x`, `y` en la escena) hasta que se suelta. */
export type Cogido = { indice: number; x: number; y: number };
/** Cuánto por debajo del dedo quedan los pies del gatito cogido. */
export const COGIDO_PIES = 130;

/** Lo que lleva el dedo ahora: un objeto, un gatito (o a punto de cogerlo) o un hámster. */
export function useEstadoDedo() {
  const [arrastre, setArrastre] = useState<Arrastre | null>(null);
  const [cogido, setCogido] = useState<Cogido | null>(null);
  const cogidoRef = useRef<Cogido | null>(null);
  /** Dedo apoyado en un gatito: si se mueve, lo coge; si se levanta sin moverse, abre su menú. */
  const pendienteRef = useRef<(EnPantalla & { indice: number }) | null>(null);
  /** Dónde está en pantalla el dedo que lleva a un gatito. */
  const dedoCogidoRef = useRef<EnPantalla | null>(null);
  /** Dónde está en pantalla el dedo que lleva a un hámster escapado. */
  const llevaHamsterRef = useRef<EnPantalla | null>(null);
  const [llevaHamster, setLlevaHamster] = useState(false);
  /** Pone al gatito en el dedo (o lo mueve, o lo suelta con `null`): la referencia va al momento, para que soltar enseguida no se pierda. */
  const llevar = (nuevo: Cogido | null) => {
    cogidoRef.current = nuevo;
    setCogido(nuevo);
  };
  return { arrastre, setArrastre, cogido, cogidoRef, llevar, pendienteRef, dedoCogidoRef, llevaHamster, setLlevaHamster, llevaHamsterRef };
}
type EstadoDedo = ReturnType<typeof useEstadoDedo>;

export function useDedoCasa({
  estado, activo, bajoTierra, decorando, enJardin, enEscena, autoEn, autoRef, desliz, visorRef, escenaRef, setVista, anchoVisible, vistaMin,
  cogerHamster, moverHamster, soltarHamster, gatitoEn, alTocar, abrirMenu, soltarGatito, alCogerObjeto, alArrastrarObjeto, alSoltarObjeto,
}: {
  estado: EstadoDedo;
  /** La casa está a la vista (no en la llegada). */
  activo: boolean;
  bajoTierra: boolean;
  decorando: boolean;
  enJardin: boolean;
  enEscena: (event: { clientX: number; clientY: number }) => Punto | null;
  autoEn: (clienteX: number) => void;
  autoRef: { current: -1 | 0 | 1 };
  desliz: { empezar: (clienteX: number, punto: Punto) => void; mover: (clienteX: number) => void; acabar: () => Punto | null | undefined };
  visorRef: RefObject<HTMLElement | null>;
  escenaRef: RefObject<HTMLElement | null>;
  setVista: (cambio: (actual: number | null) => number | null) => void;
  anchoVisible: number;
  vistaMin: number;
  /** Coge al hámster escapado bajo el dedo, si hay. */
  cogerHamster: (punto: Punto) => boolean;
  moverHamster: (punto: Punto) => void;
  soltarHamster: () => void;
  /** El gatito (por su índice) que recibe el dedo en `punto`, o -1 si lo recibe otra cosa o nada. */
  gatitoEn: (punto: Punto, momento: number) => number;
  /** Un toque sin mover el dedo (o `null` si se ha deslizado la habitación). */
  alTocar: (toque: Punto | null | undefined, momento: number) => void;
  abrirMenu: (indice: number) => void;
  soltarGatito: (suelto: Cogido, momento: number) => void;
  alCogerObjeto: () => void;
  alArrastrarObjeto: (arrastre: Arrastre, punto: Punto, momento: number) => void;
  alSoltarObjeto: (arrastre: Arrastre, punto: Punto, momento: number) => void;
}) {
  const { arrastre, setArrastre, cogido, cogidoRef, llevar, pendienteRef, dedoCogidoRef, llevaHamster, setLlevaHamster, llevaHamsterRef } = estado;

  // Con un objeto cerca del borde de la vista, la habitación se desliza sola hacia ese lado.
  useAutodeslizar({ activo: arrastre !== null || llevaHamster || cogido !== null, autoRef, setVista, anchoVisible, vistaMin, enJardin, alDeslizar: () => {
    const caja = escenaRef.current?.getBoundingClientRect();
    if (!caja) return;
    // Con un hámster en el dedo quieto en el borde, sigue bajo el dedo mientras la habitación se desliza.
    const conHamster = llevaHamsterRef.current;
    if (conHamster) moverHamster(aEscena(conHamster.clienteX, conHamster.clienteY, caja));
    // Y lo mismo con un gatito cogido, para poder llevarlo hasta el mueble de la pecera o el armario.
    const conGatito = dedoCogidoRef.current;
    if (conGatito && cogidoRef.current) llevar({ ...cogidoRef.current, ...aEscena(conGatito.clienteX, conGatito.clienteY, caja) });
  } });

  // Arrastrar un objeto de la bandeja: se sigue al dedo por toda la pantalla, aunque salga de la escena.
  useEffect(() => {
    if (!arrastre) return;
    const mover = (event: PointerEvent) => {
      autoEn(event.clientX);
      const punto = enEscena(event);
      if (!punto) return;
      setArrastre((actual) => actual && { ...actual, ...punto });
      alArrastrarObjeto(arrastre, punto, event.timeStamp);
    };
    const soltar = (event: PointerEvent) => {
      const punto = enEscena(event);
      const caja = visorRef.current?.getBoundingClientRect();
      const dentro = Boolean(caja && event.clientX >= caja.left && event.clientX <= caja.right && event.clientY >= caja.top && event.clientY <= caja.bottom);
      autoRef.current = 0;
      setArrastre(null);
      if (punto && dentro) alSoltarObjeto(arrastre, punto, event.timeStamp);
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

  /** Coger un objeto de la bandeja (con la comida elegida en su abanico, si la hay). */
  const cogerObjeto = (herramienta: Arrastre["herramienta"], comida?: Comida, comidaAmigo?: FriendFood, comidaConejo?: ComidaConejo, especial?: Especial) => (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!activo || event.button !== 0) return;
    event.preventDefault();
    const punto = enEscena(event) ?? { x: 0, y: 0 };
    alCogerObjeto();
    setArrastre({ herramienta, ...punto, ...(comida ? { comida } : {}), ...(comidaAmigo ? { comidaAmigo } : {}), ...(comidaConejo ? { comidaConejo } : {}), ...(especial ? { especial } : {}) });
  };

  // Con el dedo y sin objeto: sobre un gatito, tocar (menú) o mover (coger); fuera de los gatitos, deslizar la habitación.
  const capturar = (event: ReactPointerEvent<HTMLDivElement>) => {
    try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* sin captura, el dedo sigue funcionando dentro de la escena */ }
  };
  const empezarDedo = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!activo || arrastre || event.button !== 0) return;
    const punto = enEscena(event);
    if (!punto) return;
    // Bajo tierra no se desliza: solo se toca.
    if (bajoTierra) {
      desliz.empezar(event.clientX, punto);
      return;
    }
    // Un hámster escapado se coge al momento, antes que nada.
    if (!decorando && cogerHamster(punto)) {
      capturar(event);
      llevaHamsterRef.current = { clienteX: event.clientX, clienteY: event.clientY };
      setLlevaHamster(true);
      return;
    }
    // Decorando, el dedo no toca a los gatitos: desliza la habitación o, si no se mueve, elige el mueble.
    const indice = decorando ? -1 : gatitoEn(punto, event.timeStamp);
    capturar(event);
    if (indice === -1) {
      desliz.empezar(event.clientX, punto);
      return;
    }
    pendienteRef.current = { clienteX: event.clientX, clienteY: event.clientY, indice };
  };
  const moverDedo = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (arrastre) return;
    if (llevaHamsterRef.current) {
      llevaHamsterRef.current = { clienteX: event.clientX, clienteY: event.clientY };
      autoEn(event.clientX);
      const punto = enEscena(event);
      if (punto) moverHamster(punto);
      return;
    }
    const enBrazos = cogidoRef.current;
    if (enBrazos) {
      autoEn(event.clientX);
      dedoCogidoRef.current = { clienteX: event.clientX, clienteY: event.clientY };
      const punto = enEscena(event);
      if (punto) llevar({ ...enBrazos, ...punto });
      return;
    }
    const pendiente = pendienteRef.current;
    if (pendiente) {
      if (Math.hypot(event.clientX - pendiente.clienteX, event.clientY - pendiente.clienteY) < MOVER_PARA_COGER) return;
      const punto = enEscena(event);
      if (!punto) return;
      pendienteRef.current = null;
      llevar({ indice: pendiente.indice, ...punto });
      return;
    }
    desliz.mover(event.clientX);
  };
  const acabarDedo = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (llevaHamsterRef.current) {
      llevaHamsterRef.current = null;
      autoRef.current = 0;
      setLlevaHamster(false);
      soltarHamster();
      return;
    }
    alTocar(desliz.acabar(), event.timeStamp);
    // Un toque sin mover abre el menú del gatito, si está despierto (y no si el sistema cancela el toque).
    const tocadoGatito = pendienteRef.current;
    pendienteRef.current = null;
    if (tocadoGatito && event.type === "pointerup") abrirMenu(tocadoGatito.indice);
    const suelto = cogidoRef.current;
    if (suelto) {
      autoRef.current = 0;
      dedoCogidoRef.current = null;
      llevar(null);
      soltarGatito(suelto, event.timeStamp);
    }
  };

  return { cogerObjeto, empezarDedo, moverDedo, acabarDedo };
}
