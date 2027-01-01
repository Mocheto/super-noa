/** El mar helado de la isla de la pingüina, de la lámina `isla-mar-v1` (docs/art/isla-pinguina-v1.md): hielo, hielo fino, fondo, pescaditos y erizos. El agua y sus corrientes van por código. */
import type { MarIsla, Rect } from "../comun/types";
import { getImage } from "../comun/assets";
import { pintarForma, POSES_FORMA } from "../taller/tallerArte";
import { VIEW_HEIGHT, VIEW_WIDTH } from "./constants";
import { bajoElAgua, type EstadoMar } from "./bucear";
import type { Player } from "./gameState";

type C = CanvasRenderingContext2D;
const TINTA = "#2f1d33";
export const ARTE_MAR = "./assets/atlases/isla-mar-v1.webp";
/** Recortes de la lámina: x, y, ancho y alto. Hielo, roca, nieve, hielo fino y arena casan al repetirse. */
export const MAR_ARTE = {
  hielo: [0, 0, 144, 144], roca: [148, 0, 416, 416], nieve: [568, 0, 416, 103], fino: [0, 420, 416, 76], arena: [420, 420, 416, 121], trozos: [840, 420, 193, 157], alga: [1037, 420, 134, 216], coral: [0, 640, 189, 189], erizo: [193, 640, 216, 212], pez: [413, 640, 198, 144], burbuja: [615, 640, 136, 135], chapuzon: [755, 640, 216, 148],
} as const;
type Pieza = keyof typeof MAR_ARTE;
export function pintarMar(c: C, pieza: Pieza, x: number, y: number, w: number, h: number) {
  const hoja = getImage(ARTE_MAR), [sx, sy, sw, sh] = MAR_ARTE[pieza];
  if (hoja.complete && hoja.naturalWidth) c.drawImage(hoja, sx, sy, sw, sh, x, y, w, h);
}
/** Repite una pieza por `r` (ya en pantalla), sujeta al mundo: dos bloques pegados casan. */
function repite(c: C, pieza: Pieza, r: Rect, camaraX: number, e: number, filas = true) {
  const [, , sw, sh] = MAR_ARTE[pieza], w = Math.round(sw * e), h = Math.round(sh * e), cam = Math.round(camaraX), izq = Math.max(r.x, -4), der = Math.min(r.x + r.width, VIEW_WIDTH + 4);
  for (let b = filas ? Math.floor(r.y / h) * h : r.y; b < (filas ? r.y + r.height : r.y + 1); b += h) for (let a = Math.floor((izq + cam) / w) * w - cam; a < der; a += w) pintarMar(c, pieza, a, b, w + .5, h + .5);
}

/** Siempre el mismo número para el mismo sitio. */
const azar = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); };

/** Detrás de todo lo demás. */
export function drawAgua(c: C, mar: MarIsla, camara: { x: number; y: number }, t: number, quieto: boolean) {
  for (const lago of mar.lagos ?? []) {
    const x = Math.round(lago.x - camara.x), g = c.createLinearGradient(0, lago.y, 0, lago.y + lago.height);
    g.addColorStop(0, "#58c4e8"); g.addColorStop(1, "#1f5ca0"); c.fillStyle = g; c.fillRect(x, lago.y, lago.width, lago.height);
    for (let k = 0; k * 46 < lago.width; k += 1) { const sube = quieto ? azar(k) : (t * (.1 + azar(k + 7) * .1) + azar(k)) % 1; const r = 4 + azar(k + 5) * 6; pintarMar(c, "burbuja", x + 20 + k * 46 + azar(k + lago.x) * 12 - r, lago.y + lago.height * (1 - sube) - r, r * 2, r * 2); }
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
  for (let k = Math.floor(camara.x / 90) - 1; k * 90 < camara.x + VIEW_WIDTH + 90; k += 1) {
    const sube = quieto ? azar(k) : (t * (.06 + azar(k + 7) * .08) + azar(k)) % 1;
    const r = 4 + azar(k + 5) * 8; pintarMar(c, "burbuja", k * 90 + azar(k + 3) * 80 - camara.x - r, mar.y + 460 * (1 - sube) + 8, r * 2, r * 2);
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

/** Hielo macizo: nieve donde se pisa, al aire, y su propio borde. */
function drawHielo(c: C, r: Rect, camaraX: number, mar: MarIsla) {
  const x = Math.round(r.x - camaraX), nieve = alAire(mar, r) && r.width > 30;
  if (x + r.width < -20 || x > VIEW_WIDTH + 20) return;
  const q = { ...r, x };
  c.save(); c.beginPath(); c.roundRect(x, r.y, r.width, r.height, 10); c.fillStyle = "#9fdcf5"; c.fill(); c.save(); c.clip();
  repite(c, "hielo", q, camaraX, .62);
  c.fillStyle = "rgba(235,251,255,.8)"; c.fillRect(x, r.y, 7, r.height); c.fillStyle = "rgba(70,140,190,.5)"; c.fillRect(x + r.width - 7, r.y, 7, r.height); c.fillRect(x, r.y + r.height - 7, r.width, 7);
  c.restore(); c.strokeStyle = "#35618f"; c.lineWidth = 4; c.beginPath(); c.roundRect(x, r.y, r.width, r.height, 10); c.stroke();
  if (nieve) drawNieve(c, q, camaraX);
  c.restore();
}

/** Un palmo de nieve por encima del borde. */
function drawNieve(c: C, r: Rect, camaraX: number) {
  c.save(); c.beginPath(); c.roundRect(r.x - 3, r.y - 4, r.width + 6, Math.min(46, r.height + 4), 8); c.clip(); repite(c, "nieve", { ...r, x: r.x - 3, y: r.y - 4, width: r.width + 6 }, camaraX, .4, false); c.restore();
}

function drawFondo(c: C, r: Rect, camaraX: number, mar: MarIsla) {
  const seco = alAire(mar, r), x = Math.round(r.x - camaraX), q = { ...r, x };
  if (x + r.width < -20 || x > VIEW_WIDTH + 20) return;
  c.save(); c.beginPath(); c.roundRect(x, r.y, r.width, r.height, 10); c.fillStyle = "#4a5f9a"; c.fill(); c.save(); c.clip();
  repite(c, "roca", q, camaraX, .46);
  c.restore(); c.strokeStyle = TINTA; c.lineWidth = 4; c.beginPath(); c.roundRect(x, r.y, r.width, r.height, 10); c.stroke(); c.restore();
  if (seco) { drawNieve(c, q, camaraX); return; }
  c.save(); c.beginPath(); c.rect(x, r.y - 8, r.width, 40); c.clip(); repite(c, "arena", { ...q, y: r.y - 7 }, camaraX, .36, false); c.restore();
  for (let k = 0; k * 150 < r.width - 40; k += 1) {
    const a = x + 46 + k * 150 + azar(k + r.x) * 60, e = .7 + azar(k + 4 + r.x) * .45, coral = azar(k + 9 + r.x) > .6, [w, h] = coral ? [60 * e, 60 * e] : [50 * e, 80 * e];
    if (a + w / 2 > x + r.width - 6 || a < -60 || a > VIEW_WIDTH + 60) continue;
    pintarMar(c, coral ? "coral" : "alga", a - w / 2, r.y - h + 6, w, h);
  }
}

function drawFino(c: C, r: Rect, camaraX: number, desde: number, toc: number) {
  const x = Math.round(r.x - camaraX) + (toc > 1.2 ? Math.sin(toc * 90) * 4 : 0);
  if (x + r.width < -120 || x > VIEW_WIDTH + 120) return;
  if (desde >= 0) {
    if (desde > .9) return;
    for (let k = 0; k < 5; k += 1) {
      const lado = k / 4 - .5, a = x + r.width * (k + .5) / 5 + lado * 190 * desde, b = r.y - 260 * desde * (.6 + azar(k)) + 620 * desde * desde;
      c.save(); c.translate(a, b); c.rotate(desde * (k % 2 ? 7 : -6)); c.globalAlpha = 1 - desde / .9; pintarMar(c, "trozos", -28, -23, 56, 46); c.restore();
    }
    return;
  }
  c.save(); c.beginPath(); c.rect(x, r.y - 2, r.width, r.height + 4); c.clip();
  const e = (r.height + 4) / MAR_ARTE.fino[3]; repite(c, "fino", { ...r, x, y: r.y - 2 }, camaraX, e, false); c.restore();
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
  for (const { x, y, fuerza, edad } of estado.salpica) if (edad < .45) {
    const e = Math.min(1, .45 + fuerza / 1500) * (.6 + edad * 1.4);
    c.save(); c.globalAlpha = 1 - edad / .45; pintarMar(c, "chapuzon", x - camaraX - 54 * e, y - 62 * e, 108 * e, 74 * e); c.restore();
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
export const drawPescadito = (c: C, x: number, y: number) => pintarMar(c, "pez", x - 3, y + 2, 47, 34);

/** El erizo de mar: los pinchos dicen que no se toca. */
export const drawPinchon = (c: C, r: Rect, camaraX: number, t: number, quieto: boolean) =>
  pintarMar(c, "erizo", r.x - camaraX - 6, r.y - 6 + (quieto ? 0 : Math.sin(t * 2 + r.x) * 3), r.width + 12, r.height + 12);
