/** El dragón resfriado, por código mientras no hay lámina: azul de frío, va cogiendo color con cada hoguera. */
import "../../textos/zonas/minijuegos.dragon";
import { textoLienzo } from "../../textos";
import { ACHIS, AVISO, refugios, type EstadoDragon } from "./dragonResfriado.ts";

type C = CanvasRenderingContext2D;
const TINTA = "#2f1d33", X = 720, COLORES = [[111, 168, 214], [178, 120, 214], [232, 84, 62]];
const mezcla = (p: number, luz = 0) => {
  const de = p < .5 ? 0 : 1, k = p * 2 - de;
  return `rgb(${COLORES[de].map((f, i) => Math.round(Math.min(255, f + (COLORES[de + 1][i] - f) * k + luz))).join(",")})`;
};

function cartel(c: C, texto: string, x: number, y: number, letra: number) {
  c.font = `${letra}px "Press Start 2P", monospace`; c.textAlign = "center"; c.textBaseline = "middle";
  const w = c.measureText(texto).width + 40, h = letra * 2.2;
  c.fillStyle = "#fff8e9"; c.strokeStyle = TINTA; c.lineWidth = 5; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, 12); c.fill(); c.stroke();
  c.fillStyle = TINTA; c.fillText(texto, x, y + 2);
}

/** Detrás de todo: el dragón y las flechas a las rocas. */
export function drawDragonResfriado(c: C, dragon: EstadoDragon, vista: { x: number; ancho: number; camara: number }, t: number, quieto: boolean) {
  const { fase, reloj } = dragon, feliz = fase === "fiesta" || fase === "fin", p = feliz ? 1 : dragon.orden.length / dragon.total;
  const aviso = fase === "aviso" ? Math.min(1, reloj / AVISO) : 0, achis = fase === "achis";
  const tirita = quieto || feliz ? 0 : Math.sin(t * 34) * (3 * (1 - p) + aviso * 2), sube = aviso * 26 - (achis ? 20 : 0), cx = X + tirita, cy = 262 - sube;
  const pieza = (color: string, traza: () => void, linea = 6) => { c.beginPath(); traza(); c.fillStyle = color; c.fill(); c.lineWidth = linea; c.stroke(); };
  c.save(); c.translate(-Math.round(vista.camara), 0); c.strokeStyle = TINTA; c.lineJoin = "round"; c.lineCap = "round";
  // Alas plegadas, cuerpo y cola.
  for (const s of [-1, 1]) pieza(mezcla(p, -34), () => { c.moveTo(X + s * 150, 300); c.quadraticCurveTo(X + s * 200, 130, X + s * 290, 150); c.quadraticCurveTo(X + s * 262, 210, X + s * 300, 250); c.quadraticCurveTo(X + s * 256, 280, X + s * 276, 350); c.closePath(); });
  pieza(mezcla(p, -12), () => c.ellipse(X + tirita / 2, 372, 262, 128, 0, 0, 7));
  pieza("#ffe7c4", () => c.ellipse(X + tirita / 2, 396, 132, 98, 0, 0, 7));
  // Bufanda.
  pieza("#ffd45f", () => c.roundRect(cx - 142, 318, 284, 42, 20));
  pieza("#f2b53c", () => c.roundRect(cx + 66, 340, 40, 82, 10));
  // Cabeza.
  for (const s of [-1, 1]) {
    pieza("#fff3dc", () => { c.moveTo(cx + s * 70, cy - 78); c.quadraticCurveTo(cx + s * 84, cy - 138, cx + s * 130, cy - 142); c.quadraticCurveTo(cx + s * 124, cy - 92, cx + s * 110, cy - 52); c.closePath(); });
    pieza(mezcla(p, -20), () => { c.moveTo(cx + s * 128, cy - 34); c.lineTo(cx + s * 190, cy - 52); c.lineTo(cx + s * 140, cy + 20); c.closePath(); });
  }
  pieza(mezcla(p), () => c.ellipse(cx, cy, 150, 100, 0, 0, 7));
  pieza(mezcla(p, 26), () => c.ellipse(cx, cy + 46, 112, 58, 0, 0, 7));
  for (const s of [-1, 1]) {
    const ex = cx + s * 58, ey = cy - 30;
    if (feliz || achis || aviso > .6) { c.lineWidth = 7; c.beginPath(); if (feliz) c.arc(ex, ey + 8, 18, Math.PI * 1.1, Math.PI * 1.9); else { c.moveTo(ex - s * 16, ey - 12); c.lineTo(ex + s * 14, ey); c.lineTo(ex - s * 16, ey + 12); } c.stroke(); }
    else { pieza("#fff", () => c.ellipse(ex, ey, 24, 26, 0, 0, 7), 5); c.fillStyle = TINTA; c.beginPath(); c.arc(ex - s * 4, ey + 4, 11, 0, 7); c.fill(); c.fillStyle = mezcla(p); c.fillRect(ex - 24, ey - 28, 48, 20 * (1 - p)); }
    c.fillStyle = TINTA; c.beginPath(); c.ellipse(cx + s * 24, cy + 26, 7, 9 + aviso * 7, 0, 0, 7); c.fill();
    if (feliz) { c.fillStyle = "#ff9a8a"; c.beginPath(); c.ellipse(cx + s * 104, cy + 14, 18, 11, 0, 0, 7); c.fill(); }
  }
  // La nariz colorada y la boca.
  if (!feliz) { c.globalAlpha = 1 - p * .7; c.fillStyle = "#ff5a5a"; c.beginPath(); c.ellipse(cx, cy + 12, 40, 15, 0, 0, 7); c.fill(); c.globalAlpha = 1; }
  c.lineWidth = 6;
  if (achis || aviso > .15) pieza("#7a1f3a", () => c.ellipse(cx, cy + 66, achis ? 52 : 14 + aviso * 26, achis ? 32 : 10 + aviso * 22, 0, 0, 7));
  else { c.beginPath(); if (feliz) c.arc(cx, cy + 48, 34, .2, Math.PI - .2); else for (let k = -3; k <= 3; k += 1) c.lineTo(cx + k * 14, cy + 68 + (k % 2 ? 6 : -4)); c.stroke(); }
  // Dónde resguardarse: una flecha sobre cada roca.
  if (fase === "aviso") refugios.forEach((r) => {
    const x = r.x ? r.x + 50 : r.width - 50, y = r.y - 74 + (quieto ? 0 : Math.sin(t * 9) * 7);
    pieza("#ffd45f", () => { c.moveTo(x - 13, y - 30); c.lineTo(x + 13, y - 30); c.lineTo(x + 13, y); c.lineTo(x + 30, y); c.lineTo(x, y + 32); c.lineTo(x - 30, y); c.lineTo(x - 13, y); c.closePath(); }, 5);
  });
  c.restore();
}

/** Delante de todo: las ráfagas, el aviso y la cuenta. */
export function drawAvisosDragon(c: C, dragon: EstadoDragon, vista: { x: number; ancho: number; camara: number }, t: number) {
  const { fase, reloj } = dragon, feliz = fase === "fiesta" || fase === "fin", achis = fase === "achis";
  c.save(); c.translate(-Math.round(vista.camara), 0); c.lineCap = "round";
  if (achis) for (const s of [-1, 1]) for (let k = 0; k < 34; k += 1) {
    // Ráfagas de nieve hacia los lados; por debajo del borde de la roca no pasan de ella.
    const y = 30 + (k * 71) % 420, tope = y > 366 ? 396 : 720, d = 90 + ((k * 137) % 640) + reloj / ACHIS * 520;
    if (d > tope) continue;
    c.strokeStyle = k % 3 ? "#ffffffcc" : "#a8dcffcc"; c.lineWidth = 7; c.beginPath(); c.moveTo(X + s * d, y); c.lineTo(X + s * Math.min(tope, d + 54), y); c.stroke();
  }
  if (feliz) for (let k = 0; k < 6; k += 1) { const a = k * 1.05 + t, hx = X + Math.cos(a) * 250, hy = 190 + Math.sin(a) * 90; c.fillStyle = "#ff6f8e"; c.beginPath(); c.arc(hx - 7, hy, 9, 0, 7); c.arc(hx + 7, hy, 9, 0, 7); c.moveTo(hx - 15, hy + 4); c.lineTo(hx, hy + 22); c.lineTo(hx + 15, hy + 4); c.fill(); }
  c.restore();
  const medio = vista.x + vista.ancho / 2;
  // El aviso sigue a la vista aunque el dragón no quepa entero.
  const texto = fase === "aviso" ? reloj > AVISO * .5 ? "aa" : "a" : achis ? "achis" : feliz ? "calentito" : null;
  if (texto) cartel(c, textoLienzo(`minijuegos.dragon.aviso.${texto}.rotulo`), medio, 128, achis ? 38 : 28);
  for (let k = 0; k < dragon.total; k += 1) {
    const x = vista.x + 40 + k * 40;
    c.beginPath(); c.arc(x, 40, 14, 0, 7); c.fillStyle = k < dragon.orden.length ? "#ff9a3c" : "#4a2a3c"; c.fill(); c.strokeStyle = TINTA; c.lineWidth = 3; c.stroke();
  }
}
