import { cssAssetUrl } from "../comun/assets";
import type { Caldero } from "../progreso/calderos";
import { t } from "../../textos";
import "./calderoMapa.css";

const COLUMNA: Record<Caldero["forma"], number> = { raton: 0, abeja: 1, pinguina: 2, dragona: 3 };

/** El caldero que marca las pantallas con transformación, en el mapa y en su tarjeta. Quieto cuando ya la ha superado. */
export function CalderoMapa({ caldero, className }: { caldero: Caldero; className: string }) {
  return <span className={`caldero-mapa ${className} ${caldero.burbujea ? "is-burbujeando" : ""}`} role="img" aria-label={t(caldero.burbujea ? "mapa.caldero.nuevo.oculto" : "mapa.caldero.hecho.oculto")}>
    <i className={`caldero-olla is-${caldero.forma}`} style={{ backgroundImage: cssAssetUrl("./assets/sprites/taller-calderos-v1.webp"), backgroundPosition: `${COLUMNA[caldero.forma] / 3 * 100}% 100%` }} />
  </span>;
}
