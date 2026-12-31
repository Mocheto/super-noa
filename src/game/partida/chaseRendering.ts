import { getImage, type RasterAssets } from "../comun/assets.ts";
import { letraLienzo, tamanoLegible } from "./cartelLienzo";
import { chaseTrail, runnerRect, type ChaseState } from "./chase.ts";
import { vista } from "./vista.ts";
import { drawEnemy } from "./enemyRendering.ts";
import type { Chase } from "../comun/types";

const YARN = "./assets/sprites/yarn-ball-v1.webp";
const HEART = "./assets/sprites/ui-heart-v1.webp";
/** Arte de la persecución que no va en `RasterAssets`, para precargarlo (issue 322). */
export const ARTE_PERSECUCION = [YARN, HEART];

/** Bocadillo de diálogo centrado en `centerX` con la punta en `bottomY` (coordenadas de pantalla). */
export function speech(context: CanvasRenderingContext2D, text: string, centerX: number, bottomY: number) {
  context.save();
  const letra = tamanoLegible(13);
  const paso = Math.round(letra * 19 / 13);
  context.font = letraLienzo(letra);
  // Las frases largas se parten en dos líneas por el espacio más cercano al centro.
  let lines = [text];
  if (context.measureText(text).width > 300 * letra / 13) {
    const middle = text.length / 2;
    const spaces = [...text.matchAll(/ /g)].map((match) => match.index ?? 0);
    const cut = spaces.sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle))[0];
    if (cut) lines = [text.slice(0, cut), text.slice(cut + 1)];
  }
  const width = Math.min(vista.derecha - vista.izquierda - 16, Math.max(...lines.map((line) => context.measureText(line).width)) + 24);
  const height = 12 + lines.length * paso;
  const x = Math.round(Math.max(vista.izquierda + 8, Math.min(vista.derecha - width - 8, centerX - width / 2)));
  const y = Math.round(bottomY - 8 - height);
  context.fillStyle = "#fff6e3"; context.strokeStyle = "#2f1d33"; context.lineWidth = 3;
  context.beginPath(); context.roundRect(x, y, width, height, 8); context.fill(); context.stroke();
  context.beginPath(); context.moveTo(centerX - 7, y + height - 1); context.lineTo(centerX, y + height + 10); context.lineTo(centerX + 7, y + height - 1); context.closePath(); context.fill();
  context.beginPath(); context.moveTo(centerX - 7, y + height); context.lineTo(centerX, y + height + 10); context.lineTo(centerX + 7, y + height); context.stroke();
  context.fillStyle = "#3d294a"; context.textAlign = "center";
  lines.forEach((line, index) => context.fillText(line, x + width / 2, y + 6 + paso * .8 + index * paso));
  context.restore();
}

/** Dibuja el animal travieso con su ovillo, el rastro hacia la parada siguiente, su frase y la flecha del borde
 * cuando no se ve. `caughtAge` (segundos desde que se le pilla) anima el saltito con corazones. */
export function drawChase(context: CanvasRenderingContext2D, chase: Chase, state: ChaseState, cameraX: number, frame: number, raster: RasterAssets, say: { text: string; life: number } | null, caughtAge: number) {
  context.save();
  context.globalAlpha = .75 + Math.sin(frame * .12) * .2;
  context.fillStyle = "#fff3a5"; context.strokeStyle = "#2f1d33"; context.lineWidth = 2;
  for (const point of chaseTrail(chase, state)) {
    context.beginPath(); context.arc(Math.round(point.x - cameraX), Math.round(point.y - 30), 8, 0, Math.PI * 2); context.fill(); context.stroke();
  }
  context.restore();

  const rect = runnerRect(chase, state);
  const running = Boolean(state.from);
  const hop = state.caught ? Math.abs(Math.sin(caughtAge * 9)) * Math.max(0, 14 - caughtAge * 6) : running ? Math.abs(Math.sin(frame * .4)) * 5 : Math.sin(frame * .08) * 1.5;
  drawEnemy(context, {
    id: "animal-travieso", kind: chase.runner, x: rect.x, y: rect.y - hop, width: rect.width, height: rect.height,
    minX: rect.x, maxX: rect.x, speed: 0, vx: state.facing, active: true, phase: frame * .05,
  }, cameraX, false, raster);
  const yarn = getImage(YARN);
  if (yarn.complete && yarn.naturalWidth && !state.caught) {
    // El ovillo va a lomos del animal, bien a la vista.
    context.drawImage(yarn, Math.round(rect.x + rect.width / 2 - 13 - cameraX), Math.round(rect.y - 20 - hop), 26, 26);
  }
  if (state.caught && caughtAge < 2.2) {
    const heart = getImage(HEART);
    if (heart.complete && heart.naturalWidth) {
      for (let i = 0; i < 3; i += 1) {
        const rise = caughtAge * 50 + i * 14;
        context.save(); context.globalAlpha = Math.max(0, 1 - caughtAge / 2.2);
        context.drawImage(heart, Math.round(rect.x - cameraX + (i - 1) * 22 + rect.width / 2 - 9), Math.round(rect.y - 10 - rise), 18, 16);
        context.restore();
      }
    }
  }
  if (say && say.life > 0) speech(context, say.text, Math.round(rect.x + rect.width / 2 - cameraX), rect.y - 6);

  const screenX = rect.x + rect.width / 2 - cameraX;
  if (!state.caught && (screenX > vista.derecha - 10 || screenX < vista.izquierda + 10)) {
    const right = screenX > vista.derecha - 10;
    context.save();
    context.fillStyle = "#ffd76a"; context.strokeStyle = "#2f1d33"; context.lineWidth = 3;
    const x = right ? vista.derecha - 34 : vista.izquierda + 34;
    const y = Math.max(60, Math.min(430, rect.y));
    context.beginPath();
    if (right) { context.moveTo(x + 18, y); context.lineTo(x - 8, y - 14); context.lineTo(x - 8, y + 14); }
    else { context.moveTo(x - 18, y); context.lineTo(x + 8, y - 14); context.lineTo(x + 8, y + 14); }
    context.closePath(); context.fill(); context.stroke();
    context.restore();
  }
}
