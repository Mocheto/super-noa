/** Peligros y mecánicas de mundo: agua, lava, viento, puentes, corrientes, cañones y telesilla. */

import type { BloomBridge, Level, SkyLift, Updraft } from "../comun/types";
import { drawCartel, letraLienzo } from "./cartelLienzo";
import type { RasterAssets } from "../comun/assets";
import type { LiveCannon, Cannonball, LiveWaterJumper } from "./gameState";
import { lavaJetState, positiveModulo, waterJumperState } from "./gameState";
import { VIEW_WIDTH } from "./constants";
import { bloomBridgeState } from "./worldMechanics";
import { drawMechanicSprite, drawMechanicStrip } from "./mechanicSprites.ts";
import { textoLienzo } from "../../textos/index.ts";
import { drawAtlasCell } from "./renderingShared.ts";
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
