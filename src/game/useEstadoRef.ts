import { useCallback, useRef, useState, type RefObject } from "react";

/** Un estado que además se puede leer al momento desde los manejadores y el reloj. */
export function useEstadoRef<T>(inicial: T | (() => T)): [T, (valor: T) => void, RefObject<T>] {
  const [valor, setValor] = useState<T>(inicial);
  const ref = useRef<T>(valor);
  const poner = useCallback((nuevo: T) => { ref.current = nuevo; setValor(nuevo); }, []);
  return [valor, poner, ref];
}
