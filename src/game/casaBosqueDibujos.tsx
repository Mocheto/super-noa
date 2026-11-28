import { useEffect, useRef, type CSSProperties } from "react";
import { type ComidaBosque, type IdAnimalBosque, type Nido } from "./casaBosque.ts";
import { cargarArteBosque, pintarAdornoNido, pintarAnimalBosque, pintarNido, pintarObjeto, type Cosa } from "./casaBosqueArte.ts";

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

export const RetratoAnimal = ({ id, lado = 80, despierto = true }: { id: IdAnimalBosque; lado?: number; despierto?: boolean }) =>
  <Lienzo clave={`${id}-${lado}-${despierto}`} ancho={lado} alto={lado} pintar={(g) => {
    const buho = id === "ulu";
    g.save();
    g.scale(lado / 160, lado / 160);
    pintarAnimalBosque(g, { id, x: 80, y: buho ? 150 : 140, pose: "sentado", mira: -1, despierto }, 0);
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
