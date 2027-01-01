/** El dragón resfriado, por código mientras no hay lámina: azul de frío, va cogiendo color con cada guindilla. */
import "../../textos/zonas/minijuegos.dragon";
import { textoLienzo } from "../../textos";
import { drawGuindilla } from "../partida/globosRendering.ts";
import { dibujarFuego } from "../partida/transformacionRendering.ts";
import { ACHIS, AVISO, CENTRO, puntaDeBoca, type EstadoDragon } from "./dragonResfriado.ts";

type C = CanvasRenderingContext2D;
type Vista = { x: number; ancho: number; camara: number };
const TINTA = "#2f1d33", X = CENTRO, COLORES = [[111, 168, 214], [178, 120, 214], [232, 84, 62]];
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

/** Detrás de todo: el cuerpo en el centro y la cabeza, al final de un cuello largo, a la altura de la boca. */
export function drawDragonResfriado(c: C, dragon: EstadoDragon, vista: Vista, t: number, quieto: boolean) {
  const { fase, reloj, lado } = dragon, feliz = fase === "fiesta" || fase === "fin", p = dragon.comidos / dragon.bocados.length;
  const aviso = fase === "aviso", achis = fase === "achis", traga = fase === "traga", abre = aviso ? .55 + .45 * Math.min(1, reloj / AVISO * 1.3) : achis ? 1 : traga && reloj > .7 && reloj < 1.9 ? .9 : 0;
  const tirita = quieto || feliz || traga ? 0 : Math.sin(t * 34) * (1 - p) * 3, boca = puntaDeBoca(dragon), hx = X + lado * 112 + tirita - (aviso ? lado * reloj * 5 : 0), hy = boca.y - 26;
  const pieza = (color: string, traza: () => void, linea = 6) => { c.beginPath(); traza(); c.fillStyle = color; c.fill(); c.lineWidth = linea; c.stroke(); };
  c.save(); c.translate(-Math.round(vista.camara), 0); c.strokeStyle = TINTA; c.lineJoin = "round"; c.lineCap = "round";
  // Cola, alas plegadas, cuerpo y patas.
  pieza(mezcla(p, -14), () => { c.moveTo(X - lado * 130, 372); c.quadraticCurveTo(X - lado * 250, 420, X - lado * 262, 330); c.quadraticCurveTo(X - lado * 300, 452, X - lado * 120, 454); c.closePath(); });
  for (const s of [-1, 1]) pieza(mezcla(p, -34), () => { c.moveTo(X + s * 70, 330); c.quadraticCurveTo(X + s * 90, 190, X + s * 196, 196); c.quadraticCurveTo(X + s * 166, 240, X + s * 200, 272); c.quadraticCurveTo(X + s * 160, 296, X + s * 176, 352); c.closePath(); });
  pieza(mezcla(p, -10), () => c.ellipse(X + tirita / 2, 378, 162, 98, 0, 0, 7));
  for (const s of [-1, 1]) pieza(mezcla(p, -2), () => c.ellipse(X + s * 92, 440, 52, 20, 0, 0, 7));
  // Cuello: una cinta gruesa del pecho a la cabeza.
  const cuello = () => { c.beginPath(); c.moveTo(X + lado * 20, 350); c.bezierCurveTo(X - lado * 20, 250, hx - lado * 120, hy + 30, hx - lado * 20, hy + 12); };
  for (const [ancho, color] of [[98, TINTA], [86, mezcla(p, -4)]] as const) { cuello(); c.lineWidth = ancho; c.strokeStyle = color; c.stroke(); }
  c.strokeStyle = TINTA;
  pieza("#ffe7c4", () => c.ellipse(X + lado * 20, 392, 92, 66, 0, 0, 7));
  // Bufanda.
  pieza("#ffd45f", () => c.roundRect(X + lado * 8 - 76, 306, 152, 34, 16));
  pieza("#f2b53c", () => c.roundRect(X - lado * 40 - 17, 326, 34, 74, 9));
  // Cabeza de perfil.
  c.save(); c.translate(hx, hy); c.scale(lado, 1); c.rotate(aviso ? -.07 - Math.sin(reloj * 1.5) * .05 : achis ? .1 : 0);
  pieza("#fff3dc", () => { c.moveTo(-34, -44); c.quadraticCurveTo(-46, -96, -92, -100); c.quadraticCurveTo(-78, -58, -66, -28); c.closePath(); });
  pieza("#7a1f3a", () => { c.moveTo(6, 14); c.lineTo(92, 22 - abre * 6); c.lineTo(84, 26 + abre * 46); c.quadraticCurveTo(30, 34 + abre * 38, 0, 36); c.closePath(); });
  pieza(mezcla(p, 12), () => { c.moveTo(-34, 26); c.quadraticCurveTo(24, 34 + abre * 44, 88, 24 + abre * 46); c.quadraticCurveTo(84, 48 + abre * 50, 40, 54 + abre * 42); c.quadraticCurveTo(-24, 62 + abre * 14, -34, 26); c.closePath(); });
  pieza(mezcla(p), () => { c.moveTo(-70, 4); c.bezierCurveTo(-72, -66, 20, -76, 42, -30); c.quadraticCurveTo(104, -36, 104, 2); c.quadraticCurveTo(102, 24, 60, 22); c.quadraticCurveTo(16, 20, -10, 34); c.quadraticCurveTo(-64, 42, -70, 4); c.closePath(); });
  pieza(mezcla(p, -24), () => { c.moveTo(-56, -12); c.lineTo(-104, -28); c.lineTo(-70, 18); c.closePath(); });
  if (feliz || traga) { c.lineWidth = 6; c.beginPath(); c.arc(0, -18, 14, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); c.fillStyle = "#ff9a8a"; c.beginPath(); c.ellipse(-10, 8, 14, 8, 0, 0, 7); c.fill(); }
  else if (achis || (aviso && reloj > AVISO * .6)) { c.lineWidth = 6; c.beginPath(); c.moveTo(-12, -34); c.lineTo(12, -23); c.lineTo(-12, -12); c.stroke(); }
  else { pieza("#fff", () => c.ellipse(0, -24, 17, 19, 0, 0, 7), 5); c.fillStyle = TINTA; c.beginPath(); c.arc(5, -20, 8, 0, 7); c.fill(); }
  if (!feliz) { c.globalAlpha = 1 - p * .7; c.fillStyle = "#ff5a5a"; c.beginPath(); c.ellipse(90, -14, 17, 14, 0, 0, 7); c.fill(); c.globalAlpha = 1; }
  c.fillStyle = TINTA; c.beginPath(); c.ellipse(84, -12, 5, 6, 0, 0, 7); c.fill();
  if (traga && reloj > .7 && reloj < 1.9) for (let k = 0; k < 4; k += 1) dibujarFuego(c, 112 + k * 30, 18 - k * 20, 13 + k * 5, t + k, quieto);
  c.restore();
  // El techo avisa de dónde caerá cada carámbano.
  c.restore();
}

function carambano(c: C, x: number, y: number) {
  c.fillStyle = "#bfeaff"; c.strokeStyle = TINTA; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 15, y - 58); c.lineTo(x + 15, y - 58); c.lineTo(x, y); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = "#fff"; c.fillRect(x - 6, y - 50, 4, 22);
}

const AVISOS = {
  a: "minijuegos.dragon.aviso.a.rotulo", aa: "minijuegos.dragon.aviso.aa.rotulo", achis: "minijuegos.dragon.aviso.achis.rotulo",
  nam: "minijuegos.dragon.aviso.nam.rotulo", calentito: "minijuegos.dragon.aviso.calentito.rotulo",
} as const;

/** Delante de todo: la guindilla, los carámbanos, las ráfagas, el aviso y la cuenta. */
export function drawAvisosDragon(c: C, dragon: EstadoDragon, vista: Vista, t: number) {
  const { fase, reloj, guindilla: g, lado } = dragon, feliz = fase === "fiesta" || fase === "fin", achis = fase === "achis", boca = puntaDeBoca(dragon);
  c.save(); c.translate(-Math.round(vista.camara), 0); c.lineCap = "round"; c.lineJoin = "round";
  if (fase === "aviso" && g.como === "lleva") {
    // A qué altura hay que ponerse.
    c.globalAlpha = .55 + .3 * Math.sin(t * 9); c.strokeStyle = "#ffd45f"; c.lineWidth = 7; c.setLineDash([4, 20]); c.beginPath(); c.moveTo(boca.x + lado * 24, boca.y); c.lineTo(boca.x + lado * 250, boca.y); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
  }
  const fruta = (x: number, y: number, k: number) => { c.save(); c.translate(x - 20 * k, y - 38 * k); c.scale(k, k); drawGuindilla(c, 0, 0); c.restore(); };
  if (g.como === "hielo") {
    fruta(g.x, g.y - 10, 1.15);
    const r = 24 + g.hielo * 9, tiembla = g.hielo < 1 ? Math.sin(t * 30) * 1.5 : 0;
    c.fillStyle = `rgba(150, 220, 255, ${.35 + g.hielo * .3})`; c.strokeStyle = TINTA; c.lineWidth = 4; c.beginPath(); c.roundRect(g.x - r + tiembla, g.y - r * 2, r * 2, r * 2, 9); c.fill(); c.stroke();
    c.strokeStyle = "#fff"; c.beginPath(); c.moveTo(g.x - r + 11, g.y - r * 2 + 22); c.lineTo(g.x - r + 22, g.y - r * 2 + 11); c.stroke();
  } else if (g.x > 0) fruta(g.x, g.y + (g.como === "suelta" ? -6 + Math.sin(t * 5) * 4 : 0), g.como === "suelta" ? 1.15 : 1);
  for (const { x, y, espera } of dragon.hielos) {
    if (espera > 0) { c.fillStyle = "#2f1d3355"; c.beginPath(); c.ellipse(x, 454, 12 + (1.1 - Math.min(1.1, espera)) * 18, 6, 0, 0, 7); c.fill(); carambano(c, x + Math.sin(t * 40) * 2, 48); }
    else carambano(c, x, y + 58 > 106 ? y : 48);
  }
  if (achis) for (let k = 0; k < 26; k += 1) {
    const d = ((k * 137) % 520) + reloj / ACHIS * 420, y = boca.y - 56 + (k * 47) % 112;
    c.strokeStyle = k % 3 ? "#ffffffdd" : "#a8dcffdd"; c.lineWidth = 8; c.beginPath(); c.moveTo(boca.x + lado * d, y); c.lineTo(boca.x + lado * (d + 60), y); c.stroke();
  }
  if (feliz) for (let k = 0; k < 6; k += 1) { const a = k * 1.05 + t, hx = X + Math.cos(a) * 250, hy = 190 + Math.sin(a) * 90; c.fillStyle = "#ff6f8e"; c.beginPath(); c.arc(hx - 7, hy, 9, 0, 7); c.arc(hx + 7, hy, 9, 0, 7); c.moveTo(hx - 15, hy + 4); c.lineTo(hx, hy + 22); c.lineTo(hx + 15, hy + 4); c.fill(); }
  c.restore();
  const texto = fase === "aviso" ? reloj > AVISO * .5 ? "aa" : "a" : achis ? "achis" : fase === "traga" && reloj > .5 ? "nam" : feliz ? "calentito" : null;
  if (texto) cartel(c, textoLienzo(AVISOS[texto]), vista.x + vista.ancho / 2, 512, achis ? 34 : 26);
  for (let k = 0; k < dragon.bocados.length; k += 1) {
    const x = vista.x + 40 + k * 44;
    c.beginPath(); c.arc(x, 40, 18, 0, 7); c.fillStyle = k < dragon.comidos ? "#ffd45f" : "#4a2a3c"; c.fill(); c.strokeStyle = TINTA; c.lineWidth = 3; c.stroke();
    if (k < dragon.comidos) fruta(x, 54, .72);
  }
}
