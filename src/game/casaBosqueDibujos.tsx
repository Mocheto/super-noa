import { useEffect, useRef, type CSSProperties } from "react";
import { type ComidaBosque, type IdAnimalBosque, type Nido } from "./casaBosque.ts";
import { pintarAdornoNido, pintarAnimalBosque, pintarCosa, pintarNido } from "./casaBosqueArte.ts";

/** Un dibujo pequeño pintado en su lienzo (bandeja, bocadillos, fichas): provisional, como la escena. */
export function Lienzo({ ancho, alto, pintar, clave, className, style }: {
  ancho: number; alto: number; pintar: (g: CanvasRenderingContext2D) => void;
  /** Cambia cuando cambia lo que se pinta. */
  clave: string; className?: string; style?: CSSProperties;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current?.getContext("2d");
    if (!g) return;
    g.clearRect(0, 0, ancho, alto);
    pintar(g);
  }, [clave]); // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={ref} width={ancho} height={alto} className={className} style={style} aria-hidden="true" />;
}

export const IconoComida = ({ comida, lado = 48, apagada = false }: { comida: ComidaBosque; lado?: number; apagada?: boolean }) =>
  <Lienzo clave={`${comida}-${lado}`} ancho={lado} alto={lado} className={apagada ? "bosque-apagada" : undefined}
    pintar={(g) => pintarCosa(g, comida, lado / 2, lado / 2 + lado * 0.04, lado / 50)} />;

export const IconoPalo = ({ lado = 48 }: { lado?: number }) => <Lienzo clave={`palo-${lado}`} ancho={lado} alto={lado} pintar={(g) => {
  g.lineCap = "round";
  g.strokeStyle = "#2f1d33"; g.lineWidth = lado * 0.2;
  g.beginPath(); g.moveTo(lado * 0.2, lado * 0.8); g.lineTo(lado * 0.8, lado * 0.2); g.moveTo(lado * 0.52, lado * 0.48); g.lineTo(lado * 0.78, lado * 0.56); g.stroke();
  g.strokeStyle = "#a9774f"; g.lineWidth = lado * 0.11; g.stroke();
}} />;

export const IconoPluma = ({ lado = 48 }: { lado?: number }) => <Lienzo clave={`pluma-${lado}`} ancho={lado} alto={lado} pintar={(g) => {
  g.fillStyle = "#6fa8dc"; g.strokeStyle = "#2f1d33"; g.lineWidth = lado * 0.07; g.lineCap = "round";
  g.beginPath(); g.ellipse(lado * 0.55, lado * 0.42, lado * 0.17, lado * 0.34, Math.PI / 4, 0, Math.PI * 2); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(lado * 0.16, lado * 0.86); g.lineTo(lado * 0.72, lado * 0.24); g.stroke();
}} />;

export const RetratoAnimal = ({ id, lado = 80, despierto = true }: { id: IdAnimalBosque; lado?: number; despierto?: boolean }) =>
  <Lienzo clave={`${id}-${lado}-${despierto}`} ancho={lado} alto={lado} pintar={(g) => {
    const buho = id === "ulu";
    g.save();
    g.scale(lado / 150, lado / 150);
    pintarAnimalBosque(g, { id, x: buho ? 75 : 80, y: buho ? 136 : 122, pose: "sentado", mira: -1, despierto }, 0);
    g.restore();
  }} />;

export const IconoNido = ({ nido, parte, lado = 56 }: { nido: Nido; parte: "lecho" | "adorno"; lado?: number }) =>
  <Lienzo clave={`${parte}-${nido[parte]}-${lado}`} ancho={lado} alto={lado} pintar={(g) => {
    g.save();
    g.scale(lado / 230, lado / 230);
    if (parte === "lecho") pintarNido(g, 115, 100, nido);
    else { g.translate(115, 115); g.scale(1.25, 1.25); pintarAdornoNido(g, 0, -36, nido); }
    g.restore();
  }} />;
