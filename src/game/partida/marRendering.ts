/** El mar helado de la isla de la pingüina: agua, hielo, hielo fino, fondo, pescaditos y pinchones. Todo por código, provisional hasta que lleguen las láminas. */
import type { MarIsla, Rect } from "../comun/types";
import { pintarForma, POSES_FORMA } from "../taller/tallerArte";
import { VIEW_HEIGHT, VIEW_WIDTH } from "./constants";
import { bajoElAgua, type EstadoMar } from "./bucear";
import type { Player } from "./gameState";

type C = CanvasRenderingContext2D;
const TINTA = "#2f1d33";
/** Siempre el mismo número para el mismo sitio. */
const azar = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); };

/** Detrás de todo lo demás. */
export function drawAgua(c: C, mar: MarIsla, camara: { x: number; y: number }, t: number, quieto: boolean) {
  for (const lago of mar.lagos ?? []) {
    const x = Math.round(lago.x - camara.x), g = c.createLinearGradient(0, lago.y, 0, lago.y + lago.height);
    g.addColorStop(0, "#58c4e8"); g.addColorStop(1, "#1f5ca0"); c.fillStyle = g; c.fillRect(x, lago.y, lago.width, lago.height);
    c.strokeStyle = "rgba(220,248,255,.6)"; c.lineWidth = 2;
    for (let k = 0; k * 46 < lago.width; k += 1) { const sube = quieto ? azar(k) : (t * (.1 + azar(k + 7) * .1) + azar(k)) % 1; c.beginPath(); c.arc(x + 20 + k * 46 + azar(k + lago.x) * 12, lago.y + lago.height * (1 - sube), 2 + azar(k + 5) * 3, 0, 7); c.stroke(); }
  }
  if (mar.lagos) return;
  const abajo = camara.y + VIEW_HEIGHT, arriba = Math.max(mar.y, camara.y);
  if (arriba >= abajo) return;
  const g = c.createLinearGradient(0, mar.y, 0, mar.y + 500);
  g.addColorStop(0, "#58c4e8"); g.addColorStop(.45, "#2a7fc0"); g.addColorStop(1, "#173f80");
  c.fillStyle = g; c.fillRect(0, arriba, VIEW_WIDTH, abajo - arriba);
  c.save(); c.beginPath(); c.rect(0, arriba, VIEW_WIDTH, abajo - arriba); c.clip();
  c.fillStyle = "rgba(210,245,255,.1)";
  for (let k = Math.floor(camara.x / 300) - 1; k * 300 < camara.x + VIEW_WIDTH + 300; k += 1) {
    const x = k * 300 - camara.x + (quieto ? 0 : Math.sin(t * .4 + k) * 20), w = 50 + azar(k) * 60;
    c.beginPath(); c.moveTo(x, mar.y); c.lineTo(x + w, mar.y); c.lineTo(x + w - 130, mar.y + 430); c.lineTo(x - 190, mar.y + 430); c.fill();
  }
  c.strokeStyle = "rgba(220,248,255,.55)"; c.lineWidth = 2;
  for (let k = Math.floor(camara.x / 90) - 1; k * 90 < camara.x + VIEW_WIDTH + 90; k += 1) {
    const sube = quieto ? azar(k) : (t * (.06 + azar(k + 7) * .08) + azar(k)) % 1;
    c.beginPath(); c.arc(k * 90 + azar(k + 3) * 80 - camara.x, mar.y + 460 * (1 - sube) + 8, 2 + azar(k + 5) * 4, 0, 7); c.stroke();
  }
  for (const { x, y, width, height, empuja } of mar.corrientes ?? []) {
    const a = x - camara.x, dir = Math.sign(empuja), paso = 150;
    if (a > VIEW_WIDTH || a + width < 0) continue;
    c.save(); c.beginPath(); c.rect(a, y, width, height); c.clip(); c.fillStyle = "rgba(190,240,255,.16)"; c.fillRect(a, y, width, height);
    c.strokeStyle = "rgba(234,252,255,.75)"; c.lineWidth = 6; c.lineCap = "round"; c.lineJoin = "round";
    const corre = quieto ? 0 : (t * empuja * .8 % paso + paso) % paso;
    for (let fila = 0; fila * 62 + 30 < height; fila += 1) for (let k = -1; k * paso < width + paso; k += 1) { const p = a + k * paso + corre + (fila % 2) * 70, q = y + 30 + fila * 62; c.beginPath(); c.moveTo(p - dir * 34, q); c.lineTo(p, q); c.moveTo(p - dir * 13, q - 12); c.lineTo(p, q); c.lineTo(p - dir * 13, q + 12); c.stroke(); }
    c.restore();
  }
  c.restore();
}

/** Si lo de encima de `r` está al aire; en la torre, todo menos el suelo de los tanques. */
const alAire = (mar: MarIsla, r: Rect) => mar.lagos ? !mar.lagos.some((lago) => r.width <= lago.width + 80 && r.y > lago.y + 20 && r.y < lago.y + lago.height + 12 && r.x < lago.x + lago.width && r.x + r.width > lago.x) : r.y < mar.y;

/** Hielo macizo: nieve donde se pisa, al aire, y brillos en diagonal. */
function drawHielo(c: C, r: Rect, camaraX: number, mar: MarIsla) {
  const x = Math.round(r.x - camaraX), izq = Math.max(x, -20), der = Math.min(x + r.width, VIEW_WIDTH + 20);
  if (der <= izq) return;
  const g = c.createLinearGradient(0, r.y, 0, r.y + Math.max(160, r.height));
  g.addColorStop(0, "#d9f4ff"); g.addColorStop(.5, "#9fdcf5"); g.addColorStop(1, "#69b4de");
  c.save(); c.beginPath(); c.roundRect(x, r.y, r.width, r.height, 12); c.fillStyle = g; c.fill(); c.save(); c.clip();
  c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 7; c.lineCap = "round";
  for (let k = Math.floor((izq - x) / 74); k * 74 < der - x; k += 1) for (let j = 0; j * 118 < r.height; j += 1) {
    const a = x + k * 74 + 22 + (j % 2) * 34, b = r.y + 42 + j * 118 + azar(k + j * 9 + r.x) * 26;
    c.beginPath(); c.moveTo(a, b + 24); c.lineTo(a + 20, b); c.stroke();
  }
  if (alAire(mar, r) && r.width > 30) {
    c.fillStyle = "#fff"; c.fillRect(x, r.y, r.width, 13);
    for (let k = Math.floor((izq - x) / 34); k * 34 < der - x; k += 1) { c.beginPath(); c.arc(x + k * 34 + 17, r.y + 11, 15 + azar(k + r.x) * 5, 0, Math.PI); c.fill(); }
  }
  c.restore(); c.strokeStyle = TINTA; c.lineWidth = 4; c.beginPath(); c.roundRect(x, r.y, r.width, r.height, 12); c.stroke(); c.restore();
}

function drawFondo(c: C, r: Rect, camaraX: number, mar: MarIsla) {
  const seco = alAire(mar, r);
  const x = Math.round(r.x - camaraX);
  if (x + r.width < -20 || x > VIEW_WIDTH + 20) return;
  c.save(); c.beginPath(); c.roundRect(x, r.y, r.width, r.height, 14); c.fillStyle = "#4a5f9a"; c.fill(); c.save(); c.clip();
  if (!seco) { c.fillStyle = "#e9dcb4"; c.fillRect(x, r.y, r.width, 12); c.fillStyle = "#c9b789"; c.fillRect(x, r.y + 12, r.width, 5); }
  for (let k = 0; k * 70 < r.width; k += 1) for (let j = 0; j * 60 < r.height; j += 1) { c.fillStyle = (k + j) % 2 ? "#3f5288" : "#5870ae"; c.beginPath(); c.roundRect(x + k * 70 + (j % 2) * 30 + 8, r.y + 30 + j * 60, 44, 32, 10); c.fill(); }
  if (seco) { c.fillStyle = "#fff"; c.fillRect(x, r.y, r.width, 16); for (let k = 0; k * 34 < r.width; k += 1) { c.beginPath(); c.arc(x + k * 34 + 17, r.y + 14, 16 + azar(k + r.x) * 6, 0, Math.PI); c.fill(); } }
  c.restore(); c.strokeStyle = TINTA; c.lineWidth = 4; c.beginPath(); c.roundRect(x, r.y, r.width, r.height, 14); c.stroke(); c.restore();
  if (!seco) for (let k = 0; k * 150 < r.width - 40; k += 1) {
    const a = x + 40 + k * 150 + azar(k + r.x) * 60, h = 34 + azar(k + 4 + r.x) * 40;
    if (a > x + r.width - 16) continue;
    c.strokeStyle = TINTA; c.lineWidth = 11; c.lineCap = "round"; for (const color of [TINTA, "#4fbf8a"]) { c.strokeStyle = color; c.lineWidth = color === TINTA ? 11 : 6; c.beginPath(); c.moveTo(a, r.y); c.quadraticCurveTo(a + 16, r.y - h * .5, a, r.y - h); c.stroke(); }
  }
}

function drawFino(c: C, r: Rect, camaraX: number, desde: number, toc: number) {
  const x = Math.round(r.x - camaraX) + (toc > 1.2 ? Math.sin(toc * 90) * 4 : 0);
  if (x + r.width < -120 || x > VIEW_WIDTH + 120) return;
  if (desde >= 0) {
    if (desde > .9) return;
    for (let k = 0; k < 9; k += 1) {
      const lado = k / 8 - .5, a = x + r.width * (k + .5) / 9 + lado * 190 * desde, b = r.y - 260 * desde * (.6 + azar(k)) + 620 * desde * desde;
      c.save(); c.translate(a, b); c.rotate(desde * (k % 2 ? 7 : -6)); c.globalAlpha = 1 - desde / .9; c.fillStyle = "#e6faff"; c.strokeStyle = TINTA; c.lineWidth = 3; c.beginPath(); c.moveTo(-13, 9); c.lineTo(0, -13); c.lineTo(14, 7); c.closePath(); c.fill(); c.stroke(); c.restore();
    }
    return;
  }
  c.save(); c.globalAlpha = .82; c.fillStyle = "#c8f2ff"; c.beginPath(); c.roundRect(x, r.y, r.width, r.height, 7); c.fill(); c.globalAlpha = 1;
  c.strokeStyle = "#4aa3d0"; c.lineWidth = 3;
  for (let a = 18; a < r.width - 14; a += 42) { c.beginPath(); c.moveTo(x + a, r.y + 2); c.lineTo(x + a + 10, r.y + r.height * .45); c.lineTo(x + a - 5, r.y + r.height * .6); c.lineTo(x + a + 7, r.y + r.height - 2); c.moveTo(x + a + 10, r.y + r.height * .45); c.lineTo(x + a + 24, r.y + r.height * .35); c.stroke(); }
  c.strokeStyle = TINTA; c.lineWidth = 4; c.beginPath(); c.roundRect(x, r.y, r.width, r.height, 7); c.stroke(); c.restore();
}

/** Detrás de Noa. */
export function drawMar(c: C, mar: MarIsla, estado: EstadoMar, camaraX: number) {
  for (const r of mar.fondo) drawFondo(c, r, camaraX, mar);
  for (const r of mar.hielos) drawHielo(c, r, camaraX, mar);
  mar.finos.forEach((r, i) => drawFino(c, r, camaraX, estado.rotos[i], estado.toc.fino === i ? estado.toc.queda : 0));
}

/** Delante de Noa: la raya del agua y las salpicaduras. */
export function drawSuperficie(c: C, mar: MarIsla, estado: EstadoMar, camaraX: number, t: number, quieto: boolean) {
  const tapa = (x: number) => [...mar.hielos, ...mar.fondo].some((r) => x + camaraX > r.x - 4 && x + camaraX < r.x + r.width + 4 && r.y <= mar.y && r.y + r.height >= mar.y);
  for (const lago of mar.lagos ?? []) for (let x = 0; x < lago.width; x += 10) {
    const ola = quieto ? 0 : Math.sin(t * 2.4 + (x + lago.x) / 26) * 2.5;
    c.fillStyle = "#eafcff"; c.fillRect(Math.round(lago.x - camaraX) + x, lago.y + ola - 2, Math.min(10, lago.width - x), 4);
  }
  if (!mar.lagos) for (let x = -Math.round(camaraX) % 12 - 12; x < VIEW_WIDTH; x += 12) {
    if (tapa(x + 6)) continue;
    const ola = quieto ? 0 : Math.sin(t * 2.4 + (x + camaraX) / 26) * 2.5;
    c.fillStyle = "rgba(88,196,232,.45)"; c.fillRect(x, mar.y + ola, 12, 20); c.fillStyle = "#eafcff"; c.fillRect(x, mar.y + ola - 2, 12, 4);
  }
  for (const { x, y, fuerza, edad } of estado.salpica) for (let k = 0; k < 11; k += 1) {
    const lado = k / 10 - .5, v = fuerza * (.35 + azar(k) * .35), b = y - v * edad + 700 * edad * edad;
    if (b > y + 4) continue;
    c.fillStyle = k % 2 ? "#eafcff" : "#8fdcf5"; c.beginPath(); c.arc(x - camaraX + lado * (60 + fuerza * .28 * edad * 2), b, 4 + azar(k + 2) * 5, 0, 7); c.fill();
  }
}

/** Nadando va tumbada hacia donde se mueve; con impulso deja burbujas. Dice si la ha pintado. */
export function drawBuceadora(c: C, lamina: HTMLImageElement, mar: MarIsla, player: Player, x: number, t: number, quieto: boolean): boolean {
  const vuela = !player.grounded && player.springLaunch && Math.abs(player.vy) > 260;
  if (!lamina.complete || !lamina.naturalWidth || !bajoElAgua(mar, player) && !vuela) return false;
  const cx = x + player.width / 2, cy = player.y + player.height / 2;
  if (player.vy < -380) for (let k = 1; k < 7; k += 1) { c.globalAlpha = .75 - k * .1; c.fillStyle = "#eafcff"; c.beginPath(); c.arc(cx + Math.sin(t * 30 + k * 2) * 9, cy + 24 + k * 15 * Math.min(1.6, -player.vy / 600), 8 - k * .8, 0, 7); c.fill(); }
  c.globalAlpha = 1;
  const quieta = Math.hypot(player.vx, player.vy) < 60, giro = quieta ? 0 : Math.atan2(player.vy, Math.max(60, Math.abs(player.vx)));
  c.translate(cx, cy); c.scale(player.facing, 1); c.rotate(giro + (quieto ? 0 : Math.sin(t * 9) * .06)); c.translate(0, 19);
  pintarForma(c, lamina, "pinguina", POSES_FORMA.propia);
  return true;
}

/** Un pescadito, del tamaño de las manzanas. */
export function drawPescadito(c: C, x: number, y: number) {
  c.save(); c.translate(x + 20, y + 20); c.lineJoin = "round"; c.strokeStyle = TINTA; c.lineWidth = 3;
  c.fillStyle = "#ff9d4d"; c.beginPath(); c.moveTo(-8, 0); c.lineTo(-20, -11); c.lineTo(-17, 0); c.lineTo(-20, 11); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = "#ffb765"; c.beginPath(); c.ellipse(3, 0, 16, 11, 0, 0, 7); c.fill(); c.stroke();
  c.fillStyle = "#fff0cf"; c.beginPath(); c.ellipse(3, 5, 10, 4, 0, 0, 7); c.fill(); c.fillStyle = TINTA; c.beginPath(); c.arc(10, -3, 2.6, 0, 7); c.fill(); c.restore();
}

/** El erizo de mar: los pinchos dicen que no se toca. */
export function drawPinchon(c: C, r: Rect, camaraX: number, t: number, quieto: boolean) {
  const x = r.x + r.width / 2 - camaraX, y = r.y + r.height / 2, radio = r.width / 2;
  c.save(); c.translate(x, y + (quieto ? 0 : Math.sin(t * 2 + r.x) * 3)); c.fillStyle = "#8b3f9e"; c.strokeStyle = TINTA; c.lineWidth = 3; c.lineJoin = "round";
  c.beginPath(); for (let k = 0; k < 24; k += 1) { const a = k * Math.PI / 12, d = k % 2 ? radio * .66 : radio * 1.14; c.lineTo(Math.cos(a) * d, Math.sin(a) * d); } c.closePath(); c.fill(); c.stroke();
  for (const ojo of [-8, 8]) { c.fillStyle = "#fff"; c.beginPath(); c.arc(ojo, -2, 6, 0, 7); c.fill(); c.fillStyle = TINTA; c.beginPath(); c.arc(ojo, -1, 3, 0, 7); c.fill(); }
  c.beginPath(); c.arc(0, 11, 5, Math.PI, 0); c.stroke(); c.restore();
}
