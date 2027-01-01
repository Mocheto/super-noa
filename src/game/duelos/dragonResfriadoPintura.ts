/** El dragón resfriado, de su lámina (docs/art/isla-dragoncita-v1.md): azul de frío, va cogiendo color con cada guindilla. */
import "../../textos/zonas/minijuegos.dragon";
import { textoLienzo } from "../../textos";
import { getImage } from "../comun/assets.ts";
import { drawGuindilla, pintarVolcan } from "../partida/globosRendering.ts";
import { dibujarFuego } from "../partida/transformacionRendering.ts";
import { ACHIS, AVISO, CENTRO, puntaDeBoca, type EstadoDragon } from "./dragonResfriado.ts";

type C = CanvasRenderingContext2D;
type Vista = { x: number; ancho: number; camara: number };
const TINTA = "#2f1d33", X = CENTRO;
export const ARTE_DRAGON = "./assets/sprites/isla-dragon-v1.webp";
/** Tres filas de 210: azul, lila y rojo. El cuello sale del centro de la bufanda del cuerpo. */
const FILA = 210, CUERPO = { w: 269, h: 198, hueco: 152 }, CUELLO = { x: 280, w: 129, h: 66 }, CABEZA = { x: 420, w: 245 };
const POSE = { triste: 0, abre: 1, achis: 2, come: 3 } as const;

function cartel(c: C, texto: string, x: number, y: number, letra: number) {
  c.font = `${letra}px "Press Start 2P", monospace`; c.textAlign = "center"; c.textBaseline = "middle";
  const w = c.measureText(texto).width + 40, h = letra * 2.2;
  c.fillStyle = "#fff8e9"; c.strokeStyle = TINTA; c.lineWidth = 5; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, 12); c.fill(); c.stroke();
  c.fillStyle = TINTA; c.fillText(texto, x, y + 2);
}

/** Detrás de todo: el cuerpo en el centro y la cabeza, al final del cuello, a la altura de la boca. */
export function drawDragonResfriado(c: C, dragon: EstadoDragon, vista: Vista, t: number, quieto: boolean) {
  const hoja = getImage(ARTE_DRAGON);
  if (!hoja.complete || !hoja.naturalWidth) return;
  const { fase, reloj, lado } = dragon, feliz = fase === "fiesta" || fase === "fin", p = dragon.comidos / dragon.bocados.length, sy = (p >= 1 ? 2 : p >= .4 ? 1 : 0) * FILA;
  const aviso = fase === "aviso", traga = fase === "traga", pose = feliz || traga ? POSE.come : fase === "achis" ? POSE.achis : aviso ? POSE.abre : POSE.triste;
  const tirita = quieto || feliz || traga ? 0 : Math.sin(t * 34) * (1 - p) * 2, { y: boca } = puntaDeBoca(dragon);
  c.save(); c.translate(X - Math.round(vista.camara), 0); c.scale(lado, 1);
  // Del hueco de la bufanda a la nuca, en trozos que se pisan.
  const E = 1.3, desde = { x: (CUERPO.hueco - CUERPO.w / 2) * E + 8, y: 458 - CUERPO.h * E + 62 }, hx = 72 + tirita - (aviso ? reloj * 4 : 0), hasta = { x: hx + 4, y: boca + 2 };
  const largo = Math.hypot(hasta.x - desde.x, hasta.y - desde.y), trozos = Math.max(1, Math.ceil(largo / 26));
  for (let k = 0; k <= trozos; k += 1) {
    const u = k / trozos, x = desde.x + (hasta.x - desde.x) * u * u, y = desde.y + (hasta.y - desde.y) * u;
    c.save(); c.translate(x, y); c.rotate(Math.max(-.5, Math.min(.5, (hasta.x - desde.x) * u / Math.max(60, largo))));
    c.drawImage(hoja, CUELLO.x, sy, CUELLO.w, CUELLO.h, -56, -33, 112, 66); c.restore();
  }
  c.drawImage(hoja, 0, sy, CUERPO.w, FILA - 2, -CUERPO.w * E / 2 + 8 + tirita / 2, 458 - CUERPO.h * E, CUERPO.w * E, (FILA - 2) * E);
  // La cabeza: la boca cae en la punta, mire a donde mire.
  c.translate(hx, boca); c.rotate(quieto ? 0 : aviso ? -.05 - Math.sin(reloj * 1.5) * .05 : fase === "achis" ? .1 : traga ? Math.sin(t * 9) * .04 : Math.sin(t * 2) * .02);
  const e = 1.08; c.drawImage(hoja, CABEZA.x + pose * CABEZA.w, sy, CABEZA.w, FILA - 2, -90 * e, -152 * e, CABEZA.w * e, (FILA - 2) * e);
  if (traga && reloj > .7 && reloj < 1.9) for (let k = 0; k < 4; k += 1) dibujarFuego(c, 118 + k * 30, 8 - k * 20, 13 + k * 5, t + k, quieto);
  c.restore();
}

const carambano = (c: C, x: number, y: number) => pintarVolcan(c, "carambano", x - 21, y - 66, 42, 68);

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
    // El bloque trae su guindilla dentro: al derretirse se aclara y asoma la de verdad.
    const w = 54 + g.hielo * 16, h = w * 1.13, tiembla = g.hielo < 1 ? Math.sin(t * 30) * 1.5 : 0;
    if (g.hielo < 1) fruta(g.x, g.y - 8, 1.15);
    c.globalAlpha = .45 + g.hielo * .55; pintarVolcan(c, "hielo", g.x - w / 2 + tiembla, g.y - h + 3, w, h); c.globalAlpha = 1;
  } else if (g.x > 0) fruta(g.x, g.y + (g.como === "suelta" ? -6 + Math.sin(t * 5) * 4 : 0), g.como === "suelta" ? 1.15 : 1);
  for (const { x, y, espera } of dragon.hielos) {
    if (espera > 0) { c.fillStyle = "#2f1d3355"; c.beginPath(); c.ellipse(x, 454, 12 + (1.1 - Math.min(1.1, espera)) * 18, 6, 0, 0, 7); c.fill(); carambano(c, x + Math.sin(t * 40) * 2, 48); }
    else carambano(c, x, y + 58 > 106 ? y : 48);
  }
  if (achis) for (let k = 0; k < 26; k += 1) {
    const d = ((k * 137) % 520) + reloj / ACHIS * 420, y = boca.y - 56 + (k * 47) % 112;
    c.strokeStyle = k % 3 ? "#ffffffdd" : "#a8dcffdd"; c.lineWidth = 8; c.beginPath(); c.moveTo(boca.x + lado * d, y); c.lineTo(boca.x + lado * (d + 60), y); c.stroke();
  }
  if (achis) for (let k = 0; k < 3; k += 1) {
    const d = reloj / ACHIS * 520 - k * 150, w = 70 + Math.max(0, d) * .16;
    if (d > 0) { c.globalAlpha = Math.max(0, 1 - d / 560); pintarVolcan(c, "nube", boca.x + lado * (d + 30) - w / 2, boca.y - w * .42, w, w * .84); c.globalAlpha = 1; }
  }
  if (feliz) for (let k = 0; k < 6; k += 1) { const a = k * 1.05 + t, hx = X + Math.cos(a) * 250, hy = 190 + Math.sin(a) * 90; c.fillStyle = "#ff6f8e"; c.beginPath(); c.arc(hx - 7, hy, 9, 0, 7); c.fill(); c.beginPath(); c.arc(hx + 7, hy, 9, 0, 7); c.fill(); c.beginPath(); c.moveTo(hx - 15, hy + 4); c.lineTo(hx, hy + 22); c.lineTo(hx + 15, hy + 4); c.fill(); }
  c.restore();
  const texto = fase === "aviso" ? reloj > AVISO * .5 ? "aa" : "a" : achis ? "achis" : fase === "traga" && reloj > .5 ? "nam" : feliz ? "calentito" : null;
  if (texto) cartel(c, textoLienzo(AVISOS[texto]), vista.x + vista.ancho / 2, 512, achis ? 34 : 26);
  for (let k = 0; k < dragon.bocados.length; k += 1) {
    const x = vista.x + 40 + k * 44;
    c.beginPath(); c.arc(x, 40, 18, 0, 7); c.fillStyle = k < dragon.comidos ? "#ffd45f" : "#4a2a3c"; c.fill(); c.strokeStyle = TINTA; c.lineWidth = 3; c.stroke();
    if (k < dragon.comidos) fruta(x, 54, .72);
  }
}
