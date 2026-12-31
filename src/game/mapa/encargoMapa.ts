/** Dónde se ve en el mapa el amigo que pide algo: sobre su mundo o, si su mundo no se ve, en el borde. Solo cuentas. */
import type { MapPoint, MapSize } from "./mapCamera.ts";

/** Medio lado del aviso del borde y lo que ocupan arriba los contadores y abajo los botones de Noa. */
export const MARGEN_AVISO = { lado: 58, arriba: 84, abajo: 124 } as const;

export type SitioDelAmigo = MapPoint & {
  /** Fuera de la vista: aviso en el borde, con la flecha hacia él (en radianes). */
  lejos: number | null;
};

export function sitioDelAmigo(marco: { x: number; y: number; width: number; height: number }, vista: MapSize, mundo: MapPoint): SitioDelAmigo {
  const x = marco.x + marco.width * mundo.x / 100;
  const y = marco.y + marco.height * mundo.y / 100;
  if (!vista.width || (x > 20 && x < vista.width - 20 && y > 40 && y < vista.height + 30)) return { x, y, lejos: null };
  const { lado, arriba, abajo } = MARGEN_AVISO;
  const borde = {
    x: Math.max(lado, Math.min(vista.width - lado, x)),
    y: Math.max(arriba + lado, Math.min(Math.max(arriba + lado, vista.height - abajo - lado), y)),
  };
  return { ...borde, lejos: Math.atan2(y - borde.y, x - borde.x) };
}
