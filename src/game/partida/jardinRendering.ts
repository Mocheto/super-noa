/** El jardín de la isla de la abeja, de la lámina `isla-jardin-v1` (docs/art/isla-abeja-v1.md): polen, flores, panales y gotas de miel. Cada color lleva su dibujo: rosa corazón, azul estrella y amarillo luna. */
import type { ColorMezcla, ColorPolen, FlorIsla, JardinIsla, Rect } from "../comun/types";
import { getImage } from "../comun/assets";
import { VIEW_WIDTH } from "./constants";
import { esMezcla, RECETAS, type EstadoPolen } from "./polen";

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
type Color = ColorPolen | ColorMezcla;
type DeColor = `${"flor" | "capullo" | "escalon" | "muelle" | "polen"}_${Color}`;
export const COLORES_POLEN: Record<Color, readonly [string, string, string]> = { rosa: ["#ff8fbd", "#e0558f", "#ffd3e5"], azul: ["#6fb8ff", "#3a7fd0", "#d2eaff"], amarillo: ["#ffd45f", "#e0a021", "#fff2c0"], verde: ["#7fdc6a", "#3f9a3c", "#d9f8cf"], naranja: ["#ffa24f", "#d9691c", "#ffe0c2"], morado: ["#c08bff", "#7d48cf", "#e9dbff"] };

/** PROVISIONAL, hasta que lleguen los dibujos: las piezas de las mezclas son las de su primer color, con otro tono. */
const TONOS: Record<ColorMezcla, readonly [desde: number, hasta: number, tono: number]> = { verde: [170, 265, 135], naranja: [290, 372, 25], morado: [170, 265, 277] };
const tenidas = new Map<string, HTMLCanvasElement>();
function tenida(pieza: DeColor, hoja: HTMLImageElement): HTMLCanvasElement | null {
  const ya = tenidas.get(pieza);
  if (ya) return ya;
  const [forma, color] = pieza.split("_") as [string, ColorMezcla], [sx, sy, sw, sh] = JARDIN[`${forma}_${RECETAS[color][0]}` as keyof typeof JARDIN], [desde, hasta, tono] = TONOS[color];
  const lienzo = document.createElement("canvas"); lienzo.width = sw; lienzo.height = sh;
  const c = lienzo.getContext("2d");
  if (!c) return null;
  c.drawImage(hoja, sx, sy, sw, sh, 0, 0, sw, sh);
  let datos: ImageData;
  try { datos = c.getImageData(0, 0, sw, sh); } catch {
    // Si el navegador no deja leer el dibujo, se tiñe entero.
    c.globalCompositeOperation = "hue"; c.fillStyle = `hsl(${tono} 80% 60%)`; c.fillRect(0, 0, sw, sh);
    c.globalCompositeOperation = "destination-in"; c.drawImage(hoja, sx, sy, sw, sh, 0, 0, sw, sh);
    tenidas.set(pieza, lienzo);
    return lienzo;
  }
  const d = datos.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2], max = Math.max(r, g, b), min = Math.min(r, g, b), va = max - min;
    if (va < 12 || d[i + 3] === 0) continue;
    const h = ((max === r ? (g - b) / va : max === g ? 2 + (b - r) / va : 4 + (r - g) / va) * 60 + 360) % 360;
    if (!(h > desde && h < hasta || h + 360 < hasta)) continue;
    const t = tono / 60, x = va * (1 - Math.abs(t % 2 - 1));
    const [nr, ng, nb] = t < 1 ? [va, x, 0] : t < 2 ? [x, va, 0] : t < 3 ? [0, va, x] : t < 4 ? [0, x, va] : t < 5 ? [x, 0, va] : [va, 0, x];
    d[i] = nr + min; d[i + 1] = ng + min; d[i + 2] = nb + min;
  }
  c.putImageData(datos, 0, 0);
  tenidas.set(pieza, lienzo);
  return lienzo;
}

export function pintarSimbolo(c: C, color: ColorPolen, x: number, y: number, r: number) {
  c.save(); c.translate(x, y); c.fillStyle = TINTA; c.beginPath();
  if (color === "rosa") { c.moveTo(0, r); c.bezierCurveTo(-r * 1.9, -r * .2, -r * .8, -r * 1.3, 0, -r * .35); c.bezierCurveTo(r * .8, -r * 1.3, r * 1.9, -r * .2, 0, r); }
  else if (color === "azul") for (let k = 0; k < 10; k += 1) { const a = -Math.PI / 2 + k * Math.PI / 5, d = k % 2 ? r * .48 : r * 1.1; c.lineTo(Math.cos(a) * d, Math.sin(a) * d); }
  else { c.arc(0, 0, r, .6, Math.PI * 2 - .6); c.quadraticCurveTo(-r * .35, 0, r * .82, r * .56); }
  c.fill(); c.restore();
}

/** Una bolita de polen con su dibujo. */
export function pintarPolen(c: C, color: Color, x: number, y: number, r: number) {
  pintarJardin(c, `polen_${color}`, x - r * 1.15, y - r * 1.15, r * 2.3, r * 2.3);
  // La mezcla lleva los dos dibujos de los que sale.
  if (esMezcla(color)) RECETAS[color].forEach((uno, i) => pintarSimbolo(c, uno, x + (i ? 1 : -1) * r * .44, y + (i ? 1 : -1) * r * .1, r * .4));
  else pintarSimbolo(c, color, x, y, r * .54);
}

type Pieza = Exclude<keyof typeof JARDIN, `${string}_${string}`>;
/** Una pieza de la lámina; las flores y el polen, en su color. */
export function pintarJardin(c: C, pieza: Pieza | DeColor, x: number, y: number, w: number, h: number) {
  const hoja = getImage(ARTE_JARDIN);
  if (!hoja.complete || !hoja.naturalWidth) return;
  if (!(pieza in JARDIN)) { const otra = tenida(pieza as DeColor, hoja); if (otra) c.drawImage(otra, x, y, w, h); return; }
  const [sx, sy, sw, sh] = JARDIN[pieza as keyof typeof JARDIN];
  c.drawImage(hoja, sx, sy, sw, sh, x, y, w, h);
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
  if (esMezcla(color)) {
    // La receta: los dos pólenes que hay que juntar.
    c.fillStyle = "#fff8e9"; c.strokeStyle = TINTA; c.lineWidth = 4; c.beginPath(); c.roundRect(cx - 54, globo - 25, 108, 50, 14); c.fill(); c.stroke(); c.beginPath(); c.moveTo(cx - 8, globo + 25); c.lineTo(cx, globo + 35); c.lineTo(cx + 8, globo + 25); c.fill();
    pintarPolen(c, RECETAS[color][0], cx - 32, globo, 15); pintarPolen(c, RECETAS[color][1], cx + 32, globo, 15);
    c.fillStyle = TINTA; c.fillRect(cx - 8, globo - 2, 16, 5); c.fillRect(cx - 2, globo - 8, 5, 16);
    return;
  }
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

/** PROVISIONAL: la flor cuenco, con lo que lleva dentro y el hueco del segundo polen. */
function drawCuenco(c: C, x: number, y: number, dentro: ColorPolen | null, t: number, quieto: boolean) {
  const late = quieto ? 0 : Math.sin(t * 2.4) * 2, tono = dentro ? COLORES_POLEN[dentro] : ["#fff3dc", "#d8b98a", "#ffffff"] as const;
  c.strokeStyle = TINTA; c.lineWidth = 12; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 40); c.stroke(); c.strokeStyle = "#5aa84c"; c.lineWidth = 6; c.stroke();
  for (const lado of [-1, 1]) { c.fillStyle = "#6fc05c"; c.strokeStyle = TINTA; c.lineWidth = 4; c.beginPath(); c.ellipse(x + lado * 24, y - 10, 22, 8, lado * -.4, 0, 7); c.fill(); c.stroke(); }
  c.fillStyle = "#b98cf0"; c.beginPath(); c.moveTo(x - 62, y - 92); c.bezierCurveTo(x - 58, y - 22, x + 58, y - 22, x + 62, y - 92); c.closePath(); c.fill(); c.stroke();
  for (const k of [-1, 0, 1]) { c.strokeStyle = "#8c5fd0"; c.beginPath(); c.moveTo(x + k * 30, y - 84); c.lineTo(x + k * 16, y - 48); c.stroke(); }
  c.fillStyle = tono[0]; c.strokeStyle = TINTA; c.beginPath(); c.ellipse(x, y - 92, 62, 17, 0, 0, 7); c.fill(); c.stroke();
  c.fillStyle = tono[2]; c.globalAlpha = .7; c.beginPath(); c.ellipse(x - 20, y - 95, 20, 5, 0, 0, 7); c.fill(); c.globalAlpha = 1;
  const alto = y - 142 + late;
  // Dos huecos: se ve cuál falta.
  for (const lado of [-1, 1]) {
    if (lado < 0 && dentro) { pintarPolen(c, dentro, x - 28, alto, 20); continue; }
    c.fillStyle = "#fff8e9cc"; c.strokeStyle = TINTA; c.lineWidth = 3; c.setLineDash([6, 5]); c.beginPath(); c.arc(x + lado * 28, alto, 18, 0, 7); c.fill(); c.stroke(); c.setLineDash([]);
  }
  c.fillStyle = TINTA; c.fillRect(x - 6, alto - 2, 12, 4); c.fillRect(x - 2, alto - 6, 4, 12);
}

/** Detrás de Noa. */
export function drawJardin(c: C, jardin: JardinIsla, estado: EstadoPolen, cameraX: number, t: number, quieto: boolean) {
  c.save(); c.translate(-Math.round(cameraX), 0); c.lineJoin = "round";
  const seVe = (x: number, ancho = 0) => x + ancho > cameraX - 120 && x < cameraX + VIEW_WIDTH + 120;
  for (const panal of jardin.panales) if (seVe(panal.x, panal.width)) drawPanal(c, panal);
  jardin.flores.forEach((flor, i) => { if (seVe(Math.min(flor.x, flor.caja.x), flor.caja.width + 120)) drawFlor(c, flor, estado.abiertas[i], estado.no.flor === i ? estado.no.queda : 0, t, quieto); });
  jardin.cuencos?.forEach(({ x, y }, i) => { if (seVe(x)) drawCuenco(c, x, y, estado.cuencos?.[i] ?? null, t, quieto); });
  for (const { x, y, color } of jardin.polenes) if (seVe(x)) drawPolen(c, x, y, color, t, estado.lleva === color, quieto);
  c.restore();
}

/** El polen que lleva, sobre la cabeza. */
export function drawCarga(c: C, color: Color, x: number, y: number, t: number, quieto: boolean) {
  pintarPolen(c, color, x, y - 62 + (quieto ? 0 : Math.sin(t * 6) * 3), 15);
}

export const drawGota = (c: C, x: number, y: number) => pintarJardin(c, "gota", x + 4, y - 6, 32, 47);
