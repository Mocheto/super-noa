/** Los globos, los braseros y las guindillas de la isla de la dragoncita, de la lámina `isla-volcan-v1` (docs/art/isla-dragoncita-v1.md). */
import type { BraseroIsla, GloboIsla, Rect } from "../comun/types";
import { ESCALA_FORMA } from "../taller/tallerArte";
import { getImage } from "../comun/assets";
import { VIEW_WIDTH } from "./constants";
import { CESTA, TELA, type EstadoGlobos } from "./globos";
import type { Player } from "./gameState";
import { dibujarFuego } from "./transformacionRendering";

type C = CanvasRenderingContext2D;
export const ARTE_VOLCAN = "./assets/atlases/isla-volcan-v1.webp";
/** Recortes de la lámina: x, y, ancho y alto. */
export const VOLCAN = {
  globo0: [0, 0, 208, 234], globo1: [210, 0, 208, 234], globo2: [420, 0, 208, 234], globo3: [630, 0, 208, 234],
  cesta: [0, 240, 216, 148], apagado: [220, 240, 180, 148], encendido: [410, 240, 180, 238], trampilla: [600, 240, 252, 99], carambano: [860, 0, 134, 216],
  reja: [1010, 0, 80, 158], poste: [1010, 250, 23, 130], guindilla: [860, 240, 149, 171], hielo: [0, 490, 198, 224],
  fuego0: [210, 490, 172, 244], fuego1: [390, 490, 172, 243], nube: [570, 490, 172, 144], noa: [750, 420, 241, 367],
} as const;

export function pintarVolcan(c: C, pieza: keyof typeof VOLCAN, x: number, y: number, w: number, h: number) {
  const hoja = getImage(ARTE_VOLCAN), [sx, sy, sw, sh] = VOLCAN[pieza];
  if (hoja.complete && hoja.naturalWidth) c.drawImage(hoja, sx, sy, sw, sh, x, y, w, h);
}

function drawGlobo(c: C, x: number, y: number, calor: number, bocanada: boolean, color: 0 | 1 | 2 | 3, t: number, quieto: boolean) {
  const lleno = .88 + .12 * Math.min(1, calor * 1.5), balanceo = quieto ? 0 : Math.sin(t * 1.8 + x / 90) * 2, cx = x + CESTA / 2 + balanceo, w = 148 * lleno, h = 166 * lleno;
  c.strokeStyle = "#5b3a24"; c.lineWidth = 3;
  for (const lado of [-1, 1]) { c.beginPath(); c.moveTo(x + CESTA / 2 + lado * 42, y); c.lineTo(cx + lado * 25, y - 62); c.stroke(); }
  pintarVolcan(c, `globo${color}`, cx - w / 2, y - 58 - h, w, h);
  if (bocanada) pintarVolcan(c, quieto || Math.floor(t * 9) % 2 ? "fuego0" : "fuego1", cx - 37, y - 158, 74, 105);
  else if (calor > 0) dibujarFuego(c, cx, y - 54, 12, t, quieto);
  // La cesta: dentro del borde es donde se pisa.
  pintarVolcan(c, "cesta", x - 2, y - 8, CESTA + 4, 46);
}

/** El aro dorado: aquí se sopla de lejos. */
function drawAro(c: C, x: number, y: number, r: number, t: number) {
  c.globalAlpha = .6 + .35 * Math.sin(t * 5); c.strokeStyle = "#ffd45f"; c.lineWidth = 6; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.globalAlpha = 1;
}

/** La reja sube y la trampilla corre hacia un lado al encender el brasero (`pasa`, de 0 a 1). */
function drawCierre(c: C, { x, y, width, height }: Rect, pasa: number) {
  c.save(); c.beginPath(); c.rect(x - 4, y - 14, width + 8, height + 20); c.clip();
  if (width > height) pintarVolcan(c, "trampilla", x + pasa * (width + 8), y - 13, width, 46);
  else for (let b = y + height - 95; b > y - 95; b -= 92) pintarVolcan(c, "reja", x - 2, b - pasa * (height - 20), width + 4, 95);
  c.restore();
}

/** Detrás de Noa: el camino de puntos de cada globo, los globos, los braseros con su reja y las llamas. */
export function drawVolcan(c: C, caminos: readonly GloboIsla[], braseros: readonly BraseroIsla[], estado: EstadoGlobos, cameraX: number, t: number, quieto: boolean) {
  c.save(); c.translate(-Math.round(cameraX), 0);
  const seVe = (x: number) => x > cameraX - 200 && x < cameraX + VIEW_WIDTH + 200;
  caminos.forEach(({ x, y, hasta }) => {
    const largo = Math.hypot(hasta.x - x, hasta.y - y);
    c.fillStyle = "#fff3dcaa";
    for (let d = 0; d <= largo; d += 34) { const a = x + CESTA / 2 + (hasta.x - x) * d / largo; if (seVe(a)) { c.beginPath(); c.arc(a, y + 18 + (hasta.y - y) * d / largo, 3.5, 0, 7); c.fill(); } }
  });
  braseros.forEach(({ x, y, pie, reja }, i) => {
    if (!seVe(x)) return;
    const desde = estado.encendidos[i];
    if (reja) drawCierre(c, reja, desde < 0 ? 0 : Math.min(1, desde / .7));
    for (let b = y + 20; b < pie; b += 74) { const alto = Math.min(74, pie - b); c.drawImage(getImage(ARTE_VOLCAN), VOLCAN.poste[0], VOLCAN.poste[1], 23, 130 * alto / 74, x - 7, b, 14, alto); }
    const baila = quieto ? 1 : 1 + Math.sin(t * 9 + x) * .04;
    if (desde >= 0) pintarVolcan(c, "encendido", x - 32, y + 24 - 85 * baila, 64, 85 * baila);
    else { pintarVolcan(c, "apagado", x - 32, y - 29, 64, 53); drawAro(c, x, y, 38, t); }
  });
  estado.globos.forEach(({ x, y, calor: deLejos }, i) => { if (!seVe(x)) return;
    const bocanada = estado.bocanada === i, calor = bocanada ? 1 : deLejos;
    drawGlobo(c, x, y, calor, bocanada, (i % 4) as 0 | 1 | 2 | 3, t, quieto); if (caminos[i].lejos && calor <= 0) drawAro(c, x + CESTA / 2, y - 62 - TELA * .5, 46, t); });
  for (const llama of estado.llamas) dibujarFuego(c, llama.x, llama.y, 12, t, quieto);
  c.restore();
}

export const drawGuindilla = (c: C, x: number, y: number) => pintarVolcan(c, "guindilla", x, y - 6, 38, 44);

/** Noa en la cesta, mirando hacia arriba mientras sopla. `x`, ya en la vista. */
export function drawNoaSopla(c: C, player: Player, x: number) {
  const [, , w, h] = VOLCAN.noa, alto = 312 * ESCALA_FORMA.dragona, e = alto / h;
  c.translate(x + player.width / 2, Math.round(player.y + player.height)); c.scale(player.facing, 1);
  pintarVolcan(c, "noa", -w * e * .58, 2 - alto, w * e, alto);
}
