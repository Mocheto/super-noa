/** La tortuga de la isla final, dibujada por código mientras no tenga lámina: caparazón con hierba, cabeza, patas, hielo de la nariz y erizos. */
import { getImage } from "../comun/assets";
import { LAMINAS_TALLER, pintarCara } from "../taller/tallerArte";
import { CABEZA_X, CAPARAZON, despierta, donde, FORMA_DE, guia, PATAS, type EstadoTortuga } from "./tortuga";
import { pintarMar } from "../partida/marRendering";

type C = CanvasRenderingContext2D;
type Vista = { x: number; ancho: number; camara: number };
const TINTA = "#2f1d33", PIEL = "#8fcf7a", PIEL_OSCURA = "#5fa257";

const caja = (c: C, x: number, y: number, w: number, h: number, r: number, color: string) => { c.fillStyle = color; c.strokeStyle = TINTA; c.lineWidth = 5; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); c.stroke(); };
const bola = (c: C, x: number, y: number, a: number, b: number, color: string, raya = 5) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fill(); if (raya) { c.strokeStyle = TINTA; c.lineWidth = raya; c.stroke(); } };

/** Detrás de Noa y del queso: patas, cola, cabeza y caparazón. */
export function drawTortuga(c: C, e: EstadoTortuga, { camara }: Vista, t: number, quieto: boolean) {
  const nada = quieto ? 0 : Math.sin(t * (e.fase === "fiesta" ? 5 : 1.3)), contenta = e.fase === "calma" || e.fase === "fiesta" || e.fase === "fin", y = e.cabezaY;
  c.save(); c.translate(-Math.round(camara), 0); c.lineJoin = "round"; c.lineCap = "round";
  // La cola y las patas.
  c.fillStyle = PIEL; c.strokeStyle = TINTA; c.lineWidth = 5; c.beginPath(); c.moveTo(372, 590); c.quadraticCurveTo(300, 600 + nada * 8, 272, 640 + nada * 10); c.quadraticCurveTo(330, 645, 380, 636); c.closePath(); c.fill(); c.stroke();
  for (const { x, y: pie } of PATAS) {
    c.fillStyle = PIEL; c.beginPath(); c.moveTo(x - 52, 620); c.quadraticCurveTo(x - 62, 720, x - 44, pie - 14); c.quadraticCurveTo(x, pie + 10, x + 44, pie - 14); c.quadraticCurveTo(x + 62, 720, x + 52, 620); c.closePath(); c.fill(); c.stroke();
    for (const lado of [-22, 0, 22]) bola(c, x + lado, pie - 10, 9, 7, "#fff3dc", 3);
    for (const [a, b] of [[-18, 690], [16, 660], [8, 730]]) bola(c, x + a, b, 11, 9, PIEL_OSCURA, 0);
  }
  // El cuello y la cabeza, mirando a la derecha.
  for (const [grosor, color] of [[92, TINTA], [82, PIEL]] as const) { c.strokeStyle = color; c.lineWidth = grosor; c.beginPath(); c.moveTo(1080, 590); c.quadraticCurveTo(1170, 610, CABEZA_X - 20, y + 6); c.stroke(); }
  bola(c, CABEZA_X, y, 74, 62, PIEL); c.fillStyle = PIEL; c.fillRect(CABEZA_X - 64, y - 6, 40, 52);
  bola(c, CABEZA_X + 46, y + 16, 40, 32, "#a9e092");
  bola(c, CABEZA_X + 22, y + 26, 13, 8, "#ff9fae", 0);
  c.strokeStyle = TINTA; c.lineWidth = 5;
  const parpadea = !quieto && t % 4 < .14;
  if (!despierta(e) && !contenta || parpadea) { c.beginPath(); c.arc(CABEZA_X + 22, y - 14, 13, .3, Math.PI - .3); c.stroke(); }
  else if (contenta) { c.beginPath(); c.arc(CABEZA_X + 22, y - 6, 13, Math.PI + .2, -.2); c.stroke(); }
  else { bola(c, CABEZA_X + 22, y - 14, 15, 17, "#fff8e9", 4); bola(c, CABEZA_X + 27, y - 12, 8, 10, TINTA, 0); bola(c, CABEZA_X + 30, y - 16, 3, 3, "#fff", 0); }
  c.beginPath(); if (contenta) c.arc(CABEZA_X + 50, y + 22, 18, .2, Math.PI - .4); else { c.moveTo(CABEZA_X + 36, y + 34); c.quadraticCurveTo(CABEZA_X + 50, y + 28, CABEZA_X + 64, y + 34); } c.stroke();
  const hielo = e.cosas.find(({ tipo, sale }) => tipo === "nariz" && sale >= 0);
  if (hielo && hielo.hecha < .5) {
    const queda = hielo.hecha < 0 ? 1 : 1 - hielo.hecha * 2, tiembla = quieto ? 0 : Math.sin(t * 26) * 2;
    c.save(); c.globalAlpha = .92 * queda; c.translate(CABEZA_X + 64 + tiembla, y); caja(c, -30, -32, 60, 58, 12, "#bfeaff");
    c.fillStyle = "#fff"; c.fillRect(-20, -24, 9, 24); c.fillStyle = "#bfeaff"; for (const a of [-20, 0, 18]) { c.beginPath(); c.moveTo(a - 8, 25); c.lineTo(a, 46); c.lineTo(a + 8, 25); c.fill(); c.stroke(); } c.restore();
  }
  // El caparazón: cada anillo, con su hierba. Dormida, parece una isla.
  CAPARAZON.forEach((r, i) => {
    caja(c, r.x, r.y, r.width, r.height, 26, ["#8a5a3a", "#9b6844", "#ab764e", "#bb8558"][i]);
    c.save(); c.beginPath(); c.roundRect(r.x + 3, r.y + 3, r.width - 6, r.height - 6, 24); c.clip();
    c.strokeStyle = "rgba(47,29,51,.28)"; c.lineWidth = 5;
    for (let a = r.x + 46; a < r.x + r.width; a += 92) { c.beginPath(); for (let k = 0; k <= 6; k += 1) c.lineTo(a + Math.cos(k * Math.PI / 3) * 40, r.y + 62 + Math.sin(k * Math.PI / 3) * 34); c.stroke(); }
    c.fillStyle = "#5fb04f"; c.fillRect(r.x, r.y, r.width, 16); for (let a = r.x; a < r.x + r.width; a += 22) { c.beginPath(); c.arc(a + 11, r.y + 16, 11, 0, Math.PI); c.fill(); }
    c.fillStyle = "#9be07a"; c.fillRect(r.x, r.y, r.width, 6); c.restore();
  });
  for (const cosa of e.cosas) {
    if (cosa.tipo !== "pata" || cosa.sale < 0 || cosa.hecha > 1) continue;
    const { x, y: pie } = PATAS[cosa.sitio], huye = Math.max(0, cosa.hecha);
    c.save(); c.globalAlpha = 1 - huye; c.translate(x + huye * 180, pie + 22 + huye * 120); c.rotate(huye * 9); pintarMar(c, "erizo", -40, -40, 80, 80); c.restore();
  }
  c.restore();
}

/** Por delante: la guía con la cara del animal, corazones al quitarle algo y zetas mientras duerme. En coordenadas del mundo. */
export function drawAvisosTortuga(c: C, e: EstadoTortuga, { camara, x: izquierda, ancho }: Vista, t: number, quieto: boolean) {
  c.save(); c.translate(-Math.round(camara), 0); c.lineJoin = "round";
  if (!despierta(e) && e.fase !== "fiesta" && e.fase !== "fin") for (let k = 0; k < 3; k += 1) {
    const p = quieto ? k / 3 : (t * .35 + k / 3) % 1, x = CABEZA_X + 20 + p * 60, y = e.cabezaY - 80 - p * 90, r = 8 + p * 10;
    c.globalAlpha = 1 - p; for (const [grosor, color] of [[9, TINTA], [5, "#fff8e9"]] as const) { c.strokeStyle = color; c.lineWidth = grosor; c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x + r, y - r); c.lineTo(x - r, y + r); c.lineTo(x + r, y + r); c.stroke(); }
  }
  c.globalAlpha = 1;
  const corazon = (x: number, y: number, r: number) => { c.fillStyle = "#ff6f9c"; c.strokeStyle = TINTA; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 2, y - r * .2, x - r * .8, y - r * 1.5, x, y - r * .4); c.bezierCurveTo(x + r * .8, y - r * 1.5, x + r * 2, y - r * .2, x, y + r); c.stroke(); c.fill(); };
  for (const cosa of e.cosas) if (cosa.hecha >= 0 && cosa.hecha < 1.2) { const d = donde(e, cosa); c.globalAlpha = 1 - cosa.hecha / 1.2; for (const k of [-1, 0, 1]) corazon(d.x + k * 34, d.y - 20 - cosa.hecha * 70 - Math.abs(k) * -14, 13); }
  c.globalAlpha = 1;
  if (e.fase === "fiesta") for (let k = 0; k < 7; k += 1) { const p = (t * .5 + k / 7) % 1; c.globalAlpha = 1 - p; corazon(700 + Math.sin(k * 2.4) * 420, 240 - p * 150 + (k % 3) * 60, 16); }
  c.globalAlpha = 1;
  const pide = guia(e);
  if (pide) {
    const d = donde(e, pide), bota = quieto ? 0 : Math.sin(t * 5) * 6, abajo = pide.tipo === "pata";
    const alto = abajo ? 470 : d.y - 66, izq = camara + izquierda + 56, der = camara + izquierda + ancho - 56, quiere = abajo ? pide.sitio ? 1170 : 290 : d.x, x = Math.max(izq, Math.min(der, quiere)), fuera = Math.sign(quiere - x);
    c.translate(x, alto + bota); c.fillStyle = "#fff8e9"; c.strokeStyle = TINTA; c.lineWidth = 5;
    c.save(); c.rotate(fuera ? -fuera * Math.PI / 2 : 0); c.beginPath(); c.moveTo(-13, 34); c.lineTo(0, 60); c.lineTo(13, 34); c.fill(); c.stroke(); c.restore();
    c.beginPath(); c.arc(0, 0, 42, 0, 7); c.fill(); c.stroke(); pintarCara(c, getImage(LAMINAS_TALLER.calderos), FORMA_DE[pide.tipo], 0, 0, 68);
  }
  c.restore();
}
