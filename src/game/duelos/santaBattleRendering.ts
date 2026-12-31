import "../../textos/zonas/duelos.ts";
import { getImage } from "../comun/assets";
import { actionBossBackgrounds, BOSS_POSE_DRAWN, BOSS_POSE_FEET, bossPoseSheets, bossTerrains, santaBattleAssets, santaGiftSource, santaSpriteFrames, santaTerrainInset, santaTerrainSources } from "./santaBattleAssets";
import { SANTA_ARENA, SANTA_PLATFORMS, type SantaBattle } from "./santaBattle";
import type { BossId } from "../comun/types";
import { textoLienzo, tClave } from "../../textos/index.ts";
import { dibujoDeNoa, TRAJE_DE_SIEMPRE, type TrajeId } from "../progreso/trajes";

type PlatformBossId = Extract<BossId, "santa-claus" | "siroco" | "don-silbato">;

/**
 * Lo que cae o vuela en la arena: copos para Papá Noel, granitos de arena que van de lado para Siroco y bocanadas de
 * vapor que suben para Don Silbato (issue 355). Cuadraditos de pocos píxeles, sin sprites.
 */
function drawParticles(ctx: CanvasRenderingContext2D, bossId: PlatformBossId, elapsed: number) {
  const { width, floor } = SANTA_ARENA;
  if (bossId === "siroco") {
    ctx.fillStyle = "#f6cf7a";
    for (let i = 0; i < 40; i++) {
      const x = (i * 131 + 27 + elapsed * (70 + (i % 4) * 15)) % width;
      const y = (i * 79) % (floor - 25) + Math.sin(elapsed * 2 + i) * 6;
      ctx.fillRect(x, y, 4, 2);
    }
  } else if (bossId === "don-silbato") {
    ctx.fillStyle = "rgba(255, 255, 255, .22)";
    for (let i = 0; i < 16; i++) {
      const subida = (i * 53 + elapsed * 25) % (floor - 40);
      const lado = 8 + (i % 3) * 4;
      ctx.fillRect((i * 131 + 27) % width + Math.sin(elapsed + i) * 8, floor - 20 - subida, lado, lado);
    }
  } else {
    ctx.fillStyle = "#fff6d2";
    for (let i = 0; i < 40; i++) {
      const x = (i * 131 + 27) % width, y = (i * 79 + elapsed * 12) % (floor - 25);
      ctx.fillRect(x, y, 3, 3);
    }
  }
}

export function drawSantaBattle(ctx: CanvasRenderingContext2D, state: SantaBattle, bossId: PlatformBossId = "santa-claus", traje: TrajeId = TRAJE_DE_SIEMPRE) {
  const { width, height, floor } = SANTA_ARENA;
  const viewWidth = ctx.canvas.width;
  const cameraX = Math.max(0, Math.min(width - viewWidth, state.player.x - viewWidth * .4));
  ctx.save(); ctx.translate(-cameraX, 0);
  const background = getImage(actionBossBackgrounds[bossId]);
  ctx.fillStyle = bossId === "siroco" ? "#d79b4d" : bossId === "don-silbato" ? "#6faed2" : "#284365"; ctx.fillRect(0, 0, width, height);
  if (background.complete && background.naturalWidth) ctx.drawImage(background, 0, 0, width, height);
  ctx.fillStyle = "rgba(22,26,48,.1)"; ctx.fillRect(0, 0, width, height);
  drawParticles(ctx, bossId, state.elapsed);
  const own = bossId === "santa-claus" ? null : bossTerrains[bossId];
  const terrain = getImage(own ? own.atlas : santaBattleAssets.terrain);
  for (const support of [...SANTA_PLATFORMS, { x: 0, y: floor, width, height: height - floor }]) {
    const ground = support.y === floor;
    if (terrain.complete && terrain.naturalWidth) {
      const [sx, sy, sw, sh] = own ? own[ground ? "ground" : "ledge"] : santaTerrainSources[ground ? "ground" : "ledge"];
      // El suelo se repite en tramos con su proporción; el de Papá Noel, en tramos de 384 px.
      // Sube un poco sobre la línea donde se pisa, para que los pies queden encima de su cara de arriba.
      const inset = (own ? own.inset : santaTerrainInset)[ground ? "ground" : "ledge"];
      const drawnHeight = ground ? support.height + inset : 40;
      const tileWidth = ground ? (own ? Math.round(drawnHeight * sw / sh) : 384) : support.width;
      for (let offset = 0; offset < support.width; offset += tileWidth) {
        const drawnWidth = Math.min(tileWidth, support.width - offset);
        ctx.drawImage(terrain, sx, sy, sw * drawnWidth / tileWidth, sh, support.x + offset, support.y - inset, drawnWidth, drawnHeight);
      }
    } else {
      ctx.fillStyle = "#876447"; ctx.fillRect(support.x, support.y, support.width, support.height);
      ctx.fillStyle = "#fff6e7"; ctx.fillRect(support.x, support.y, support.width, 7);
    }
  }
  const sheet = getImage(bossId === "santa-claus" ? santaBattleAssets.characters : bossPoseSheets[bossId]);
  for (const gift of state.gifts) {
    if (bossId === "santa-claus" && sheet.complete && sheet.naturalWidth) ctx.drawImage(sheet, ...santaGiftSource, gift.x, gift.y, gift.width, gift.height);
    else if (own && terrain.complete && terrain.naturalWidth) {
      // La bola de arena rueda; la maleta va derecha. Las dos guardan su proporción, centradas en su caja.
      const [sx, sy, sw, sh] = own.projectile;
      const scale = Math.max(gift.width, gift.height) * 1.15 / Math.max(sw, sh);
      ctx.save();
      ctx.translate(gift.x + gift.width / 2, gift.y + gift.height / 2);
      if (bossId === "siroco") ctx.rotate(gift.x / 15);
      ctx.drawImage(terrain, sx, sy, sw, sh, -sw * scale / 2, -sh * scale / 2, sw * scale, sh * scale);
      ctx.restore();
    } else {
      ctx.fillStyle = bossId === "siroco" ? "#d49a43" : "#a74a42";
      if (bossId === "siroco") { ctx.beginPath(); ctx.arc(gift.x + gift.width / 2, gift.y + gift.height / 2, gift.width / 2, 0, Math.PI * 2); ctx.fill(); }
      else { ctx.fillRect(gift.x, gift.y, gift.width, gift.height); ctx.fillStyle = "#f0c85b"; ctx.fillRect(gift.x + 12, gift.y, 6, gift.height); }
    }
  }
  const boss = state.boss;
  const pose = state.status === "won" ? 4 : boss.stun > 0 ? 3 : boss.attackIn < .65 ? 1 : boss.attackIn > 2.55 && state.elapsed > 3 ? 2 : 0;
  const sprite = santaSpriteFrames[pose];
  const [sx, sy, sw, sh] = sprite.source;
  const scale = 132 / sprite.bodyHeight;
  if (sheet.complete && sheet.naturalWidth && bossId === "santa-claus") {
    ctx.save();
    // The atlas faces left. Face the player when he approaches from the right.
    const center = boss.x + boss.width / 2;
    ctx.translate(center, 0);
    if (state.player.x > center) ctx.scale(-1, 1);
    ctx.drawImage(sheet, sx, sy, sw, sh, (sx - sprite.anchorX) * scale, boss.y + boss.height - sh * scale, sw * scale, sh * scale);
    ctx.restore();
  } else if (sheet.complete && sheet.naturalWidth) {
    // Cuadrícula de 5 × 2 casillas cuadradas con las poses abajo (issue 355): sin deformar, con los pies en el suelo.
    const cell = sheet.naturalWidth / 5;
    const size = BOSS_POSE_DRAWN;
    ctx.save();
    const center = boss.x + boss.width / 2;
    ctx.translate(center, 0);
    if (state.player.x > center) ctx.scale(-1, 1);
    ctx.drawImage(sheet, pose * cell, cell, cell, cell, -size / 2, boss.y + boss.height - size * BOSS_POSE_FEET, size, size);
    ctx.restore();
  } else { ctx.fillStyle = "#bd3047"; ctx.fillRect(boss.x, boss.y, boss.width, boss.height); }
  if (boss.attackIn < .65 && !boss.stun && state.status === "playing") {
    ctx.fillStyle = "#fff1a2"; ctx.strokeStyle = "#3d1430"; ctx.lineWidth = 6; ctx.font = '20px "Press Start 2P", monospace'; ctx.textAlign = "center";
    ctx.strokeText(textoLienzo(bossId === "siroco" ? "duelos.santa.siroco.lanza.rotulo" : bossId === "don-silbato" ? "duelos.santa.don-silbato.lanza.rotulo" : "duelos.santa.santa-claus.lanza.rotulo"), boss.x + boss.width / 2, boss.y - 30);
    ctx.fillText(textoLienzo(bossId === "siroco" ? "duelos.santa.siroco.lanza.rotulo" : bossId === "don-silbato" ? "duelos.santa.don-silbato.lanza.rotulo" : "duelos.santa.santa-claus.lanza.rotulo"), boss.x + boss.width / 2, boss.y - 30);
  }
  const p = state.player;
  ctx.save();
  if (p.invincible > 0 && Math.floor(p.invincible * 12) % 2 === 0) ctx.globalAlpha = .4;
  if (p.facing === -1) { ctx.translate(p.x + p.width / 2, 0); ctx.scale(-1, 1); ctx.translate(-p.x - p.width / 2, 0); }
  const image = getImage(dibujoDeNoa(traje, p.grounded ? "hoja" : "salto").src);
  if (image.complete && image.naturalWidth) {
    if (p.grounded) {
      const cell = image.naturalWidth / 4;
      const column = p.vx ? Math.floor(state.elapsed / .095) % 4 : 0;
      ctx.drawImage(image, column * cell + 14, p.vx ? 360 : 0, cell - 28, p.vx ? 300 : 342, p.x - 29, p.y + p.height - 110, 100, 110);
    } else ctx.drawImage(image, p.x - 50, p.y - 37, 145, 125);
  } else { ctx.fillStyle = "#ad6cdb"; ctx.fillRect(p.x, p.y, p.width, p.height); }
  ctx.restore();
  ctx.restore();
  if (boss.x > cameraX + viewWidth - 30) {
    ctx.fillStyle = "#fff1a2"; ctx.font = '16px "Press Start 2P", monospace'; ctx.textAlign = "right";
    ctx.fillText(`${tClave(`guardianes.${bossId}.nombre.rotulo`)} →`, viewWidth - 18, 190); ctx.textAlign = "left";
  }
}
