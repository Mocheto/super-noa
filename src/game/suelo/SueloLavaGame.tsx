import "../../textos/zonas/minijuegos.suelo";
import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { getImage } from "../comun/assets";
import { firstConnectedGamepad, readGameplayPad } from "../comun/gamepad";
import type { GameSnapshot, Level } from "../comun/types";
import { Emblema } from "../interfaz/Emblema";
import type { SoundKind } from "../partida/GameCanvas";
import { marcoMundo } from "../partida/marcoMundo";
import { sinGestosTactiles } from "../comun/sinGestos";
import { variablesTactiles } from "../partida/TouchControls";
import { LAMINAS_TALLER } from "../taller/tallerArte";
import { azulesDe, empezarSuelo, PASO, pasoSuelo, type Direccion, type EstadoSuelo, type SucesoSuelo } from "./suelo";
import { enLaSala, haciaElDedo, pintarSuelo, vistaSuelo, type ArteSuelo, type Vista } from "./sueloPintura";
import { t } from "../../textos";
import { Texto } from "../../textos/Texto";
import "./suelo.css";

type Props = {
  level: Level;
  hud?: ReactNode;
  running: boolean;
  reduceMotion: boolean;
  onLoseLife: () => void;
  onComplete: (final: GameSnapshot) => void;
  onSnapshot: (snapshot: GameSnapshot) => void;
  onAppleCollected?: (count: number) => void;
  playSound: (kind: SoundKind) => void;
};

const TELON = .5;
/** En desarrollo, `?prueba=D-4&sala=3` empieza en ese suelo. */
const devSala = import.meta.env.DEV ? Math.max(0, Number(new URLSearchParams(window.location.search).get("sala") ?? 1) - 1) : 0;
const SONIDOS: Record<SucesoSuelo, SoundKind> = { salto: "jump", azul: "checkpoint", guindilla: "apple", quema: "hurt", ceniza: "block", despejado: "goal", sale: "sticker" };
const TECLAS: Record<string, Direccion> = { ArrowUp: "arriba", KeyW: "arriba", ArrowDown: "abajo", KeyS: "abajo", ArrowLeft: "izquierda", KeyA: "izquierda", ArrowRight: "derecha", KeyD: "derecha" };
const BOTONES: readonly Direccion[] = ["arriba", "izquierda", "derecha", "abajo"];
const ROTULOS = {
  arriba: ["minijuegos.suelo.mando.arriba.rotulo", "minijuegos.suelo.mando.arriba.oculto"], abajo: ["minijuegos.suelo.mando.abajo.rotulo", "minijuegos.suelo.mando.abajo.oculto"],
  izquierda: ["minijuegos.suelo.mando.izquierda.rotulo", "minijuegos.suelo.mando.izquierda.oculto"], derecha: ["minijuegos.suelo.mando.derecha.rotulo", "minijuegos.suelo.mando.derecha.oculto"],
} as const;

const TRUCOS = {
  azul: "minijuegos.suelo.truco.azul.rotulo", tiembla: "minijuegos.suelo.truco.tiembla.rotulo", ola: "minijuegos.suelo.truco.ola.rotulo",
  hunde: "minijuegos.suelo.truco.hunde.rotulo", recuerda: "minijuegos.suelo.truco.recuerda.rotulo", todo: "minijuegos.suelo.truco.todo.rotulo",
} as const;

type Partida = { indice: number; s: EstadoSuelo; guindillas: number; protegida: boolean; entrando: number; acabada: boolean };

/** Una pantalla de «El suelo es lava»: sus suelos, uno detrás de otro. Se anda con las flechas, el mando o poniendo el dedo donde se quiere ir. */
export function SueloLavaGame({ level, hud, running, reduceMotion, onLoseLife, onComplete, onSnapshot, onAppleCollected, playSound }: Props) {
  const [salas] = useState(() => level.suelo ?? []);
  const partidaRef = useRef<Partida>({ indice: devSala, s: empezarSuelo(salas[devSala]), guindillas: 0, protegida: false, entrando: TELON, acabada: false });
  const lienzoRef = useRef<HTMLCanvasElement>(null), vistaRef = useRef<Vista | null>(null);
  const avisoRef = useRef<HTMLParagraphElement>(null);
  // Lo último que se ha pulsado manda; `cola` guarda un toque más corto que un salto.
  const mandosRef = useRef<{ pulsadas: Direccion[]; cola: Direccion | null; dedo: { id: number; x: number; y: number } | null; toque: boolean }>({ pulsadas: [], cola: null, dedo: null, toque: false });
  const [empezada, setEmpezada] = useState(false);
  const [salaDelRotulo, setSalaDelRotulo] = useState(devSala);

  const foto = (): GameSnapshot => {
    const { indice, guindillas, protegida } = partidaRef.current;
    return { apples: guindillas, stickers: [], power: protegida ? "apple" : "normal", checkpoint: indice, paused: false };
  };
  const decir = (texto: string) => { if (avisoRef.current) avisoRef.current.textContent = texto; };
  const alMontar = useRef(() => onSnapshot(foto()));
  useEffect(() => alMontar.current(), []);

  const suceder = (suceso: SucesoSuelo) => {
    const partida = partidaRef.current, sala = salas[partida.indice];
    playSound(SONIDOS[suceso]);
    if (suceso === "azul") decir(t("minijuegos.suelo.azules.oculto", { n: partida.s.azules.length, total: azulesDe(sala).length }));
    if (suceso === "ceniza") decir(t("minijuegos.suelo.ceniza.oculto"));
    if (suceso === "guindilla") { partida.guindillas += 1; partida.protegida = true; onAppleCollected?.(1); onSnapshot(foto()); }
    if (suceso === "quema") {
      decir(t("minijuegos.suelo.quema.oculto"));
      // Como en el resto del juego, la guindilla protege una vez.
      if (partida.protegida) { partida.protegida = false; onSnapshot(foto()); } else onLoseLife();
    }
    if (suceso === "sale") {
      if (partida.indice + 1 < salas.length) { partida.indice += 1; setSalaDelRotulo(partida.indice); partida.s = empezarSuelo(salas[partida.indice]); partida.entrando = TELON; mandosRef.current.cola = null; onSnapshot(foto()); }
      else { partida.acabada = true; onComplete(foto()); }
    }
  };

  const paso = () => {
    const partida = partidaRef.current, mandos = mandosRef.current, sala = salas[partida.indice], vista = vistaRef.current;
    if (partida.acabada || !vista) return;
    if (partida.entrando > 0) { partida.entrando -= PASO; return; }
    const mando = readGameplayPad(firstConnectedGamepad()), pad = firstConnectedGamepad();
    const delMando: Direccion | null = mando.left ? "izquierda" : mando.right ? "derecha" : mando.up ? "arriba" : pad && (pad.buttons[13]?.pressed || pad.axes[1] > .55) ? "abajo" : null;
    const quieta = !partida.s.vuelo, pulsa = mandos.pulsadas.at(-1) ?? (quieta ? mandos.cola : null) ?? delMando;
    let hacia = pulsa && enLaSala(vista, pulsa);
    if (!hacia && quieta && mandos.dedo) {
      hacia = haciaElDedo(sala, vista, partida.s, mandos.dedo.x, mandos.dedo.y);
      if (!mandos.toque) mandos.dedo = null;
    }
    if (quieta) mandos.cola = null;
    if (hacia && quieta) {
      const lado = vista.tumbada ? { arriba: 1, abajo: -1, izquierda: 0, derecha: 0 }[hacia] : { derecha: 1, izquierda: -1, arriba: 0, abajo: 0 }[hacia];
      if (lado) partida.s.mira = lado as 1 | -1;
    }
    for (const suceso of pasoSuelo(sala, partida.s, hacia)) { if (suceso === "salto") setEmpezada(true); suceder(suceso); }
  };

  const reiniciarMandos = () => { mandosRef.current = { pulsadas: [], cola: null, dedo: null, toque: false }; };
  const vivo = useRef({ paso, running, reduceMotion, empezada });
  useEffect(() => { vivo.current = { paso, running, reduceMotion, empezada }; });
  useEffect(() => { if (running) lienzoRef.current?.focus({ preventScroll: true }); else reiniciarMandos(); }, [running]);

  const pulsar = useCallback((hacia: Direccion) => {
    const mandos = mandosRef.current;
    if (mandos.pulsadas.includes(hacia)) return;
    mandos.pulsadas.push(hacia); mandos.cola = hacia;
  }, []);
  const soltar = useCallback((hacia: Direccion) => { mandosRef.current.pulsadas = mandosRef.current.pulsadas.filter((otra) => otra !== hacia); }, []);

  useEffect(() => {
    if (!running) return;
    const baja = (event: KeyboardEvent) => {
      const hacia = TECLAS[event.code];
      if (!hacia || event.defaultPrevented || (event.target instanceof Element && event.target.closest("dialog, [role='dialog'], input"))) return;
      event.preventDefault();
      if (!event.repeat) pulsar(hacia);
    };
    const sube = (event: KeyboardEvent) => { const hacia = TECLAS[event.code]; if (hacia) soltar(hacia); };
    window.addEventListener("keydown", baja); window.addEventListener("keyup", sube); window.addEventListener("blur", reiniciarMandos);
    return () => { window.removeEventListener("keydown", baja); window.removeEventListener("keyup", sube); window.removeEventListener("blur", reiniciarMandos); };
  }, [running, pulsar, soltar]);

  useEffect(() => {
    const lienzo = lienzoRef.current, contexto = lienzo?.getContext("2d");
    if (!lienzo || !contexto) return;
    const arte: ArteSuelo = { noa: getImage(LAMINAS_TALLER.dragona), fondo: getImage("./assets/worlds/lava-fondo-v1.webp") };
    let cuadro = 0, antes = 0, resto = 0, parados = 0;
    const pintar = (ahora: number) => {
      cuadro = requestAnimationFrame(pintar);
      const { clientWidth, clientHeight } = lienzo, { running: corre, reduceMotion: quieto } = vivo.current;
      if (!clientWidth || !clientHeight) return;
      const densidad = Math.min(2, window.devicePixelRatio || 1), w = Math.round(clientWidth * densidad), h = Math.round(clientHeight * densidad);
      if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; parados = 0; }
      // Parado no cambia nada: se pinta un rato, por si faltan láminas, y se deja.
      parados = corre ? 0 : parados + 1;
      if (parados > 180) return;
      vistaRef.current = vistaSuelo(salas[partidaRef.current.indice], clientWidth, clientHeight);
      if (corre) {
        resto += antes ? Math.min(.1, (ahora - antes) / 1000) : 0; antes = ahora;
        while (resto >= PASO) { resto -= PASO; vivo.current.paso(); }
      } else { antes = 0; resto = 0; }
      const { indice, s, entrando, acabada } = partidaRef.current, sala = salas[indice], vista = vistaSuelo(sala, clientWidth, clientHeight);
      contexto.setTransform(w / clientWidth, 0, 0, h / clientHeight, 0, 0);
      pintarSuelo(contexto, sala, s, vista, arte, vivo.current.empezada || entrando > 0 ? null : vista.tumbada ? "derecha" : "arriba", quieto);
      const telon = acabada ? 0 : Math.max(0, entrando / TELON, s.despejado === null || indice + 1 >= salas.length ? 0 : (s.t - s.despejado - 1.35) / .35);
      if (telon) { contexto.fillStyle = `rgba(47, 29, 51, ${Math.min(1, telon)})`; contexto.fillRect(0, 0, clientWidth, clientHeight); }
    };
    cuadro = requestAnimationFrame(pintar);
    return () => cancelAnimationFrame(cuadro);
  }, [salas]);

  const conDedo = (event: PointerEvent<HTMLCanvasElement>, baja: boolean) => {
    const mandos = mandosRef.current;
    if (!running || (baja ? mandos.toque : !mandos.toque || mandos.dedo?.id !== event.pointerId)) return;
    const { left, top } = event.currentTarget.getBoundingClientRect();
    if (baja) { event.preventDefault(); try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* Sin captura, se sigue dentro del lienzo. */ } }
    mandos.dedo = { id: event.pointerId, x: event.clientX - left, y: event.clientY - top };
    mandos.toque = true;
  };
  // Al levantar el dedo, un toque corto aún cuenta hasta el siguiente paso.
  const sinDedo = (event: PointerEvent<HTMLCanvasElement>) => {
    const mandos = mandosRef.current;
    if (mandos.dedo?.id !== event.pointerId) return;
    mandos.toque = false;
    if (partidaRef.current.s.vuelo) mandos.dedo = null;
  };

  return <div className="game-frame" style={marcoMundo(level)}>
    <span className="marco-emblema" aria-hidden="true"><Emblema world={level.world} /></span>
    <div className="game-stage">
      <div className="suelo-vista" ref={sinGestosTactiles}><canvas ref={lienzoRef} tabIndex={0} aria-label={t("partida.lienzo.pantalla.oculto", { id: level.id, titulo: level.title })}
        onPointerDown={(event) => conDedo(event, true)} onPointerMove={(event) => conDedo(event, false)} onPointerUp={sinDedo} onPointerCancel={sinDedo} onLostPointerCapture={sinDedo} onContextMenu={(event) => event.preventDefault()} /></div>
      {hud}
      <p key={salaDelRotulo} className="suelo-rotulo texto-noa" style={{ animationPlayState: running ? "running" : "paused" }}><Texto clave={TRUCOS[salas[salaDelRotulo].truco]} /></p>
      <p className="sr-only" ref={avisoRef} aria-live="polite" aria-atomic="true" />
    </div>
    <div ref={sinGestosTactiles} className="touch-controls suelo-mandos" style={variablesTactiles} aria-label={t("partida.controles.grupo.oculto")}>
      <div className="touch-group suelo-cruz">{BOTONES.map((hacia) => <button key={hacia} type="button" className={`touch-button es-${hacia}`} aria-label={t(ROTULOS[hacia][1])}
        onPointerDown={(event) => { event.preventDefault(); try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* Algunos móviles no dejan capturar dos botones a la vez. */ } pulsar(hacia); }}
        onPointerUp={() => soltar(hacia)} onPointerCancel={() => soltar(hacia)} onLostPointerCapture={() => soltar(hacia)} onContextMenu={(event) => event.preventDefault()}><Texto clave={ROTULOS[hacia][0]} /></button>)}</div>
    </div>
  </div>;
}
