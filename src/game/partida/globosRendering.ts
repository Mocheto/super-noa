/** Los globos, los braseros y las guindillas de la isla de la dragoncita, por código mientras no hay láminas. */
import type { BraseroIsla, GloboIsla } from "../comun/types";
import { LAMINAS_TALLER, pintarAntorcha } from "../taller/tallerArte";
import { getImage } from "../comun/assets";
import { VIEW_WIDTH } from "./constants";
import { CESTA, TELA, type EstadoGlobos } from "./globos";
import { dibujarFuego, dibujarReja } from "./transformacionRendering";

type C = CanvasRenderingContext2D;
const TINTA = "#2f1d33";
const TELAS = [["#e2463f", "#ffd45f"], ["#f08a2c", "#fff3dc"], ["#b34fc0", "#ffd45f"], ["#2f9fb5", "#fff3dc"]] as const;

function drawGlobo(c: C, x: number, y: number, calor: number, bocanada: boolean, colores: readonly [string, string], t: number, quieto: boolean) {
  const lleno = .86 + .14 * Math.min(1, calor * 1.5), balanceo = quieto ? 0 : Math.sin(t * 1.8 + x / 90) * 2, cx = x + CESTA / 2 + balanceo, w = 66 * lleno, cy = y - 62 - TELA * .52, alto = TELA * .56 * lleno;
  c.strokeStyle = TINTA; c.lineJoin = "round";
  c.lineWidth = 3;
  for (const lado of [-1, 1]) { c.beginPath(); c.moveTo(x + CESTA / 2 + lado * 40, y); c.lineTo(cx + lado * 22, y - 62); c.stroke(); }
  const gota = () => {
    c.beginPath(); c.moveTo(cx - 22, y - 60); c.bezierCurveTo(cx - w * 1.25, cy + alto * .35, cx - w * 1.12, cy - alto, cx, cy - alto);
    c.bezierCurveTo(cx + w * 1.12, cy - alto, cx + w * 1.25, cy + alto * .35, cx + 22, y - 60); c.closePath();
  };
  c.fillStyle = colores[0]; gota(); c.fill();
  c.save(); c.clip(); c.fillStyle = colores[1];
  for (const k of [-.62, .62]) { c.beginPath(); c.ellipse(cx + k * w, cy, w * .2, alto * 1.25, 0, 0, 7); c.fill(); }
  c.beginPath(); c.ellipse(cx, cy, w * .17, alto * 1.25, 0, 0, 7); c.fill();
  c.fillStyle = "#ffffff44"; c.beginPath(); c.ellipse(cx - w * .45, cy - alto * .4, 10, 24, .5, 0, 7); c.fill();
  if (calor <= 0) { c.fillStyle = "#2f1d3333"; gota(); c.fill(); }
  c.restore();
  gota(); c.lineWidth = 4; c.stroke();
  if (bocanada) drawBocanada(c, cx, y - 58, t, quieto);
  else if (calor > 0) dibujarFuego(c, cx, y - 54, 12, t, quieto);
  // La cesta: el borde es lo que se pisa.
  c.fillStyle = "#a5683a"; c.beginPath(); c.roundRect(x + 4, y + 2, CESTA - 8, 32, [4, 4, 14, 14]); c.fill(); c.lineWidth = 4; c.stroke();
  c.fillStyle = "#7f4b28"; for (let k = 16; k < CESTA - 12; k += 16) c.fillRect(x + k, y + 12, 4, 18);
  c.fillStyle = "#e3a968"; c.beginPath(); c.roundRect(x, y, CESTA, 11, 5); c.fill(); c.lineWidth = 3; c.stroke();
}

/** La bocanada de dragona: un chorro de fuego hacia arriba que se abre dentro de la tela. */
function drawBocanada(c: C, x: number, y: number, t: number, quieto: boolean) {
  const baila = (k: number) => quieto ? 0 : Math.sin(t * 22 + k) * 5, alto = 104 + baila(0) * 1.6;
  for (const [escala, color] of [[1.14, TINTA], [1, "#ff6a2c"], [.7, "#ffab2e"], [.4, "#fff0a0"]] as const) {
    const w = 31 * escala, h = alto * (.42 + escala * .58);
    c.fillStyle = color; c.beginPath(); c.moveTo(x - 5 * escala, y + 4);
    c.bezierCurveTo(x - w * .5, y - h * .3, x - w * 1.3, y - h * .5, x - w + baila(1), y - h * .8);
    c.quadraticCurveTo(x - w * .5, y - h * .72, x - w * .34 + baila(2), y - h);
    c.quadraticCurveTo(x, y - h * .8, x + w * .4 + baila(3), y - h * 1.04);
    c.quadraticCurveTo(x + w * .5, y - h * .74, x + w + baila(4), y - h * .78);
    c.bezierCurveTo(x + w * 1.3, y - h * .5, x + w * .5, y - h * .3, x + 5 * escala, y + 4);
    c.closePath(); c.fill();
  }
}

/** El aro dorado: aquí se sopla de lejos. */
function drawAro(c: C, x: number, y: number, r: number, t: number) {
  c.globalAlpha = .6 + .35 * Math.sin(t * 5); c.strokeStyle = "#ffd45f"; c.lineWidth = 6; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); c.globalAlpha = 1;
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
    if (reja) dibujarReja(c, reja, desde < 0 ? 0 : Math.min(1, desde / .7));
    pintarAntorcha(c, getImage(LAMINAS_TALLER.piezas), x, y, pie);
    if (desde >= 0) dibujarFuego(c, x, y - 8, 17, t, quieto);
    else drawAro(c, x, y, 30, t);
  });
  estado.globos.forEach(({ x, y, calor: deLejos }, i) => { if (!seVe(x)) return;
    const bocanada = estado.bocanada === i, calor = bocanada ? 1 : deLejos;
    drawGlobo(c, x, y, calor, bocanada, TELAS[i % TELAS.length], t, quieto); if (caminos[i].lejos && calor <= 0) drawAro(c, x + CESTA / 2, y - 62 - TELA * .5, 46, t); });
  for (const llama of estado.llamas) dibujarFuego(c, llama.x, llama.y, 12, t, quieto);
  c.restore();
}

export function drawGuindilla(c: C, x: number, y: number) {
  c.save(); c.translate(x, y); c.lineJoin = "round"; c.strokeStyle = TINTA; c.lineWidth = 4;
  c.beginPath(); c.moveTo(8, 10); c.quadraticCurveTo(20, 2, 31, 11); c.quadraticCurveTo(35, 27, 7, 36); c.quadraticCurveTo(13, 24, 8, 10); c.closePath(); c.fillStyle = "#e2352f"; c.fill(); c.stroke();
  c.strokeStyle = "#ffa08a"; c.lineWidth = 3; c.beginPath(); c.moveTo(14, 13); c.quadraticCurveTo(18, 20, 16, 26); c.stroke();
  c.beginPath(); c.moveTo(6, 12); c.quadraticCurveTo(18, 1, 33, 11); c.lineTo(27, 5); c.lineTo(22, 5); c.lineTo(24, -4); c.lineTo(18, -3); c.lineTo(17, 5); c.closePath(); c.fillStyle = "#4f9f3f"; c.fill(); c.strokeStyle = TINTA; c.lineWidth = 3; c.stroke();
  c.restore();
}
