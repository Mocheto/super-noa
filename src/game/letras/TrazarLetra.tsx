import "../../textos/zonas/letras";
import { useRef, useState, type PointerEvent } from "react";
import { t } from "../../textos/index.ts";
import type { SoundKind } from "../partida/GameCanvas";
import { avanzarTrazo, trazosDe } from "./trazos";

type Props = { letra: string; guia: boolean; playSound: (kind: SoundKind) => void; /** Ha acabado el primer trazo y quedan más. */ onOtroTrazo: () => void; onBien: () => void };
type Lugar = { trazo: number; llegado: number };

const linea = (puntos: readonly (readonly [number, number])[]) => puntos.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

/** Trazar una letra con el dedo: cada trazo desde su punto verde. Levantar el dedo o salirse no borra lo hecho. */
export function TrazarLetra({ letra, guia, playSound, onOtroTrazo, onBien }: Props) {
  const [trazos] = useState(() => trazosDe(letra));
  const [lugar, setLugar] = useState<Lugar>({ trazo: 0, llegado: 0 });
  // El dedo manda varios puntos por cada pintado: se cuenta aquí y se pinta lo último.
  const lugarRef = useRef(lugar);
  const dedo = useRef<number | null>(null);
  const actual = trazos[lugar.trazo];

  const seguir = (event: PointerEvent<SVGSVGElement>) => {
    if (dedo.current !== event.pointerId) return;
    const puntosDelTrazo = trazos[lugarRef.current.trazo];
    const matriz = event.currentTarget.getScreenCTM();
    if (!puntosDelTrazo || !matriz) return;
    const sitio = new DOMPoint(event.clientX, event.clientY).matrixTransform(matriz.inverse());
    const llegado = avanzarTrazo(puntosDelTrazo, lugarRef.current.llegado, sitio.x, sitio.y);
    if (llegado === lugarRef.current.llegado) return;
    const acabado = llegado === puntosDelTrazo.length;
    lugarRef.current = acabado ? { trazo: lugarRef.current.trazo + 1, llegado: 0 } : { ...lugarRef.current, llegado };
    setLugar(lugarRef.current);
    if (!acabado) return;
    // El trazo siguiente pide levantar el dedo: así no se enlaza sin querer.
    dedo.current = null;
    if (lugarRef.current.trazo === trazos.length) onBien();
    else {
      playSound("yarn");
      if (lugarRef.current.trazo === 1) onOtroTrazo();
    }
  };

  const salida = actual?.[lugar.llegado ? Math.min(lugar.llegado, actual.length - 1) : 0];
  const hacia = actual?.[Math.min(actual.length - 1, lugar.llegado + 4)];
  const giro = salida && hacia ? Math.atan2(hacia[1] - salida[1], hacia[0] - salida[0]) * 180 / Math.PI : 0;
  return <svg className="letras-trazar" viewBox="-8 -4 116 128" role="img" aria-label={t("letras.partida.lienzo.oculto", { letra: letra.toUpperCase() })}
    onPointerDown={(event) => { dedo.current = event.pointerId; event.currentTarget.setPointerCapture(event.pointerId); seguir(event); }}
    onPointerMove={seguir} onPointerUp={() => { dedo.current = null; }} onPointerCancel={() => { dedo.current = null; }}>
    {guia && trazos.map((puntos, n) => <polyline key={n} className="letras-guia" points={linea(puntos)} />)}
    {guia && trazos.map((puntos, n) => <polyline key={n} className="letras-puntos" points={linea(puntos)} />)}
    {trazos.slice(0, lugar.trazo).map((puntos, n) => <polyline key={n} className="letras-tinta" points={linea(puntos)} />)}
    {actual && lugar.llegado > 0 && <polyline className="letras-tinta" points={linea(actual.slice(0, lugar.llegado))} />}
    {salida && <g transform={`translate(${salida[0]} ${salida[1]}) rotate(${giro})`}><circle className="letras-salida" r="8" /><path className="letras-flecha" d="M-3 -4 L4 0 L-3 4 Z" /></g>}
  </svg>;
}
