/** Dibuja lo perdido, con su brillo, y el bocadillo de pista sobre Noa. */
import { COLUMNAS_ENCARGOS, ENCARGOS } from "../progreso/encargos.ts";
import { LADO_ENCARGO, type EstadoEncargo, type pistaDelEncargo } from "./encargoPartida.ts";
import { drawTinySparkle } from "./renderingShared.ts";
import { vista } from "./vista.ts";

function objeto(context: CanvasRenderingContext2D, lamina: HTMLImageElement, id: string, x: number, y: number, lado: number) {
  const celda = ENCARGOS.findIndex((encargo) => encargo.id === id);
  const lienzo = lamina.naturalWidth / COLUMNAS_ENCARGOS;
  if (!lamina.complete || !lienzo) return;
  context.drawImage(lamina, (celda % COLUMNAS_ENCARGOS) * lienzo, Math.floor(celda / COLUMNAS_ENCARGOS) * lienzo, lienzo, lienzo, x - lado / 2, y - lado / 2, lado, lado);
}

export function drawEncargo(context: CanvasRenderingContext2D, estado: EstadoEncargo, lamina: HTMLImageElement, cameraX: number, frame: number, quieto: boolean) {
  const x = Math.round(estado.x - cameraX);
  if (estado.hallado || x < -120 || x > 1080) return;
  const y = estado.y - LADO_ENCARGO / 2 - 4 + (quieto ? 0 : Math.round(Math.sin(frame * .07) * 4));
  const brillo = context.createRadialGradient(x, y, 6, x, y, 62);
  brillo.addColorStop(0, "rgba(255,246,184,.85)");
  brillo.addColorStop(1, "rgba(255,246,184,0)");
  context.fillStyle = brillo;
  context.fillRect(x - 62, y - 62, 124, 124);
  objeto(context, lamina, estado.id, x, y, LADO_ENCARGO);
  // Estrellitas que caen: se ven desde abajo aunque el saliente quede alto.
  if (!quieto) for (let i = 0; i < 6; i += 1) {
    const cae = (frame * 1.1 + i * 37) % 220;
    context.globalAlpha = 1 - cae / 220;
    drawTinySparkle(context, x - 34 + ((i * 53) % 70), y + 20 + cae, i % 2 ? "#fff6b8" : "#ffd45f");
  }
  context.globalAlpha = 1;
}

/** `cabeza` es el borde de arriba de Noa en el lienzo; `techo`, hasta dónde llega el HUD. */
export function drawPistaEncargo(context: CanvasRenderingContext2D, estado: EstadoEncargo, pista: ReturnType<typeof pistaDelEncargo>, lamina: HTMLImageElement,
  noa: { x: number; cabeza: number }, camara: { x: number; y: number }, techo: number, frame: number, quieto: boolean) {
  if (pista === "nada") return;
  const cerca = pista === "apunta";
  const radio = cerca ? 34 + (quieto ? 0 : Math.sin(frame * .15) * 2) : 26;
  const x = Math.max(vista.izquierda + 70, Math.min(vista.derecha - 70, noa.x + 46));
  const y = Math.max(techo + radio + 6, noa.cabeza - 44);
  context.save();
  context.fillStyle = "#fff8e9";
  context.strokeStyle = "#3d1430";
  context.lineWidth = 4;
  for (const [cx, cy, r] of [[x - 26, y + radio + 13, 4], [x - 17, y + radio + 3, 7], [x, y, radio]]) {
    context.beginPath();
    context.arc(cx, cy, r, 0, Math.PI * 2);
    context.fill();
    context.stroke();
  }
  context.globalAlpha = cerca ? 1 : .5;
  objeto(context, lamina, estado.id, x, y, radio * 1.4);
  context.globalAlpha = 1;
  if (cerca) {
    context.translate(x, y);
    context.rotate(Math.atan2(estado.y - LADO_ENCARGO / 2 - camara.y - y, estado.x - camara.x - x));
    context.translate(radio + 8 + (quieto ? 0 : Math.sin(frame * .14) * 3), 0);
    context.fillStyle = "#ffd45f";
    context.beginPath();
    context.moveTo(24, 0);
    context.lineTo(0, -17);
    context.lineTo(0, 17);
    context.closePath();
    context.fill();
    context.stroke();
  }
  context.restore();
}
