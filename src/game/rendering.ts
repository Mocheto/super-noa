import type { Rect, SecretShop } from "./types";
import { letraLienzo } from "./cartelLienzo";
import type { RasterAssets } from "./assets";
import { VIEW_WIDTH } from "./constants";
import { drawMechanicSprite } from "./mechanicSprites.ts";
import { guardianBounds, type LiveChainGuardian } from "./chainGuardians";
import { starPowerLight } from "./starPowerVisuals.ts";
import { textoLienzo } from "../textos/index.ts";
import { drawAtlasCell, drawCollectibleSprite, drawTinySparkle } from "./renderingShared.ts";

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
