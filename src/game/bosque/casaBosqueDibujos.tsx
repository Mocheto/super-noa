import { useEffect, useRef, type CSSProperties } from "react";
import { type ComidaBosque, type IdAnimalBosque, type Nido } from "./casaBosque.ts";
import { cargarArteBosque, pintarAdornoNido, pintarAnimalBosque, pintarAnimalito, pintarLinternaSola, pintarCoronaSola, pintarPelotaSola, pintarAroSolo, pintarTarrito, pintarTroncoSolo, pintarNido, pintarObjeto, type Cosa } from "./casaBosqueArte.ts";
import type { AnimalitoBosque } from "../casa/casaProgreso.ts";

/** Un dibujo pequeño pintado en su lienzo (bandeja, bocadillos, fichas), con las mismas láminas que la escena. */
export function Lienzo({ ancho, alto, pintar, clave, className, style }: {
  ancho: number; alto: number; pintar: (g: CanvasRenderingContext2D) => void;
  /** Cambia cuando cambia lo que se pinta. */
  clave: string; className?: string; style?: CSSProperties;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current?.getContext("2d");
    if (!g) return;
    let vivo = true;
    const dibujar = () => {
      if (!vivo) return;
      g.clearRect(0, 0, ancho, alto);
      pintar(g);
    };
    dibujar();
    // Si las imágenes aún no estaban, se vuelve a pintar cuando llegan.
    void cargarArteBosque().then(dibujar);
    return () => { vivo = false; };
  }, [clave]); // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={ref} width={ancho} height={alto} className={className} style={style} aria-hidden="true" />;
}

const IconoObjeto = ({ cosa, lado, apagada = false }: { cosa: Cosa; lado: number; apagada?: boolean }) =>
  <Lienzo clave={`${cosa}-${lado}`} ancho={lado} alto={lado} className={apagada ? "bosque-apagada" : undefined}
    pintar={(g) => pintarObjeto(g, cosa, lado / 2, lado * 0.4 + lado * 0.1, lado)} />;

export const IconoComida = ({ comida, lado = 48, apagada = false }: { comida: ComidaBosque; lado?: number; apagada?: boolean }) =>
  <IconoObjeto cosa={comida} lado={lado} apagada={apagada} />;
export const IconoPalo = ({ lado = 48 }: { lado?: number }) => <IconoObjeto cosa="palo" lado={lado} />;
export const IconoPluma = ({ lado = 48 }: { lado?: number }) => <IconoObjeto cosa="pluma" lado={lado} />;

export const IconoCorona = ({ lado = 48 }: { lado?: number }) =>
  <Lienzo clave={`corona-${lado}`} ancho={lado} alto={lado} pintar={(g) => pintarCoronaSola(g, lado)} />;

export const RetratoAnimal = ({ id, lado = 80, despierto = true }: { id: IdAnimalBosque; lado?: number; despierto?: boolean }) =>
  <Lienzo clave={`${id}-${lado}-${despierto}`} ancho={lado} alto={lado} pintar={(g) => {
    const buho = id === "ulu";
    // Los ciervos y la osa son más altos: su celda del retrato es mayor.
    const alto = id === "castana" || id === "mora";
    const caja = alto ? 190 : 160;
    g.save();
    g.scale(lado / caja, lado / caja);
    pintarAnimalBosque(g, { id, x: caja / 2, y: buho ? 150 : alto ? 176 : 140, pose: "sentado", mira: -1, despierto }, 0);
    g.restore();
  }} />;

export const IconoNido = ({ nido, parte, lado = 56 }: { nido: Nido; parte: "lecho" | "adorno"; lado?: number }) =>
  <Lienzo clave={`${parte}-${nido[parte]}-${lado}`} ancho={lado} alto={lado} pintar={(g) => {
    g.save();
    if (parte === "lecho") { g.scale(lado / 232, lado / 232); pintarNido(g, 116, 96, nido); }
    // La guirnalda es fina: se enseña su trozo del medio, más grande.
    else { g.scale(lado / 124, lado / 124); pintarAdornoNido(g, 62, 10, nido); }
    g.restore();
  }} />;

export const IconoLinterna = ({ lado = 48 }: { lado?: number }) =>
  <Lienzo clave={`linterna-${lado}`} ancho={lado} alto={lado} pintar={(g) => pintarLinternaSola(g, lado)} />;

/** Un animalito de la colección de la linterna. */
export const IconoAnimalito = ({ id, lado = 52 }: { id: AnimalitoBosque; lado?: number }) =>
  <Lienzo clave={`${id}-${lado}`} ancho={lado} alto={lado} pintar={(g) => {
    g.save();
    g.scale(lado / 104, lado / 104);
    pintarAnimalito(g, id, 52, id === "luciernagas" ? 82 : 90, 0, false);
    g.restore();
  }} />;

export const IconoPelota = ({ lado = 48 }: { lado?: number }) =>
  <Lienzo clave={`pelota-${lado}`} ancho={lado} alto={lado} pintar={(g) => pintarPelotaSola(g, lado)} />;

export const IconoAro = ({ lado = 48 }: { lado?: number }) =>
  <Lienzo clave={`aro-${lado}`} ancho={lado} alto={lado} pintar={(g) => pintarAroSolo(g, lado)} />;

export const IconoMiel = ({ lado = 48 }: { lado?: number }) =>
  <Lienzo clave={`miel-${lado}`} ancho={lado} alto={lado} pintar={(g) => pintarTarrito(g, lado / 2, lado, lado)} />;

export const IconoTronco = ({ lado = 48 }: { lado?: number }) =>
  <Lienzo clave={`tronco-${lado}`} ancho={lado} alto={lado} pintar={(g) => pintarTroncoSolo(g, lado)} />;

/** La lupa del escondite. */
export const IconoLupa = ({ lado = 48 }: { lado?: number }) =>
  <Lienzo clave={`lupa-${lado}`} ancho={lado} alto={lado} pintar={(g) => {
    g.save();
    g.scale(lado / 48, lado / 48);
    g.lineCap = "round";
    for (const [ancho, color] of [[11, "#2f1d33"], [5, "#a9693a"]] as const) {
      g.strokeStyle = color; g.lineWidth = ancho;
      g.beginPath(); g.moveTo(29, 29); g.lineTo(41, 41); g.stroke();
    }
    g.beginPath(); g.arc(19, 19, 14, 0, Math.PI * 2);
    g.fillStyle = "#cfeeff"; g.fill();
    g.strokeStyle = "#2f1d33"; g.lineWidth = 8; g.stroke();
    g.strokeStyle = "#ffd76a"; g.lineWidth = 3; g.stroke();
    g.fillStyle = "#fff"; g.beginPath(); g.arc(14, 14, 3.5, 0, Math.PI * 2); g.fill();
    g.restore();
  }} />;

/** El ala del botón de volar. */
export const IconoAla = ({ lado = 64 }: { lado?: number }) =>
  <Lienzo clave={`ala-${lado}`} ancho={lado} alto={lado} pintar={(g) => {
    g.save();
    g.scale(lado / 64, lado / 64);
    g.beginPath();
    g.moveTo(8, 44); g.quadraticCurveTo(12, 12, 58, 8); g.quadraticCurveTo(56, 18, 46, 22);
    g.quadraticCurveTo(54, 24, 50, 30); g.quadraticCurveTo(42, 33, 38, 33); g.quadraticCurveTo(44, 38, 38, 42);
    g.quadraticCurveTo(24, 52, 8, 44); g.closePath();
    g.fillStyle = "#ad5b2a"; g.fill();
    g.strokeStyle = "#2f1d33"; g.lineWidth = 5; g.lineJoin = "round"; g.stroke();
    g.restore();
  }} />;
