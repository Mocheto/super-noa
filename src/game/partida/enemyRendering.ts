/** Dibujo de los enemigos: lo usan la partida, la persecución y los dibujos de los amigos (casa, fotos y álbum). */

import { drawCartel } from "./cartelLienzo";
import type { RasterAssets } from "../comun/assets";
import type { LiveEnemy } from "./gameState";
import { enemyY } from "./gameState";
import { VIEW_WIDTH } from "./constants";
import { type WolfSleepPhase } from "./worldMechanics";
import { drawMechanicSprite } from "./mechanicSprites.ts";
import { worldEnemySpriteSources } from "./worldEnemySprites.ts";
import { textoLienzo } from "../../textos/index.ts";
import { drawAtlasCell } from "./renderingShared.ts";

const enemyAtlasCell = {
  slime: [0, 0], beetle: [1, 0], cloud: [2, 0], wolf: [3, 0],
  boar: [0, 1], bird: [1, 1], pirate: [2, 1], parrot: [3, 1],
} as const;

const enemyRasterSize = {
  slime: [48, 50], beetle: [50, 48], cloud: [56, 43], wolf: [64, 58],
  boar: [70, 58], bird: [52, 46], pirate: [52, 59], parrot: [58, 60],
} as const;

const drawEnemyAtlasSprite = (context: CanvasRenderingContext2D, image: HTMLImageElement, column: number, row: number, x: number, y: number, width: number, height: number) => {
  const cellWidth = image.naturalWidth / 4;
  const cellHeight = image.naturalHeight / 2;
  const sourceTop = row === 0 ? cellHeight * 0.31 : cellHeight * 0.08;
  const sourceHeight = row === 0 ? cellHeight * 0.67 : cellHeight * 0.84;
  // Los jabalíes y pájaros ocupan el ancho completo de su celda: no añadimos
  // margen lateral al leer el atlas para no cortarles el hocico ni el pico.
  context.drawImage(image, column * cellWidth, row * cellHeight + sourceTop, cellWidth, sourceHeight, x, y, width, height);
};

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
