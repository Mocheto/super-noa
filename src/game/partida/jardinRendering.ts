/** El jardín de la isla de la abeja: polen, capullos, panales y gotas de miel, por código mientras no hay láminas. Cada color lleva su dibujo: rosa corazón, azul estrella y amarillo luna. */
import type { ColorPolen, FlorIsla, JardinIsla, Rect } from "../comun/types";
import { VIEW_WIDTH } from "./constants";
import type { EstadoPolen } from "./polen";

type C = CanvasRenderingContext2D;
const TINTA = "#2f1d33";
export const COLORES_POLEN: Record<ColorPolen, readonly [string, string, string]> = { rosa: ["#ff8fbd", "#e0558f", "#ffd3e5"], azul: ["#6fb8ff", "#3a7fd0", "#d2eaff"], amarillo: ["#ffd45f", "#e0a021", "#fff2c0"] };

export function pintarSimbolo(c: C, color: ColorPolen, x: number, y: number, r: number) {
  c.save(); c.translate(x, y); c.fillStyle = TINTA; c.beginPath();
  if (color === "rosa") { c.moveTo(0, r); c.bezierCurveTo(-r * 1.9, -r * .2, -r * .8, -r * 1.3, 0, -r * .35); c.bezierCurveTo(r * .8, -r * 1.3, r * 1.9, -r * .2, 0, r); }
  else if (color === "azul") for (let k = 0; k < 10; k += 1) { const a = -Math.PI / 2 + k * Math.PI / 5, d = k % 2 ? r * .48 : r * 1.1; c.lineTo(Math.cos(a) * d, Math.sin(a) * d); }
  else { c.arc(0, 0, r, .6, Math.PI * 2 - .6); c.quadraticCurveTo(-r * .35, 0, r * .82, r * .56); }
  c.fill(); c.restore();
}

/** Una bolita de polen con su dibujo. */
export function pintarPolen(c: C, color: ColorPolen, x: number, y: number, r: number) {
  const [base, sombra, luz] = COLORES_POLEN[color];
  c.fillStyle = base; c.strokeStyle = TINTA; c.lineWidth = 3; c.beginPath();
  for (let k = 0; k <= 9; k += 1) { const a = k * Math.PI * 2 / 9; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.arc(x + Math.cos(a + .35) * r, y + Math.sin(a + .35) * r, r * .33, a - .6, a + 1.3); }
  c.fill(); c.stroke(); c.fillStyle = base; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.fillStyle = luz; c.beginPath(); c.arc(x, y, r * .78, 0, 7); c.fill(); c.fillStyle = sombra; c.fillRect(x - r * .9, y + r * .7, 3, 3);
  pintarSimbolo(c, color, x, y, r * .46);
}

const tallo = (c: C, x: number, y: number, hasta: number) => {
  for (const [ancho, color] of [[14, TINTA], [8, "#4f9a4a"]] as const) { c.strokeStyle = color; c.lineWidth = ancho; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 10, (y + hasta) / 2, x, hasta); c.stroke(); }
  c.fillStyle = "#5fae55"; c.strokeStyle = TINTA; c.lineWidth = 3;
  for (const lado of [-1, 1]) { c.beginPath(); c.moveTo(x, y - 6); c.quadraticCurveTo(x + lado * 16, y - 34, x + lado * 40, y - 22); c.quadraticCurveTo(x + lado * 24, y - 2, x, y - 6); c.fill(); c.stroke(); }
};

function cara(c: C, x: number, y: number, e: number, como: "duerme" | "feliz" | "no") {
  c.strokeStyle = TINTA; c.lineWidth = 3 * e; c.lineCap = "round";
  for (const lado of [-1, 1]) { c.beginPath(); if (como === "no") { c.moveTo(x + lado * 5 * e, y - 5 * e); c.lineTo(x + lado * 13 * e, y - 9 * e); } else c.arc(x + lado * 9 * e, y - 3 * e, 5 * e, como === "feliz" ? Math.PI : 0, como === "feliz" ? 0 : Math.PI); c.stroke(); }
  c.beginPath(); if (como === "feliz") c.arc(x, y + 3 * e, 7 * e, 0, Math.PI); else { c.moveTo(x - 4 * e, y + 9 * e); c.lineTo(x + 4 * e, y + 9 * e); } c.stroke();
}

/** La flor con polen: abierta, con la bolita en el centro y granos que suben. */
function drawPolen(c: C, x: number, y: number, color: ColorPolen, t: number, lleva: boolean, quieto: boolean) {
  const [base, sombra] = COLORES_POLEN[color], cy = y - 62 + (quieto ? 0 : Math.sin(t * 2 + x) * 3);
  tallo(c, x, y, cy + 10);
  c.strokeStyle = TINTA; c.lineWidth = 3;
  for (let k = 0; k < 7; k += 1) { const a = k * Math.PI * 2 / 7 + .2; c.fillStyle = k % 2 ? base : sombra; c.beginPath(); c.ellipse(x + Math.cos(a) * 27, cy + Math.sin(a) * 25, 17, 12, a, 0, 7); c.fill(); c.stroke(); }
  pintarPolen(c, color, x, cy, lleva ? 13 : 18);
  if (!quieto) for (let k = 0; k < 4; k += 1) { const p = (t * .5 + k / 4) % 1; c.globalAlpha = 1 - p; c.fillStyle = base; c.beginPath(); c.arc(x + Math.sin(p * 7 + k * 2) * 20, cy - 24 - p * 52, 4, 0, 7); c.fill(); }
  c.globalAlpha = 1;
}

function petalos(c: C, { x, y, width, height }: Rect, color: ColorPolen, crece: number) {
  const [base, sombra, luz] = COLORES_POLEN[color], cx = x + width / 2, w = width / 2 * crece;
  c.strokeStyle = TINTA; c.lineWidth = 4;
  for (const k of [-1, 1, -.5, .5, 0]) { c.fillStyle = Math.abs(k) === .5 ? sombra : base; c.beginPath(); c.ellipse(cx + k * w * .66, y + height * .6, w * .38, height * .72, k * .12, 0, 7); c.fill(); c.stroke(); }
  c.fillStyle = luz; c.fillRect(cx - w * .9, y, w * 1.8, 5);
}

function drawFlor(c: C, { x, y, color, da, caja }: FlorIsla, desde: number, no: number, t: number, quieto: boolean) {
  const [base, sombra, luz] = COLORES_POLEN[color], crece = desde < 0 ? 0 : Math.min(1, desde / .45), pasa = desde < 0 ? 0 : Math.min(1, desde / .8);
  if (da === "seto" && pasa < 1) {
    const alto = caja.height * (1 - pasa), cx = caja.x + caja.width / 2;
    for (let b = caja.y + alto; b > Math.max(-40, caja.y); b -= 44) {
      c.strokeStyle = TINTA; c.lineWidth = 4; c.fillStyle = (b / 44) % 2 < 1 ? "#4f9a4a" : "#3f8544";
      c.beginPath(); c.ellipse(cx, b - 22, caja.width / 2 + 9, 29, 0, 0, 7); c.fill(); c.stroke();
      pintarSimbolo(c, color, cx, b - 22, 10); c.fillStyle = base; c.beginPath(); c.arc(cx + 22, b - 36, 6, 0, 7); c.fill();
    }
  }
  if (da === "puente" && crece) {
    c.fillStyle = "#5fae55"; c.strokeStyle = TINTA; c.lineWidth = 4; c.beginPath(); c.roundRect(caja.x, caja.y, caja.width * pasa, caja.height, 12); c.fill(); c.stroke();
    c.fillStyle = "#8fd07a"; c.fillRect(caja.x + 8, caja.y + 4, Math.max(0, caja.width * pasa - 16), 5);
    for (let a = 40; a < caja.width * pasa - 30; a += 92) { c.fillStyle = base; c.strokeStyle = TINTA; c.lineWidth = 3; for (let k = 0; k < 5; k += 1) { c.beginPath(); c.arc(caja.x + a + Math.cos(k * 1.257) * 9, caja.y + 15 + Math.sin(k * 1.257) * 7, 6, 0, 7); c.fill(); } c.fillStyle = luz; c.beginPath(); c.arc(caja.x + a, caja.y + 15, 5, 0, 7); c.fill(); }
  }
  if (da === "escalon" && crece) { tallo(c, x, y, caja.y + 18); petalos(c, caja, color, crece); cara(c, x, caja.y + 15, .9, "feliz"); return; }
  if (da === "muelle" && crece) {
    tallo(c, x, y, caja.y + 26); petalos(c, { ...caja, height: 30 }, color, crece); cara(c, x, caja.y + 17, .9, "feliz");
    if (!quieto) for (let k = 0; k < 2; k += 1) { const p = (t * .8 + k / 2) % 1; c.globalAlpha = .8 * (1 - p); c.strokeStyle = luz; c.lineWidth = 5; c.beginPath(); c.moveTo(x - 20, caja.y - 24 - p * 60); c.lineTo(x, caja.y - 42 - p * 60); c.lineTo(x + 20, caja.y - 24 - p * 60); c.stroke(); }
    c.globalAlpha = 1; return;
  }
  // El capullo: dormido, con su dibujo encima. Si el polen no es el suyo, dice que no.
  const mueve = no > 0 ? Math.sin(no * 32) * 7 : quieto ? 0 : Math.sin(t * 1.6 + x) * 2, cx = x + mueve, cy = y - 66;
  tallo(c, x, y, cy + 26);
  c.strokeStyle = TINTA; c.lineWidth = 4;
  if (crece) { for (let k = 0; k < 7; k += 1) { const a = k * .9; c.fillStyle = k % 2 ? base : sombra; c.beginPath(); c.ellipse(cx + Math.cos(a) * 27 * crece, cy + Math.sin(a) * 25 * crece, 18, 13, a, 0, 7); c.fill(); c.stroke(); } c.fillStyle = luz; c.beginPath(); c.arc(cx, cy, 20, 0, 7); c.fill(); c.stroke(); cara(c, cx, cy, 1, "feliz"); return; }
  c.fillStyle = sombra; c.beginPath(); c.ellipse(cx - 13, cy, 20, 31, -.25, 0, 7); c.ellipse(cx + 13, cy, 20, 31, .25, 0, 7); c.fill(); c.stroke();
  c.fillStyle = base; c.beginPath(); c.moveTo(cx, cy - 40); c.bezierCurveTo(cx + 32, cy - 14, cx + 24, cy + 32, cx, cy + 32); c.bezierCurveTo(cx - 24, cy + 32, cx - 32, cy - 14, cx, cy - 40); c.fill(); c.stroke();
  cara(c, cx, cy + 6, .9, no > 0 ? "no" : "duerme");
  const globo = cy - 76 + (quieto ? 0 : Math.sin(t * 3 + x) * 3);
  c.fillStyle = "#fff8e9"; c.strokeStyle = TINTA; c.lineWidth = 4; c.beginPath(); c.roundRect(cx - 27, globo - 25, 54, 50, 14); c.fill(); c.stroke(); c.beginPath(); c.moveTo(cx - 8, globo + 25); c.lineTo(cx, globo + 35); c.lineTo(cx + 8, globo + 25); c.fill();
  pintarPolen(c, color, cx, globo, 14);
}

function drawPanal(c: C, { x, y, width, height }: Rect) {
  c.save(); c.beginPath(); c.roundRect(x, y, width, height, 10); c.fillStyle = "#d98a1e"; c.fill(); c.save(); c.clip();
  for (let f = 0; f * 39 < height + 40; f += 1) for (let k = -1; k * 46 < width + 46; k += 1) {
    const cx = x + k * 46 + (f % 2 ? 23 : 0) + 12, cy = y + f * 39 + 18;
    c.beginPath(); for (let n = 0; n < 6; n += 1) c.lineTo(cx + Math.cos(n * Math.PI / 3 + Math.PI / 6) * 21, cy + Math.sin(n * Math.PI / 3 + Math.PI / 6) * 21); c.closePath();
    c.fillStyle = (f * 3 + k * 5) % 4 ? "#ffc53d" : "#ffe08a"; c.fill();
  }
  c.fillStyle = "#ffe9a8"; c.fillRect(x, y, width, 9); c.restore();
  c.strokeStyle = TINTA; c.lineWidth = 5; c.beginPath(); c.roundRect(x, y, width, height, 10); c.stroke(); c.restore();
}

/** Detrás de Noa. */
export function drawJardin(c: C, jardin: JardinIsla, estado: EstadoPolen, cameraX: number, t: number, quieto: boolean) {
  c.save(); c.translate(-Math.round(cameraX), 0); c.lineJoin = "round";
  const seVe = (x: number, ancho = 0) => x + ancho > cameraX - 120 && x < cameraX + VIEW_WIDTH + 120;
  for (const panal of jardin.panales) if (seVe(panal.x, panal.width)) drawPanal(c, panal);
  jardin.flores.forEach((flor, i) => { if (seVe(Math.min(flor.x, flor.caja.x), flor.caja.width + 120)) drawFlor(c, flor, estado.abiertas[i], estado.no.flor === i ? estado.no.queda : 0, t, quieto); });
  for (const { x, y, color } of jardin.polenes) if (seVe(x)) drawPolen(c, x, y, color, t, estado.lleva === color, quieto);
  c.restore();
}

/** El polen que lleva, sobre la cabeza. */
export function drawCarga(c: C, color: ColorPolen, x: number, y: number, t: number, quieto: boolean) {
  pintarPolen(c, color, x, y - 62 + (quieto ? 0 : Math.sin(t * 6) * 3), 15);
}

export function drawGota(c: C, x: number, y: number) {
  c.save(); c.translate(x + 20, y + 18); c.lineJoin = "round"; c.strokeStyle = TINTA; c.lineWidth = 4; c.fillStyle = "#ffb52e";
  c.beginPath(); c.moveTo(0, -22); c.bezierCurveTo(22, 2, 16, 20, 0, 20); c.bezierCurveTo(-16, 20, -22, 2, 0, -22); c.fill(); c.stroke();
  c.fillStyle = "#fff2c0"; c.beginPath(); c.ellipse(-6, 6, 4, 7, .4, 0, 7); c.fill(); c.restore();
}
