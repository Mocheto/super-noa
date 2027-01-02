import { useEffect, useRef } from "react";
import { alSonar, sonandoAhora } from "./voz";

/** Lo que se espera parado antes de cada ayuda, desde que calla la voz. */
const PARADO_MS = 8000;

/**
 * Ayuda a quien se queda parado: llama a `ayudar(1)`, `ayudar(2)`… hasta `cuantas`, cada vez que pasa `esperaMs` sin tocar nada ni
 * oírse nada. Tocar empieza la cuenta; cambiar `ronda`, también.
 */
export function usePista(ronda: unknown, activo: boolean, ayudar: (vez: number) => void, cuantas = 3, esperaMs = PARADO_MS) {
  const ayudarRef = useRef(ayudar);
  useEffect(() => { ayudarRef.current = ayudar; });
  useEffect(() => {
    if (!activo) return;
    let vez = 0, reloj = 0, tocando = false;
    const contar = () => {
      window.clearTimeout(reloj);
      if (vez >= cuantas || tocando || sonandoAhora() || document.hidden) return;
      reloj = window.setTimeout(() => { vez++; ayudarRef.current(vez); contar(); }, esperaMs);
    };
    const tocado = (evento: Event) => {
      // Dibujando despacio no está parado.
      tocando = evento.type === "pointerdown";
      vez = 0;
      contar();
    };
    const dejar = alSonar(contar);
    const eventos = ["pointerdown", "pointerup", "pointercancel", "keydown", "focusin"] as const;
    for (const evento of eventos) window.addEventListener(evento, tocado);
    document.addEventListener("visibilitychange", contar);
    contar();
    return () => {
      window.clearTimeout(reloj);
      dejar();
      for (const evento of eventos) window.removeEventListener(evento, tocado);
      document.removeEventListener("visibilitychange", contar);
    };
  }, [ronda, activo, cuantas, esperaMs]);
}
