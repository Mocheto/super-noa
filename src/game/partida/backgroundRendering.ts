/** Fondos de cada mundo y su primer plano ambiental. */

import type { Level } from "../comun/types";
import type { RasterAssets } from "../comun/assets";
import { positiveModulo } from "./gameState";
import { VIEW_WIDTH, VIEW_HEIGHT } from "./constants";
import { drawAtlasCell, drawCastleSprite, drawCollectibleSprite, drawPixelCloud, drawTinySparkle } from "./renderingShared.ts";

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

/** Cielo de respaldo y velo del desierto, el tren y la música: el resto lo pone su lámina. */
const FONDO_DE_AVENTURA: Partial<Record<Level["world"], { cielo: string; velo: string }>> = {
  14: { cielo: "#e7b45e", velo: "rgba(122,65,25,.08)" },
  15: { cielo: "#7dc5e8", velo: "rgba(20,48,78,.08)" },
  16: { cielo: "#6a4fa3", velo: "rgba(45,22,76,.08)" },
};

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
  const aventura = FONDO_DE_AVENTURA[level.world];
  if (aventura) {
    context.fillStyle = aventura.cielo;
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
      context.fillStyle = aventura.velo;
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
