import type { PixelIconKind } from "../interfaz/PixelIcon";
import { funciones } from "../comun/funciones.ts";
import { conTextos } from "../../textos/index.ts";

type StickerDatos = {
  id: string;
  icon: PixelIconKind;
  world: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23;
};
export type StickerDefinition = StickerDatos & { name: string; hint: string };

/** Pegatinas tal como se declaran: sin textos. Nombre y pista salen del catálogo (`pegatinas.<id>.nombre.rotulo`, `.pista.juntos`). */
const datosPegatinas: StickerDatos[] = [
  { id: "sticker-1-1", icon: "apple", world: 1 },
  { id: "sticker-1-2", icon: "bee", world: 1 },
  { id: "sticker-1-3", icon: "tree", world: 1 },
  { id: "sticker-2-1", icon: "paw", world: 2 },
  { id: "sticker-2-2", icon: "moon", world: 2 },
  { id: "sticker-2-3", icon: "cat", world: 2 },
  { id: "sticker-a-1", icon: "gem", world: 8 },
  { id: "sticker-a-2", icon: "sparkle", world: 8 },
  { id: "sticker-a-3", icon: "crown", world: 8 },
  { id: "sticker-3-1", icon: "pine", world: 3 },
  { id: "sticker-3-2", icon: "wolf", world: 3 },
  { id: "sticker-3-3", icon: "crown", world: 3 },
  { id: "sticker-4-1", icon: "acorn", world: 4 },
  { id: "sticker-4-2", icon: "tooth", world: 4 },
  { id: "sticker-4-3", icon: "crown", world: 4 },
  { id: "sticker-5-1", icon: "wheel", world: 5 },
  { id: "sticker-5-2", icon: "parrot", world: 5 },
  { id: "sticker-5-3", icon: "gem", world: 5 },
  { id: "sticker-6-1", icon: "gem", world: 6 },
  { id: "sticker-6-2", icon: "sparkle", world: 6 },
  { id: "sticker-6-3", icon: "crown", world: 6 },
  { id: "sticker-9-1", icon: "paw", world: 9 },
  { id: "sticker-9-2", icon: "parrot", world: 9 },
  { id: "sticker-9-3", icon: "crown", world: 9 },
  { id: "sticker-10-1", icon: "gem", world: 10 },
  { id: "sticker-10-2", icon: "sparkle", world: 10 },
  { id: "sticker-10-3", icon: "crown", world: 10 },
  { id: "sticker-11-1", icon: "gem", world: 11 },
  { id: "sticker-11-2", icon: "sparkle", world: 11 },
  { id: "sticker-11-3", icon: "crown", world: 11 },
  { id: "sticker-12-1", icon: "sparkle", world: 12 },
  { id: "sticker-12-2", icon: "paw", world: 12 },
  { id: "sticker-12-3", icon: "crown", world: 12 },
  { id: "sticker-13-1", icon: "sparkle", world: 13 },
  { id: "sticker-13-2", icon: "cat", world: 13 },
  { id: "sticker-13-3", icon: "crown", world: 13 },
  { id: "sticker-14-1", icon: "sparkle", world: 14 },
  { id: "sticker-14-2", icon: "gem", world: 14 },
  { id: "sticker-14-3", icon: "crown", world: 14 },
  { id: "sticker-15-1", icon: "sparkle", world: 15 },
  { id: "sticker-15-2", icon: "gem", world: 15 },
  { id: "sticker-15-3", icon: "crown", world: 15 },
  { id: "sticker-16-1", icon: "sparkle", world: 16 },
  { id: "sticker-16-2", icon: "gem", world: 16 },
  { id: "sticker-16-3", icon: "crown", world: 16 },
  { id: "sticker-17-1", icon: "sparkle", world: 17 },
  { id: "sticker-17-2", icon: "moon", world: 17 },
  { id: "sticker-17-3", icon: "crown", world: 17 },
  { id: "sticker-18-1", icon: "sparkle", world: 18 },
  { id: "sticker-18-2", icon: "gem", world: 18 },
  { id: "sticker-18-3", icon: "sparkle", world: 18 },
  { id: "sticker-18-4", icon: "gem", world: 18 },
  { id: "sticker-18-5", icon: "sparkle", world: 18 },
  { id: "sticker-18-6", icon: "crown", world: 18 },
  { id: "sticker-18-7", icon: "sparkle", world: 18 },
  { id: "sticker-18-8", icon: "gem", world: 18 },
  { id: "sticker-18-9", icon: "crown", world: 18 },
  { id: "sticker-18-10", icon: "sparkle", world: 18 },
  { id: "sticker-18-11", icon: "gem", world: 18 },
  { id: "sticker-18-12", icon: "sparkle", world: 18 },
  { id: "sticker-18-13", icon: "crown", world: 18 },
  // Del 19 al 22 son las islas de la ratoncita, la dragoncita, la abeja y la pingüina: no cuentan en ningún mundo del mapa.
  { id: "sticker-r-1", icon: "apple", world: 19 },
  { id: "sticker-r-2", icon: "sparkle", world: 19 },
  { id: "sticker-r-3", icon: "crown", world: 19 },
  { id: "sticker-r-4", icon: "apple", world: 19 },
  { id: "sticker-r-5", icon: "moon", world: 19 },
  { id: "sticker-r-6", icon: "gem", world: 19 },
  { id: "sticker-d-1", icon: "sparkle", world: 20 },
  { id: "sticker-d-2", icon: "gem", world: 20 },
  { id: "sticker-d-3", icon: "crown", world: 20 },
  { id: "sticker-b-1", icon: "sparkle", world: 21 },
  { id: "sticker-b-2", icon: "gem", world: 21 },
  { id: "sticker-b-3", icon: "crown", world: 21 },
  { id: "sticker-b-4", icon: "gem", world: 21 },
  { id: "sticker-b-5", icon: "sparkle", world: 21 },
  { id: "sticker-b-6", icon: "moon", world: 21 },
  { id: "sticker-h-1", icon: "sparkle", world: 22 },
  { id: "sticker-h-2", icon: "gem", world: 22 },
  { id: "sticker-h-3", icon: "crown", world: 22 },
  { id: "sticker-h-4", icon: "sparkle", world: 22 },
  { id: "sticker-h-5", icon: "gem", world: 22 },
  { id: "sticker-h-6", icon: "crown", world: 22 },
  { id: "sticker-z-1", icon: "sparkle", world: 23 },
  { id: "sticker-z-2", icon: "gem", world: 23 },
  { id: "sticker-z-3", icon: "bee", world: 23 },
  { id: "sticker-z-4", icon: "moon", world: 23 },
  { id: "sticker-z-5", icon: "crown", world: 23 },
  { id: "sticker-s-1", icon: "sparkle", world: 7 },
  { id: "sticker-s-2", icon: "crown", world: 7 },
  { id: "sticker-s-3", icon: "gem", world: 7 },
];

/** Todas, también las de un mundo apagado. */
export const todasLasPegatinas: StickerDefinition[] = datosPegatinas.map((pegatina) => conTextos(pegatina, {
  name: `pegatinas.${pegatina.id}.nombre.rotulo`, hint: `pegatinas.${pegatina.id}.pista.juntos`,
}) as StickerDefinition);
export const stickerCatalog = todasLasPegatinas.filter(({ world }) => (world !== 18 || funciones.taller) && (world < 19 || funciones.islas));

export type StickerSprite = { src: string; column: 0 | 1 | 2 };
/** Tres pegatinas por lámina: el Taller tiene una por cada tres pantallas (`world-18`, `world-18b`, `world-18c`…). */
const pantallaDe = (id: string) => Number(id.split("-").at(-1));
const laminaDe = (world: number, pantalla: number) => `world-${world}${["", "b", "c", "d", "e"][Math.floor((pantalla - 1) / 3)]}-v1`;

const stickerSprites = new Map<string, StickerSprite>(
  todasLasPegatinas.map((sticker) => [
    sticker.id,
    {
      src: `./assets/stickers/${laminaDe(sticker.world, pantallaDe(sticker.id))}.webp`,
      column: ((pantallaDe(sticker.id) - 1) % 3) as StickerSprite["column"],
    },
  ]),
);

export const getStickerSprite = (id: string) => stickerSprites.get(id);
