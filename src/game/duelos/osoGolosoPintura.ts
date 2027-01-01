/** El Oso Goloso, por código mientras no hay lámina: el oso sentado en el centro, los tarros, las zarpas con su color y la miel que gotea. */
import "../../textos/zonas/minijuegos.oso";
import { textoLienzo } from "../../textos";
import { COLORES_POLEN, drawGota, pintarPolen, pintarSimbolo } from "../partida/jardinRendering.ts";
import { abierta, aLaVista, cosquillasDe, guia, hombro, OSO, TARROS, type EstadoOso, type Zarpa } from "./osoGoloso.ts";

type C = CanvasRenderingContext2D;
type Vista = { x: number; ancho: number; camara: number };
const TINTA = "#2f1d33", PELO = "#a9683a", CLARO = "#e6b583", OSCURO = "#87502b";
const bola = (c: C, x: number, y: number, rx: number, ry: number, color: string, giro = 0) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, giro, 0, 7); c.fill(); c.stroke(); };

function cartel(c: C, texto: string, x: number, y: number, letra: number) {
  c.font = `${letra}px "Press Start 2P", monospace`; c.textAlign = "center"; c.textBaseline = "middle";
  const w = c.measureText(texto).width + 40, h = letra * 2.2;
  c.fillStyle = "#fff8e9"; c.strokeStyle = TINTA; c.lineWidth = 5; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, 12); c.fill(); c.stroke();
  c.fillStyle = TINTA; c.fillText(texto, x, y + 2);
}

function tarro(c: C, x: number, y: number, lleno: boolean, peligro: number) {
  c.save(); c.translate(x + Math.sin(peligro * 40) * (peligro ? 3 : 0), y); c.strokeStyle = TINTA; c.lineWidth = 4;
  c.fillStyle = "#c96f3b"; c.beginPath(); c.moveTo(-26, -50); c.bezierCurveTo(-48, -34, -40, 0, -24, 0); c.lineTo(24, 0); c.bezierCurveTo(40, 0, 48, -34, 26, -50); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = "#fff3cf"; c.beginPath(); c.roundRect(-19, -34, 38, 22, 6); c.fill(); c.stroke();
  c.save(); c.translate(-8, -32); c.scale(.4, .4); drawGota(c, 0, 0); c.restore();
  bola(c, 0, -52, 30, 9, "#a9552b");
  if (lleno) { c.fillStyle = "#ffb52e"; c.beginPath(); c.ellipse(0, -54, 24, 8, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.roundRect(10, -54, 10, 22, 5); c.fill(); }
  c.restore();
}

function oso(c: C, estado: EstadoOso, t: number, quieto: boolean) {
  const { zarpas, fase } = estado, fiesta = fase !== "juega", risa = fiesta || zarpas.some((z) => z.fase === "risa"), come = zarpas.some((z) => z.fase === "relame");
  const mira = zarpas.find(aLaVista) ?? zarpas.find((z) => z.fase === "mira"), meta = mira && TARROS[mira.tarro], duda = zarpas.some((z) => z.fase === "duda");
  const salto = quieto ? 0 : risa ? Math.abs(Math.sin(t * 11)) * 8 : Math.sin(t * 2) * 2;
  c.save(); c.translate(OSO.x, OSO.y - salto); c.strokeStyle = TINTA; c.lineWidth = 5;
  for (const lado of [-1, 1]) { bola(c, lado * 92, 148 + salto, 46, 34, PELO); bola(c, lado * 104, 146 + salto, 21, 21, CLARO); }
  bola(c, 0, 78, 132, 106, PELO); bola(c, 0, 94, 84, 76, CLARO);
  c.rotate(quieto ? 0 : risa ? Math.sin(t * 14) * .05 : 0);
  for (const lado of [-1, 1]) { bola(c, lado * 78, -74, 31, 31, PELO); bola(c, lado * 78, -72, 16, 16, CLARO); }
  bola(c, 0, -20, 104, 84, PELO); bola(c, 0, 14, 52, 37, CLARO); bola(c, 0, -5, 17, 12, TINTA);
  // Los ojos van al tarro que quiere: es la pista.
  const dx = meta ? Math.sign(meta.x - OSO.x) * 7 : 0, dy = meta ? meta.y < 250 ? -7 : 5 : 0;
  for (const lado of [-1, 1]) {
    c.lineWidth = 5; c.lineCap = "round";
    if (risa || come) { c.beginPath(); c.arc(lado * 42, -34, 13, Math.PI, 0); c.stroke(); continue; }
    if (duda && lado > 0) { c.beginPath(); c.moveTo(30, -36); c.lineTo(56, -36); c.stroke(); continue; }
    bola(c, lado * 42, -38, 18, 20, "#fff"); c.fillStyle = TINTA; c.beginPath(); c.arc(lado * 42 + dx, -38 + dy, 10, 0, 7); c.fill();
  }
  c.lineWidth = 5; c.beginPath();
  if (risa) { c.arc(0, 16, 24, 0, Math.PI); c.closePath(); c.fillStyle = "#8e2f45"; c.fill(); c.stroke(); }
  else { c.arc(0, 12, 20, .2, Math.PI - .2); c.stroke(); c.fillStyle = "#ff8fa8"; c.beginPath(); c.ellipse(come ? Math.sin(t * 8) * 16 : 8, 34, 9, come ? 15 : 11, 0, 0, 7); c.fill(); c.stroke(); }
  for (const lado of [-1, 1]) { c.fillStyle = "#ff8f7a88"; c.beginPath(); c.ellipse(lado * 76, 0, 15, 10, 0, 0, 7); c.fill(); }
  c.restore();
}

function zarpaDe(c: C, zarpa: Zarpa, t: number, quieto: boolean) {
  const h = hombro(zarpa.lado), { intento: { color }, fase } = zarpa, [base, , luz] = COLORES_POLEN[color], mano = abierta(zarpa), miel = fase === "roba" || fase === "relame";
  const tiembla = quieto ? 0 : zarpa.no > 0 || fase === "tantea" ? Math.sin(t * 30) * 4 : fase === "risa" ? Math.sin(t * 40) * 6 : 0;
  const x = zarpa.x + tiembla, y = zarpa.y, lejos = Math.hypot(x - h.x, y - h.y), cx = (h.x + x) / 2, cy = (h.y + y) / 2 + Math.max(0, 70 - lejos * .15);
  c.lineCap = "round";
  for (const [ancho, pelo] of [[62, TINTA], [52, PELO]] as const) { c.strokeStyle = pelo; c.lineWidth = ancho; c.beginPath(); c.moveTo(h.x, h.y); c.quadraticCurveTo(cx, cy, x, y); c.stroke(); }
  c.strokeStyle = TINTA; c.lineWidth = 5;
  if (mano && !quieto) { c.globalAlpha = .45 + Math.sin(t * 8) * .25; c.fillStyle = luz; c.beginPath(); c.arc(x, y, 64, 0, 7); c.fill(); c.globalAlpha = 1; }
  if (mano) for (const a of [-1.15, -.4, .4, 1.15]) bola(c, x + Math.sin(a) * 41, y - Math.cos(a) * 41, 14, 15, PELO);
  bola(c, x, y, mano ? 40 : 34, mano ? 38 : 32, PELO);
  bola(c, x, y + 2, mano ? 27 : 21, mano ? 25 : 19, base); pintarSimbolo(c, color, x, y + 2, mano ? 15 : 12);
  if (!mano && fase !== "risa") for (const k of [-1, 0, 1]) { c.fillStyle = OSCURO; c.beginPath(); c.arc(x + k * 15, y - 29 + Math.abs(k) * 5, 8, 0, 7); c.fill(); c.stroke(); }
  if (miel) { c.save(); c.translate(x - 20, y - 44); drawGota(c, 0, 0); c.restore(); }
}

/** El oso solo, para sacar su retrato (`docs/art/isla-abeja-v1.md`). */
export const drawRetratoOso = (c: C, estado: EstadoOso) => { c.lineJoin = "round"; oso(c, estado, 0, true); };

/** Detrás de Noa. */
export function drawOsoGoloso(c: C, estado: EstadoOso, vista: Vista, t: number, quieto: boolean) {
  c.save(); c.translate(-Math.round(vista.camara), 0); c.lineJoin = "round";
  oso(c, estado, t, quieto); piensa(c, estado);
  TARROS.forEach(({ x, y }, i) => { const z = estado.zarpas.find((zarpa) => zarpa.tarro === i && zarpa.fase === "tantea"); tarro(c, x, y, !estado.zarpas.some((zarpa) => zarpa.tarro === i && (zarpa.fase === "roba" || zarpa.fase === "relame")), z && !quieto ? z.reloj : 0); });
  if (estado.fase === "juega") for (const zarpa of estado.zarpas) if (zarpa.fase !== "fuera") zarpaDe(c, zarpa, t, quieto);
  c.restore();
}

const AVISOS = {
  duda: "minijuegos.oso.aviso.duda.rotulo", tantea: "minijuegos.oso.aviso.tantea.rotulo", relame: "minijuegos.oso.aviso.relame.rotulo",
  color: "minijuegos.oso.aviso.color.rotulo", puno: "minijuegos.oso.aviso.puno.rotulo",
  risa: "minijuegos.oso.aviso.risa.rotulo", fiesta: "minijuegos.oso.aviso.fiesta.rotulo",
} as const;

const GUIA = { polen: "minijuegos.oso.guia.polen.rotulo", gota: "minijuegos.oso.guia.gota.rotulo", tarro: "minijuegos.oso.guia.tarro.rotulo", zarpa: "minijuegos.oso.guia.zarpa.rotulo" } as const;

/** Lo que piensa el oso: el polen que le hace cosquillas a cada zarpa. */
function piensa(c: C, estado: EstadoOso) {
  const suyas = estado.zarpas.filter((zarpa) => zarpa.fase === "mira" || aLaVista(zarpa)), ancho = 30 + suyas.length * 52, x = OSO.x + 150 + ancho / 2;
  if (estado.fase !== "juega" || !suyas.length) return;
  c.strokeStyle = TINTA; c.lineWidth = 4;
  bola(c, OSO.x + 112, 224, 7, 6, "#fff8e9"); bola(c, OSO.x + 130, 208, 10, 8, "#fff8e9");
  c.beginPath(); c.roundRect(x - ancho / 2, 148, ancho, 62, 24); c.fill(); c.stroke();
  suyas.forEach(({ intento }, i) => pintarPolen(c, intento.color, x - (suyas.length - 1) * 26 + i * 52, 179, 18));
}

/** Delante de todo: la miel que gotea, por dónde va la zarpa que no se ve, el aviso y la cuenta. */
export function drawAvisosOso(c: C, estado: EstadoOso, vista: Vista, t: number) {
  const { zarpas, gotas, cosquillas } = estado;
  c.save(); c.translate(-Math.round(vista.camara), 0); c.lineJoin = "round";
  for (const { x, y, espera } of gotas) {
    if (espera > 0) { c.fillStyle = "#2f1d3355"; c.beginPath(); c.ellipse(x, 454, 12 + (1.2 - espera) * 16, 6, 0, 0, 7); c.fill(); }
    c.save(); c.translate(x - 20, espera > 0 ? 8 + (1.2 - espera) * 18 : y + 10); drawGota(c, 0, 0); c.restore();
  }
  // El charco que la pega.
  if (estado.pegada > 0) { c.fillStyle = "#ffb52e"; c.strokeStyle = TINTA; c.lineWidth = 4; c.beginPath(); c.ellipse(estado.noa.x, estado.noa.y - 2, 46, 11, 0, 0, 7); c.fill(); c.stroke(); for (const k of [-1, 1]) { c.beginPath(); c.ellipse(estado.noa.x + k * 18, estado.noa.y - 22, 9, 15, 0, 0, 7); c.fill(); c.stroke(); } }
  c.restore();
  for (const zarpa of zarpas) {
    if (!aLaVista(zarpa) && zarpa.fase !== "mira") continue;
    const izquierda = vista.x + 34, derecha = vista.x + vista.ancho - 34, { color } = zarpa.intento;
    const px = zarpa.x - vista.camara, lado = px < vista.x - 10 ? -1 : px > vista.x + vista.ancho + 10 ? 1 : 0;
    if (!lado) continue;
    const x = (lado < 0 ? izquierda : derecha) + Math.sin(t * 6) * 4, y = Math.max(110, Math.min(400, zarpa.y));
    c.strokeStyle = TINTA; c.lineWidth = 4; c.fillStyle = COLORES_POLEN[color][0]; c.beginPath(); c.moveTo(x + lado * 30, y); c.lineTo(x, y - 30); c.lineTo(x - lado * 26, y - 22); c.lineTo(x - lado * 26, y + 22); c.lineTo(x, y + 30); c.closePath(); c.fill(); c.stroke();
    pintarSimbolo(c, color, x - lado * 4, y, 13);
  }
  const toca = guia(estado), dice = zarpas.find(({ no }) => no > 0);
  if (toca) {
    const min = vista.x + 46, max = vista.x + vista.ancho - 46, real = toca.x - vista.camara, x = Math.max(min, Math.min(max, real)), y = Math.max(96, toca.y) - 12 + Math.sin(t * 7) * 7;
    c.save(); c.translate(x, y); if (x !== real) c.rotate(real < x ? Math.PI / 2 : -Math.PI / 2);
    c.fillStyle = "#ffd45f"; c.strokeStyle = TINTA; c.lineWidth = 5; c.lineJoin = "round"; c.beginPath(); c.moveTo(0, 0); c.lineTo(-27, -28); c.lineTo(-11, -28); c.lineTo(-11, -54); c.lineTo(11, -54); c.lineTo(11, -28); c.lineTo(27, -28); c.closePath(); c.fill(); c.stroke(); c.restore();
  }
  const fases = zarpas.map(({ fase }) => fase), texto = estado.fase !== "juega" ? "fiesta" : (["tantea", "duda", "risa", "relame"] as const).find((fase) => fases.includes(fase));
  const clave = dice ? AVISOS[dice.porque] : toca && texto !== "risa" && texto !== "relame" ? GUIA[toca.que] : texto && AVISOS[texto];
  if (clave) cartel(c, textoLienzo(clave), vista.x + vista.ancho / 2, 512, 26);
  for (let k = 0; k < cosquillasDe(estado.rondas); k += 1) {
    const x = vista.x + 36 + k * 38;
    c.beginPath(); c.arc(x, 40, 16, 0, 7); c.fillStyle = k < cosquillas ? "#ffd45f" : "#4a2a3c"; c.fill(); c.strokeStyle = TINTA; c.lineWidth = 3; c.stroke();
    if (k < cosquillas) { c.save(); c.translate(x - 13, 29); c.scale(.64, .64); drawGota(c, 0, 0); c.restore(); }
  }
}
