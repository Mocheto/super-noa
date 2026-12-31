/** Ayudas de dibujo sin estado que comparten los módulos de la partida. */

import type { Level } from "../comun/types";

export const drawAtlasCell = (context: CanvasRenderingContext2D, image: HTMLImageElement, columns: number, rows: number, column: number, row: number, x: number, y: number, width: number, height: number, alpha = 1) => {
  if (!image.complete || !image.naturalWidth) return false;
  const cellWidth = image.naturalWidth / columns;
  const cellHeight = image.naturalHeight / rows;
  const inset = Math.max(4, Math.round(Math.min(cellWidth, cellHeight) * 0.025));
  context.save();
  context.globalAlpha = alpha;
  context.drawImage(image, column * cellWidth + inset, row * cellHeight + inset, cellWidth - inset * 2, cellHeight - inset * 2, x, y, width, height);
  context.restore();
  return true;
};

export const drawCastleSprite = (context: CanvasRenderingContext2D, image: HTMLImageElement, part: "floor" | "wall" | "ledge" | "spikes", x: number, y: number, width: number, height: number, alpha = 1) => {
  if (!image.complete || !image.naturalWidth) return;
  const source = {
    floor: [28, 300, 664, 312], wall: [696, 88, 530, 532],
    ledge: [20, 704, 652, 486], spikes: [686, 704, 550, 486],
  }[part];
  context.save();
  context.globalAlpha = alpha;
  context.drawImage(image, source[0], source[1], source[2], source[3], x, y, width, height);
  context.restore();
};

export const drawCollectibleSprite = (context: CanvasRenderingContext2D, image: HTMLImageElement, column: number, row: number, x: number, y: number, width: number, height: number) =>
  drawAtlasCell(context, image, 4, 2, column, row, x, y, width, height);

export const stampTileTexture = (context: CanvasRenderingContext2D, image: HTMLImageElement | undefined, tile: number, x: number, y: number, width: number, height: number, alpha = 0.28) => {
  if (!image?.complete || !image.naturalWidth || width < 20 || height < 8) return;
  const size = 54;
  for (let stampX = x; stampX < x + width; stampX += size) {
    drawAtlasCell(context, image, 2, 2, tile % 2, Math.floor(tile / 2), stampX, y, Math.min(size, x + width - stampX), height, alpha);
  }
};

export const stampPlatformTile = (context: CanvasRenderingContext2D, image: HTMLImageElement | undefined, world: Level["world"], x: number, y: number, width: number, height: number) => {
  if (!image?.complete || !image.naturalWidth || width < 24 || height < 10) return;
  const column = (world - 1) % 3;
  const row = Math.floor((world - 1) / 3);
  const sourceWidth = image.naturalWidth / 3;
  const sourceHeight = image.naturalHeight / 2;
  context.save();
  context.globalAlpha = 0.2;
  for (let tileX = x; tileX < x + width; tileX += 96) {
    context.drawImage(image, column * sourceWidth, row * sourceHeight, sourceWidth, sourceHeight, tileX, y, Math.min(96, x + width - tileX), height);
  }
  context.restore();
};

export const stampWorldTile = (context: CanvasRenderingContext2D, image: HTMLImageElement | undefined, column: number, row: number, x: number, y: number, width: number, height: number, alpha = 1) => {
  if (!image?.complete || !image.naturalWidth || width < 16 || height < 6) return;
  const sourceWidth = image.naturalWidth / 2;
  const sourceHeight = image.naturalHeight / 2;
  context.save();
  context.globalAlpha = alpha;
  for (let tileX = x; tileX < x + width; tileX += 72) {
    context.drawImage(image, column * sourceWidth, row * sourceHeight, sourceWidth, sourceHeight, tileX, y, Math.min(72, x + width - tileX), height);
  }
  context.restore();
};

export const worldPlatformCells = (world: Level["world"]) => {
  if (world === 1) return { top: [0, 0] as const, body: [1, 0] as const, branch: [1, 1] as const };
  if (world === 2) return { top: [0, 0] as const, body: [0, 0] as const, branch: [1, 1] as const };
  if (world === 3) return { top: [1, 0] as const, body: [1, 0] as const, branch: [1, 1] as const };
  if (world === 4) return { top: [1, 0] as const, body: [0, 0] as const, branch: [1, 1] as const };
  if (world === 5) return { top: [1, 0] as const, body: [0, 0] as const, branch: [1, 1] as const };
  return { top: [1, 0] as const, body: [1, 0] as const, branch: [1, 1] as const };
};

export const drawPixelCloud = (context: CanvasRenderingContext2D, x: number, y: number, color: string, shadow = "#bdd4dc") => {
  const px = Math.round(x);
  const py = Math.round(y);
  context.fillStyle = shadow;
  context.fillRect(px + 7, py + 18, 88, 20);
  context.fillRect(px + 23, py + 6, 34, 30);
  context.fillRect(px + 57, py + 12, 24, 24);
  context.fillStyle = color;
  context.fillRect(px, py + 12, 88, 20);
  context.fillRect(px + 16, py, 34, 30);
  context.fillRect(px + 50, py + 6, 24, 24);
  context.fillStyle = "rgba(255,255,255,.42)";
  context.fillRect(px + 20, py + 4, 21, 5);
};

export const drawTinySparkle = (context: CanvasRenderingContext2D, x: number, y: number, color: string, scale = 1) => {
  context.fillStyle = color;
  context.fillRect(Math.round(x + 4 * scale), Math.round(y), 3 * scale, 11 * scale);
  context.fillRect(Math.round(x), Math.round(y + 4 * scale), 11 * scale, 3 * scale);
};
