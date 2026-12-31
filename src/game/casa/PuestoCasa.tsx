/** Lo que se dibuja del puesto de manzanas en la escena: el puestecito, los juguetes comprados, la tarta y las estrellas. */
import "../../textos/zonas/casa";
import type { CSSProperties } from "react";
import { CASTILLO, celdaDeTarta, CELDAS_ESPECIALES, ESTRELLAS, HOJA_ESPECIALES, PROYECTOR, PUESTO, TREN, trenEn } from "./casaPuesto";
import { cssAssetUrl } from "../comun/assets";
import { ESPECIALES, type Especial, type Juguete } from "../progreso/puesto";
import { t } from "../../textos/index.ts";

/** Una comida especial de la lámina (`celda`, para la tarta empezada). */
export function DibujoEspecial({ especial, celda = ESPECIALES.indexOf(especial), className = "", style }: { especial: Especial; celda?: number; className?: string; style?: CSSProperties }) {
  return <i className={`casa-especial ${className}`.trim()} aria-hidden="true" style={{ backgroundImage: cssAssetUrl(HOJA_ESPECIALES), backgroundPositionX: `${(celda / (CELDAS_ESPECIALES - 1)) * 100}%`, ...style }} />;
}

/** El puestecito del jardín. El toque con el dedo lo recoge la casa; el botón es para el teclado. */
export function PuestoJardin({ onAbrir }: { onAbrir: () => void }) {
  const { imagen, left, top, width, height } = PUESTO;
  return <button type="button" className="casa-puesto" aria-label={t("casa.puesto.abrir.oculto")} style={{ left, top, width, height, backgroundImage: cssAssetUrl(imagen) }}
    onClick={(event) => { if (event.detail === 0) onAbrir(); }} />;
}

type PropsJuguetes = {
  juguetes: readonly Juguete[];
  /** Milisegundos de viaje del tren, o 0 si está parado. */
  ms: number;
  onUsar: ((juguete: Juguete) => void) | null;
};

/** Los juguetes de la habitación. El muro del castillo y el vagón tapan los pies del gatito que está dentro. */
export function JuguetesCasa({ juguetes, ms, onUsar }: PropsJuguetes) {
  const boton = (juguete: Juguete) => ({ type: "button" as const, disabled: !onUsar, "aria-label": t(`casa.puesto.usar.${juguete}.oculto`),
    onClick: (event: { detail: number }) => { if (event.detail === 0) onUsar?.(juguete); } });
  const { x, y, rx, ry } = TREN.via;
  const { maquina, vagon } = trenEn(ms);
  return <>
    {juguetes.includes("castillo") && <button {...boton("castillo")} className="casa-juguete"
      style={{ left: CASTILLO.left, top: CASTILLO.top, width: CASTILLO.width, height: CASTILLO.height, zIndex: CASTILLO.z, backgroundImage: cssAssetUrl(CASTILLO.imagen) }} />}
    {juguetes.includes("proyector") && <button {...boton("proyector")} className="casa-juguete"
      style={{ left: PROYECTOR.left, top: PROYECTOR.top, width: PROYECTOR.width, height: PROYECTOR.height, zIndex: 2, backgroundImage: cssAssetUrl(PROYECTOR.imagen) }} />}
    {juguetes.includes("tren") && <>
      <button {...boton("tren")} className="casa-juguete casa-via" style={{ left: x - rx, top: y - ry, width: rx * 2, height: ry * 2 }} />
      {[maquina, vagon].map((coche, indice) => <i key={indice} className="casa-coche" aria-hidden="true" style={{
        left: coche.x - TREN.ancho / 2, top: coche.y - TREN.alto + TREN.ruedas, width: TREN.ancho, height: TREN.alto, zIndex: Math.round(coche.y),
        backgroundImage: cssAssetUrl(TREN.imagen), backgroundPositionX: indice ? "100%" : 0, transform: coche.mira < 0 ? "scaleX(-1)" : undefined }} />)}
    </>}
  </>;
}

export function TartaEnElSuelo({ centro, faltan, total }: { centro: { x: number; y: number }; faltan: number; total: number }) {
  return <DibujoEspecial especial="tarta" celda={celdaDeTarta(faltan, total)} className="casa-tarta" style={{ left: centro.x, top: centro.y, zIndex: Math.round(centro.y) }} />;
}

/** De noche, las estrellas del proyector por las paredes, por encima de la oscuridad. */
export function EstrellasProyector() {
  return <div className="casa-estrellas" aria-hidden="true">
    {ESTRELLAS.map(({ x, y, lado, color, espera }, indice) => <i key={indice} style={{ left: x, top: y, width: lado, height: lado, background: color, animationDelay: `${-espera}s` }} />)}
  </div>;
}
