import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { getStickerSprite } from "../progreso/stickers";
import type { SoundKind } from "../partida/GameCanvas";
import { LienzoTaller } from "./LienzoTaller";
import { empezarSala, PASO, pasoSala, type EstadoSala, type Mandos, type SucesoSala } from "./taller";
import type { TrajeId } from "../progreso/trajes";
import type { GameSnapshot, Level } from "../comun/types";
import { t } from "../../textos";
import { BotonControl } from "../../textos/Texto";

type Props = {
  level: Level;
  traje: TrajeId;
  hud?: ReactNode;
  running: boolean;
  reduceMotion: boolean;
  onComplete: (final: GameSnapshot) => void;
  onBossEncounter: (final: GameSnapshot) => void;
  onSnapshot: (snapshot: GameSnapshot) => void;
  onAppleCollected?: (count: number) => void;
  playSound: (kind: SoundKind) => void;
};

/** Lo que tarda en oscurecerse la sala al salir por la puerta, y en aclararse la siguiente. */
const SEGUNDOS_TELON = .7;
const SONIDOS: Partial<Record<SucesoSala, SoundKind>> = {
  salto: "jump", forma: "cat", luz: "block", abre: "checkpoint", pompas: "cat", polen: "apple", fuego: "yarn", derrite: "stomp", hielo: "block", caida: "hurt", manzana: "apple", pegatina: "sticker", sale: "goal",
};
const BRILLAN: ReadonlySet<SucesoSala> = new Set(["forma", "luz", "abre", "pegatina"]);

type Partida = { indice: number; noa: EstadoSala; manzanas: number; pegatinas: string[]; saliendo: number | null; entrando: number; acabada: boolean };

/** Una pantalla del Taller de las Pociones: sus salas, una detrás de otra. Aquí no se pierden vidas. */
export function TallerGame({ level, traje, hud, running, reduceMotion, onComplete, onBossEncounter, onSnapshot, onAppleCollected, playSound }: Props) {
  const [salas] = useState(() => level.salasTaller ?? []);
  const partidaRef = useRef<Partida>({ indice: 0, noa: empezarSala(salas[0]), manzanas: 0, pegatinas: [], saliendo: null, entrando: 0, acabada: false });
  const avisoRef = useRef<HTMLParagraphElement>(null);
  const foto = (): GameSnapshot => {
    const { indice, manzanas, pegatinas } = partidaRef.current;
    return { apples: manzanas, stickers: [...pegatinas], power: "normal", checkpoint: indice, paused: false };
  };
  const decir = (texto: string) => { if (avisoRef.current) avisoRef.current.textContent = texto; };

  // El HUD empieza en la primera sala aunque la pantalla anterior acabara en otra.
  const alMontar = useRef(() => onSnapshot(foto()));
  useEffect(() => alMontar.current(), []);

  const cambiarDeSala = (partida: Partida) => {
    if (partida.indice + 1 < salas.length) {
      partida.indice += 1; partida.noa = empezarSala(salas[partida.indice]); partida.saliendo = null; partida.entrando = SEGUNDOS_TELON;
      onSnapshot(foto());
      return;
    }
    partida.acabada = true;
    if (level.boss) onBossEncounter(foto()); else onComplete(foto());
  };

  const paso = (mandos: Mandos): boolean => {
    const partida = partidaRef.current;
    if (partida.acabada) return false;
    partida.entrando = Math.max(0, partida.entrando - PASO);
    if (partida.saliendo !== null) {
      partida.saliendo -= PASO;
      if (partida.saliendo <= 0) cambiarDeSala(partida);
      return false;
    }
    const sucesos = pasoSala(salas[partida.indice], partida.noa, mandos);
    for (const suceso of sucesos) {
      const sonido = SONIDOS[suceso];
      if (sonido) playSound(sonido);
      if (suceso === "forma" && partida.noa.forma !== "noa") decir(t(`partida.taller.${partida.noa.forma}.oculto`));
      if (suceso === "abre") decir(t("partida.taller.puerta.oculto"));
      if (suceso === "manzana") { partida.manzanas += 1; onAppleCollected?.(1); }
      if (suceso === "pegatina") partida.pegatinas = [...new Set([...partida.pegatinas, ...partida.noa.recogidos.filter((id) => id.startsWith("sticker-"))])];
      if (suceso === "manzana" || suceso === "pegatina") onSnapshot(foto());
      if (suceso === "sale") partida.saliendo = SEGUNDOS_TELON;
    }
    return sucesos.some((suceso) => BRILLAN.has(suceso));
  };

  const reiniciar = () => {
    const partida = partidaRef.current;
    if (partida.saliendo !== null || partida.acabada) return;
    // Lo recogido no se pierde ni sale otra vez.
    partida.noa = empezarSala(salas[partida.indice], partida.noa.recogidos);
    playSound("checkpoint");
    decir(t("partida.avisos.salaReinicio.oculto"));
  };

  // La R del teclado, como en las demás salas.
  const teclaRef = useRef(reiniciar);
  useEffect(() => { teclaRef.current = reiniciar; });
  useEffect(() => {
    if (!running) return;
    const pulsar = (event: KeyboardEvent) => { if (event.code === "KeyR" && !event.repeat) teclaRef.current(); };
    window.addEventListener("keydown", pulsar);
    return () => window.removeEventListener("keydown", pulsar);
  }, [running]);

  const escena = useCallback(() => {
    const { indice, noa, saliendo, entrando, acabada } = partidaRef.current;
    return { sala: salas[indice], noa, telon: acabada ? 1 : saliendo !== null ? 1 - saliendo / SEGUNDOS_TELON : entrando / SEGUNDOS_TELON };
  }, [salas]);

  const pegatina = getStickerSprite(level.items.find((item) => item.kind === "sticker")?.id ?? "");
  return <LienzoTaller running={running} escena={escena} onPaso={paso} traje={traje} reduceMotion={reduceMotion} pegatina={pegatina} hud={hud}
    etiqueta={t("partida.lienzo.pantalla.oculto", { id: level.id, titulo: level.title })}>
    <p className="sr-only" ref={avisoRef} aria-live="polite" aria-atomic="true" />
    <BotonControl className="hud-pausa room-restart" pictograma="otra-vez" etiqueta="partida.lienzo.empezarSala.oculto" disabled={!running} onClick={(event) => { event.currentTarget.blur(); reiniciar(); }} />
  </LienzoTaller>;
}
