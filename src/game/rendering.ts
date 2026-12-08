import type { BloomBridge, Level, Rect, SecretShop, SkyLift, Updraft } from "./types";
import { drawCartel, letraLienzo } from "./cartelLienzo";
import type { RasterAssets } from "./assets";
import type { LiveCannon, Cannonball, LiveWaterJumper } from "./gameState";
import { lavaJetState, positiveModulo, waterJumperState } from "./gameState";
import { VIEW_WIDTH } from "./constants";
import { bloomBridgeState } from "./worldMechanics";
import { drawMechanicSprite, drawMechanicStrip } from "./mechanicSprites.ts";
import { guardianBounds, type LiveChainGuardian } from "./chainGuardians";
import { starPowerLight } from "./starPowerVisuals.ts";
import { textoLienzo } from "../textos/index.ts";
import { drawAtlasCell, drawCollectibleSprite, drawTinySparkle } from "./renderingShared.ts";
import { SKY_LIFT_CROPS, drawSkyLiftSprite } from "./terrainRendering.ts";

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
