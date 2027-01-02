import type { CSSProperties } from "react";
import { cssAssetUrl } from "../comun/assets";
import { ARTE, COLUMNAS_LETRAS, LAMINA_LETRAS } from "./arte";

/** Un dibujo de la lámina, del tamaño de la letra que lo rodea. Si no está en ella, lo que se pide es un emoji o una letra y se escribe. */
export function Dibujo({ nombre }: { nombre: string }) {
  const puesto = ARTE.indexOf(nombre);
  if (puesto < 0) return <>{nombre}</>;
  const sitio = (n: number) => `${n / (COLUMNAS_LETRAS - 1) * 100}%`;
  return <i className="letras-arte" style={{ "--lamina": cssAssetUrl(LAMINA_LETRAS), backgroundPosition: `${sitio(puesto % COLUMNAS_LETRAS)} ${sitio(Math.floor(puesto / COLUMNAS_LETRAS))}` } as CSSProperties} />;
}
