/**
 * Pantallas de la campaña con un tramo de transformación (mapa «Transformaciones en los mundos actuales»). Cada una
 * cambia solo su giro: lo de fuera del tramo, los objetos y el número de banderas quedan como en `levels.ts`, para que
 * el progreso y el índice de pantallas valgan igual. Las pone `nivelCompleto` con `funciones.transformaciones`.
 */
import type { Level, Platform, TramoTransformacion } from "../comun/types";

type Cambio = {
  /** De dónde a dónde se quita lo que había (menos el suelo). */
  tramo: readonly [desde: number, hasta: number];
  platforms: Platform[];
  /** Objetos del tramo que cambian de sitio, por identificador. */
  objetos?: Record<string, { x: number; y: number }>;
  checkpoints: number[];
  transformacion: TramoTransformacion;
};

const paredCastillo = (x: number, y: number, width: number, height: number): Platform => ({ x, y, width, height, kind: "castle-wall" });

const CAMBIOS: Record<string, Cambio> = {
  // Muro con dos agujeros: el de abajo lo cruza; al de arriba se entra volviendo atrás y esconde el botón de la puerta.
  // Sin perrito en el tramo, para pensar sin prisa, y con una bandera tras el arco, antes de los pinchos.
  "6-1": {
    tramo: [3040, 4075],
    platforms: [
      paredCastillo(3290, -200, 200, 384), paredCastillo(3290, 184, 34, 46), paredCastillo(3290, 230, 200, 180),
      { x: 3555, y: 345, width: 95, height: 24, kind: "castle-ledge" },
      paredCastillo(3710, -200, 60, 520),
      // La repisa en la que puede estar la maraca del encargo.
      { x: 3910, y: 350, width: 130, height: 24, kind: "castle-ledge" },
    ],
    objetos: { c1a5: { x: 3420, y: 188 } },
    checkpoints: [950, 2100, 3090, 3930],
    transformacion: {
      forma: "raton", desde: 3034,
      caldero: { x: 3205, y: 456 }, boton: { x: 3352, y: 230 },
      puerta: { x: 3722, y: 320, width: 36, height: 136 }, arco: { x: 3855, y: 456 },
      carteles: [{ x: 3390, y: 380 }, { x: 3455, y: 260 }],
    },
  },
};

export const PANTALLAS_CON_TRANSFORMACION: readonly string[] = Object.keys(CAMBIOS);

/** La pantalla con su tramo cambiado, o la misma si no tiene. */
export function conTransformacion(level: Level): Level {
  const cambio = CAMBIOS[level.id];
  if (!cambio) return level;
  const [desde, hasta] = cambio.tramo;
  const fuera = ({ x }: { x: number }) => x < desde || x > hasta;
  return {
    ...level,
    platforms: [...level.platforms.filter((platform) => platform.kind?.endsWith("ground") || fuera(platform)), ...cambio.platforms],
    enemies: level.enemies.filter(fuera),
    ...(level.chainGuardians ? { chainGuardians: level.chainGuardians.filter(({ anchorX }) => fuera({ x: anchorX })) } : {}),
    items: level.items.map((item) => ({ ...item, ...cambio.objetos?.[item.id] })),
    checkpoints: cambio.checkpoints,
    transformacion: cambio.transformacion,
  };
}
