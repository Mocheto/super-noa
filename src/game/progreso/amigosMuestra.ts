/**
 * La muestra con la que se dibuja a cada animal fuera de la partida (álbum, casa y fotos): su pantalla, que da el arte
 * del mundo, y un enemigo, que da sus medidas. Son datos generados para no descargar `levels.ts` al abrir la casa.
 */
import type { Enemy, Level } from "../comun/types";

export type MuestraAmigo = { id: string; world: Level["world"]; theme: Level["theme"]; enemy: Enemy };

/** La primera pantalla en la que sale cada tipo de enemigo. */
export function muestrasDe(pantallas: readonly Level[]): Record<string, MuestraAmigo> {
  const muestras: Record<string, MuestraAmigo> = {};
  for (const { id, world, theme, enemies } of pantallas) {
    for (const enemy of enemies) muestras[enemy.kind] ??= { id, world, theme, enemy };
  }
  return muestras;
}

/** La muestra como pantalla mínima: lo que miran `getLevelAssets` y `drawEnemy`. */
export const pantallaDeMuestra = ({ id, world, theme, enemy }: MuestraAmigo) =>
  ({ id, world, theme, enemies: [enemy], platforms: [], rewardBlocks: [] }) as unknown as Level;
