/** El menú del gatito (`MenuGatito.tsx`): qué gatito lo tiene abierto, que se queda quieto hasta que se cierra. */
import { useEffect, useRef, useState } from "react";
import { useCerrarAlTocarFuera } from "../interfaz/useCerrarAlTocarFuera";

/** Gatito (por mundo) con el menú abierto, o `null`; `menuRef` lo lee el bucle de los gatitos. Se cierra al tocar fuera. */
export function useMenuGatito() {
  const [menu, setMenu] = useState<number | null>(null);
  const menuRef = useRef<number | null>(null);
  useEffect(() => { menuRef.current = menu; }, [menu]);
  useCerrarAlTocarFuera(menu !== null, ".casa-menu", () => setMenu(null));
  return { menu, menuRef, setMenu };
}
