import "../../textos/zonas/letras";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { t } from "../../textos/index.ts";
import { BotonControl } from "../../textos/Texto";
import type { SoundKind } from "../partida/GameCanvas";
import { juzgarLetra, trazosDe, type Juicio, type Punto } from "./trazos";

type Props = {
  letra: string;
  /** Con la letra debajo; sin ella, de memoria. */
  guia: boolean;
  playSound: (kind: SoundKind) => void;
  onFalta: () => void;
  onFuera: () => void;
  onBien: () => void;
};

/** Lo que se espera con el dedo levantado antes de decir que falta algo: puede ir a por el trazo siguiente. */
const ESPERA_MS = 2200;
const NADA: Juicio = { como: "nada" };

const linea = (puntos: readonly Punto[]) => puntos.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

/** Dibujar una letra con el dedo a mano alzada, encima de la clara o de memoria, y saber si ha quedado bien. */
export function TrazarLetra({ letra, guia, playSound, onFalta, onFuera, onBien }: Props) {
  const [trazos] = useState(() => trazosDe(letra));
  const [tinta, setTinta] = useState<readonly Punto[][]>([]);
  const [juicio, setJuicio] = useState(NADA);
  const [fallos, setFallos] = useState(0);
  // El dedo manda varios puntos por cada pintado: se cuenta aquí y se pinta lo último.
  const tintaRef = useRef<Punto[][]>([]);
  const dedo = useRef<number | null>(null);
  const espera = useRef(0);
  useEffect(() => () => window.clearTimeout(espera.current), []);
  // Si de memoria no sale, aparece debajo.
  const seVe = guia || fallos > 0;

  const pintar = (nueva: Punto[][]) => { tintaRef.current = nueva; setTinta(nueva); };
  const borrar = () => { window.clearTimeout(espera.current); dedo.current = null; setJuicio(NADA); pintar([]); };
  const sitioDe = (event: PointerEvent<SVGSVGElement>): Punto | null => {
    const matriz = event.currentTarget.getScreenCTM();
    if (!matriz) return null;
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(matriz.inverse());
    return [x, y];
  };
  const empezar = (event: PointerEvent<SVGSVGElement>) => {
    const sitio = sitioDe(event);
    if (!sitio) return;
    window.clearTimeout(espera.current);
    dedo.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    // Lo que ha salido mal se queda a la vista hasta que vuelve a empezar.
    pintar([...(juicio.como === "fuera" ? [] : tintaRef.current), [sitio]]);
    if (juicio.como === "fuera") setJuicio(NADA);
  };
  const seguir = (event: PointerEvent<SVGSVGElement>) => {
    const sitio = dedo.current === event.pointerId ? sitioDe(event) : null;
    if (!sitio) return;
    const antes = tintaRef.current;
    pintar([...antes.slice(0, -1), [...antes[antes.length - 1], sitio]]);
  };
  const soltar = (event: PointerEvent<SVGSVGElement>) => {
    if (dedo.current !== event.pointerId) return;
    dedo.current = null;
    const nuevo = juzgarLetra(trazos, tintaRef.current, !seVe);
    if (nuevo.como === "bien") { setJuicio(nuevo); onBien(); return; }
    if (nuevo.como === "nada") return;
    espera.current = window.setTimeout(() => {
      setJuicio(nuevo);
      playSound(nuevo.como === "falta" ? "yarn" : "stomp");
      if (nuevo.como === "falta") { onFalta(); return; }
      setFallos((antes) => antes + 1);
      onFuera();
    }, ESPERA_MS);
  };

  return <div className="letras-lienzo">
    <svg className={`letras-trazar is-${juicio.como}`} viewBox="-8 -4 116 128" role="img" aria-label={t("letras.partida.lienzo.oculto", { letra: letra.toUpperCase() })}
      onPointerDown={empezar} onPointerMove={seguir} onPointerUp={soltar} onPointerCancel={soltar}>
      {seVe && trazos.map((puntos, n) => <polyline key={n} className="letras-guia" points={linea(puntos)} />)}
      {juicio.como === "falta" && seVe && juicio.trozos.map((puntos, n) => <polyline key={n} className="letras-falta" points={linea(puntos)} />)}
      {/* Cómo se hace, en orden, hasta que pone el dedo. */}
      {seVe && tinta.length === 0 && trazos.map((puntos, n) => <polyline key={n} className="letras-demo" pathLength={1} style={{ animationDelay: `${0.6 + n * 1.1}s` }} points={linea(puntos)} />)}
      {tinta.map((puntos, n) => <polyline key={n} className="letras-tinta" points={linea(puntos)} />)}
    </svg>
    <BotonControl className="letras-borrar" pictograma="otra-vez" etiqueta="letras.partida.borrar.oculto" disabled={tinta.length === 0} onClick={borrar} />
  </div>;
}
