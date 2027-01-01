/** Terreno de cada mundo: suelos, plataformas, paredes y precipicios. */

import type { Level } from "../comun/types";
import type { RasterAssets } from "../comun/assets";
import { VIEW_WIDTH, VIEW_HEIGHT } from "./constants";
import { drawMechanicSprite, drawMechanicStrip } from "./mechanicSprites.ts";
import { drawAtlasCell, drawCastleSprite, stampTileTexture, stampPlatformTile, stampWorldTile, worldPlatformCells } from "./renderingShared.ts";

export const SKY_LIFT_CROPS = {
  platform: [0, 90, 870, 420], leverOff: [850, 35, 330, 475], leverOn: [1175, 35, 361, 475],
  rail: [175, 520, 250, 490], station: [550, 555, 510, 455], arrow: [1110, 555, 426, 445],
} as const;

export function drawSkyLiftSprite(context: CanvasRenderingContext2D, image: HTMLImageElement, crop: readonly [number, number, number, number], x: number, y: number, width: number, height: number) {
  context.drawImage(image, crop[0], crop[1], crop[2], crop[3], x, y, width, height);
}

const drawDinosaurTerrainSprite = (context: CanvasRenderingContext2D, image: HTMLImageElement, part: "ground" | "wall" | "ledge", x: number, y: number, width: number, height: number) => {
  if (!image.complete || !image.naturalWidth) return;
  if (part === "ground") {
    // La franja de roca cubre solo desde la superficie física hacia abajo.
    context.drawImage(image, 18, 350, 690, 298, x, y, width, height);
    // La vegetación queda sobre fondo transparente y su césped coincide con y.
    context.drawImage(image, 18, 178, 690, 470, x, y - 48, width, 130);
    return;
  }
  const source = {
    wall: [710, 18, 526, 632],
    ledge: [18, 704, 690, 530],
  }[part];
  context.drawImage(image, source[0], source[1], source[2], source[3], x, y, width, height);
};

const newWorldTerrainSources = {
  10: { ground: [70, 100, 610, 520], ledge: [815, 95, 720, 435], wall: [1842, 118, 240, 526] },
  11: { ground: [55, 75, 780, 550], ledge: [895, 75, 660, 520], wall: [1640, 70, 350, 555] },
  12: { ground: [45, 115, 745, 525], ledge: [855, 110, 685, 445], wall: [1722, 5, 382, 680] },
} as const;

// Aire transparente sobre la superficie de cada atlas, medido en la primera fila opaca del recorte.
// Se compensa solo al dibujar para que la línea visible coincida con la colisión (y = platform.y).
const newWorldSurfaceLift = { 10: { ground: 5, ledge: 5 }, 11: { ground: 9, ledge: 5 }, 12: { ground: 12, ledge: 8 } } as const;

const drawNewWorldTerrain = (context: CanvasRenderingContext2D, image: HTMLImageElement, world: 10 | 11 | 12, part: "ground" | "ledge" | "wall", x: number, y: number, width: number, height: number) => {
  if (!image.complete || !image.naturalWidth) return false;
  const [sx, sy, sw, sh] = newWorldTerrainSources[world][part];
  if (part === "ledge") {
    const lift = newWorldSurfaceLift[world].ledge;
    context.drawImage(image, sx, sy, sw, sh, x - 4, y - lift, width + 8, Math.max(70, height + 55) + lift - 3);
    return true;
  }
  if (part === "wall") {
    // Un risco ancho del volcán repite las rocas del suelo, sin estirarlas.
    if (world === 10 && width > height) {
      const pasos = Math.max(1, Math.round(width / Math.max(150, height * 1.18))), ancho = width / pasos, alto = Math.min(526, 618 * height / ancho);
      for (let i = 0; i < pasos; i++) context.drawImage(image, 82, 118, 618, alto, x + i * ancho, y, ancho, height);
    } else context.drawImage(image, sx, sy, sw, sh, x, y, width, height);
    return true;
  }
  const groundLift = newWorldSurfaceLift[world].ground;
  for (let tileX = x; tileX < x + width; tileX += 150) {
    context.drawImage(image, sx, sy, sw, sh, tileX, y - groundLift, Math.min(153, x + width - tileX), height + groundLift);
  }
  return true;
};

const drawHolidayTerrain = (context: CanvasRenderingContext2D, image: HTMLImageElement, part: "ground" | "ledge" | "wall", x: number, y: number, width: number, height: number) => {
  if (!image.complete || !image.naturalWidth) return false;
  // Crop the walkable shelf, excluding the toys and gifts painted above it.
  // These atlases contain three unequal regions, rather than equal grid cells.
  const warehouse = image.src.includes("gift-warehouse");
  const crop = part === "ground" ? [0.012, .50, warehouse ? .41 : .44, .29]
    : part === "ledge" ? [warehouse ? .44 : .475, .55, warehouse ? .32 : .30, .22]
    : [.795, .045, .20, .77];
  const [sx, sy, sw, sh] = crop.map((value, index) => value * (index % 2 === 0 ? image.naturalWidth : image.naturalHeight));
  const tileWidth = part === "ground" ? 180 : width;
  for (let offset = 0; offset < width; offset += tileWidth) {
    const drawnWidth = Math.min(tileWidth, width - offset);
    context.drawImage(image, sx, sy, sw * drawnWidth / tileWidth, sh, x + offset, y, drawnWidth, part === "ledge" ? 42 : height);
  }
  return true;
};

/** Desierto, tren y música: recortes de su atlas (x, y, ancho y alto, de 0 a 1) y aire transparente que tienen encima. */
const TERRENO_DE_AVENTURA = {
  14: { ground: [.008, .515, .52, .35], ledge: [.53, .515, .29, .35], wall: [.825, .11, .17, .77], aire: { ground: 40, ledge: 11 } },
  15: { ground: [.008, .245, .77, .30], ledge: [.018, .63, .75, .30], wall: [.77, .025, .225, .94], aire: { ground: 11, ledge: 3 } },
  16: { ground: [.03, .08, .94, .30], ledge: [.17, .53, .36, .33], wall: [.705, .41, .16, .54], aire: { ground: 0, ledge: 0 } },
} as const;

/** Tierra, césped, piedrecitas y briznas de los primeros bosques; los demás mundos usan los del cuarto. */
const TIERRA_DE_BOSQUE: Partial<Record<Level["world"], { tierra: string; cesped: string; piedras: string; briznas: string }>> = {
  1: { tierra: "#9a5d3b", cesped: "#62b45b", piedras: "#c9834d", briznas: "#91d565" },
  2: { tierra: "#3c4c50", cesped: "#618766", piedras: "#536a60", briznas: "#88aa65" },
  3: { tierra: "#303846", cesped: "#526c5b", piedras: "#465363", briznas: "#88aa65" },
};
const TIERRA_COMUN = { tierra: "#493d32", cesped: "#65834c", piedras: "#6a5940", briznas: "#88aa65" };

const drawAdventureTerrain = (context: CanvasRenderingContext2D, image: HTMLImageElement, world: 14 | 15 | 16, part: "ground" | "ledge" | "wall", x: number, y: number, width: number, height: number) => {
  if (!image.complete || !image.naturalWidth) return false;
  const { aire, ...crops } = TERRENO_DE_AVENTURA[world];
  const [sx, sy, sw, sh] = crops[part].map((value, index) => value * (index % 2 === 0 ? image.naturalWidth : image.naturalHeight));
  const tileWidth = part === "ground" ? 190 : width;
  // Los atlas dejan aire transparente encima de la arena, la piedra y el metal. Lo compensamos
  // solo al dibujar: la superficie visible queda en la misma línea que la colisión (y = platform.y).
  // Valores medidos sobre la primera fila opaca de cada recorte; el suelo se estira hasta y + 120.
  const surfaceLift = aire[part === "ground" ? "ground" : "ledge"];
  for (let offset = 0; offset < width; offset += tileWidth) {
    const drawnWidth = Math.min(tileWidth, width - offset);
    const drawnHeight = part === "ledge" ? Math.max(58, height + 34) : height;
    context.drawImage(image, sx, sy, sw * drawnWidth / tileWidth, sh, x + offset, y - surfaceLift, drawnWidth, drawnHeight + surfaceLift);
  }
  return true;
};

export function drawAdventurePrecipices(context: CanvasRenderingContext2D, level: Level, cameraX: number, image: HTMLImageElement) {
  if (level.world < 14 || level.world > 16 || !image.complete || !image.naturalWidth) return;
  const groundKind = level.world === 14 ? "desert-ground" : level.world === 15 ? "train-ground" : "music-ground";
  const ground = level.platforms.filter((platform) => platform.kind === groundKind).slice().sort((a, b) => a.x - b.x);
  const row = level.world - 14;
  const sourceHeight = image.naturalHeight / 3;
  for (let index = 0; index < ground.length - 1; index += 1) {
    const left = ground[index];
    const right = ground[index + 1];
    const start = left.x + left.width;
    const width = right.x - start;
    if (width < 18) continue;
    const x = Math.round(start - cameraX);
    if (x + width < 0 || x > VIEW_WIDTH) continue;
    context.save();
    context.beginPath();
    context.rect(x, left.y, width, VIEW_HEIGHT - left.y);
    context.clip();
    // Se pinta antes del suelo: los extremos se esconden bajo cada orilla y el hueco parece profundo.
    context.drawImage(image, 0, row * sourceHeight, image.naturalWidth, sourceHeight, x - 8, left.y, width + 16, VIEW_HEIGHT - left.y + 34);
    context.restore();
  }
}

export function drawPlatform(context: CanvasRenderingContext2D, platform: Level["platforms"][number], cameraX: number, world: Level["world"], playerX: number, frame: number, raster: RasterAssets, springCompressed = false) {
  const x = Math.round(platform.x - cameraX);
  const forest = world >= 2 && world <= 4;
  const worldTiles = worldPlatformCells(world);
  if (x + platform.width < 0 || x > VIEW_WIDTH) return;
  if (platform.kind === "sky-lift-station") {
    if (raster.skyLift.complete && raster.skyLift.naturalWidth) {
      drawSkyLiftSprite(context, raster.skyLift, SKY_LIFT_CROPS.platform, x - 8, platform.y - 24, platform.width + 16, platform.height + 50);
    } else {
      context.fillStyle = "#fff4d8";
      context.fillRect(x, platform.y, platform.width, platform.height);
    }
    return;
  }
  if (platform.kind === "sky-cloud" || platform.kind === "sky-bounce" || platform.kind === "sky-wall") {
    const image = raster.worldTerrain;
    const bouncy = platform.kind === "sky-bounce";
    const bounceSquash = bouncy && springCompressed ? 8 : 0;
    if (image.complete && image.naturalWidth) {
      const crop = platform.kind === "sky-wall" ? [.84, 0, .16, 1] : platform.width > 300 ? [0, .42, .52, .58] : [.54, .42, .28, .58];
      const [sx, sy, sw, sh] = crop.map((value, index) => value * (index % 2 === 0 ? image.naturalWidth : image.naturalHeight));
      context.save();
      if (bouncy) { context.shadowColor = "#ff8ee9"; context.shadowBlur = 12 + Math.sin(frame * .12) * 4; }
      context.drawImage(image, sx, sy, sw, sh, x, platform.y - (platform.kind === "sky-wall" ? 0 : 5) + bounceSquash, platform.width, platform.kind === "sky-wall" ? platform.height : Math.max(62, platform.height + 42) - bounceSquash);
      context.restore();
    } else {
      context.fillStyle = "#e9f7ff"; context.fillRect(x, platform.y, platform.width, platform.height);
      context.fillStyle = "#fffdf5"; context.fillRect(x, platform.y, platform.width, 8);
    }
    if (bouncy) {
      const pulse = Math.sin(frame * .12) * 3;
      context.fillStyle = "rgba(255,111,220,.72)";
      context.fillRect(x + 18, platform.y + 5 + bounceSquash, platform.width - 36, 6);
      context.fillStyle = "#fff5a8";
      context.font = "bold 22px monospace"; context.textAlign = "center";
      context.fillText("↑?", x + platform.width / 2, platform.y + 30 + pulse + bounceSquash);
      context.textAlign = "start";
    }
    return;
  }
  if (platform.kind === "desert-ground" || platform.kind === "desert-ledge") {
    if (drawAdventureTerrain(context, raster.worldTerrain, 14, platform.kind === "desert-ground" ? "ground" : "ledge", x, platform.y, platform.width, platform.height)) return;
    context.fillStyle = platform.kind === "desert-ground" ? "#b86f35" : "#d28a45";
    context.fillRect(x, platform.y, platform.width, platform.height);
    context.fillStyle = "#f5c96e"; context.fillRect(x, platform.y, platform.width, platform.kind === "desert-ground" ? 12 : 9);
    context.fillStyle = "rgba(118,65,33,.3)";
    for (let px = x + 18; px < x + platform.width; px += 48) context.fillRect(px, platform.y + 30, 26, 5);
    return;
  }
  if (platform.kind === "train-ground" || platform.kind === "train-roof") {
    const drawn = drawAdventureTerrain(context, raster.worldTerrain, 15, platform.kind === "train-ground" ? "ground" : "ledge", x, platform.y, platform.width, platform.height);
    if (!drawn) {
      context.fillStyle = platform.kind === "train-ground" ? "#51434a" : "#9d3039";
      context.fillRect(x, platform.y, platform.width, platform.height);
      context.fillStyle = platform.kind === "train-ground" ? "#d7c6a1" : "#f0c85b";
      context.fillRect(x, platform.y, platform.width, platform.kind === "train-ground" ? 10 : 7);
    }
    if (!platform.beltSpeed) return;
    context.save(); context.beginPath(); context.rect(x, platform.y + 5, platform.width, 24); context.clip();
    context.fillStyle = "#fff0b5"; context.font = "bold 20px sans-serif";
    const offset = ((frame * platform.beltSpeed / 60) % 32 + 32) % 32;
    for (let px = x - 32 + offset; px < x + platform.width; px += 32) context.fillText(platform.beltSpeed > 0 ? "›" : "‹", px, platform.y + 23);
    context.restore();
    return;
  }
  if (platform.kind === "puzzle-block") {
    // Pilar de piedra de las salas-rompecabezas: hileras de sillares que cierran el paso sobre las puertas.
    context.save();
    context.beginPath(); context.rect(x, platform.y, platform.width, platform.height); context.clip();
    context.fillStyle = "#3a2c4a"; context.fillRect(x, platform.y, platform.width, platform.height);
    for (let row = 0, top = platform.y; top < platform.y + platform.height; row += 1, top += 30) {
      for (let left = x - (row % 2 ? 16 : 0); left < x + platform.width; left += 32) {
        context.fillStyle = row % 3 === 0 ? "#9d97ab" : "#8a849a";
        context.fillRect(left + 2, top + 2, 28, 26);
        context.fillStyle = "#c6c0d2"; context.fillRect(left + 4, top + 4, 22, 4);
      }
    }
    context.restore();
    context.strokeStyle = "#2f1d33"; context.lineWidth = 3; context.strokeRect(x + 1.5, platform.y + 1.5, platform.width - 3, platform.height - 3);
    return;
  }
  if (platform.kind === "music-ground" || platform.kind === "music-stage") {
    if (drawAdventureTerrain(context, raster.worldTerrain, 16, platform.kind === "music-ground" ? "ground" : "ledge", x, platform.y, platform.width, platform.height)) return;
    context.fillStyle = platform.kind === "music-ground" ? "#37294f" : "#684a88";
    context.fillRect(x, platform.y, platform.width, platform.height);
    context.fillStyle = "#f4ca58"; context.fillRect(x, platform.y, platform.width, platform.kind === "music-ground" ? 10 : 7);
    context.fillStyle = "#fff8e8";
    for (let key = x + 8; key < x + platform.width - 8; key += 28) context.fillRect(key, platform.y + 12, 18, 9);
    return;
  }
  if (platform.kind === "snow-ground" || platform.kind === "snow-ledge") {
    const image = raster.worldTerrain;
    const ground = platform.kind === "snow-ground";
    if (image.complete && image.naturalWidth) {
      const crop = ground ? [.08, .313, .84, .14] : [.035, .626, .93, .15];
      const [sx, sy, sw, sh] = crop.map((value, index) => value * (index % 2 === 0 ? image.naturalWidth : image.naturalHeight));
      const tileWidth = ground ? 600 : platform.width;
      for (let offset = 0; offset < platform.width; offset += tileWidth) {
        const width = Math.min(tileWidth, platform.width - offset);
        context.drawImage(image, sx, sy, sw * width / tileWidth, sh, x + offset, platform.y, width, ground ? platform.height : 40);
      }
    } else {
      context.fillStyle = "#74563c"; context.fillRect(x, platform.y, platform.width, platform.height);
      context.fillStyle = "#fff8e9"; context.fillRect(x, platform.y, platform.width, 9);
    }
    return;
  }
  if (platform.kind === "volcano-ground" || platform.kind === "volcano-ledge" || platform.kind === "volcano-wall") {
    const wall = platform.kind === "volcano-wall";
    if (drawNewWorldTerrain(context, raster.worldTerrain, 10, wall ? "wall" : platform.kind === "volcano-ground" ? "ground" : "ledge", x, platform.y, platform.width, platform.height)) return;
    context.fillStyle = wall ? "#532847" : "#43213d"; context.fillRect(x, platform.y, platform.width, platform.height);
    context.fillStyle = "#ed5c3f"; context.fillRect(x, platform.y, platform.width, wall ? 6 : 9);
    context.fillStyle = "#ffb347"; for (let px = x + 18; px < x + platform.width; px += 52) context.fillRect(px, platform.y + 12, 12, 5);
    if (!wall) { context.fillStyle = "#6d3650"; for (let py = platform.y + 26; py < platform.y + platform.height; py += 28) context.fillRect(x + ((py / 7) % 45), py, Math.max(12, platform.width - 30), 4); }
    return;
  }
  if (platform.kind === "garden-ground" || platform.kind === "garden-ledge") {
    if (drawNewWorldTerrain(context, raster.worldTerrain, 11, platform.kind === "garden-ground" ? "ground" : "ledge", x, platform.y, platform.width, platform.height)) return;
    context.fillStyle = "#75492f"; context.fillRect(x, platform.y, platform.width, platform.height);
    context.fillStyle = "#5acb55"; context.fillRect(x, platform.y, platform.width, 11);
    context.fillStyle = "#a7e45e"; for (let px = x + 4; px < x + platform.width; px += 18) context.fillRect(px, platform.y - 5 - ((px / 18) % 2) * 3, 7, 8);
    context.fillStyle = "#a16940"; for (let px = x + 18; px < x + platform.width; px += 43) context.fillRect(px, platform.y + 27, 13, 9);
    return;
  }
  if (platform.kind === "gift-spring") {
    // Regalo con lazo (hoja de 4 fotogramas): reposo, lazo a un lado y a otro, y aplastado al pisarlo. La tapa de la caja
    // queda a 30 px del borde superior del fotograma dibujado y coincide con la superficie de la plataforma.
    const fotograma = springCompressed ? 3 : [0, 1, 0, 2][Math.floor(frame / 20) % 4];
    if (drawMechanicSprite(context, raster.giftSpring, "giftSpring", fotograma, x - 6, platform.y - 30, platform.width + 12, 72)) return;
    const top = platform.y + (springCompressed ? 12 : 0);
    context.fillStyle = "#bc2447"; context.fillRect(x, top, platform.width, platform.height - (springCompressed ? 12 : 0));
    context.fillStyle = "#ffdf78"; context.fillRect(x + platform.width / 2 - 7, top, 14, platform.height - (springCompressed ? 12 : 0));
    context.fillRect(x - 3, top, platform.width + 6, 8);
    context.fillStyle = "#fff6ce"; context.font = "bold 24px sans-serif"; context.textAlign = "center";
    context.fillText("↑", x + platform.width / 2, top + 29); context.textAlign = "left";
    return;
  }
  if (platform.beltSpeed) {
    context.fillStyle = "#65404a"; context.fillRect(x, platform.y, platform.width, platform.height);
    context.fillStyle = "#e9b954"; context.fillRect(x, platform.y, platform.width, 6);
    context.save(); context.beginPath(); context.rect(x, platform.y + 6, platform.width, platform.height - 6); context.clip();
    context.fillStyle = "#fff0b5"; context.font = "bold 20px sans-serif";
    const offset = ((frame * platform.beltSpeed / 60) % 32 + 32) % 32;
    for (let px = x - 32 + offset; px < x + platform.width; px += 32) context.fillText(platform.beltSpeed > 0 ? "›" : "‹", px, platform.y + 23);
    context.restore(); return;
  }
  if (platform.kind === "factory-ground" || platform.kind === "factory-ledge" || platform.kind === "factory-wall" || platform.kind === "warehouse-ground" || platform.kind === "warehouse-ledge" || platform.kind === "warehouse-wall") {
    const wall = platform.kind.endsWith("wall");
    const ground = platform.kind.endsWith("ground");
    if (drawHolidayTerrain(context, raster.worldTerrain, wall ? "wall" : ground ? "ground" : "ledge", x, platform.y, platform.width, platform.height)) return;
    context.fillStyle = platform.kind.startsWith("factory") ? "#a54a4f" : "#87554f";
    context.fillRect(x, platform.y, platform.width, platform.height);
    context.fillStyle = platform.kind.startsWith("factory") ? "#f2bd60" : "#e8c56e";
    context.fillRect(x, platform.y, platform.width, 10);
    return;
  }
  if (platform.kind === "dew") {
    const drawHeight = springCompressed ? 34 : 48;
    const drawY = platform.y + (48 - drawHeight) * .55;
    if (raster.dewTrampoline.complete && raster.dewTrampoline.naturalWidth) {
      context.drawImage(raster.dewTrampoline, 135, 75, 1640, 680, x - 6, drawY, platform.width + 12, drawHeight);
    } else {
      context.fillStyle = "rgba(181,248,255,.72)"; context.beginPath(); context.ellipse(x + platform.width / 2, drawY + drawHeight / 2, platform.width / 2, drawHeight / 2, 0, 0, Math.PI * 2); context.fill();
      context.strokeStyle = "#eaffff"; context.lineWidth = 4; context.stroke();
    }
    return;
  }
  if (platform.kind === "ice-ground" || platform.kind === "ice-ledge" || platform.kind === "ice-wall") {
    const wall = platform.kind === "ice-wall";
    if (drawNewWorldTerrain(context, raster.worldTerrain, 12, wall ? "wall" : platform.kind === "ice-ground" ? "ground" : "ledge", x, platform.y, platform.width, platform.height)) return;
    context.fillStyle = wall ? "#78b8d5" : "#a8e6f2"; context.fillRect(x, platform.y, platform.width, platform.height);
    context.fillStyle = "#f5fdff"; context.fillRect(x, platform.y, platform.width, wall ? 7 : 11);
    context.strokeStyle = "rgba(66,139,184,.6)"; context.lineWidth = 3;
    for (let px = x + 20; px < x + platform.width; px += 45) { context.beginPath(); context.moveTo(px, platform.y + 18); context.lineTo(px + 14, platform.y + 35); context.lineTo(px + 4, platform.y + 52); context.stroke(); }
    return;
  }
  if (platform.kind === "dino-ground" || platform.kind === "dino-ledge" || platform.kind === "dino-wall") {
    const ground = platform.kind === "dino-ground";
    const wall = platform.kind === "dino-wall";
    const part = wall ? "wall" : ground ? "ground" : "ledge";
    const tileWidth = wall ? 100 : ground ? 156 : 138;
    for (let tileY = platform.y; tileY < platform.y + (wall ? platform.height : 1); tileY += 96) {
      for (let tileX = x; tileX < x + platform.width; tileX += tileWidth) {
        drawDinosaurTerrainSprite(context, raster.dinosaurTerrain, part, tileX, tileY - (ground ? 0 : wall ? 0 : 7), Math.min(tileWidth + 3, x + platform.width - tileX), wall ? Math.min(100, platform.y + platform.height - tileY) : ground ? platform.height : 62);
      }
    }
    return;
  }
  if (platform.kind === "sea-ground" || platform.kind === "sea-ledge" || platform.kind === "sea-wall") {
    if (platform.kind === "sea-wall") {
      if (platform.asoma && raster.seaRock.complete && raster.seaRock.naturalWidth) {
        drawSeaRock(context, raster.seaRock, x, platform);
        return;
      }
      if (raster.seaWall.complete && raster.seaWall.naturalWidth) {
        context.drawImage(raster.seaWall, x, platform.y, platform.width, platform.height);
      } else {
        context.fillStyle = "#168da6";
        context.fillRect(x, platform.y, platform.width, platform.height);
      }
      return;
    }
    context.fillStyle = "#c9b786";
    context.fillRect(x, platform.y, platform.width, platform.height);
    const image = raster.waterTerrain;
    if (image.complete && image.naturalWidth) {
      const source = platform.kind === "sea-ground" ? [25, 260, 820, 220] : [15, 720, 825, 265];
      for (let tileX = Math.max(x, -100); tileX < Math.min(VIEW_WIDTH, x + platform.width); tileX += 100) {
        context.drawImage(image, source[0], source[1], source[2], source[3], tileX, platform.y, Math.min(100, x + platform.width - tileX), platform.height);
      }
    }
    return;
  }
  if (platform.kind === "castle-ground" || platform.kind === "castle-ledge" || platform.kind === "castle-wall") {
    const ground = platform.kind === "castle-ground";
    const wall = platform.kind === "castle-wall";
    context.fillStyle = wall ? "#332546" : ground ? "#463552" : "#41304e";
    context.fillRect(x, platform.y, platform.width, platform.height);
    for (let tileY = platform.y; tileY < platform.y + (wall ? platform.height : 1); tileY += 100) {
      for (let tileX = x; tileX < x + platform.width; tileX += 100) {
        drawCastleSprite(context, raster.castle, wall ? "wall" : ground ? "floor" : "ledge", tileX, tileY - (wall ? 0 : 8), Math.min(102, x + platform.width - tileX), wall ? Math.min(102, platform.y + platform.height - tileY) : ground ? 112 : 48);
      }
    }
    return;
  }
  if (platform.kind === "cloud-floor") {
    context.fillStyle = "rgba(178,164,232,.75)";
    context.fillRect(x + 14, platform.y + 19, Math.max(0, platform.width - 28), platform.height + 12);
    for (let tileX = x; tileX < x + platform.width; tileX += 150) {
      drawAtlasCell(context, raster.secret, 2, 2, 1, 1, tileX - 8, platform.y - 30, Math.min(172, x + platform.width - tileX + 18), 74);
    }
    return;
  }
  if (platform.kind === "cave-wall") {
    context.fillStyle = "#160e28";
    context.fillRect(x - 4, platform.y - 4, platform.width + 8, platform.height + 8);
    context.fillStyle = "#30204d";
    context.fillRect(x, platform.y, platform.width, platform.height);
    for (let tileY = platform.y; tileY < platform.y + platform.height; tileY += 96) {
      for (let tileX = x; tileX < x + platform.width; tileX += 112) {
        drawAtlasCell(
          context,
          raster.cave,
          4,
          2,
          2,
          0,
          tileX,
          tileY,
          Math.min(116, x + platform.width - tileX),
          Math.min(100, platform.y + platform.height - tileY),
          0.78,
        );
      }
    }
    context.fillStyle = "rgba(205,145,255,.35)";
    context.fillRect(x, platform.y, platform.width, 5);
    return;
  }
  if (platform.kind === "cave-ground") {
    context.fillStyle = "#211636";
    context.fillRect(x - 3, platform.y - 3, platform.width + 6, platform.height + 3);
    context.fillStyle = "#38265a";
    context.fillRect(x, platform.y, platform.width, platform.height);
    for (let tileX = x; tileX < x + platform.width; tileX += 112) {
      drawAtlasCell(context, raster.cave, 4, 2, 0, 0, tileX, platform.y - 5, Math.min(116, x + platform.width - tileX), platform.height + 12);
    }
    return;
  }
  if (platform.kind === "cave-ledge") {
    context.fillStyle = "#1b122e";
    context.fillRect(x - 3, platform.y - 3, platform.width + 6, platform.height + 7);
    for (let tileX = x; tileX < x + platform.width; tileX += 104) {
      drawAtlasCell(context, raster.cave, 4, 2, 1, 0, tileX, platform.y - 6, Math.min(108, x + platform.width - tileX), 55);
    }
    return;
  }
  if (platform.kind === "ship") {
    const shipBob = Math.round(Math.sin(frame * 0.075 + platform.x * 0.015) * 4);
    if (drawMechanicSprite(context, raster.flyingShip, "flyingShip", Math.floor(frame / 12), x, platform.y - 144 + shipBob, platform.width, 224)) return;
    context.save();
    context.translate(0, shipBob);
    const mastX = x + Math.round(platform.width * 0.58);
    context.fillStyle = "#2a1a2e";
    context.fillRect(x + 7, platform.y - 5, platform.width - 14, 29);
    context.fillStyle = "#4a2b34";
    context.fillRect(mastX, platform.y - 118, 8, 125);
    context.fillStyle = "#8b5840";
    context.fillRect(mastX + 3, platform.y - 112, 3, 108);
    context.fillStyle = "#fff0c9";
    context.beginPath();
    context.moveTo(mastX + 8, platform.y - 108);
    context.lineTo(mastX + Math.min(92, platform.width * 0.28), platform.y - 66);
    context.lineTo(mastX + 8, platform.y - 28);
    context.closePath();
    context.fill();
    context.fillStyle = "#e4c995";
    context.fillRect(mastX + 12, platform.y - 68, Math.min(74, platform.width * 0.22), 5);
    context.fillStyle = "#b76bd0";
    context.fillRect(mastX + 13, platform.y - 82, Math.min(48, platform.width * 0.14), 9);
    const flagWave = Math.floor(frame / 12) % 2 === 0 ? 0 : 5;
    context.fillStyle = "#e95667";
    context.fillRect(mastX + 8, platform.y - 116, 34 + flagWave, 9);
    context.fillStyle = "#ffd45f";
    context.fillRect(mastX + 19, platform.y - 113, 8, 3);
    context.fillStyle = "#6f3e2e";
    context.fillRect(x + 8, platform.y, platform.width - 16, 18);
    context.fillStyle = "#d49a55";
    context.fillRect(x + 3, platform.y, platform.width - 6, 7);
    context.beginPath();
    context.moveTo(x + 18, platform.y + 18);
    context.lineTo(x + platform.width - 12, platform.y + 18);
    context.lineTo(x + platform.width - 58, platform.y + 72);
    context.lineTo(x + 68, platform.y + 72);
    context.closePath();
    context.fillStyle = "#7b4634";
    context.fill();
    context.fillStyle = "#3b2637";
    context.fillRect(x + 80, platform.y + 35, Math.max(28, platform.width - 160), 7);
    context.fillStyle = "#a86645";
    for (let plank = 30; plank < platform.width - 20; plank += 42) context.fillRect(x + plank, platform.y + 7, 4, 12);
    for (let porthole = 92; porthole < platform.width - 70; porthole += 62) {
      context.fillStyle = "#f6c75e";
      context.fillRect(x + porthole, platform.y + 27, 13, 13);
      context.fillStyle = "#74c5df";
      context.fillRect(x + porthole + 3, platform.y + 30, 7, 7);
    }
    context.fillStyle = "#fff1b1";
    context.fillRect(x + 35, platform.y + 31, 9, 5);
    context.fillStyle = "#563243";
    context.fillRect(x + 44, platform.y + 28, 6, 18);
    stampTileTexture(context, raster.tiles[world], 2, x + 12, platform.y + 18, platform.width - 24, 50, 0.2);
    context.restore();
    return;
  }
  if (platform.kind === "air-plank") {
    if (drawMechanicStrip(context, raster.airPlank, "airPlank", 0, x, platform.y, platform.width, platform.height + 14, 96)) return;
    context.fillStyle = "#513143";
    context.fillRect(x, platform.y, platform.width, platform.height);
    context.fillStyle = "#d79855";
    context.fillRect(x + 4, platform.y + 3, platform.width - 8, 8);
    context.fillStyle = "#fff2d2";
    context.fillRect(x + 12, platform.y + platform.height, platform.width - 24, 8);
    context.fillRect(x + 28, platform.y + platform.height + 6, Math.max(24, platform.width - 56), 8);
    context.fillStyle = "#8a5a38";
    for (let board = 20; board < platform.width; board += 28) context.fillRect(x + board, platform.y + 3, 4, 11);
    stampTileTexture(context, raster.tiles[world], 3, x + 4, platform.y, platform.width - 8, platform.height, 0.19);
    return;
  }
  if (platform.kind === "spring") {
    if (drawAtlasCell(context, raster.spring, 2, 1, springCompressed ? 1 : 0, 0, x, platform.y, platform.width, platform.height)) return;
    context.fillStyle = "#3a2149";
    context.fillRect(x, platform.y, platform.width, platform.height);
    context.fillStyle = "#f7cc58";
    context.fillRect(x + 5, platform.y + 3, platform.width - 10, 6);
    context.fillStyle = "#c783e7";
    for (let mark = 12; mark < platform.width - 8; mark += 20) {
      context.fillRect(x + mark, platform.y + 10, 8, 8);
    }
    return;
  }
  if (platform.kind === "mist") {
    const distance = Math.abs(playerX - (platform.x + platform.width / 2));
    context.save();
    context.globalAlpha = distance < 330 ? 0.96 : 0.34;
    if (drawMechanicStrip(context, raster.mistPlatform, "mistPlatform", 0, x, platform.y, platform.width, platform.height + 7, 96)) {
      context.restore();
      return;
    }
    context.fillStyle = "#ede4ff";
    context.fillRect(x, platform.y + 7, platform.width, 15);
    context.fillRect(x + 18, platform.y, Math.max(35, platform.width * 0.35), 18);
    context.fillRect(x + platform.width * 0.52, platform.y + 2, Math.max(28, platform.width * 0.28), 17);
    context.fillStyle = "#b99ddd";
    context.fillRect(x + 8, platform.y + 16, platform.width - 16, 6);
    context.restore();
    stampTileTexture(context, raster.tiles[world], 1, x, platform.y, platform.width, platform.height + 7, 0.18);
    return;
  }
  if (platform.kind === "canopy") {
    context.fillStyle = "#2d2029";
    context.fillRect(x - 3, platform.y + 6, platform.width + 6, platform.height - 3);
    context.fillStyle = "#4b3028";
    context.fillRect(x, platform.y + 8, platform.width, platform.height - 8);
    context.fillStyle = "#bd8444";
    context.fillRect(x, platform.y + 8, platform.width, 7);
    context.fillStyle = "#5f8b49";
    context.fillRect(x + 5, platform.y, platform.width - 10, 11);
    for (let leaf = 12; leaf < platform.width - 8; leaf += 28) {
      context.fillStyle = leaf % 56 ? "#75a855" : "#486f42";
      context.fillRect(x + leaf, platform.y - 5, 18, 12);
      context.fillStyle = "#9bc45c";
      context.fillRect(x + leaf + 4, platform.y - 3, 7, 4);
    }
    stampTileTexture(context, raster.tiles[world], 2, x + 2, platform.y, platform.width - 4, platform.height, 0.22);
    stampWorldTile(context, raster.tiles[world], worldTiles.branch[0], worldTiles.branch[1], x + 2, platform.y - 4, platform.width - 4, platform.height + 8, 0.48);
    return;
  }
  if (platform.kind === "branch") {
    context.fillStyle = "#2d2029";
    context.fillRect(x - 3, platform.y - 3, platform.width + 6, platform.height + 6);
    context.fillStyle = "#5a382d";
    context.fillRect(x, platform.y, platform.width, platform.height);
    context.fillStyle = "#936044";
    context.fillRect(x, platform.y, platform.width, 8);
    context.fillStyle = "#d4955d";
    for (let mark = 18; mark < platform.width; mark += 46) context.fillRect(x + mark, platform.y + 10, 18, 4);
    context.fillStyle = "#7ab75c";
    for (let leaf = 27; leaf < platform.width - 12; leaf += 78) {
      context.fillRect(x + leaf, platform.y - 7, 13, 8);
      context.fillRect(x + leaf + 8, platform.y - 11, 10, 8);
    }
    stampTileTexture(context, raster.tiles[world], 3, x + 2, platform.y, platform.width - 4, platform.height, 0.2);
    stampWorldTile(context, raster.tiles[world], worldTiles.branch[0], worldTiles.branch[1], x + 2, platform.y - 6, platform.width - 4, platform.height + 10, 0.52);
    return;
  }
  if (platform.kind === "stone") {
    context.fillStyle = "#56546f";
    context.fillRect(x, platform.y, platform.width, platform.height);
    context.fillStyle = "#8b87a5";
    context.fillRect(x, platform.y, platform.width, 8);
    for (let mark = 8; mark < platform.width; mark += 38) {
      context.fillStyle = mark % 76 ? "#6d6a87" : "#49465f";
      context.fillRect(x + mark, platform.y + 11, 22, 6);
    }
    stampTileTexture(context, raster.tiles[world], 1, x + 2, platform.y, platform.width - 4, platform.height, 0.2);
    stampWorldTile(context, raster.tiles[world], worldTiles.top[0], worldTiles.top[1], x + 2, platform.y, platform.width - 4, platform.height, 0.46);
    return;
  }
  const { tierra: earth, cesped: top, piedras: texture, briznas } = TIERRA_DE_BOSQUE[world] ?? TIERRA_COMUN;
  context.fillStyle = "#291d2c";
  context.fillRect(x - 3, platform.y - 3, platform.width + 6, platform.height + 3);
  context.fillStyle = earth;
  context.fillRect(x, platform.y, platform.width, platform.height);
  context.fillStyle = top;
  context.fillRect(x, platform.y, platform.width, 14);
  context.fillStyle = briznas;
  for (let grass = 4; grass < platform.width; grass += 22) context.fillRect(x + grass, platform.y - (grass % 44 === 0 ? 7 : 4), 5, 7);
  context.fillStyle = texture;
  for (let tile = 0; tile < platform.width; tile += 48) {
    context.fillRect(x + tile + 4, platform.y + 26, 31, 8);
    context.fillRect(x + tile + 18, platform.y + 48, 24, 7);
    context.fillStyle = forest ? "#2d3e39" : "#77442f";
    context.fillRect(x + tile + 38, platform.y + 17, 5, 5);
    context.fillStyle = texture;
  }
  stampTileTexture(context, raster.tiles[world], 0, x + 2, platform.y, platform.width - 4, platform.height, 0.19);
  stampWorldTile(context, raster.tiles[world], worldTiles.body[0], worldTiles.body[1], x + 2, platform.y + 12, platform.width - 4, Math.max(8, platform.height - 12), 0.7);
  stampWorldTile(context, raster.tiles[world], worldTiles.top[0], worldTiles.top[1], x + 2, platform.y - 3, platform.width - 4, Math.min(34, platform.height + 3), 0.88);
  stampPlatformTile(context, raster.platformTiles, world, x, platform.y, platform.width, platform.height);
}

/**
 * Roca que asoma (`roca-asoma-v1.webp`, de `prototypes/tools/casa-recorte.py`): la cima, con la línea de espuma
 * sobre la superficie del agua, y debajo el cuerpo repetido hasta el fondo de la roca. La cima puede asomar más que
 * la colisión, que sigue siendo `platform.y`: el dibujo es más alto, pero nadie llega a subirse.
 */
const ROCA_ASOMA = { ancho: 180, altoCima: 135, espuma: 86, altoCuerpo: 127 } as const;

/** La línea del agua queda 30 px por debajo de la cima de colisión de la roca (`rocaQueAsoma` en `levels.ts`). */
const ROCA_ASOMA_AGUA = 30;

function drawSeaRock(context: CanvasRenderingContext2D, image: HTMLImageElement, x: number, platform: { y: number; width: number; height: number }) {
  const escala = platform.width / ROCA_ASOMA.ancho;
  const fuente = image.naturalWidth / ROCA_ASOMA.ancho;
  const altoCima = ROCA_ASOMA.altoCima * escala;
  const cimaY = platform.y + ROCA_ASOMA_AGUA - ROCA_ASOMA.espuma * escala;
  const fondo = platform.y + platform.height;
  const altoCuerpo = ROCA_ASOMA.altoCuerpo * escala;
  for (let y = cimaY + altoCima; y < fondo; y += altoCuerpo) {
    const tramo = Math.min(altoCuerpo, fondo - y);
    context.drawImage(image, 0, ROCA_ASOMA.altoCima * fuente, image.naturalWidth, (tramo / escala) * fuente, x, y, platform.width, tramo);
  }
  context.drawImage(image, 0, 0, image.naturalWidth, ROCA_ASOMA.altoCima * fuente, x, cimaY, platform.width, altoCima);
}
