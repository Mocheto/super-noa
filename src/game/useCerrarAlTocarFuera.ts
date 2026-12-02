/** Cierra algo abierto (un menú, un abanico) en cuanto se toca fuera de él. */
import { useEffect, useRef } from "react";

/**
 * Mientras `abierto`, escucha cada toque en captura (antes de que llegue a ningún botón) y llama a `cerrar` si no cae
 * dentro de algo que case con `selector`.
 */
export function useCerrarAlTocarFuera(abierto: boolean, selector: string, cerrar: () => void) {
  const cerrarRef = useRef(cerrar);
  useEffect(() => { cerrarRef.current = cerrar; });
  useEffect(() => {
    if (!abierto) return;
    const alTocar = (event: PointerEvent) => {
      if ((event.target as Element | null)?.closest?.(selector)) return;
      cerrarRef.current();
    };
    document.addEventListener("pointerdown", alTocar, true);
    return () => document.removeEventListener("pointerdown", alTocar, true);
  }, [abierto, selector]);
}
