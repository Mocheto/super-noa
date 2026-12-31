import type { CSSProperties } from "react";
import { cssAssetUrl } from "../comun/assets";
import { COLUMNAS_ENCARGOS, ENCARGOS, LAMINA_ENCARGOS } from "./encargos";

/** El objeto de un encargo, de su lámina de cinco columnas por dos filas. */
export function DibujoEncargo({ id, className = "", style }: { id: string; className?: string; style?: CSSProperties }) {
  const celda = ENCARGOS.findIndex((encargo) => encargo.id === id);
  const filas = ENCARGOS.length / COLUMNAS_ENCARGOS;
  return <i className={`dibujo-encargo ${className}`.trim()} aria-hidden="true" style={{
    backgroundImage: cssAssetUrl(LAMINA_ENCARGOS),
    backgroundPosition: `${(celda % COLUMNAS_ENCARGOS) / (COLUMNAS_ENCARGOS - 1) * 100}% ${Math.floor(celda / COLUMNAS_ENCARGOS) / (filas - 1) * 100}%`, ...style,
  }} />;
}
