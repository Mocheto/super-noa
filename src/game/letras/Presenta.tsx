import { useEffect, useRef, type CSSProperties } from "react";
import { Dibujo } from "./Dibujo";
import { useCatalogo } from "./piezas";
import { presentacion } from "./reglas";
import type { PalabraId } from "./sonidos";
import { decir } from "./voz";

/** Lo que se queda a la vista una letra que se presenta, aunque no haya voz. */
const PRESENTA_MS = 1800;

/** Una letra con su dibujo y su palabra, mientras la voz la presenta. */
export function Presenta({ letra, palabra, muted, onFin }: { letra: string; palabra: PalabraId; muted: boolean; onFin: () => void }) {
  const { dibujoDe, escrita, letrasDe, rotuloDeLetra } = useCatalogo();
  const alAcabar = useRef(onFin);
  useEffect(() => { alAcabar.current = onFin; });
  useEffect(() => {
    let vivo = true;
    void Promise.all([new Promise((seguir) => window.setTimeout(seguir, PRESENTA_MS)), muted ? null : decir(presentacion({ letra, palabra }), 350)]).then(() => { if (vivo) alAcabar.current(); });
    return () => { vivo = false; };
  }, [letra, palabra, muted]);
  const [primera, ...resto] = letrasDe(palabra);
  return <div className="letras-muestra letras-presenta texto-noa">
    <span className="letras-grande">{rotuloDeLetra(letra)}</span>
    <span className="letras-dibujo" aria-hidden="true"><Dibujo nombre={dibujoDe(palabra)} /></span>
    <span className="letras-palabra" style={{ "--largo": escrita(palabra).length } as CSSProperties}><span className="is-hallada">{primera}</span><span>{resto.join("")}</span></span>
  </div>;
}
