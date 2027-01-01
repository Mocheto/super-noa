/** Dibujos provisionales de la isla final, por código: la tierra con hierba y los carteles con la cara del animal. */
import type { MarIsla, PistaForma, Rect } from "../comun/types";
import { getImage } from "../comun/assets";
import { LAMINAS_TALLER, pintarCara } from "../taller/tallerArte";
import { VIEW_WIDTH } from "./constants";

type C = CanvasRenderingContext2D;
const TINTA = "#2f1d33";
const azar = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); };

function drawBloque(c: C, r: Rect, camaraX: number, seco: boolean) {
  const x = Math.round(r.x - camaraX);
  if (x + r.width < -20 || x > VIEW_WIDTH + 20) return;
  c.save(); c.beginPath(); c.roundRect(x, r.y, r.width, r.height, 10); c.fillStyle = seco ? "#a9683f" : "#8a7a9c"; c.fill(); c.clip();
  for (let b = Math.floor(r.y / 60); b * 60 < r.y + r.height; b += 1) for (let a = Math.floor((r.x + Math.max(0, -x)) / 74); a * 74 < r.x + Math.min(r.width, VIEW_WIDTH - x); a += 1) {
    const n = a * 7 + b * 31; c.fillStyle = azar(n) > .5 ? "rgba(255,235,200,.16)" : "rgba(47,29,51,.16)";
    c.beginPath(); c.ellipse(a * 74 + azar(n + 1) * 50 - camaraX, b * 60 + azar(n + 2) * 40, 13 + azar(n + 3) * 12, 8 + azar(n + 4) * 6, 0, 0, 7); c.fill();
  }
  if (seco) { c.fillStyle = "#5fb04f"; c.fillRect(x, r.y, r.width, 20); for (let a = 0; a < r.width; a += 22) { c.beginPath(); c.arc(x + a + 11, r.y + 20, 11, 0, Math.PI); c.fill(); } c.fillStyle = "#9be07a"; c.fillRect(x, r.y, r.width, 7); }
  else { c.fillStyle = "#f2d9a0"; c.fillRect(x, r.y, r.width, 12); }
  c.restore(); c.strokeStyle = TINTA; c.lineWidth = 4; c.beginPath(); c.roundRect(x, r.y, r.width, r.height, 10); c.stroke();
}
export function drawTierra(c: C, mar: MarIsla, camaraX: number, tortuga = false) {
  for (const r of tortuga ? mar.fondo : [...mar.fondo, ...mar.hielos]) drawBloque(c, r, camaraX, r.y < mar.y);
}

export function drawPistas(c: C, pistas: readonly PistaForma[], ahora: number, camaraX: number, t: number, quieto: boolean) {
  pistas.forEach(({ x, y, forma, tarda }, i) => {
    const a = Math.round(x - camaraX), late = i === ahora && !quieto ? 1 + Math.sin(t * 6) * .07 : 1;
    if (a < -80 || a > VIEW_WIDTH + 80 || tarda && i !== ahora) return;
    c.save(); c.translate(a, y); c.scale(late, late);
    c.fillStyle = "#fff8e9"; c.strokeStyle = TINTA; c.lineWidth = 5; c.beginPath(); c.moveTo(-10, 38); c.lineTo(0, 58); c.lineTo(10, 38); c.fill(); c.stroke();
    c.beginPath(); c.arc(0, 0, 42, 0, 7); c.fill(); c.stroke();
    pintarCara(c, getImage(LAMINAS_TALLER.calderos), forma, 0, 0, 68);
    c.restore();
  });
}

/** Un foso de zarzas con pinchos: dicen que no se toca. */
export function drawPinchos(c: C, r: Rect, camaraX: number) {
  const x = Math.round(r.x - camaraX);
  if (x + r.width < -20 || x > VIEW_WIDTH + 20) return;
  c.save(); c.beginPath(); c.rect(x, r.y, r.width, r.height); c.clip();
  c.fillStyle = "#3a2145"; c.fillRect(x, r.y + 8, r.width, r.height);
  c.strokeStyle = TINTA; c.lineWidth = 4; c.lineJoin = "round";
  for (const [fila, color, alto] of [[0, "#8c4fa8", 78], [1, "#c77be0", 56]] as const) for (let a = fila * -20; a < r.width; a += 40) {
    c.fillStyle = color; c.beginPath(); c.moveTo(x + a, r.y + r.height); c.lineTo(x + a + 20, r.y + r.height - alto - azar(a + r.x) * 10); c.lineTo(x + a + 40, r.y + r.height); c.closePath(); c.fill(); c.stroke();
  }
  c.restore();
}
