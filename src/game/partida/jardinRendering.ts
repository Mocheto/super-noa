/** El jardín de la isla de la abeja, de la lámina `isla-jardin-v1` (docs/art/isla-abeja-v1.md): polen, flores, panales y gotas de miel. Cada color lleva su dibujo: rosa corazón, azul estrella y amarillo luna. */
import type { ColorPolen, FlorIsla, JardinIsla, Rect } from "../comun/types";
import { getImage } from "../comun/assets";
import { VIEW_WIDTH } from "./constants";
import type { EstadoPolen } from "./polen";

type C = CanvasRenderingContext2D;
const TINTA = "#2f1d33";
export const ARTE_JARDIN = "./assets/atlases/isla-jardin-v1.webp";
/** Recortes de la lámina: x, y, ancho y alto. */
export const JARDIN = {
  flor_rosa: [0, 0, 188, 252], capullo_rosa: [192, 0, 152, 234], escalon_rosa: [348, 0, 244, 230], muelle_rosa: [596, 0, 234, 194], polen_rosa: [834, 0, 162, 162],
  flor_azul: [1000, 0, 188, 252], capullo_azul: [0, 256, 152, 234], escalon_azul: [156, 256, 244, 230], muelle_azul: [404, 256, 234, 194], polen_azul: [642, 256, 162, 162],
  flor_amarillo: [808, 256, 188, 252], capullo_amarillo: [1000, 256, 152, 234], escalon_amarillo: [0, 512, 244, 230], muelle_amarillo: [248, 512, 234, 194], polen_amarillo: [486, 512, 162, 162],
  seto: [652, 512, 216, 211], puente: [872, 512, 216, 129], panal: [0, 746, 126, 144], gota: [130, 746, 116, 172], lleno: [250, 746, 171, 185],
  vacio: [425, 746, 172, 185], charco: [601, 746, 208, 153],
} as const;
type DeColor = `${"flor" | "capullo" | "escalon" | "muelle" | "polen"}_${ColorPolen}`;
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
  pintarJardin(c, `polen_${color}`, x - r * 1.15, y - r * 1.15, r * 2.3, r * 2.3);
  pintarSimbolo(c, color, x, y, r * .54);
}

type Pieza = Exclude<keyof typeof JARDIN, `${string}_${string}`>;
/** Una pieza de la lámina; las flores y el polen, en su color. */
export function pintarJardin(c: C, pieza: Pieza | DeColor, x: number, y: number, w: number, h: number) {
  const hoja = getImage(ARTE_JARDIN), [sx, sy, sw, sh] = JARDIN[pieza];
  if (hoja.complete && hoja.naturalWidth) c.drawImage(hoja, sx, sy, sw, sh, x, y, w, h);
}

/** La flor con polen: abierta, con la bolita en el centro y granos que suben. */
function drawPolen(c: C, x: number, y: number, color: ColorPolen, t: number, lleva: boolean, quieto: boolean) {
  const sube = quieto ? 0 : Math.sin(t * 2 + x) * 3, cy = y - 78 + sube;
  pintarJardin(c, `flor_${color}`, x - 45, y - 121 + sube, 90, 121 - sube);
  if (!lleva) pintarPolen(c, color, x, cy, 20);
  if (!quieto) for (let k = 0; k < 4; k += 1) { const p = (t * .5 + k / 4) % 1; c.globalAlpha = 1 - p; c.fillStyle = COLORES_POLEN[color][0]; c.beginPath(); c.arc(x + Math.sin(p * 7 + k * 2) * 20, cy - 34 - p * 50, 4, 0, 7); c.fill(); }
  c.globalAlpha = 1;
}

function drawFlor(c: C, { x, y, color, da, caja }: FlorIsla, desde: number, no: number, t: number, quieto: boolean) {
  const crece = desde < 0 ? 0 : Math.min(1, desde / .45), pasa = desde < 0 ? 0 : Math.min(1, desde / .8);
  if (da === "seto" && pasa < 1) {
    const pie = caja.y + caja.height, cima = Math.max(-60, caja.y + caja.height * pasa), w = caja.width + 18, h = 62, paso = 52;
    c.save(); c.beginPath(); c.rect(caja.x - 20, cima - 8, caja.width + 40, pie - cima + 8); c.clip();
    for (let b = pie - Math.floor((pie - cima) / paso) * paso; b <= pie; b += paso) pintarJardin(c, "seto", caja.x - 9, b - h, w, h);
    c.restore();
    for (let b = pie - 90; b > cima + 20; b -= 104) pintarPolen(c, color, caja.x + caja.width / 2, b, 14);
  }
  if (da === "puente" && crece) {
    c.save(); c.beginPath(); c.rect(caja.x, caja.y - 8, caja.width * pasa, 90); c.clip();
    for (let a = 0; a < caja.width * pasa; a += 100) pintarJardin(c, "puente", caja.x + a, caja.y - 3, 100.5, 60);
    c.restore();
  }
  if (da === "escalon" && crece) { const h = (y - caja.y + 4) * crece; pintarJardin(c, `escalon_${color}`, x - 79 * crece, y - h, 158 * crece, h); return; }
  if (da === "muelle" && crece) {
    const h = (y - caja.y + 16) * crece;
    // El tallo se queda bajo tierra: así la cara no se aplasta.
    c.save(); c.beginPath(); c.rect(x - 70, y - 70, 140, 70); c.clip(); pintarJardin(c, `muelle_${color}`, x - 62 * crece, y - h, 124 * crece, 78 * crece); c.restore();
    if (!quieto) for (let k = 0; k < 2; k += 1) { const p = (t * .8 + k / 2) % 1; c.globalAlpha = .8 * (1 - p); c.strokeStyle = COLORES_POLEN[color][2]; c.lineWidth = 5; c.beginPath(); c.moveTo(x - 20, caja.y - 24 - p * 60); c.lineTo(x, caja.y - 42 - p * 60); c.lineTo(x + 20, caja.y - 24 - p * 60); c.stroke(); }
    c.globalAlpha = 1; return;
  }
  if (crece) { const e = .6 + .4 * crece; pintarJardin(c, `flor_${color}`, x - 45 * e, y - 121 * e, 90 * e, 121 * e); return; }
  // El capullo: dormido, con su polen encima. Si no es el suyo, dice que no con todo el tallo.
  const gira = no > 0 ? Math.sin(no * 32) * .09 : quieto ? 0 : Math.sin(t * 1.6 + x) * .025;
  c.save(); c.translate(x, y); c.rotate(gira); pintarJardin(c, `capullo_${color}`, -37, -114, 74, 114); c.restore();
  const cx = x + gira * 90, globo = y - 152 + (quieto ? 0 : Math.sin(t * 3 + x) * 3);
  c.fillStyle = "#fff8e9"; c.strokeStyle = TINTA; c.lineWidth = 4; c.beginPath(); c.roundRect(cx - 27, globo - 25, 54, 50, 14); c.fill(); c.stroke(); c.beginPath(); c.moveTo(cx - 8, globo + 25); c.lineTo(cx, globo + 35); c.lineTo(cx + 8, globo + 25); c.fill();
  pintarPolen(c, color, cx, globo, 17);
}

const [LADO, ALTO] = [63, 72];
function drawPanal(c: C, { x, y, width, height }: Rect) {
  c.save(); c.beginPath(); c.roundRect(x, y, width, height, 10); c.fillStyle = "#f2a22c"; c.fill(); c.save(); c.clip();
  // Cada celda cae siempre en el mismo sitio del mundo: dos panales pegados casan.
  for (let b = Math.floor(y / ALTO) * ALTO; b < y + height; b += ALTO) for (let a = Math.floor(x / LADO) * LADO; a < x + width; a += LADO) pintarJardin(c, "panal", a, b, LADO, ALTO);
  c.fillStyle = "#ffe9a8"; c.fillRect(x, y, width, 8); c.restore();
  c.strokeStyle = "#7a4312"; c.lineWidth = 4; c.beginPath(); c.roundRect(x, y, width, height, 10); c.stroke(); c.restore();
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

export const drawGota = (c: C, x: number, y: number) => pintarJardin(c, "gota", x + 4, y - 6, 32, 47);
