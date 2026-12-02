import type { BloomBridge, Level, Rect, SecretShop, SkyLift, Updraft } from "./types";
import { drawCartel, letraLienzo } from "./cartelLienzo";
import type { RasterAssets } from "./assets";
import type { LiveEnemy, LiveCannon, Cannonball, LiveWaterJumper } from "./gameState";
import { enemyY, lavaJetState, positiveModulo, waterJumperState } from "./gameState";
import { VIEW_WIDTH, VIEW_HEIGHT } from "./constants";
import { bloomBridgeState, type WolfSleepPhase } from "./worldMechanics";
import { drawMechanicSprite, drawMechanicStrip } from "./mechanicSprites.ts";
import { worldEnemySpriteSources } from "./worldEnemySprites.ts";
import { guardianBounds, type LiveChainGuardian } from "./chainGuardians";
import { starPowerLight } from "./starPowerVisuals.ts";
import { textoLienzo } from "../textos/index.ts";

const SKY_LIFT_CROPS = {
  platform: [0, 90, 870, 420], leverOff: [850, 35, 330, 475], leverOn: [1175, 35, 361, 475],
  rail: [175, 520, 250, 490], station: [550, 555, 510, 455], arrow: [1110, 555, 426, 445],
} as const;

function drawSkyLiftSprite(context: CanvasRenderingContext2D, image: HTMLImageElement, crop: readonly [number, number, number, number], x: number, y: number, width: number, height: number) {
  context.drawImage(image, crop[0], crop[1], crop[2], crop[3], x, y, width, height);
}

export function drawSkyLift(context: CanvasRenderingContext2D, lift: SkyLift, y: number, cameraX: number, active: boolean, nearby: boolean, image: HTMLImageElement) {
  const x = lift.x - cameraX;
  const leverX = lift.lever.x - cameraX;
  context.save();
  if (image.complete && image.naturalWidth) {
    context.globalAlpha = active ? .76 : .42;
    drawSkyLiftSprite(context, image, SKY_LIFT_CROPS.rail, x + lift.width / 2 - 23, lift.topY - 8, 46, lift.bottomY - lift.topY + 46);
    context.globalAlpha = 1;
    drawSkyLiftSprite(context, image, SKY_LIFT_CROPS.station, x - 5, lift.topY - 82, lift.width + 10, 94);
    drawSkyLiftSprite(context, image, active ? SKY_LIFT_CROPS.leverOn : SKY_LIFT_CROPS.leverOff,
      leverX - 1, lift.lever.y - 10, lift.lever.width + 2, lift.lever.height + 20);
    drawSkyLiftSprite(context, image, SKY_LIFT_CROPS.platform, x - 8, y - 24, lift.width + 16, lift.height + 50);
    if (nearby && !active) drawSkyLiftSprite(context, image, SKY_LIFT_CROPS.arrow,
      leverX + lift.lever.width / 2 - 23, lift.lever.y - 58, 46, 48);
  } else {
    context.fillStyle = active ? "#fff4bd" : "#e3d8f1";
    context.fillRect(x, y, lift.width, lift.height);
    context.fillStyle = active ? "#ffe06e" : "#bfa7d8";
    context.fillRect(leverX + 22, lift.lever.y, 24, lift.lever.height);
  }
  context.restore();
}

export function drawSecretShopDoor(context: CanvasRenderingContext2D, shop: SecretShop, cameraX: number, used: boolean, nearby: boolean, raster: RasterAssets) {
  const width = shop.width;
  const height = shop.height;
  const x = shop.x - cameraX;
  const y = shop.y;
  if (x + width < -20 || x > VIEW_WIDTH + 20) return;
  if (!drawMechanicSprite(context, raster.secretShopDoor, "secretShopDoor", used ? 2 : nearby ? 1 : 0, x, y, width, height)) {
    context.fillStyle = "#493058";
    context.fillRect(x, y, width, height);
    context.fillStyle = used ? "#927a9d" : "#e4ad76";
    context.fillRect(x + 7, y + 9, width - 14, height - 9);
    context.fillStyle = "#fff1ad";
    context.fillRect(x + width - 18, y + height / 2, 6, 6);
    drawTinySparkle(context, x + width / 2, y + 24, "#f6d37c");
  }
  if (nearby && !used) {
    context.save();
    context.fillStyle = "#fff2ae";
    context.font = "bold 30px monospace";
    context.textAlign = "center";
    context.fillText("↑", x + width / 2, y - 12);
    context.restore();
  }
}

export function drawStarAura(context: CanvasRenderingContext2D, player: Rect & { grounded?: boolean }, cameraX: number, remaining: number, duration: number, elapsed: number, reduceMotion: boolean, raster: RasterAssets) {
  const x = player.x + player.width / 2 - cameraX;
  const y = player.y + player.height / 2 - (player.grounded ? 24 : 0);
  const light = starPowerLight(elapsed, reduceMotion);
  context.save();
  context.globalAlpha = .72 + light.pulse * .28;
  context.shadowColor = "#fff1a1";
  context.shadowBlur = light.glow;
  if (!drawMechanicSprite(context, raster.starAura, "starAura", reduceMotion ? 0 : Math.floor(elapsed * 2), x - 80, y - 80, 160, 160)) {
    for (let index = 0; index < 7; index++) {
      const angle = index * Math.PI * 2 / 7 + (reduceMotion ? 0 : elapsed * .7);
      drawTinySparkle(context, x + Math.cos(angle) * 61, y + Math.sin(angle) * 68, index % 2 ? "#cfa0ff" : "#ffe49b");
    }
  }
  context.restore();
  context.save();
  context.fillStyle = "#493058";
  context.beginPath();
  context.arc(VIEW_WIDTH - 48, 48, 29, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#ffe49b";
  context.lineWidth = 5;
  context.beginPath();
  context.arc(VIEW_WIDTH - 48, 48, 25, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, Math.min(1, remaining / duration)));
  context.stroke();
  drawTinySparkle(context, VIEW_WIDTH - 48, 48, "#ffe49b");
  context.restore();
}

export function drawChainGuardian(context: CanvasRenderingContext2D, guardian: LiveChainGuardian, cameraX: number, raster: RasterAssets) {
  const bounds = guardianBounds(guardian);
  if (bounds.maxX + guardian.width - cameraX < -80 || bounds.minX - cameraX > VIEW_WIDTH + 80) return;
  const x = guardian.x - cameraX;
  const anchorX = guardian.anchorX - cameraX;
  const anchorY = guardian.groundY - 42;
  const width = guardian.width + 16;
  const height = width * 112 / 128;
  const top = guardian.groundY - height * 109 / 112;
  const collarX = x - 8 + (guardian.direction === 1 ? 70 : 58) * width / 128;
  const collarY = top + 46 * height / 112;
  const length = Math.hypot(collarX - anchorX, collarY - anchorY);
  const links = Math.max(1, Math.ceil(length / 13));
  const angle = Math.atan2(collarY - anchorY, collarX - anchorX);
  context.save();
  context.strokeStyle = guardian.phase === "warning" ? "#f6ca72" : "rgba(176,153,189,.45)";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(bounds.minX - cameraX, guardian.groundY - 2);
  context.lineTo(bounds.maxX + guardian.width - cameraX, guardian.groundY - 2);
  context.stroke();
  for (let index = 0; index <= links; index++) {
    const t = index / links;
    context.save();
    context.translate(anchorX + (collarX - anchorX) * t, anchorY + (collarY - anchorY) * t);
    context.rotate(angle);
    if (!drawMechanicSprite(context, raster.castleChainLink, "castleChainLink", 0, -8, -5, 16, 10)) {
      context.strokeStyle = "#c28a61";
      context.lineWidth = 3;
      context.beginPath();
      context.ellipse(0, 0, 7, 4, 0, 0, Math.PI * 2);
      context.stroke();
    }
    context.restore();
  }
  if (!drawMechanicSprite(context, raster.castleChainPost, "castleChainPost", 0, anchorX - 32, guardian.groundY - 80, 64, 80)) {
    context.fillStyle = "#695577";
    context.fillRect(anchorX - 16, guardian.groundY - 65, 32, 65);
    context.fillStyle = "#d49b67";
    context.fillRect(anchorX - 22, anchorY - 8, 44, 16);
  }
  context.save();
  if (guardian.direction === -1) {
    context.translate(x + guardian.width + 8, 0);
    context.scale(-1, 1);
  }
  const drawX = guardian.direction === -1 ? 0 : x - 8;
  const pose = guardian.phase === "warning" ? 1 : guardian.phase === "lunge" ? 2 + Math.floor(guardian.phaseAge * 12) % 2 : guardian.phase === "recovery" ? 3 : 0;
  if (!drawMechanicSprite(context, raster.castleHound, "castleHound", pose, drawX, top, width, height)) {
    context.fillStyle = "#352343";
    context.fillRect(drawX + 7, guardian.y + 12, guardian.width - 6, guardian.height - 19);
    context.fillRect(drawX + 10, guardian.groundY - 13, 13, 13);
    context.fillRect(drawX + guardian.width - 15, guardian.groundY - 13, 13, 13);
    context.fillStyle = guardian.phase === "warning" ? "#f6ca72" : "#7abeb9";
    context.fillRect(drawX + 10, guardian.y + 16, guardian.width - 12, 24);
    context.fillStyle = "#c28a61";
    context.fillRect(drawX + guardian.width - 25, guardian.y + 3, 37, 24);
    context.fillRect(drawX + guardian.width - 23, guardian.y - 6, 9, 15);
    context.fillStyle = "#fff1d5";
    context.fillRect(drawX + guardian.width - 17, guardian.y + 7, 6, 6);
  }
  context.restore();
  if (guardian.phase === "warning") {
    const centerX = x + guardian.width / 2;
    const warningY = top - 18;
    context.fillStyle = "#f6ca72";
    context.beginPath();
    context.arc(centerX, warningY, 13, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#352343";
    context.fillRect(centerX - 2, warningY - 8, 4, 10);
    context.fillRect(centerX - 2, warningY + 5, 4, 4);
  }
  context.restore();
}

const enemyAtlasCell = {
  slime: [0, 0], beetle: [1, 0], cloud: [2, 0], wolf: [3, 0],
  boar: [0, 1], bird: [1, 1], pirate: [2, 1], parrot: [3, 1],
} as const;

const enemyRasterSize = {
  slime: [48, 50], beetle: [50, 48], cloud: [56, 43], wolf: [64, 58],
  boar: [70, 58], bird: [52, 46], pirate: [52, 59], parrot: [58, 60],
} as const;

const drawAtlasCell = (context: CanvasRenderingContext2D, image: HTMLImageElement, columns: number, rows: number, column: number, row: number, x: number, y: number, width: number, height: number, alpha = 1) => {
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
  10: { ground: [70, 100, 610, 520], ledge: [815, 95, 720, 435], wall: [1730, 100, 275, 520] },
  11: { ground: [55, 75, 780, 550], ledge: [895, 75, 660, 520], wall: [1640, 70, 350, 555] },
  12: { ground: [45, 115, 745, 525], ledge: [855, 110, 685, 445], wall: [1610, 5, 390, 650] },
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
    context.drawImage(image, sx, sy, sw, sh, x, y, width, height);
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

const drawAdventureTerrain = (context: CanvasRenderingContext2D, image: HTMLImageElement, world: 14 | 15 | 16, part: "ground" | "ledge" | "wall", x: number, y: number, width: number, height: number) => {
  if (!image.complete || !image.naturalWidth) return false;
  const crops = world === 14
    ? { ground: [.008, .515, .52, .35], ledge: [.53, .515, .29, .35], wall: [.825, .11, .17, .77] }
    : world === 16
      ? { ground: [.03, .08, .94, .30], ledge: [.17, .53, .36, .33], wall: [.705, .41, .16, .54] }
    : { ground: [.008, .245, .77, .30], ledge: [.018, .63, .75, .30], wall: [.77, .025, .225, .94] };
  const [sx, sy, sw, sh] = crops[part].map((value, index) => value * (index % 2 === 0 ? image.naturalWidth : image.naturalHeight));
  const tileWidth = part === "ground" ? 190 : width;
  // Los atlas dejan aire transparente encima de la arena, la piedra y el metal. Lo compensamos
  // solo al dibujar: la superficie visible queda en la misma línea que la colisión (y = platform.y).
  // Valores medidos sobre la primera fila opaca de cada recorte; el suelo se estira hasta y + 120.
  const surfaceLift = world === 14 ? (part === "ground" ? 40 : 11) : world === 15 ? (part === "ground" ? 11 : 3) : 0;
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

const drawCollectibleSprite = (context: CanvasRenderingContext2D, image: HTMLImageElement, column: number, row: number, x: number, y: number, width: number, height: number) =>
  drawAtlasCell(context, image, 4, 2, column, row, x, y, width, height);

const stampTileTexture = (context: CanvasRenderingContext2D, image: HTMLImageElement | undefined, tile: number, x: number, y: number, width: number, height: number, alpha = 0.28) => {
  if (!image?.complete || !image.naturalWidth || width < 20 || height < 8) return;
  const size = 54;
  for (let stampX = x; stampX < x + width; stampX += size) {
    drawAtlasCell(context, image, 2, 2, tile % 2, Math.floor(tile / 2), stampX, y, Math.min(size, x + width - stampX), height, alpha);
  }
};

const stampPlatformTile = (context: CanvasRenderingContext2D, image: HTMLImageElement | undefined, world: Level["world"], x: number, y: number, width: number, height: number) => {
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

const stampWorldTile = (context: CanvasRenderingContext2D, image: HTMLImageElement | undefined, column: number, row: number, x: number, y: number, width: number, height: number, alpha = 1) => {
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

const worldPlatformCells = (world: Level["world"]) => {
  if (world === 1) return { top: [0, 0] as const, body: [1, 0] as const, branch: [1, 1] as const };
  if (world === 2) return { top: [0, 0] as const, body: [0, 0] as const, branch: [1, 1] as const };
  if (world === 3) return { top: [1, 0] as const, body: [1, 0] as const, branch: [1, 1] as const };
  if (world === 4) return { top: [1, 0] as const, body: [0, 0] as const, branch: [1, 1] as const };
  if (world === 5) return { top: [1, 0] as const, body: [0, 0] as const, branch: [1, 1] as const };
  return { top: [1, 0] as const, body: [1, 0] as const, branch: [1, 1] as const };
};

const drawEnemyAtlasSprite = (context: CanvasRenderingContext2D, image: HTMLImageElement, column: number, row: number, x: number, y: number, width: number, height: number) => {
  const cellWidth = image.naturalWidth / 4;
  const cellHeight = image.naturalHeight / 2;
  const sourceTop = row === 0 ? cellHeight * 0.31 : cellHeight * 0.08;
  const sourceHeight = row === 0 ? cellHeight * 0.67 : cellHeight * 0.84;
  // Los jabalíes y pájaros ocupan el ancho completo de su celda: no añadimos
  // margen lateral al leer el atlas para no cortarles el hocico ni el pico.
  context.drawImage(image, column * cellWidth, row * cellHeight + sourceTop, cellWidth, sourceHeight, x, y, width, height);
};

const drawPixelCloud = (context: CanvasRenderingContext2D, x: number, y: number, color: string, shadow = "#bdd4dc") => {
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

function drawHappySun(context: CanvasRenderingContext2D, x: number, y: number, sunset: boolean, pirate: boolean, frame: number, collectibles?: HTMLImageElement) {
  if (collectibles && drawCollectibleSprite(context, collectibles, 0, 1, x - 2, y - 2, 84, 84)) return;
  context.fillStyle = sunset ? "#ffd084" : "#ffe36f";
  context.fillRect(x + 27, y, 14, 12);
  context.fillRect(x + 27, y + 68, 14, 12);
  context.fillRect(x, y + 27, 12, 14);
  context.fillRect(x + 68, y + 27, 12, 14);
  context.fillRect(x + 8, y + 8, 12, 12);
  context.fillRect(x + 60, y + 8, 12, 12);
  context.fillRect(x + 8, y + 60, 12, 12);
  context.fillRect(x + 60, y + 60, 12, 12);
  context.fillStyle = sunset ? "#ffc15f" : "#ffdf55";
  context.fillRect(x + 12, y + 12, 56, 56);
  context.fillRect(x + 5, y + 25, 70, 30);
  context.fillStyle = "#5a3b48";
  const blinking = Math.floor(frame / 80) % 5 === 4;
  context.fillRect(x + 25, y + (blinking ? 35 : 31), 6, blinking ? 3 : 8);
  if (pirate) {
    context.fillRect(x + 47, y + 29, 11, 11);
    context.fillRect(x + 42, y + 33, 22, 4);
  } else {
    context.fillRect(x + 49, y + (blinking ? 35 : 31), 6, blinking ? 3 : 8);
  }
  context.fillRect(x + 31, y + 49, 18, 5);
  context.fillStyle = "#f08a72";
  context.fillRect(x + 17, y + 44, 8, 5);
  context.fillRect(x + 55, y + 44, 8, 5);
}

function drawHappyMoon(context: CanvasRenderingContext2D, x: number, y: number, catMoon: boolean, frame: number, collectibles?: HTMLImageElement) {
  if (collectibles && drawCollectibleSprite(context, collectibles, 1, 1, x - 2, y - 2, 84, 84)) return;
  context.fillStyle = "#fff0ad";
  if (catMoon) {
    context.fillRect(x + 12, y + 3, 18, 20);
    context.fillRect(x + 50, y + 3, 18, 20);
  }
  context.fillRect(x + 10, y + 12, 60, 60);
  context.fillRect(x + 3, y + 25, 74, 34);
  context.fillStyle = "#e6cf91";
  context.fillRect(x + 18, y + 19, 9, 8);
  context.fillRect(x + 57, y + 50, 8, 8);
  context.fillRect(x + 21, y + 57, 6, 6);
  context.fillStyle = "#4a3b61";
  const blinking = Math.floor(frame / 95) % 5 === 4;
  context.fillRect(x + 24, y + (blinking ? 39 : 36), 6, blinking ? 3 : 7);
  context.fillRect(x + 50, y + (blinking ? 39 : 36), 6, blinking ? 3 : 7);
  context.fillRect(x + 32, y + 51, 16, 5);
  context.fillStyle = "#e794a0";
  context.fillRect(x + 16, y + 47, 8, 5);
  context.fillRect(x + 56, y + 47, 8, 5);
}

function drawCaveBackground(context: CanvasRenderingContext2D, cameraX: number, frame: number, cave: HTMLImageElement) {
  context.fillStyle = "#120d24";
  context.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  context.fillStyle = "#20183c";
  context.fillRect(0, 118, VIEW_WIDTH, 338);

  const wallOffset = positiveModulo(cameraX * 0.08, 210);
  for (let index = -1; index < 6; index += 1) {
    const x = index * 210 - wallOffset;
    drawAtlasCell(context, cave, 4, 2, 2, 0, x, 105 + (index % 2) * 28, 210, 270, 0.28);
  }

  context.fillStyle = "#2b2050";
  context.fillRect(0, 0, VIEW_WIDTH, 38);
  const ceilingOffset = positiveModulo(cameraX * 0.2, 150);
  for (let index = -1; index < 8; index += 1) {
    const x = index * 150 - ceilingOffset;
    const depth = 58 + positiveModulo(index * 17, 48);
    context.beginPath();
    context.moveTo(x, 28);
    context.lineTo(x + 42, 28);
    context.lineTo(x + 72, depth);
    context.lineTo(x + 102, 28);
    context.lineTo(x + 150, 28);
    context.lineTo(x + 150, 0);
    context.lineTo(x, 0);
    context.closePath();
    context.fill();
  }

  const lavaY = 454 + Math.round(Math.sin(frame * 0.08) * 2);
  context.fillStyle = "#7b1838";
  context.fillRect(0, 448, VIEW_WIDTH, VIEW_HEIGHT - 448);
  for (let x = -positiveModulo(cameraX * 0.28, 176) - 30; x < VIEW_WIDTH + 176; x += 176) {
    drawAtlasCell(context, cave, 4, 2, 3, 0, x, lavaY, 184, 100);
  }
  context.fillStyle = frame % 28 < 14 ? "#ffd05a" : "#ff8a35";
  for (let index = 0; index < 8; index += 1) {
    const x = positiveModulo(index * 151 - cameraX * 0.35, VIEW_WIDTH + 40) - 20;
    const y = 474 + positiveModulo(index * 23, 44);
    context.fillRect(Math.round(x), y, index % 2 ? 6 : 9, 4);
  }

  for (let index = 0; index < 7; index += 1) {
    const x = index * 190 - positiveModulo(cameraX * 0.32, 190) - 20;
    drawAtlasCell(context, cave, 4, 2, 3, 1, x, 350 + (index % 2) * 24, 66, 82, 0.72);
  }
}

export function drawBackground(context: CanvasRenderingContext2D, level: Level, cameraX: number, frame: number, raster: RasterAssets, cameraY = 0) {
  if (level.theme === "water-lagoon") {
    context.fillStyle = "#157b9d";
    context.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    if (raster.waterBackground.complete && raster.waterBackground.naturalWidth) {
      // La orilla de la ilustración queda exactamente en la superficie jugable (y=120).
      const offset = positiveModulo(cameraX * 0.13, VIEW_WIDTH);
      const sourceWidth = raster.waterBackground.naturalWidth;
      const sourceHeight = raster.waterBackground.naturalHeight;
      for (const x of [-offset, VIEW_WIDTH - offset]) {
        context.drawImage(raster.waterBackground, 0, 0, sourceWidth, 215, x, 0, VIEW_WIDTH, 120);
        context.drawImage(raster.waterBackground, 0, 215, sourceWidth, sourceHeight - 215, x, 120, VIEW_WIDTH, VIEW_HEIGHT - 120);
      }
    }
    context.fillStyle = "rgba(5,45,84,.18)";
    context.fillRect(0, 120, VIEW_WIDTH, VIEW_HEIGHT - 120);
    return;
  }
  const illustratedBackground = raster.worldBackground;
  if (level.world <= 12 && level.world !== 8 && illustratedBackground.complete && illustratedBackground.naturalWidth) {
    const imageRatio = illustratedBackground.naturalWidth / illustratedBackground.naturalHeight;
    const viewRatio = VIEW_WIDTH / VIEW_HEIGHT;
    const sourceWidth = imageRatio > viewRatio ? illustratedBackground.naturalHeight * viewRatio : illustratedBackground.naturalWidth;
    const sourceHeight = imageRatio > viewRatio ? illustratedBackground.naturalHeight : illustratedBackground.naturalWidth / viewRatio;
    const sourceX = (illustratedBackground.naturalWidth - sourceWidth) / 2;
    const sourceY = (illustratedBackground.naturalHeight - sourceHeight) / 2;
    const scroll = cameraX * .1;
    const firstPanel = Math.floor(scroll / VIEW_WIDTH);
    for (let panel = firstPanel; panel <= firstPanel + 1; panel += 1) {
      const x = panel * VIEW_WIDTH - scroll;
      context.save();
      context.translate(x + (panel % 2 ? VIEW_WIDTH : 0), 0);
      if (panel % 2) context.scale(-1, 1);
      context.drawImage(illustratedBackground, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, VIEW_WIDTH, VIEW_HEIGHT);
      context.restore();
    }
    context.fillStyle = level.theme === "haunted-castle" ? "rgba(10,8,30,.2)" : level.theme === "dragon-volcano" ? "rgba(70,16,24,.1)" : "rgba(20,45,55,.08)";
    context.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    if (level.theme === "dragon-volcano") {
      for (let index = 0; index < 16; index += 1) drawTinySparkle(context, positiveModulo(index * 151 - cameraX * .2, VIEW_WIDTH), 70 + positiveModulo(index * 79 + frame, 330), index % 2 ? "#ffb04a" : "#ff6c62", 2);
    }
    if (level.theme === "ice-mountain") {
      for (let index = 0; index < 34; index += 1) {
        context.fillStyle = "rgba(255,255,255,.8)";
        context.fillRect(positiveModulo(index * 97 - cameraX * .13, VIEW_WIDTH), positiveModulo(index * 61 + frame * .35, 440), index % 3 ? 3 : 5, index % 3 ? 3 : 5);
      }
    }
    return;
  }
  if (level.theme === "haunted-castle") {
    context.fillStyle = "#160f2e";
    context.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    context.fillStyle = "#22183c";
    for (let x = -positiveModulo(cameraX * 0.12, 110); x < VIEW_WIDTH + 110; x += 110) {
      for (let y = 0; y < VIEW_HEIGHT; y += 105) {
        drawCastleSprite(context, raster.castle, "wall", x, y, 112, 106, 0.3);
      }
    }
    for (let index = -1; index < 7; index += 1) {
      const x = index * 185 - positiveModulo(cameraX * 0.2, 185);
      context.fillStyle = "#0d0e26";
      context.fillRect(x + 52, 107, 60, 184);
      context.fillRect(x + 64, 93, 36, 14);
      context.fillStyle = "#79559c";
      context.fillRect(x + 61, 121, 42, 134);
      context.fillStyle = "#bc8ac8";
      context.fillRect(x + 77, 120, 9, 134);
      context.fillStyle = "#382953";
      context.fillRect(x + 61, 198, 42, 8);
    }
    for (let index = 0; index < 12; index += 1) {
      const x = positiveModulo(index * 147 - cameraX * 0.17, VIEW_WIDTH);
      const y = 62 + positiveModulo(index * 83, 300);
      drawTinySparkle(context, x, y, index % 2 ? "#d7b5f8" : "#8fe2dc", index % 3 === 0 ? 2 : 1);
    }
    context.fillStyle = "#080b20";
    context.fillRect(0, 455, VIEW_WIDTH, 85);
    return;
  }
  if (level.theme === "dinosaur-island") {
    const gradient = context.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
    gradient.addColorStop(0, "#57c9f4");
    gradient.addColorStop(0.58, "#bdebd5");
    gradient.addColorStop(1, "#2c9a91");
    context.fillStyle = gradient;
    context.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    context.fillStyle = "#eef7cf";
    context.beginPath();
    context.arc(785, 78, 45, 0, Math.PI * 2);
    context.fill();
    for (let index = -1; index < 7; index += 1) {
      const x = index * 210 - positiveModulo(cameraX * 0.12, 210);
      context.fillStyle = index % 2 ? "#538b68" : "#477c62";
      context.beginPath();
      context.moveTo(x, 390);
      context.lineTo(x + 92, 215 + positiveModulo(index * 37, 70));
      context.lineTo(x + 210, 390);
      context.closePath();
      context.fill();
    }
    context.fillStyle = "#286c55";
    for (let index = -1; index < 10; index += 1) {
      const x = index * 128 - positiveModulo(cameraX * 0.31, 128);
      const top = 335 - positiveModulo(index * 29, 72);
      context.fillRect(x + 58, top, 13, 122);
      context.beginPath();
      context.arc(x + 64, top + 12, 54, Math.PI, Math.PI * 2);
      context.fill();
      context.fillStyle = index % 2 ? "#349163" : "#2d805b";
    }
    context.fillStyle = "#157b83";
    context.fillRect(0, 448, VIEW_WIDTH, VIEW_HEIGHT - 448);
    return;
  }
  if (level.theme === "dragon-volcano") {
    const gradient = context.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
    gradient.addColorStop(0, "#301b55"); gradient.addColorStop(.55, "#a13b55"); gradient.addColorStop(1, "#f08a3c");
    context.fillStyle = gradient; context.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    context.fillStyle = "#f8c45c"; context.beginPath(); context.arc(780, 84, 42, 0, Math.PI * 2); context.fill();
    for (let index = -1; index < 7; index += 1) {
      const x = index * 210 - positiveModulo(cameraX * .12, 210);
      context.fillStyle = index % 2 ? "#4b2747" : "#5d2e4d";
      context.beginPath(); context.moveTo(x, 430); context.lineTo(x + 105, 185 + positiveModulo(index * 33, 90)); context.lineTo(x + 220, 430); context.fill();
      context.fillStyle = "#ff7143"; context.beginPath(); context.moveTo(x + 86, 240); context.lineTo(x + 105, 185 + positiveModulo(index * 33, 90)); context.lineTo(x + 127, 248); context.fill();
    }
    for (let index = 0; index < 16; index += 1) drawTinySparkle(context, positiveModulo(index * 151 - cameraX * .2, VIEW_WIDTH), 70 + positiveModulo(index * 79 + frame, 330), index % 2 ? "#ffb04a" : "#ff6c62", 2);
    context.fillStyle = "#481d35"; context.fillRect(0, 448, VIEW_WIDTH, 92);
    return;
  }
  if (level.theme === "giant-valley") {
    const gradient = context.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
    gradient.addColorStop(0, "#7ed7f0"); gradient.addColorStop(.62, "#d6f3bd"); gradient.addColorStop(1, "#73c875");
    context.fillStyle = gradient; context.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    for (let index = -1; index < 8; index += 1) {
      const x = index * 155 - positiveModulo(cameraX * .18, 155);
      const height = 170 + positiveModulo(index * 47, 145);
      context.fillStyle = index % 2 ? "#338b52" : "#45a760"; context.fillRect(x + 70, 455 - height, 18, height);
      context.fillStyle = index % 3 === 0 ? "#f68bb7" : index % 3 === 1 ? "#f4cf5d" : "#9d7be5";
      context.beginPath();
      for (let petal = 0; petal < 6; petal += 1) { const angle = petal * Math.PI / 3; context.moveTo(x + 79, 455 - height); context.arc(x + 79 + Math.cos(angle) * 34, 455 - height + Math.sin(angle) * 34, 28, 0, Math.PI * 2); }
      context.fill(); context.fillStyle = "#7b4b35"; context.beginPath(); context.arc(x + 79, 455 - height, 20, 0, Math.PI * 2); context.fill();
    }
    context.fillStyle = "#2b834b"; context.fillRect(0, 448, VIEW_WIDTH, 92);
    return;
  }
  if (level.world === 13) {
    context.fillStyle = level.theme === "winter-snow" ? "#254861" : "#47343c";
    context.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    const image = raster.holidayBackground;
    if (image?.complete && image.naturalWidth) {
      // Mirror adjacent panels to join their edges without a hard repeat seam.
      const scroll = cameraX * .12;
      const firstPanel = Math.floor(scroll / VIEW_WIDTH);
      for (let panel = firstPanel; panel <= firstPanel + 1; panel++) {
        const x = panel * VIEW_WIDTH - scroll;
        context.save();
        context.translate(x + (panel % 2 ? VIEW_WIDTH : 0), 0);
        if (panel % 2) context.scale(-1, 1);
        const crop = level.theme === "toy-factory" ? .58 : level.theme === "gift-warehouse" ? .75 : 1;
        context.drawImage(image, image.naturalWidth * (1 - crop) / 2, 0, image.naturalWidth * crop, image.naturalHeight * crop, 0, 0, VIEW_WIDTH, VIEW_HEIGHT);
        context.restore();
      }
      context.fillStyle = "rgba(21,23,43,.12)";
      context.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    }
    return;
  }
  if (level.world === 17) {
    context.fillStyle = "#72cfee";
    context.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    const image = raster.adventureBackground;
    if (image?.complete && image.naturalWidth) {
      const progress = Math.max(0, Math.min(1, cameraY / Math.max(1, (level.height ?? VIEW_HEIGHT) - VIEW_HEIGHT)));
      const sourceHeight = image.naturalHeight * .52;
      const sourceY = progress * (image.naturalHeight - sourceHeight);
      context.drawImage(image, 0, sourceY, image.naturalWidth, sourceHeight, 0, 0, VIEW_WIDTH, VIEW_HEIGHT);
      context.fillStyle = "rgba(42,31,92,.06)";
      context.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    }
    return;
  }
  if (level.world === 14 || level.world === 15 || level.world === 16) {
    context.fillStyle = level.world === 14 ? "#e7b45e" : level.world === 15 ? "#7dc5e8" : "#6a4fa3";
    context.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    const image = raster.adventureBackground;
    if (image?.complete && image.naturalWidth) {
      const scroll = cameraX * .1;
      const panelWidth = VIEW_WIDTH;
      const firstPanel = Math.floor(scroll / panelWidth);
      for (let panel = firstPanel; panel <= firstPanel + 1; panel += 1) {
        const x = panel * panelWidth - scroll;
        context.save(); context.translate(x + (panel % 2 ? panelWidth : 0), 0);
        if (panel % 2) context.scale(-1, 1);
        context.drawImage(image, 0, 0, image.naturalWidth, image.naturalHeight, 0, 0, panelWidth, VIEW_HEIGHT);
        context.restore();
      }
      context.fillStyle = level.world === 14 ? "rgba(122,65,25,.08)" : level.world === 15 ? "rgba(20,48,78,.08)" : "rgba(45,22,76,.08)";
      context.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    }
    return;
  }
  if (level.theme === "ice-mountain") {
    const gradient = context.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
    gradient.addColorStop(0, "#455ca4"); gradient.addColorStop(.48, "#9bd8ee"); gradient.addColorStop(1, "#e9fbff");
    context.fillStyle = gradient; context.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    context.globalAlpha = .5;
    ["#8df4d4", "#b084e9", "#71d9f1"].forEach((color, index) => { context.strokeStyle = color; context.lineWidth = 22; context.beginPath(); context.moveTo(-40, 75 + index * 28); context.bezierCurveTo(220, 10 + index * 25, 560, 155 + index * 12, 1000, 38 + index * 36); context.stroke(); });
    context.globalAlpha = 1;
    for (let index = -1; index < 7; index += 1) { const x = index * 210 - positiveModulo(cameraX * .12, 210); context.fillStyle = index % 2 ? "#6383aa" : "#789abd"; context.beginPath(); context.moveTo(x, 440); context.lineTo(x + 105, 170 + positiveModulo(index * 31, 90)); context.lineTo(x + 220, 440); context.fill(); context.fillStyle = "#f5fdff"; context.beginPath(); context.moveTo(x + 72, 255); context.lineTo(x + 105, 170 + positiveModulo(index * 31, 90)); context.lineTo(x + 143, 268); context.fill(); }
    for (let index = 0; index < 34; index += 1) { context.fillStyle = "rgba(255,255,255,.8)"; context.fillRect(positiveModulo(index * 97 - cameraX * .13, VIEW_WIDTH), positiveModulo(index * 61 + frame * .35, 440), index % 3 ? 3 : 5, index % 3 ? 3 : 5); }
    context.fillStyle = "#dff8ff"; context.fillRect(0, 448, VIEW_WIDTH, 92);
    return;
  }
  if (level.theme === "crystal-cave") {
    drawCaveBackground(context, cameraX, frame, raster.cave);
    return;
  }
  if (level.theme === "secret-sky") {
    context.fillStyle = "#77cdf5";
    context.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    context.fillStyle = "#c6efff";
    context.fillRect(0, 255, VIEW_WIDTH, 285);
    for (let index = 0; index < 12; index += 1) {
      const x = index * 190 - positiveModulo(cameraX * 0.12, 190) - 70;
      drawPixelCloud(context, x, 48 + positiveModulo(index * 67, 250), index % 2 ? "#fff8ff" : "#f7edff", "#c4bff2");
    }
    const rainbowX = 710 - positiveModulo(cameraX * 0.04, 900);
    ["#ec6fa7", "#f4ad55", "#ffe56d", "#79d18d", "#70bde8", "#aa83dc"].forEach((color, index) => {
      context.strokeStyle = color;
      context.lineWidth = 9;
      context.beginPath();
      context.arc(rainbowX, 310, 155 - index * 9, Math.PI, Math.PI * 2);
      context.stroke();
    });
    for (let index = 0; index < 14; index += 1) {
      drawTinySparkle(context, positiveModulo(index * 173 - cameraX * 0.2, VIEW_WIDTH), 55 + positiveModulo(index * 83, 350), index % 2 ? "#fff5a9" : "#f9d3ff", index % 3 === 0 ? 2 : 1);
    }
    return;
  }
  const storm = level.theme === "boar-storm" || level.theme === "sky-storm";
  const night = level.theme === "forest-night" || level.theme === "wolf-moon" || level.theme === "boar-storm";
  const wolves = level.world === 3;
  const boars = level.world === 4;
  const pirates = level.world === 5;
  const forest = level.world >= 2 && level.world <= 4;
  const sunset = level.theme === "orchard-sunset" || level.theme === "forest-dusk" || level.theme === "wolf-pines";
  const sky = level.theme === "sky-storm" ? "#596581" : pirates ? "#72c8ed" : storm ? "#45475f" : boars ? "#d39462" : night ? "#171a3d" : wolves ? "#8d7894" : sunset ? "#f7a873" : "#91dcf4";
  context.fillStyle = sky;
  context.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

  const lowerSky = pirates ? (storm ? "#75829b" : "#a7e2ed") : night ? "#292653" : boars ? "#e3ad78" : sunset ? "#f2c07e" : "#bfe8e5";
  context.fillStyle = lowerSky;
  context.fillRect(0, 255, VIEW_WIDTH, 285);
  context.fillStyle = night ? "rgba(213,190,241,.12)" : "rgba(255,248,220,.2)";
  for (let x = -((cameraX * 0.04) % 36); x < VIEW_WIDTH; x += 36) {
    const y = 170 + ((Math.floor((x + cameraX) / 36) % 4) * 22);
    context.fillRect(Math.round(x), y, 5, 5);
  }

  if (night) {
    drawHappyMoon(context, 770, 46, level.world === 2, frame, raster.collectibles);
    context.fillStyle = "#f5dfff";
    for (let index = 0; index < 18; index += 1) {
      const x = (index * 157 + 43) % VIEW_WIDTH;
      const y = 28 + ((index * 61) % 180);
      context.fillRect(x, y, index % 3 === 0 ? 4 : 2, index % 3 === 0 ? 4 : 2);
    }
  } else {
    drawHappySun(context, 770, 46, sunset || storm, pirates, frame, raster.collectibles);
  }

  const cloudColor = level.theme === "sky-storm" ? "#aeb8ce" : storm ? "#77758b" : night ? "#5c548c" : boars ? "#ffe1b5" : sunset ? "#ffe0cf" : "#f8fdff";
  const cloudShadow = level.theme === "sky-storm" ? "#727d98" : night ? "#3c3a69" : sunset ? "#d69b9c" : "#b7d9df";
  for (let index = 0; index < 7; index += 1) {
    const x = index * 310 - ((cameraX * 0.12) % 310) - 90;
    drawPixelCloud(context, x, 72 + (index % 3) * 48, cloudColor, cloudShadow);
  }

  const farColor = pirates ? (storm ? "#44506c" : "#7fb6c9") : boars ? (storm ? "#313c45" : "#596548") : wolves ? "#303956" : forest ? (night ? "#342c5f" : "#5d617b") : sunset ? "#c86d68" : "#6db6b1";
  context.fillStyle = farColor;
  if (pirates) {
    for (let index = -1; index < 6; index += 1) {
      const x = index * 230 - ((cameraX * 0.18) % 230);
      drawPixelCloud(context, x, 330 + (index % 2) * 55, farColor, storm ? "#30384f" : "#4f8397");
      context.fillStyle = storm ? "#343c58" : "#557b91";
      context.fillRect(Math.round(x + 35), 385 + (index % 2) * 55, 54, 10);
      context.fillRect(Math.round(x + 48), 395 + (index % 2) * 55, 28, 15);
    }
  } else {
    const mountainScroll = cameraX * 0.18;
    const firstMountain = Math.floor(mountainScroll / 180) - 1;
    for (let index = firstMountain; index < firstMountain + 8; index += 1) {
      const x = index * 180 - mountainScroll;
      const peak = 270 + positiveModulo(index, 3) * 30;
      context.beginPath();
      context.moveTo(x, 430);
      context.lineTo(x + 72, peak);
      context.lineTo(x + 96, peak + 26);
      context.lineTo(x + 180, 430);
      context.closePath();
      context.fill();
      context.fillStyle = night ? "rgba(220,211,244,.08)" : "rgba(255,244,218,.16)";
      context.beginPath();
      context.moveTo(x + 72, peak);
      context.lineTo(x + 96, peak + 26);
      context.lineTo(x + 118, 365);
      context.closePath();
      context.fill();
      context.fillStyle = farColor;
    }
  }

  const treeSpacing = level.world === 2 ? 190 : forest ? 165 : 220;
  const firstTree = Math.floor((cameraX * 0.45) / treeSpacing) - 2;
  const visibleTrees = Math.ceil(VIEW_WIDTH / treeSpacing) + 4;
  for (let index = firstTree; !pirates && index < firstTree + visibleTrees; index += 1) {
    const x = index * treeSpacing - cameraX * 0.45;
    const tall = 118 + positiveModulo(index * 19, 42);
    context.fillStyle = boars ? "#50372f" : wolves ? "#252a3c" : night ? "#281c49" : forest ? "#3d665e" : "#725039";
    context.fillRect(Math.round(x + 64), 430 - tall, 28, tall);
    context.fillStyle = boars ? "#7d5238" : wolves ? "#394256" : night ? "#493b77" : forest ? "#56806b" : "#9a6748";
    context.fillRect(Math.round(x + 69), 438 - tall, 7, tall - 18);
    context.fillStyle = boars ? (storm ? "#405347" : "#57744d") : wolves ? "#34485a" : night ? "#40366d" : forest ? "#477d68" : "#4d9b63";
    if (wolves) {
      for (let tier = 0; tier < 3; tier += 1) {
        context.beginPath();
        context.moveTo(Math.round(x + 76), 246 + tier * 44 - (index % 2) * 18);
        context.lineTo(Math.round(x + 16 - tier * 5), 348 + tier * 20);
        context.lineTo(Math.round(x + 137 + tier * 5), 348 + tier * 20);
        context.closePath();
        context.fill();
      }
      context.fillStyle = "#4d6570";
      context.fillRect(Math.round(x + 34), 335, 18, 6);
      context.fillRect(Math.round(x + 102), 369, 16, 6);
    } else if (boars) {
      context.fillRect(Math.round(x + 4), 285 - (index % 2) * 20, 145, 58);
      context.fillRect(Math.round(x + 22), 325 - (index % 2) * 20, 112, 46);
      context.fillStyle = storm ? "#526b57" : "#71935a";
      context.fillRect(Math.round(x + 18), 292 - (index % 2) * 20, 48, 11);
      context.fillRect(Math.round(x + 82), 332 - (index % 2) * 20, 42, 9);
      context.fillStyle = "#b57b3e";
      context.fillRect(Math.round(x + 30), 311 - (index % 2) * 20, 8, 8);
      context.fillRect(Math.round(x + 110), 300 - (index % 2) * 20, 8, 8);
    } else {
      const crownY = 290 - positiveModulo(index, 2) * 18;
      const crownInset = level.world === 2 ? 12 : 0;
      context.fillStyle = forest ? (night ? "#302754" : "#365b4f") : "#356f47";
      context.fillRect(Math.round(x + 19 + crownInset), crownY - 9, 110 - crownInset * 2, 87);
      context.fillRect(Math.round(x - 5 + crownInset), crownY + 26, 165 - crownInset * 2, 66);
      context.fillRect(Math.round(x + 45), crownY - 25, 61, 35);
      context.fillStyle = night ? "#40366d" : forest ? "#477d68" : "#4d9b63";
      context.fillRect(Math.round(x + 24 + crownInset), crownY - 4, 99 - crownInset * 2, 74);
      context.fillRect(Math.round(x + 2 + crownInset), crownY + 31, 151 - crownInset * 2, 52);
      context.fillRect(Math.round(x + 50), crownY - 19, 51, 25);
      context.fillStyle = night ? "#574982" : forest ? "#609478" : "#69b66f";
      context.fillRect(Math.round(x + 18 + crownInset), crownY + 7, 44, 13);
      context.fillRect(Math.round(x + 84 - crownInset), crownY + 48, 49, 11);
    }
    if (!forest) {
      context.fillStyle = "#e74b54";
      context.fillRect(Math.round(x + 35), 320, 10, 10);
      context.fillRect(Math.round(x + 108), 300, 10, 10);
      context.fillRect(Math.round(x + 78), 348, 10, 10);
    }
  }

  if (forest) {
    context.fillStyle = night ? "#f2d06b" : "#fff1a3";
    for (let index = 0; index < 20; index += 1) {
      const x = ((index * 173 - cameraX * 0.7) % (VIEW_WIDTH + 80)) - 20;
      const y = 210 + ((index * 47) % 190);
      context.fillRect(Math.round(x), y, 4, 4);
    }
  }

  if (pirates) {
    for (let index = 0; index < 7; index += 1) {
      const x = ((index * 181 - cameraX * 0.5) % (VIEW_WIDTH + 120)) - 40;
      drawTinySparkle(context, x, 205 + (index % 3) * 55, storm ? "#d7def0" : "#fff4b0", index % 3 === 0 ? 2 : 1);
    }
  }
}

export function drawAmbientForeground(context: CanvasRenderingContext2D, level: Level, cameraX: number, frame: number) {
  if (level.world >= 3 && level.world <= 4) {
    const leafColor = level.world === 3 ? "#263645" : level.world === 4 ? "#40573b" : "#3c6857";
    context.fillStyle = leafColor;
    for (let index = 0; index < 8; index += 1) {
      const side = index % 2 === 0 ? -1 : 1;
      const x = side < 0 ? (index * 17) % 75 - 28 : VIEW_WIDTH - ((index * 19) % 78) - 24;
      const y = 34 + ((index * 79 + Math.floor(cameraX * 0.08)) % 360);
      context.fillRect(x, y, 34, 12);
      context.fillRect(x + (side < 0 ? 10 : -10), y + 9, 29, 10);
    }
  } else if (level.world === 2) {
    for (let index = 0; index < 8; index += 1) {
      const x = positiveModulo(index * 139 + frame * 0.35, VIEW_WIDTH);
      const y = 120 + positiveModulo(index * 67 + frame * 0.2, 310);
      drawTinySparkle(context, x, y, index % 2 ? "#f4d76f" : "#cfa5ef");
    }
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
  const earth = world === 1 ? "#9a5d3b" : world === 2 ? "#3c4c50" : world === 3 ? "#303846" : "#493d32";
  const top = world === 1 ? "#62b45b" : world === 2 ? "#618766" : world === 3 ? "#526c5b" : "#65834c";
  const texture = world === 1 ? "#c9834d" : world === 2 ? "#536a60" : world === 3 ? "#465363" : "#6a5940";
  context.fillStyle = "#291d2c";
  context.fillRect(x - 3, platform.y - 3, platform.width + 6, platform.height + 3);
  context.fillStyle = earth;
  context.fillRect(x, platform.y, platform.width, platform.height);
  context.fillStyle = top;
  context.fillRect(x, platform.y, platform.width, 14);
  context.fillStyle = world === 1 ? "#91d565" : "#88aa65";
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

export function drawApple(context: CanvasRenderingContext2D, x: number, y: number, collectibles?: HTMLImageElement) {
  if (collectibles && drawCollectibleSprite(context, collectibles, 0, 0, x - 6, y - 11, 46, 46)) return;
  context.fillStyle = "#382332";
  context.fillRect(x + 1, y + 3, 30, 25);
  context.fillRect(x - 3, y + 8, 38, 14);
  context.fillStyle = "#5a382d";
  context.fillRect(x + 14, y - 8, 5, 10);
  context.fillStyle = "#5eb454";
  context.fillRect(x + 18, y - 7, 10, 6);
  context.fillStyle = "#e94255";
  context.fillRect(x + 3, y + 2, 26, 24);
  context.fillRect(x, y + 7, 32, 14);
  context.fillStyle = "#ff7a78";
  context.fillRect(x + 6, y + 5, 6, 6);
  context.fillStyle = "#b52f45";
  context.fillRect(x + 7, y + 22, 18, 5);
}

export function drawCatPower(context: CanvasRenderingContext2D, x: number, y: number, collectibles?: HTMLImageElement) {
  if (collectibles && drawCollectibleSprite(context, collectibles, 1, 0, x - 6, y - 12, 52, 52)) return;
  context.fillStyle = "#2d1d39";
  context.fillRect(x, y + 2, 40, 36);
  context.fillRect(x + 1, y - 9, 16, 18);
  context.fillRect(x + 23, y - 9, 16, 18);
  context.fillStyle = "#4b295f";
  context.fillRect(x + 3, y + 4, 34, 31);
  context.fillRect(x + 4, y - 6, 12, 15);
  context.fillRect(x + 24, y - 6, 12, 15);
  context.fillStyle = "#bd83e5";
  context.fillRect(x + 7, y, 7, 7);
  context.fillRect(x + 26, y, 7, 7);
  context.fillStyle = "#fff3e4";
  context.fillRect(x + 10, y + 15, 5, 5);
  context.fillRect(x + 25, y + 15, 5, 5);
  context.fillStyle = "#ee9ccf";
  context.fillRect(x + 18, y + 23, 5, 4);
  context.fillStyle = "#f4d66f";
  context.fillRect(x + 16, y + 31, 9, 4);
}

export function drawSticker(context: CanvasRenderingContext2D, x: number, y: number, pulse: number, collectibles?: HTMLImageElement, stickerSheet?: HTMLImageElement, column = 0) {
  if (stickerSheet?.complete && stickerSheet.naturalWidth) {
    const cell = stickerSheet.naturalWidth / 3;
    context.drawImage(stickerSheet, column * cell, 0, cell, stickerSheet.naturalHeight, x - 6 - pulse, y - 6 - pulse, 50 + pulse * 2, 50 + pulse * 2);
    return;
  }
  if (collectibles && drawCollectibleSprite(context, collectibles, 2, 0, x - 5 - pulse, y - 5 - pulse, 48 + pulse * 2, 48 + pulse * 2)) return;
  context.fillStyle = "#4b295f";
  context.fillRect(x + 5, y, 28, 38);
  context.fillRect(x, y + 5, 38, 28);
  context.fillStyle = pulse > 0 ? "#ffe875" : "#f5c957";
  context.fillRect(x + 8, y + 4, 22, 30);
  context.fillRect(x + 4, y + 8, 30, 22);
  context.fillStyle = "#b468d1";
  context.fillRect(x + 15, y + 7, 8, 24);
  context.fillRect(x + 8, y + 14, 22, 9);
  context.fillStyle = "#fff8d6";
  context.fillRect(x + 17, y + 11, 4, 16);
  context.fillRect(x + 12, y + 16, 14, 4);
}

export function drawRewardBlock(context: CanvasRenderingContext2D, x: number, y: number, hit: boolean, collectibles?: HTMLImageElement) {
  if (collectibles && drawCollectibleSprite(context, collectibles, hit ? 3 : 2, 1, x - 4, y - 4, 56, 56)) return;
  context.fillStyle = "#2c1d38";
  context.fillRect(x - 3, y - 3, 54, 54);
  context.fillStyle = hit ? "#746b7c" : "#5a2e70";
  context.fillRect(x, y, 48, 48);
  context.fillStyle = hit ? "#958c9d" : "#c787e8";
  context.fillRect(x + 5, y + 5, 38, 38);
  context.fillStyle = hit ? "#5e5765" : "#fff0a0";
  context.fillRect(x + 18, y + 12, 12, 12);
  context.fillRect(x + 8, y + 13, 7, 8);
  context.fillRect(x + 33, y + 13, 7, 8);
  context.fillRect(x + 12, y + 27, 24, 11);
  context.fillStyle = hit ? "#bbb2c0" : "#edc6fb";
  context.fillRect(x + 4, y + 4, 8, 5);
}

export function drawSecretBlock(context: CanvasRenderingContext2D, x: number, y: number, hit: boolean, secret: HTMLImageElement) {
  if (!hit && drawAtlasCell(context, secret, 2, 2, 1, 0, x - 5, y - 5, 60, 60)) return;
  context.fillStyle = hit ? "#b8acc2" : "#f4c548";
  context.fillRect(x, y, 48, 48);
}

export function drawSecretVine(context: CanvasRenderingContext2D, x: number, blockY: number, progress: number, secret: HTMLImageElement) {
  const height = Math.max(1, Math.round((blockY + 80) * progress));
  context.save();
  context.beginPath();
  context.rect(x - 28, blockY - height, 104, height + 10);
  context.clip();
  for (let y = blockY - 115; y > blockY - height - 115; y -= 105) {
    drawAtlasCell(context, secret, 2, 2, 0, 1, x - 27, y, 104, 128);
  }
  context.restore();
}

function drawEnemyWarning(context: CanvasRenderingContext2D, x: number, y: number, kind: "wolf" | "boar") {
  drawCartel(context, [textoLienzo(kind === "boar" ? "partida.lienzo.oink.rotulo" : "partida.lienzo.auuu.rotulo")], x + 30, y - 40, { tamano: 12, fondo: kind === "boar" ? "#fff0bd" : "#fff3c4" });
}

function drawEnemyFallback(context: CanvasRenderingContext2D, enemy: LiveEnemy, x: number, y: number) {
  const { width, height, kind } = enemy;
  const flying = kind === "pterodactyl" || kind === "bee" || kind === "snowy-owl" || kind === "flying-dragon";
  const aquatic = kind === "fish" || kind === "urchin";
  context.save();
  context.translate(x + (enemy.vx < 0 ? width : 0), y);
  if (enemy.vx < 0) context.scale(-1, 1);
  context.fillStyle = "#352841";
  context.fillRect(0, height * .18, width, height * .72);
  context.fillStyle = aquatic ? "#52c7d4" : kind === "snow-fox" || kind === "penguin" || kind === "snowy-owl" ? "#e5f4ff" : kind === "sky-unicorn" ? "#dbaff0" : "#9ec66b";
  context.fillRect(3, height * .18 + 3, width - 6, height * .72 - 6);
  if (flying || aquatic) {
    context.fillRect(-5, height * .35, width * .35, height * .25);
    context.fillRect(width * .4, 0, width * .35, height * .4);
  } else {
    context.fillRect(4, height * .8, width * .22, height * .2);
    context.fillRect(width * .65, height * .8, width * .22, height * .2);
  }
  if (kind === "urchin") {
    for (let spike = 0; spike < 4; spike += 1) context.fillRect(width * spike / 4, 0, 5, height * .3);
  }
  if (kind === "sky-unicorn") {
    context.fillStyle = "#ffe477";
    context.fillRect(width * .72, 0, 5, height * .25);
  }
  context.fillStyle = "#352841";
  context.fillRect(width * .68, height * .3, 4, 5);
  context.fillRect(width * .73, height * .62, width * .18, 3);
  context.restore();
}

function drawSleepingWolf(context: CanvasRenderingContext2D, enemy: LiveEnemy, x: number, y: number, phase: WolfSleepPhase, sprite: HTMLImageElement, elapsed: number) {
  const warning = phase === "warning";
  const { width, height } = enemy;
  context.save();
  context.translate(x + (enemy.vx < 0 ? width : 0), y);
  if (enemy.vx < 0) context.scale(-1, 1);
  const spriteDrawn = drawMechanicSprite(context, sprite, "sleepingWolf", warning ? 2 : Math.floor(elapsed * 1.5) % 2, (width - 74) / 2, height - 56, 74, 56);
  if (!spriteDrawn) {
    context.fillStyle = "#302c47";
    context.fillRect(0, height * .5, width, height * .45);
    context.fillRect(width * .52, height * .3, width * .42, height * .6);
    context.fillRect(width * .55, height * .17, width * .13, height * .2);
    context.fillRect(width * .81, height * .17, width * .13, height * .2);
    context.fillStyle = warning ? "#9a8eaa" : "#77748e";
    context.fillRect(4, height * .54, width - 8, height * .3);
    context.fillRect(width * .56, height * .37, width * .36, height * .42);
    context.fillStyle = "#e2d1db";
    context.fillRect(width * .7, height * .67, width * .28, height * .16);
    context.fillStyle = "#302c47";
    context.fillRect(width * .65, height * .52, 6, warning ? 6 : 2);
    context.fillRect(width * .84, height * .52, 6, warning ? 6 : 2);
  }
  context.restore();
  context.save();
  drawCartel(context, [textoLienzo(warning ? "partida.lienzo.despierta.rotulo" : "partida.lienzo.zzz.rotulo")], x + width / 2, y - 36, { tamano: 12, fondo: warning ? "#ffe79a" : "#f5ecff" });
  if (warning) {
    context.fillStyle = "#ffe79a";
    context.fillRect(x + width + 6, y + 3, 22, 26);
    context.fillStyle = "#3a2c50";
    context.fillRect(x + width + 15, y + 7, 4, 11);
    context.fillRect(x + width + 15, y + 22, 4, 4);
  }
  context.restore();
}

/** Hueco bajo los pies en las casillas de los atlas de enemigos de la aldea, el taller, el almacén, el desierto y el tren (pies a 248 de 256 px, `prototypes/tools/enemigos-mundo-recorte.py`). */
const MARGEN_PIES_CASILLA = 8 / 256;

export function drawEnemy(context: CanvasRenderingContext2D, enemy: LiveEnemy, cameraX: number, nearby: boolean, raster: RasterAssets, sleepPhase: WolfSleepPhase = "awake", elapsed = 0) {
  if (!enemy.active) return;
  const x = Math.round(enemy.x - cameraX);
  if (x + enemy.width < -80 || x > VIEW_WIDTH + 80) return;
  const y = Math.round(enemyY(enemy));
  if (enemy.kind === "wolf" && sleepPhase !== "awake") {
    drawSleepingWolf(context, enemy, x, y, sleepPhase, raster.sleepingWolf, elapsed);
    return;
  }
  if (enemy.kind === "flying-dragon") {
    const width = 84;
    const height = 74;
    context.save();
    context.translate(x + enemy.width / 2, y + enemy.height / 2);
    if (enemy.vx < 0) context.scale(-1, 1);
    const drawn = drawMechanicSprite(context, raster.flyingDragon, "flyingDragon", Math.floor(elapsed * 6), -width / 2, -height / 2, width, height);
    context.restore();
    if (!drawn) drawEnemyFallback(context, enemy, x, y);
    return;
  }
  const specializedImage = enemy.kind === "fish" || enemy.kind === "urchin" ? raster.waterEnemies
    : enemy.kind === "baby-t-rex" || enemy.kind === "pterodactyl" ? raster.dinosaurEnemies
    : enemy.kind === "sky-unicorn" ? raster.secret
    : enemy.kind === "baby-dragon" || enemy.kind === "fire-salamander" || enemy.kind === "ant" || enemy.kind === "snail" || enemy.kind === "bee" || enemy.kind === "penguin" || enemy.kind === "snow-fox" || enemy.kind === "snowy-owl" || enemy.kind === "toy-elf" || enemy.kind === "toy-robot" || enemy.kind === "toy-bird" || enemy.kind === "gift-box" || enemy.kind === "gift-gnome" || enemy.kind === "star-lantern" || enemy.kind === "snow-scout" || enemy.kind === "toy-reindeer" || enemy.kind === "winter-robin" || enemy.kind === "desert-scarab" || enemy.kind === "fennec" || enemy.kind === "tumbleweed" || enemy.kind === "rolling-suitcase" || enemy.kind === "conductor-pigeon" || enemy.kind === "clockwork-mouse" || enemy.kind === "walking-drum" || enemy.kind === "note-bird" || enemy.kind === "violin-mouse" || enemy.kind === "puffling" ? raster.worldCharacters
    : undefined;
  if (specializedImage && (!specializedImage.complete || !specializedImage.naturalWidth)) {
    drawEnemyFallback(context, enemy, x, y);
    return;
  }
  if (enemy.kind === "puffling") {
    const cellWidth = raster.worldCharacters.naturalWidth / 5;
    const cellHeight = raster.worldCharacters.naturalHeight / 2;
    const column = Math.floor(elapsed * 6 + enemy.phase) % 5;
    const width = 66, height = 58;
    const drawX = x + (enemy.width - width) / 2;
    const drawY = y + enemy.height - height + Math.sin(elapsed * 5 + enemy.phase) * 5;
    context.save();
    if (enemy.vx < 0) { context.translate(drawX + width, 0); context.scale(-1, 1); context.drawImage(raster.worldCharacters, column * cellWidth, 0, cellWidth, cellHeight, 0, drawY, width, height); }
    else context.drawImage(raster.worldCharacters, column * cellWidth, 0, cellWidth, cellHeight, drawX, drawY, width, height);
    context.restore(); return;
  }
  if (enemy.kind === "toy-elf" || enemy.kind === "toy-robot" || enemy.kind === "toy-bird" || enemy.kind === "gift-box" || enemy.kind === "gift-gnome" || enemy.kind === "star-lantern" || enemy.kind === "snow-scout" || enemy.kind === "toy-reindeer" || enemy.kind === "winter-robin") {
    const column = enemy.kind === "toy-elf" || enemy.kind === "gift-box" || enemy.kind === "snow-scout" ? 0 : enemy.kind === "toy-robot" || enemy.kind === "gift-gnome" || enemy.kind === "toy-reindeer" ? 1 : 2;
    const flying = enemy.kind === "toy-bird" || enemy.kind === "star-lantern" || enemy.kind === "winter-robin";
    const width = flying ? 66 : 62;
    const height = width;
    const drawX = x + (enemy.width - width) / 2;
    const drawY = y + enemy.height - height + (flying ? Math.sin(enemy.phase * 4) * 4 : height * MARGEN_PIES_CASILLA);
    context.save();
    if (enemy.vx < 0) { context.translate(drawX + width, 0); context.scale(-1, 1); context.drawImage(raster.worldCharacters, column * raster.worldCharacters.naturalWidth / 3, 0, raster.worldCharacters.naturalWidth / 3, raster.worldCharacters.naturalHeight, 0, drawY, width, height); }
    else context.drawImage(raster.worldCharacters, column * raster.worldCharacters.naturalWidth / 3, 0, raster.worldCharacters.naturalWidth / 3, raster.worldCharacters.naturalHeight, drawX, drawY, width, height);
    context.restore(); return;
  }
  if (enemy.kind === "walking-drum" || enemy.kind === "note-bird" || enemy.kind === "violin-mouse") {
    const column = enemy.kind === "walking-drum" ? 0 : enemy.kind === "note-bird" ? 1 : 2;
    const flying = enemy.kind === "note-bird";
    const cellWidth = raster.worldCharacters.naturalWidth / 5;
    const cellHeight = raster.worldCharacters.naturalHeight / 2;
    const width = 70, height = 70;
    const drawX = x + (enemy.width - width) / 2;
    const drawY = y + enemy.height - height + (flying ? Math.sin(enemy.phase * 4) * 4 : 0);
    context.save();
    if (enemy.vx < 0) { context.translate(drawX + width, 0); context.scale(-1, 1); context.drawImage(raster.worldCharacters, column * cellWidth, 0, cellWidth, cellHeight, 0, drawY, width, height); }
    else context.drawImage(raster.worldCharacters, column * cellWidth, 0, cellWidth, cellHeight, drawX, drawY, width, height);
    context.restore(); return;
  }
  if (enemy.kind === "desert-scarab" || enemy.kind === "fennec" || enemy.kind === "tumbleweed" || enemy.kind === "rolling-suitcase" || enemy.kind === "conductor-pigeon" || enemy.kind === "clockwork-mouse") {
    const column = enemy.kind === "desert-scarab" || enemy.kind === "rolling-suitcase" ? 0 : enemy.kind === "fennec" || enemy.kind === "conductor-pigeon" ? 1 : 2;
    const flying = enemy.kind === "conductor-pigeon";
    const width = 68, height = 68;
    const drawX = x + (enemy.width - width) / 2;
    const drawY = y + enemy.height - height + (flying ? Math.sin(enemy.phase * 4) * 4 : height * MARGEN_PIES_CASILLA);
    context.save();
    if (enemy.vx < 0) { context.translate(drawX + width, 0); context.scale(-1, 1); context.drawImage(raster.worldCharacters, column * raster.worldCharacters.naturalWidth / 3, 0, raster.worldCharacters.naturalWidth / 3, raster.worldCharacters.naturalHeight, 0, drawY, width, height); }
    else context.drawImage(raster.worldCharacters, column * raster.worldCharacters.naturalWidth / 3, 0, raster.worldCharacters.naturalWidth / 3, raster.worldCharacters.naturalHeight, drawX, drawY, width, height);
    context.restore(); return;
  }
  if (enemy.kind === "baby-dragon" || enemy.kind === "fire-salamander" || enemy.kind === "ant" || enemy.kind === "snail" || enemy.kind === "bee" || enemy.kind === "penguin" || enemy.kind === "snow-fox" || enemy.kind === "snowy-owl") {
    const [sx, sy, sw, sh] = worldEnemySpriteSources[enemy.kind];
    const flying = enemy.kind === "bee" || enemy.kind === "snowy-owl";
    const giant = enemy.kind === "ant" || enemy.kind === "snail" || enemy.kind === "bee";
    const width = giant ? enemy.width + 8 : flying ? 64 : 58;
    const height = width * sh / sw;
    const drawX = x + (enemy.width - width) / 2;
    const drawY = y + enemy.height - height + (flying ? Math.sin(enemy.phase * 4) * 3 : 0);
    context.save();
    if (enemy.vx < 0) {
      context.translate(drawX + width, 0);
      context.scale(-1, 1);
      context.drawImage(raster.worldCharacters, sx, sy, sw, sh, 0, drawY, width, height);
    } else context.drawImage(raster.worldCharacters, sx, sy, sw, sh, drawX, drawY, width, height);
    context.restore(); return;
  }
  if (enemy.kind === "fish" || enemy.kind === "urchin") {
    context.save();
    if (enemy.vx < 0) {
      context.translate(x + enemy.width, 0);
      context.scale(-1, 1);
    } else context.translate(x, 0);
    drawAtlasCell(context, raster.waterEnemies, 2, 1, enemy.kind === "fish" ? 0 : 1, 0, -8, y - 8, enemy.width + 16, enemy.height + 12);
    context.restore();
    return;
  }
  if (enemy.kind === "baby-t-rex" || enemy.kind === "pterodactyl") {
    const column = enemy.kind === "baby-t-rex" ? 0 : 1;
    const width = enemy.kind === "baby-t-rex" ? 66 : 78;
    const height = enemy.kind === "baby-t-rex" ? 62 : 54;
    const drawX = x + Math.round((enemy.width - width) / 2);
    const drawY = y + enemy.height - height;
    context.save();
    if (enemy.vx < 0) {
      context.translate(drawX + width, 0);
      context.scale(-1, 1);
      drawAtlasCell(context, raster.dinosaurEnemies, 2, 1, column, 0, 0, drawY, width, height);
    } else {
      drawAtlasCell(context, raster.dinosaurEnemies, 2, 1, column, 0, drawX, drawY, width, height);
    }
    context.restore();
    return;
  }
  if (enemy.kind === "skeleton" || enemy.kind === "zombie" || enemy.kind === "ghost") {
    const column = enemy.kind === "skeleton" ? 0 : enemy.kind === "zombie" ? 1 : 2;
    const width = enemy.kind === "ghost" ? 60 : 54;
    const height = enemy.kind === "ghost" ? 56 : 62;
    const drawX = x + (enemy.width - width) / 2;
    const drawY = y + enemy.height - height;
    if (raster.castleEnemies.complete && raster.castleEnemies.naturalWidth) {
      context.save();
      if (enemy.vx < 0) {
        context.translate(drawX + width, 0);
        context.scale(-1, 1);
        drawAtlasCell(context, raster.castleEnemies, 3, 1, column, 0, 0, drawY, width, height);
      } else {
        drawAtlasCell(context, raster.castleEnemies, 3, 1, column, 0, drawX, drawY, width, height);
      }
      context.restore();
    } else {
      context.fillStyle = enemy.kind === "skeleton" ? "#f1e8d7" : enemy.kind === "zombie" ? "#9acb90" : "#c8b0e9";
      context.fillRect(drawX + 4, drawY + 4, width - 8, height - 8);
    }
    return;
  }
  if (enemy.kind === "sky-unicorn") {
    const width = 76;
    const height = 64;
    const drawX = x + Math.round((enemy.width - width) / 2);
    const drawY = y + enemy.height - height;
    context.save();
    if (enemy.vx < 0) {
      context.translate(drawX + width, 0);
      context.scale(-1, 1);
      drawAtlasCell(context, raster.secret, 2, 2, 0, 0, 0, drawY, width, height);
    } else {
      drawAtlasCell(context, raster.secret, 2, 2, 0, 0, drawX, drawY, width, height);
    }
    context.restore();
    return;
  }
  if (enemy.kind === "bat") {
    const wingFrame = Math.floor(enemy.phase * 3.2) % 2;
    const width = 62;
    const height = 50;
    const drawX = x + Math.round((enemy.width - width) / 2);
    const drawY = y + enemy.height - height;
    if (raster.cave.complete && raster.cave.naturalWidth) {
      context.save();
      if (enemy.vx < 0) {
        context.translate(drawX + width, 0);
        context.scale(-1, 1);
        drawAtlasCell(context, raster.cave, 4, 2, wingFrame, 1, 0, drawY, width, height);
      } else {
        drawAtlasCell(context, raster.cave, 4, 2, wingFrame, 1, drawX, drawY, width, height);
      }
      context.restore();
    } else {
      context.fillStyle = "#2a193f";
      context.fillRect(x + 12, y + 9, 24, 22);
      context.fillStyle = "#a65ad0";
      context.fillRect(x, y + (wingFrame ? 15 : 4), 16, 12);
      context.fillRect(x + 32, y + (wingFrame ? 15 : 4), 16, 12);
      context.fillStyle = "#ffd66b";
      context.fillRect(x + 18, y + 15, 4, 4);
      context.fillRect(x + 27, y + 15, 4, 4);
    }
    return;
  }
  if ((enemy.kind === "boar" || enemy.kind === "bird") && (enemy.kind === "boar" ? raster.boar : raster.bird).complete && (enemy.kind === "boar" ? raster.boar : raster.bird).naturalWidth) {
    if (nearby && enemy.kind === "boar") drawEnemyWarning(context, x, y, "boar");
    const sprite = enemy.kind === "boar" ? raster.boar : raster.bird;
    const [width, height] = enemyRasterSize[enemy.kind];
    const flyingOffset = enemy.kind === "bird" ? Math.round(Math.sin(enemy.phase * 4) * 3) : 0;
    const drawX = x + Math.round((enemy.width - width) / 2);
    const drawY = y + enemy.height - height + flyingOffset;
    context.save();
    if (enemy.vx < 0) {
      context.translate(drawX + width, 0);
      context.scale(-1, 1);
      context.drawImage(sprite, 0, 0, sprite.naturalWidth, sprite.naturalHeight, 0, drawY, width, height);
    } else {
      context.drawImage(sprite, drawX, drawY, width, height);
    }
    context.restore();
    return;
  }
  if (raster.enemies.complete && raster.enemies.naturalWidth) {
    if (nearby && (enemy.kind === "wolf" || enemy.kind === "boar")) drawEnemyWarning(context, x, y, enemy.kind);
    const [column, row] = enemyAtlasCell[enemy.kind];
    const [width, height] = enemyRasterSize[enemy.kind];
    const flyingOffset = enemy.kind === "bird" || enemy.kind === "parrot" ? Math.round(Math.sin(enemy.phase * 4) * 3) : 0;
    const drawX = x + Math.round((enemy.width - width) / 2);
    const drawY = y + enemy.height - height + flyingOffset;
    context.save();
    if (enemy.vx < 0) {
      context.translate(drawX + width, 0);
      context.scale(-1, 1);
      drawEnemyAtlasSprite(context, raster.enemies, column, row, 0, drawY, width, height);
    } else {
      drawEnemyAtlasSprite(context, raster.enemies, column, row, drawX, drawY, width, height);
    }
    context.restore();
    return;
  }
  const flying = enemy.kind === "bird" || enemy.kind === "parrot" || enemy.kind === "cloud";
  if (!flying) {
    context.save();
    context.globalAlpha = 0.18;
    context.fillStyle = "#21162b";
    context.fillRect(x + 5, y + enemy.height - 2, Math.max(30, enemy.width - 10), 6);
    context.restore();
  }
  if (enemy.kind === "slime") {
    context.fillStyle = "#243548";
    context.fillRect(x + 1, y + 8, 40, 31);
    context.fillRect(x + 7, y - 1, 28, 11);
    context.fillStyle = "#77cbe0";
    context.fillRect(x + 4, y + 8, 34, 28);
    context.fillRect(x + 10, y + 2, 22, 8);
    context.fillStyle = "#24445d";
    context.fillRect(x + 11, y + 14, 5, 7);
    context.fillRect(x + 27, y + 14, 5, 7);
    context.fillStyle = "#a7e7ef";
    context.fillRect(x + 8, y + 7, 8, 5);
    context.fillStyle = "#4d9db8";
    context.fillRect(x + 10, y + 31, 23, 5);
    context.fillStyle = "#24445d";
    context.fillRect(x + 18, y + 25, 8, 3);
  } else if (enemy.kind === "beetle") {
    context.fillStyle = "#251c36";
    context.fillRect(x + 1, y + 8, 40, 28);
    context.fillRect(x + 8, y + 2, 28, 8);
    context.fillStyle = "#3b2c58";
    context.fillRect(x + 4, y + 11, 34, 22);
    context.fillStyle = "#f3a557";
    context.fillRect(x + 9, y + 7, 12, 20);
    context.fillRect(x + 22, y + 7, 12, 20);
    context.fillStyle = "#fff5da";
    context.fillRect(x + 8, y + 12, 4, 5);
    context.fillRect(x + 31, y + 12, 4, 5);
    context.fillStyle = "#3b2c58";
    context.fillRect(x, y + 30, 12, 5);
    context.fillRect(x + 31, y + 30, 12, 5);
    context.fillRect(x + 12, y, 4, 9);
    context.fillRect(x + 29, y, 4, 9);
    context.fillStyle = "#ffd17a";
    context.fillRect(x + 13, y + 10, 5, 11);
  } else if (enemy.kind === "cloud") {
    context.fillStyle = "#4c3d6c";
    context.fillRect(x - 2, y + 10, 48, 27);
    context.fillRect(x + 7, y + 1, 30, 31);
    context.fillStyle = "#ece8ff";
    context.fillRect(x + 2, y + 12, 40, 22);
    context.fillRect(x + 10, y + 4, 24, 25);
    context.fillStyle = "#4c3d6c";
    context.fillRect(x + 12, y + 18, 5, 5);
    context.fillRect(x + 29, y + 18, 5, 5);
    context.fillRect(x + 19, y + 27, 9, 3);
    context.fillStyle = "#d9a7c9";
    context.fillRect(x + 6, y + 25, 6, 4);
    context.fillRect(x + 34, y + 25, 6, 4);
  } else if (enemy.kind === "bird") {
    const flapUp = Math.sin(enemy.phase * 2) > 0;
    context.fillStyle = "#21172c";
    context.fillRect(x + 8, y + 7, 34, 23);
    context.fillRect(x + 26, y + 2, 18, 21);
    context.fillStyle = "#3b2948";
    context.fillRect(x + 11, y + 10, 26, 17);
    context.fillRect(x + 28, y + 5, 13, 15);
    context.fillStyle = "#c96f50";
    context.fillRect(x + 15, y + 17, 18, 10);
    context.fillStyle = "#f2c15d";
    context.fillRect(x + 39, y + 11, 7, 5);
    context.fillStyle = "#fff7d6";
    context.fillRect(x + 34, y + 9, 3, 3);
    context.fillStyle = "#24192f";
    context.fillRect(x + 35, y + 9, 2, 2);
    context.fillRect(x + 3, y + 13, 12, 5);
    context.fillRect(x, y + 9, 8, 5);
    context.fillStyle = "#6f456f";
    if (flapUp) {
      context.fillRect(x + 13, y, 9, 14);
      context.fillRect(x + 20, y + 5, 9, 12);
    } else {
      context.fillRect(x + 13, y + 21, 9, 10);
      context.fillRect(x + 20, y + 18, 9, 10);
    }
  } else if (enemy.kind === "parrot") {
    const flapUp = Math.sin(enemy.phase * 2.3) > 0;
    context.fillStyle = "#221832";
    context.fillRect(x + 9, y + 5, 33, 27);
    context.fillRect(x + 18, y + 1, 24, 22);
    context.fillStyle = "#2d3156";
    context.fillRect(x + 12, y + 8, 26, 20);
    context.fillStyle = "#e65362";
    context.fillRect(x + 20, y + 4, 18, 18);
    context.fillStyle = "#ffd45f";
    context.fillRect(x + 36, y + 10, 10, 6);
    context.fillRect(x + 16, y + 22, 16, 7);
    context.fillStyle = "#fff8e9";
    context.fillRect(x + 29, y + 8, 4, 4);
    context.fillStyle = "#251b39";
    context.fillRect(x + 31, y + 9, 2, 2);
    context.fillStyle = "#55b66c";
    if (flapUp) {
      context.fillRect(x + 6, y, 10, 20);
      context.fillRect(x, y + 2, 9, 12);
    } else {
      context.fillRect(x + 6, y + 18, 12, 12);
      context.fillRect(x + 1, y + 24, 9, 8);
    }
    context.fillStyle = "#58bdda";
    context.fillRect(x + 8, y + 25, 8, 7);
    context.fillStyle = "#2d3156";
    context.fillRect(x + 5, y + 30, 5, 13);
    context.fillRect(x + 12, y + 30, 5, 16);
  } else if (enemy.kind === "pirate") {
    context.fillStyle = "#281b33";
    context.fillRect(x + 2, y + 1, 42, 14);
    context.fillRect(x + 8, y + 10, 32, 38);
    context.fillStyle = "#4a294f";
    context.fillRect(x + 5, y + 4, 36, 10);
    context.fillRect(x + 12, y, 23, 8);
    context.fillStyle = "#f3b07e";
    context.fillRect(x + 12, y + 12, 24, 18);
    context.fillStyle = "#2b203a";
    context.fillRect(x + 14, y + 16, 8, 5);
    context.fillRect(x + 18, y + 14, 4, 9);
    context.fillStyle = "#fff3d4";
    context.fillRect(x + 29, y + 17, 4, 4);
    context.fillStyle = "#d9575e";
    context.fillRect(x + 8, y + 29, 30, 16);
    context.fillStyle = "#f6cb58";
    context.fillRect(x + 8, y + 34, 30, 5);
    context.fillStyle = "#382743";
    context.fillRect(x + 6, y + 44, 14, 6);
    context.fillRect(x + 27, y + 44, 14, 6);
    context.fillStyle = "#f3b07e";
    context.fillRect(x, y + 30, 9, 12);
    context.fillRect(x + 38, y + 30, 8, 12);
    context.fillStyle = "#d9575e";
    context.fillRect(x + 1, y + 7, 13, 6);
    context.fillStyle = "#d7d0dc";
    context.fillRect(x + 42, y + 35, 7, 4);
    context.fillRect(x + 47, y + 31, 4, 8);
  } else if (enemy.kind === "boar") {
    if (nearby) drawEnemyWarning(context, x, y, "boar");
    context.fillStyle = "#2d1d24";
    context.fillRect(x + 2, y + 8, 57, 33);
    context.fillRect(x + 12, y, 42, 31);
    context.fillStyle = "#4b2f2b";
    context.fillRect(x + 5, y + 11, 50, 27);
    context.fillRect(x + 15, y + 3, 35, 27);
    context.fillRect(x + 10, y - 2, 12, 13);
    context.fillRect(x + 43, y - 2, 12, 13);
    context.fillStyle = "#986047";
    context.fillRect(x + 19, y + 15, 29, 17);
    context.fillStyle = "#e58c79";
    context.fillRect(x + 24, y + 21, 19, 10);
    context.fillStyle = "#2d1d24";
    context.fillRect(x + 28, y + 24, 4, 4);
    context.fillRect(x + 37, y + 24, 4, 4);
    context.fillRect(x + 20, y + 11, 5, 5);
    context.fillRect(x + 43, y + 11, 5, 5);
    context.fillStyle = "#fff2cf";
    context.fillRect(x + 18, y + 27, 6, 8);
    context.fillRect(x + 44, y + 27, 6, 8);
    context.fillStyle = "#2d1d24";
    context.fillRect(x, y + 36, 18, 6);
    context.fillRect(x + 44, y + 36, 18, 6);
  } else {
    if (nearby) drawEnemyWarning(context, x, y, "wolf");
    context.fillStyle = "#201a2b";
    context.fillRect(x + 2, y + 8, 53, 32);
    context.fillRect(x + 9, y, 38, 31);
    context.fillStyle = "#312c42";
    context.fillRect(x + 5, y + 11, 47, 26);
    context.fillRect(x + 12, y + 3, 32, 26);
    context.fillRect(x + 8, y - 3, 12, 14);
    context.fillRect(x + 37, y - 3, 12, 14);
    context.fillStyle = "#655d72";
    context.fillRect(x + 15, y + 8, 27, 18);
    context.fillStyle = "#f4cb68";
    context.fillRect(x + 19, y + 13, 5, 5);
    context.fillRect(x + 34, y + 13, 5, 5);
    context.fillStyle = "#201a2b";
    context.fillRect(x + 26, y + 22, 7, 6);
    context.fillRect(x, y + 34, 16, 6);
    context.fillRect(x + 42, y + 34, 16, 6);
  }
}

export function drawDeadlyWater(context: CanvasRenderingContext2D, zone: NonNullable<Level["deadlyWater"]>[number], cameraX: number, frame: number, raster: RasterAssets, theme: Level["theme"]) {
  const x = Math.round(zone.x - cameraX);
  if (x + zone.width < 0 || x > VIEW_WIDTH) return;
  if (theme === "winter-snow" || theme === "toy-factory" || theme === "gift-warehouse") {
    const shade = context.createLinearGradient(0, zone.y, 0, zone.y + zone.height);
    shade.addColorStop(0, theme === "winter-snow" ? "#254e65" : "#342538");
    shade.addColorStop(1, "#111525"); context.fillStyle = shade;
    context.fillRect(x, zone.y, zone.width, zone.height);
    return;
  }
  const surfaceY = zone.y + 8;
  context.save();
  context.beginPath();
  context.rect(x, surfaceY, zone.width, zone.height - 8);
  context.clip();
  if (theme === "dragon-volcano") {
    if (drawMechanicStrip(context, raster.lavaSurface, "lavaSurface", Math.floor(frame / 14), x, surfaceY, zone.width, zone.height - 8, 128)) {
      context.restore();
      return;
    }
    context.fillStyle = "#c52f38"; context.fillRect(x, surfaceY, zone.width, zone.height - 8);
    context.fillStyle = "#ff9a3d";
    for (let tileX = x - 12; tileX < x + zone.width; tileX += 34) { const wave = Math.sin(frame / 10 + tileX / 24) * 4; context.beginPath(); context.arc(tileX, zone.y + 9 + wave, 21, Math.PI, 0); context.fill(); }
    context.fillStyle = "#ffd45c"; context.fillRect(x, zone.y + 9, zone.width, 5); context.restore(); return;
  }
  if ((theme === "giant-valley" || theme === "ice-mountain") && drawMechanicStrip(context, raster.waterSurface, "waterSurface", (theme === "ice-mountain" ? 2 : 0) + Math.floor(frame / 14) % 2, x, surfaceY, zone.width, zone.height - 8, 128)) {
    context.restore();
    return;
  }
  context.fillStyle = theme === "ice-mountain" ? "#318cc4" : theme === "giant-valley" ? "#55b8c4" : "#087b91";
  context.fillRect(x, surfaceY, zone.width, zone.height - 8);
  for (let tileX = x; tileX < x + zone.width; tileX += 105) {
    drawAtlasCell(context, raster.dinosaurTerrain, 2, 2, 1, 1, tileX, zone.y - 13 + Math.sin(frame / 13 + tileX / 40) * 2, Math.min(110, x + zone.width - tileX), 112);
  }
  context.restore();
}

export function drawWaterJumper(context: CanvasRenderingContext2D, jumper: LiveWaterJumper, cameraX: number, sprite: HTMLImageElement) {
  const state = waterJumperState(jumper);
  if (!state.active) return;
  const x = Math.round(jumper.x - cameraX);
  if (x + jumper.width < 0 || x > VIEW_WIDTH) return;
  const y = Math.round(state.y);
  context.save();
  context.translate(x + jumper.width / 2, y + jumper.height / 2);
  context.rotate((0.5 - state.progress) * 0.55);
  if (sprite.complete && sprite.naturalWidth) {
    context.drawImage(sprite, -jumper.width / 2 - 9, -jumper.height / 2 - 9, jumper.width + 18, jumper.height + 18);
  } else {
    context.fillStyle = "#1eb7bc";
    context.fillRect(-jumper.width / 2, -jumper.height / 2, jumper.width, jumper.height);
  }
  context.restore();
}

export function drawLavaJet(context: CanvasRenderingContext2D, jet: NonNullable<Level["lavaJets"]>[number], cameraX: number, elapsed: number, raster: RasterAssets, steam = false) {
  const { extension, rect } = lavaJetState(jet, elapsed);
  if (extension <= 0 || rect.x + rect.width < cameraX || rect.x > cameraX + VIEW_WIDTH) return;
  const x = Math.round(rect.x - cameraX);
  if (!steam && drawMechanicSprite(context, raster.lavaJet, "lavaJet", Math.floor(elapsed * 6), x, rect.y, rect.width, rect.height)) return;
  if (steam) {
    const gradient = context.createLinearGradient(x, rect.y, x + rect.width, rect.y);
    gradient.addColorStop(0, "rgba(210,235,245,.45)"); gradient.addColorStop(.5, "rgba(255,255,255,.92)"); gradient.addColorStop(1, "rgba(180,220,238,.5)");
    context.fillStyle = gradient; context.fillRect(x, rect.y, rect.width, rect.height);
    for (let py = rect.y; py < jet.baseY; py += 34) { context.beginPath(); context.arc(x + rect.width / 2 + Math.sin(py) * 8, py, 18, 0, Math.PI * 2); context.fill(); }
    return;
  }
  const gradient = context.createLinearGradient(x, rect.y, x + rect.width, rect.y);
  gradient.addColorStop(0, "#ff6a32"); gradient.addColorStop(.5, "#ffe064"); gradient.addColorStop(1, "#e93636");
  context.fillStyle = gradient;
  context.beginPath();
  context.moveTo(x, jet.baseY);
  context.lineTo(x + rect.width * .16, rect.y + 14);
  context.quadraticCurveTo(x + rect.width / 2, rect.y - 14, x + rect.width * .84, rect.y + 14);
  context.lineTo(x + rect.width, jet.baseY);
  context.closePath(); context.fill();
  context.fillStyle = "rgba(255,246,151,.85)";
  context.fillRect(x + rect.width * .38, rect.y + 10, Math.max(4, rect.width * .2), Math.max(0, rect.height - 20));
}

export function drawWindZone(context: CanvasRenderingContext2D, zone: NonNullable<Level["windZones"]>[number], cameraX: number, elapsed: number, raster: RasterAssets) {
  const left = zone.x - cameraX;
  if (left + zone.width < 0 || left > VIEW_WIDTH) return;
  context.save(); context.globalAlpha = .58; context.strokeStyle = "#effcff"; context.lineWidth = 4;
  for (let index = 0; index < 5; index += 1) {
    const travel = positiveModulo(elapsed * (70 + index * 8) + index * 83, zone.width);
    const x = zone.direction === 1 ? left + travel : left + zone.width - travel;
    const y = zone.y + 35 + index * Math.max(28, zone.height / 6);
    context.save();
    context.translate(x, y);
    if (zone.direction === -1) context.scale(-1, 1);
    const drawn = drawMechanicSprite(context, raster.windGust, "windGust", Math.floor(elapsed * 2), 0, -16, 64, 42);
    context.restore();
    if (drawn) continue;
    context.beginPath(); context.moveTo(x, y); context.quadraticCurveTo(x + zone.direction * 28, y - 12, x + zone.direction * 60, y); context.stroke();
    context.beginPath(); context.moveTo(x + zone.direction * 45, y - 8); context.lineTo(x + zone.direction * 62, y); context.lineTo(x + zone.direction * 45, y + 8); context.stroke();
  }
  context.restore();
}

export function drawBloomBridge(context: CanvasRenderingContext2D, bridge: BloomBridge, cameraX: number, elapsed: number, raster: RasterAssets) {
  const x = Math.round(bridge.x - cameraX);
  if (x + bridge.width < -30 || x > VIEW_WIDTH + 30) return;
  const state = bloomBridgeState(bridge, elapsed);
  const warning = state === "warning";
  const cycleAge = elapsed < bridge.delay ? 0 : positiveModulo(elapsed - bridge.delay, Math.max(.001, bridge.interval));
  const untilOpen = elapsed < bridge.delay ? bridge.delay - elapsed : bridge.interval - cycleAge;
  const openingWindow = Math.min(1.5, elapsed < bridge.delay ? bridge.delay : Math.max(0, bridge.interval - bridge.openDuration - bridge.warningDuration));
  const opening = state === "closed" && bridge.interval > 0 ? Math.max(0, 1 - untilOpen / Math.max(.001, openingWindow)) : 0;
  const closing = warning ? Math.max(0, Math.min(1, (bridge.openDuration + bridge.warningDuration - cycleAge) / Math.max(.001, bridge.warningDuration))) : 0;
  const spread = state === "closed" ? 2 + opening * 7 : 9;
  context.save();
  const flowerFrame = warning ? 3 : state === "open" ? 2 : opening > 0 ? 1 : 0;
  const flowersDrawn = [x, x + bridge.width].map((edge) =>
    drawMechanicSprite(context, raster.bloomFlower, "bloomFlower", flowerFrame, edge - 24, bridge.y - 29, 48, 64),
  ).every(Boolean);
  if (!flowersDrawn) {
    context.fillStyle = "#41834e";
    for (const edge of [x, x + bridge.width]) {
      context.fillRect(edge - 3, bridge.y + 8, 6, 27);
      context.fillStyle = warning ? "#ffce66" : state === "closed" && opening === 0 ? "#b278a5" : "#f1a2cf";
      for (let petal = 0; petal < 5; petal += 1) {
        const angle = petal * Math.PI * 2 / 5;
        context.beginPath();
        context.ellipse(edge + Math.cos(angle) * spread, bridge.y + Math.sin(angle) * spread, 4 + spread * .45, 3 + spread * .3, angle, 0, Math.PI * 2);
        context.fill();
      }
      context.fillStyle = "#ffdf73";
      context.fillRect(edge - 4, bridge.y - 4, 8, 8);
      context.fillStyle = "#41834e";
    }
  }
  if (state !== "closed") {
    const bridgeDrawn = drawMechanicStrip(context, raster.bloomBridge, "bloomBridge", warning ? 1 : 0, x, bridge.y, bridge.width, bridge.height, 32);
    if (!bridgeDrawn) {
      context.fillStyle = warning ? "#ffce66" : "#ee9bc8";
      for (let offset = 0; offset < bridge.width; offset += 22) {
        context.beginPath();
        context.ellipse(x + offset + 11, bridge.y + bridge.height / 2, Math.min(14, (bridge.width - offset) / 2), Math.max(5, bridge.height / 2), 0, 0, Math.PI * 2);
        context.fill();
      }
      context.fillStyle = warning ? "#ffe69c" : "#fff1e5";
      context.fillRect(x, bridge.y, bridge.width, 4);
    }
  }
  const label = textoLienzo(warning ? "partida.lienzo.puente.cierra.rotulo" : state === "open" ? "partida.lienzo.puente.pasa.rotulo" : opening > 0 ? "partida.lienzo.puente.abre.rotulo" : "partida.lienzo.puente.espera.rotulo");
  const center = x + bridge.width / 2;
  drawCartel(context, [label], center, bridge.y - 44, { tamano: 12, fondo: warning ? "#fff0a3" : "#fff7e5" });
  if (warning || opening > 0) {
    context.fillStyle = "#5d475d";
    context.fillRect(center - 50, bridge.y - 15, 100, 6);
    context.fillStyle = warning ? "#ffce66" : "#f1a2cf";
    context.fillRect(center - 50, bridge.y - 15, 100 * (warning ? closing : opening), 6);
  }
  context.restore();
}

export function drawUpdraft(context: CanvasRenderingContext2D, zone: Updraft, cameraX: number, elapsed: number, raster: RasterAssets) {
  const x = zone.x - cameraX;
  if (x + zone.width < 0 || x > VIEW_WIDTH) return;
  context.save();
  context.beginPath();
  context.rect(x, zone.y, zone.width, zone.height);
  context.clip();
  context.fillStyle = "rgba(227,250,255,.12)";
  context.fillRect(x, zone.y, zone.width, zone.height);
  context.strokeStyle = "rgba(245,255,255,.85)";
  context.lineWidth = 3;
  const columns = Math.max(1, Math.ceil(zone.width / 70));
  for (let column = 0; column < columns; column += 1) {
    const center = x + (column + .5) * zone.width / columns;
    for (let index = 0; index < 3; index += 1) {
      const y = zone.y + positiveModulo(index * zone.height / 3 - elapsed * 65 + column * 23, zone.height);
      if (drawMechanicSprite(context, raster.updraft, "updraft", Math.floor(elapsed * 2), center - 20, y, 40, 60)) continue;
      context.beginPath();
      context.moveTo(center - 10, y + 10);
      context.lineTo(center, y);
      context.lineTo(center + 10, y + 10);
      context.moveTo(center, y);
      context.bezierCurveTo(center + 18, y + 23, center - 18, y + 31, center, y + 45);
      context.stroke();
      context.beginPath();
      context.arc(center + (column % 2 ? -15 : 15), y + 31, 3 + index % 2, 0, Math.PI * 2);
      context.stroke();
    }
  }
  context.fillStyle = "#fff8df";
  context.font = letraLienzo(12);
  context.textAlign = "center";
  context.fillText(textoLienzo("partida.lienzo.aire.rotulo"), x + zone.width / 2, zone.y + 17);
  context.restore();
}

export function drawWaterEntrance(context: CanvasRenderingContext2D, entrance: NonNullable<Level["waterEntrance"]>, cameraX: number, frame: number, raster: RasterAssets) {
  const x = entrance.x - cameraX;
  if (x + entrance.width < 0 || x > VIEW_WIDTH) return;
  const y = entrance.y - 12;
  if (!drawMechanicSprite(context, raster.waterEntrance, "waterEntrance", Math.floor(frame / 18), x, y, entrance.width, entrance.height)) {
    context.save();
    context.globalAlpha = 0.84;
    const pondColor = context.createLinearGradient(0, y, 0, y + entrance.height);
    pondColor.addColorStop(0, "#72e8e2");
    pondColor.addColorStop(0.35, "#209fbd");
    pondColor.addColorStop(1, "#194f8f");
    context.fillStyle = pondColor;
    context.fillRect(x, y, entrance.width, entrance.height);
    context.restore();
    context.fillStyle = "#ddffef";
    for (let wave = 0; wave < entrance.width; wave += 24) context.fillRect(x + wave, y + Math.sin(frame / 14 + wave) * 3, 16, 4);
  }
  context.save();
  context.fillStyle = "#e7fff8";
  context.font = letraLienzo(12);
  context.textAlign = "center";
  context.fillText(textoLienzo("partida.lienzo.agua.rotulo"), x + entrance.width / 2, entrance.y - 28);
  context.restore();
}

export function drawCannon(context: CanvasRenderingContext2D, cannon: LiveCannon, cameraX: number, sprite?: HTMLImageElement) {
  const x = Math.round(cannon.x - cameraX);
  if (sprite?.complete && sprite.naturalWidth) {
    context.save();
    if (cannon.direction === -1) {
      context.translate(x + 19, 0);
      context.scale(-1, 1);
      context.translate(-(x + 19), 0);
    }
    context.drawImage(sprite, x - 22, cannon.y - 20, 88, 61);
    context.restore();
    if (cannon.cooldown > cannon.interval - 0.18) {
      const smokeX = cannon.direction === -1 ? x - 31 : x + 52;
      context.fillStyle = "rgba(245,240,255,.8)";
      context.fillRect(smokeX, cannon.y - 2, 10, 10);
      context.fillRect(smokeX + cannon.direction * 8, cannon.y - 12, 8, 8);
    }
    return;
  }
  const barrelX = cannon.direction === -1 ? x - 13 : x + 22;
  context.fillStyle = "#171421";
  context.fillRect(barrelX - 3, cannon.y, 34, 19);
  context.fillRect(x - 3, cannon.y + 5, 41, 31);
  context.fillStyle = "#2c2638";
  context.fillRect(barrelX, cannon.y + 3, 28, 13);
  context.fillStyle = "#51435c";
  context.fillRect(x, cannon.y + 8, 35, 24);
  context.fillStyle = "#d0934f";
  context.fillRect(x + 3, cannon.y + 25, 12, 12);
  context.fillRect(x + 22, cannon.y + 25, 12, 12);
  context.fillStyle = "#704b37";
  context.fillRect(x + 7, cannon.y + 28, 4, 7);
  context.fillRect(x + 26, cannon.y + 28, 4, 7);
  context.fillStyle = "#171421";
  context.fillRect(cannon.direction === -1 ? barrelX : barrelX + 21, cannon.y + 5, 7, 9);
  context.fillStyle = "#8d7e9b";
  context.fillRect(x + 6, cannon.y + 12, 16, 4);
  if (cannon.cooldown > cannon.interval - 0.18) {
    const smokeX = cannon.direction === -1 ? barrelX - 13 : barrelX + 31;
    context.fillStyle = "rgba(245,240,255,.8)";
    context.fillRect(smokeX, cannon.y - 2, 10, 10);
    context.fillRect(smokeX + cannon.direction * 8, cannon.y - 12, 8, 8);
  }
}

export function drawCannonball(context: CanvasRenderingContext2D, ball: Cannonball, cameraX: number, sprite?: HTMLImageElement) {
  if (!ball.active) return;
  const x = Math.round(ball.x - cameraX);
  const y = Math.round(ball.y);
  if (sprite?.complete && sprite.naturalWidth) {
    context.drawImage(sprite, x - 8, y - 8, 40, 40);
    return;
  }
  context.fillStyle = "#171421";
  context.fillRect(x, y, 24, 24);
  context.fillRect(x - 4, y + 6, 32, 12);
  context.fillStyle = "#81758e";
  context.fillRect(x + 5, y + 4, 7, 6);
  context.fillStyle = "#ffd76a";
  context.fillRect(ball.vx < 0 ? x + 25 : x - 8, y + 8, 8, 8);
}

export function drawCheckpoint(context: CanvasRenderingContext2D, worldX: number, cameraX: number, active: boolean, sprite?: HTMLImageElement) {
  const x = Math.round(worldX - cameraX);
  if (sprite?.complete && sprite.naturalWidth) {
    context.save();
    context.globalAlpha = active ? 1 : 0.58;
    context.drawImage(sprite, x - 28, 340, 86, 116);
    context.restore();
    if (active) drawTinySparkle(context, x + 43, 349, "#fff2a0");
    return;
  }
  context.fillStyle = "#f2e4cf";
  context.fillRect(x, 365, 7, 91);
  context.fillStyle = active ? "#bd83e5" : "#b7afaa";
  context.fillRect(x + 7, 370, 48, 30);
  context.fillStyle = active ? "#fff4a5" : "#ded6d1";
  context.fillRect(x + 19, 379, 10, 10);
  if (active) {
    drawTinySparkle(context, x + 49, 359, "#fff2a0");
    context.fillStyle = "#7cc36b";
    context.fillRect(x - 5, 450, 17, 6);
  }
}

export function drawCaveEntrance(context: CanvasRenderingContext2D, worldX: number, cameraX: number, cave: HTMLImageElement) {
  const x = Math.round(worldX - cameraX);
  if (x < -190 || x > VIEW_WIDTH + 40) return;
  if (!drawAtlasCell(context, cave, 4, 2, 2, 1, x, 286, 178, 174)) {
    context.fillStyle = "#2a1b40";
    context.fillRect(x, 320, 178, 136);
    context.fillStyle = "#0d0917";
    context.fillRect(x + 42, 350, 94, 106);
  }
}

export function drawGoalCat(context: CanvasRenderingContext2D, worldX: number, cameraX: number, finalLevel: boolean, collectibles?: HTMLImageElement, rescueProgress = 0, surfaceY = 456, flagSprite?: HTMLImageElement, rescueSprite?: HTMLImageElement) {
  const x = Math.round(worldX - cameraX);
  const rescued = rescueProgress > 0;
  const catBob = rescued ? Math.round(Math.sin(rescueProgress * 18) * 5) : 0;
  if (rescueSprite?.complete && rescueSprite.naturalWidth) {
    context.drawImage(rescueSprite, x - 28, surfaceY - 294 + catBob, 280, 302);
  } else if (flagSprite?.complete && flagSprite.naturalWidth) {
    context.drawImage(flagSprite, x + 35, surfaceY - 232, 174, 205);
  } else {
  context.fillStyle = "#4a2d46";
  context.fillRect(x + 69, surfaceY - 220, 10, 220);
  context.fillStyle = "#f4db93";
  context.fillRect(x + 72, surfaceY - 215, 4, 207);
  context.fillStyle = "#7b4f94";
  context.fillRect(x + 79, surfaceY - 210, 82, 51);
  context.fillStyle = "#d99df0";
  context.fillRect(x + 84, surfaceY - 205, 72, 41);
  context.fillStyle = "#fff3ad";
  context.fillRect(x + 98, surfaceY - 192, 12, 12);
  context.fillRect(x + 124, surfaceY - 192, 12, 12);
  context.fillStyle = "#6ab86a";
  context.fillRect(x + 59, surfaceY - 6, 31, 6);
  context.fillRect(x + 65, surfaceY - 12, 18, 6);
  }
  const catX = x + 18;
  const catY = surfaceY - 58 + catBob;
  if (!rescueSprite?.complete || !rescueSprite.naturalWidth) {
    if (collectibles) drawCollectibleSprite(context, collectibles, 3, 0, catX - 8, catY - 15, 64, 64);
    else {
  context.fillStyle = "#352841";
  context.fillRect(catX + 1, catY + 5, 48, 48);
  context.fillRect(catX + 2, catY - 3, 18, 21);
  context.fillRect(catX + 30, catY - 3, 18, 21);
  context.fillStyle = finalLevel ? "#f5d58d" : "#f5f0e9";
  context.fillRect(catX + 4, catY + 8, 42, 42);
  context.fillRect(catX + 5, catY, 14, 18);
  context.fillRect(catX + 31, catY, 14, 18);
  context.fillStyle = "#4b3958";
  context.fillRect(catX + 13, catY + 20, 5, 6);
  context.fillRect(catX + 33, catY + 20, 5, 6);
  context.fillStyle = "#df79a9";
  context.fillRect(catX + 23, catY + 29, 6, 5);
    }
  }
  if (!rescued) return;
  const sparkleSize = 7 + Math.round(Math.min(1, rescueProgress) * 7);
  drawTinySparkle(context, x + 12, surfaceY - 94 - sparkleSize, "#fff0a1");
  drawTinySparkle(context, x + 116, surfaceY - 84 + sparkleSize, "#f2b9ff");
  drawTinySparkle(context, x + 151, surfaceY - 118, "#fff0a1");
  context.save();
  context.globalAlpha = Math.min(1, rescueProgress * 2.4);
  const panelX = Math.round(VIEW_WIDTH / 2 - 195);
  context.fillStyle = "rgba(42, 25, 58, .88)";
  context.fillRect(panelX - 5, 55, 400, 74);
  context.fillStyle = "#fff8e9";
  context.fillRect(panelX, 60, 390, 64);
  context.fillStyle = "#f1d7f7";
  context.fillRect(panelX + 6, 66, 378, 52);
  context.fillStyle = "#6d3e82";
  context.font = letraLienzo(20);
  context.textAlign = "center";
  context.fillText(textoLienzo("partida.lienzo.gatitoRescatado.rotulo"), VIEW_WIDTH / 2, 91);
  context.fillStyle = "#473052";
  context.font = letraLienzo(12);
  context.fillText(textoLienzo("partida.lienzo.amigoEncontrado.rotulo"), VIEW_WIDTH / 2, 111);
  context.textAlign = "start";
  context.restore();
}

export function drawBossGate(context: CanvasRenderingContext2D, worldX: number, cameraX: number, surfaceY = 456, gateSprite?: HTMLImageElement) {
  const x = Math.round(worldX - cameraX);
  if (gateSprite?.complete && gateSprite.naturalWidth) {
    context.drawImage(gateSprite, x - 52, surfaceY - 244, 236, 250);
    return;
  }
  context.fillStyle = "#24162f";
  context.fillRect(x + 10, 326, 112, 130);
  context.fillStyle = "#6d477e";
  context.fillRect(x, 326, 18, 130);
  context.fillRect(x + 114, 326, 18, 130);
  context.fillRect(x, 314, 132, 22);
  context.fillStyle = "#c78bea";
  context.fillRect(x + 16, 302, 100, 30);
  context.fillStyle = "#fff1a3";
  context.font = letraLienzo(12);
  context.textAlign = "center";
  context.fillText(textoLienzo("partida.lienzo.duelo.rotulo"), x + 66, 323);
  context.fillStyle = "#fff3d2";
  context.fillRect(x + 40, 362, 18, 18);
  context.fillRect(x + 73, 362, 18, 18);
  context.fillStyle = "#d85e73";
  context.fillRect(x + 56, 397, 20, 12);
  context.fillStyle = "#b783d3";
  for (let brick = 0; brick < 4; brick += 1) {
    context.fillRect(x + 3, 340 + brick * 25, 12, 8);
    context.fillRect(x + 117, 350 + brick * 23, 12, 8);
  }
  drawTinySparkle(context, x + 60, 344, "#fff0a1");
  context.textAlign = "start";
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
