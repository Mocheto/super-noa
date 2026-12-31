/** Aura de la estrella, puerta de la tienda secreta y perrito encadenado. */

import type { Rect, SecretShop } from "../comun/types";
import type { RasterAssets } from "../comun/assets";
import { VIEW_WIDTH } from "./constants";
import { drawMechanicSprite } from "./mechanicSprites.ts";
import { guardianBounds, type LiveChainGuardian } from "../duelos/chainGuardians";
import { starPowerLight } from "./starPowerVisuals.ts";
import { drawTinySparkle } from "./renderingShared.ts";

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
