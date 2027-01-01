import type { CSSProperties } from "react";
import { cssAssetUrl, fondoDeNivel } from "../comun/assets";
import type { Level } from "../comun/types";
import { acentoMundo } from "../mapa/worldMapData";

/** Colores del marco caramelo del mundo (decisión «El marco exterior de la partida»). */
export const marcoMundo = (level: Pick<Level, "world" | "theme" | "isla">) => {
  const { base, oscuro, claro } = acentoMundo(level.world);
  return { "--acento": base, "--acento-oscuro": oscuro, "--acento-claro": claro, "--fondo-mundo": cssAssetUrl(fondoDeNivel(level)) } as CSSProperties;
};
