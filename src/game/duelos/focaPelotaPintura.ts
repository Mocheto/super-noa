/** La foca de la pelota, con dibujos provisionales por código: la foca en su témpano, la pelota, la diana del agujero, la flecha que dice qué hacer y la cuenta. */
import "../../textos/zonas/minijuegos.foca";
import { textoLienzo } from "../../textos";
import { AGUA, AGUJEROS, cabezazosDe, enElAire, FOCA, guia, radio, type EstadoFoca, type Pelota } from "./focaPelota.ts";

type C = CanvasRenderingContext2D;
type Vista = { x: number; ancho: number; camara: number };
const TINTA = "#2f1d33";
const bola = (c: C, x: number, y: number, rx: number, ry: number, color: string, giro = 0) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, giro, 0, 7); c.fill(); c.stroke(); };

function cartel(c: C, texto: string, x: number, y: number, letra: number) {
  c.font = `${letra}px "Press Start 2P", monospace`; c.textAlign = "center"; c.textBaseline = "middle";
  const w = c.measureText(texto).width + 40, h = letra * 2.2;
  c.fillStyle = "#fff8e9"; c.strokeStyle = TINTA; c.lineWidth = 5; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, 12); c.fill(); c.stroke();
  c.fillStyle = TINTA; c.fillText(texto, x, y + 2);
}

function pelota(c: C, p: Pelota, t: number, quieto: boolean) {
  const r = radio(p), gira = quieto || p.fase === "apunta" ? 0 : t * 2;
  c.save(); c.translate(p.x, p.y + (p.fase === "apunta" && !quieto ? -Math.abs(Math.sin(t * 7)) * 12 : p.fase === "agua" ? Math.sin(t * 5) * 4 : 0)); c.rotate(gira); c.strokeStyle = TINTA; c.lineWidth = 4;
  ["#ff6b8b", "#fff8e9", "#ffd45f", "#fff8e9", "#4fb8e8", "#fff8e9"].forEach((color, k) => { c.fillStyle = color; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, k * Math.PI / 3, (k + 1) * Math.PI / 3); c.fill(); });
  c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); c.fillStyle = "#fff8e9"; c.beginPath(); c.arc(0, 0, r * .24, 0, 7); c.fill(); c.stroke(); c.restore();
}

function foca(c: C, estado: EstadoFoca, t: number, quieto: boolean) {
  const { pelotas, fase } = estado, mira = pelotas.find(enElAire) ?? pelotas.find((p) => p.fase === "apunta"), feliz = fase !== "juega" || pelotas.some((p) => p.fase === "vuelve"), sopla = pelotas.some((p) => p.fase === "sopla"), pena = pelotas.some((p) => p.fase === "agua");
  const bota = quieto ? 0 : feliz ? Math.abs(Math.sin(t * 10)) * 10 : Math.sin(t * 2.2) * 2, lado = mira ? Math.sign(AGUJEROS[mira.agujero] - FOCA.x) : 0;
  c.save(); c.translate(FOCA.x, FOCA.y + 4); c.strokeStyle = TINTA; c.lineWidth = 5; c.lineJoin = "round";
  // La cola y el cuerpo, sentada.
  c.fillStyle = "#6f86a8"; c.beginPath(); c.moveTo(40, -18); c.quadraticCurveTo(92, -6, 104, -40); c.quadraticCurveTo(118, -18, 108, 0); c.lineTo(30, 0); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = "#8fa6c8"; c.beginPath(); c.moveTo(-58, 0); c.bezierCurveTo(-66, -70, -44, -110 - bota, 0, -112 - bota); c.bezierCurveTo(44, -110 - bota, 66, -70, 58, 0); c.closePath(); c.fill(); c.stroke();
  c.lineWidth = 3; bola(c, 0, -38, 36, 36, "#e3edf8"); c.lineWidth = 5;
  for (const s of [-1, 1]) { const aplaude = feliz && !quieto ? Math.sin(t * 20) * .5 : 0; c.save(); c.translate(s * 50, -58 - bota * .6); c.rotate(s * (feliz ? -1.9 + aplaude : -.35)); bola(c, 0, 20, 13, 30, "#6f86a8"); c.restore(); }
  c.save(); c.translate(lado * 5, -128 - bota);
  bola(c, 0, 0, 47, 41, "#8fa6c8");
  c.fillStyle = "#ff8b9d"; c.beginPath(); c.roundRect(-40, 30, 80, 17, 8); c.fill(); c.stroke(); // La bufanda.
  for (const s of [-1, 1]) {
    if (feliz) { c.beginPath(); c.arc(s * 20, -4, 9, Math.PI, 0); c.stroke(); }
    else { bola(c, s * 20, -6, 11, 13, "#fff"); c.fillStyle = TINTA; c.beginPath(); c.arc(s * 20 + lado * 4, -6 - (mira && mira.y < 150 ? 4 : -3), 6.5, 0, 7); c.fill(); }
    c.lineWidth = 2; for (const k of [-1, 0, 1]) { c.beginPath(); c.moveTo(s * 20, 16 + k * 3); c.lineTo(s * 46, 14 + k * 8); c.stroke(); } c.lineWidth = 5;
  }
  c.lineWidth = 4; bola(c, -10, 14, 13, 10, "#e3edf8"); bola(c, 10, 14, 13, 10, "#e3edf8"); bola(c, 0, 5, 8, 6, TINTA);
  if (sopla) { bola(c, lado * 6, 25, 7, 8, "#b8405e"); c.strokeStyle = "#eafcff"; for (const k of [0, 1, 2]) { c.beginPath(); c.moveTo(lado * (50 + k * 8), 10 - k * 16); c.lineTo(lado * (96 + k * 14 + Math.sin(t * 20) * 8), -8 - k * 26); c.stroke(); } }
  else if (feliz) { c.fillStyle = "#b8405e"; c.beginPath(); c.arc(0, 21, 10, 0, Math.PI); c.fill(); c.stroke(); }
  else if (pena) bola(c, 0, 27, 6, 6, "#b8405e");
  c.restore(); c.restore();
}

/** Detrás de Noa. */
export function drawFoca(c: C, estado: EstadoFoca, vista: Vista, t: number, quieto: boolean) {
  c.save(); c.translate(-Math.round(vista.camara), 0);
  foca(c, estado, t, quieto);
  c.restore();
}

const AVISOS = { pincha: "minijuegos.foca.aviso.pincha.rotulo", agua: "minijuegos.foca.aviso.agua.rotulo", hondo: "minijuegos.foca.aviso.hondo.rotulo", sopla: "minijuegos.foca.aviso.sopla.rotulo", cae: "minijuegos.foca.aviso.cae.rotulo", bien: "minijuegos.foca.aviso.bien.rotulo", fiesta: "minijuegos.foca.aviso.fiesta.rotulo", grande: "minijuegos.foca.aviso.grande.rotulo" } as const;
const GUIA = { agujero: "minijuegos.foca.guia.agujero.rotulo", baja: "minijuegos.foca.guia.baja.rotulo", espera: "minijuegos.foca.guia.espera.rotulo", sube: "minijuegos.foca.guia.sube.rotulo" } as const;

/** Delante de todo: la pelota, su diana, la flecha, el aviso y la cuenta. */
export function drawAvisosFoca(c: C, estado: EstadoFoca, vista: Vista, t: number, quieto: boolean) {
  const { pelotas, cabezazos } = estado, izquierda = vista.x + 34, derecha = vista.x + vista.ancho - 34;
  // La cuenta, primero: la pelota le pasa por delante.
  for (let k = 0; k < cabezazosDe(estado.rondas); k += 1) {
    const x = vista.x + 36 + k * 38;
    c.beginPath(); c.arc(x, 40, 15, 0, 7); c.fillStyle = k < cabezazos ? "#ff6b8b" : "#33415f"; c.fill(); c.strokeStyle = TINTA; c.lineWidth = 3; c.stroke();
    if (k < cabezazos) { c.fillStyle = "#fff8e9"; c.beginPath(); c.arc(x, 40, 5, 0, 7); c.fill(); }
  }
  c.save(); c.translate(-Math.round(vista.camara), 0); c.lineJoin = "round";
  for (const p of pelotas) {
    if (enElAire(p) || p.fase === "apunta") {
      // La diana: se cierra según baja la pelota.
      const x = AGUJEROS[p.agujero], r = 24 + Math.max(0, AGUA - p.y) * .16 * (p.fase === "apunta" ? 0 : 1);
      for (const [grosor, color] of [[9, TINTA], [5, p.tiro.grande ? "#ff6b8b" : "#ffd45f"]] as const) { c.strokeStyle = color; c.lineWidth = grosor; for (const e of [1, .45]) { c.beginPath(); c.ellipse(x, AGUA + 2, r * e, r * e * .32, 0, 0, 7); c.stroke(); } }
      if (enElAire(p)) { c.setLineDash([6, 12]); c.strokeStyle = "rgba(255,248,233,.65)"; c.lineWidth = 4; c.beginPath(); c.moveTo(p.x, p.y + radio(p) + 6); c.lineTo(x, AGUA - 8); c.stroke(); c.setLineDash([]); }
    }
    if (p.fase !== "espera" && p.fase !== "hecha") pelota(c, p, t, quieto);
  }
  c.restore();
  for (const p of pelotas) {
    const px = p.x - vista.camara, lado = px < vista.x - 6 ? -1 : px > vista.x + vista.ancho + 6 ? 1 : 0;
    if (!lado || !enElAire(p)) continue;
    const x = lado < 0 ? izquierda : derecha, y = Math.max(100, p.y);
    c.strokeStyle = TINTA; c.lineWidth = 4; c.fillStyle = "#ff6b8b"; c.beginPath(); c.moveTo(x + lado * 28, y); c.lineTo(x - lado * 18, y - 26); c.lineTo(x - lado * 18, y + 26); c.closePath(); c.fill(); c.stroke();
  }
  // Estrellas de mareo.
  if (estado.mareada > 0) for (let k = 0; k < 4; k += 1) { const g = (quieto ? 0 : t * 5) + k * Math.PI / 2; c.fillStyle = "#ffd45f"; c.strokeStyle = TINTA; c.lineWidth = 3; c.beginPath(); c.arc(estado.noa.x - vista.camara + Math.cos(g) * 34, estado.noa.y - 34 + Math.sin(g) * 10, 7, 0, 7); c.fill(); c.stroke(); }
  const toca = guia(estado), dice = pelotas.find((p) => p.dice > 0);
  if (toca) {
    const real = toca.x - vista.camara, x = Math.max(vista.x + 46, Math.min(vista.x + vista.ancho - 46, real)), salta = quieto ? 0 : Math.sin(t * 7) * 7;
    c.save(); c.translate(x, toca.y + salta - (toca.que === "sube" ? 50 : 0)); if (x !== real) c.rotate(real < x ? Math.PI / 2 : -Math.PI / 2); else if (toca.que === "sube") c.rotate(Math.PI);
    c.fillStyle = toca.que === "sube" ? "#7ee08a" : "#ffd45f"; c.strokeStyle = TINTA; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(-27, -28); c.lineTo(-11, -28); c.lineTo(-11, -54); c.lineTo(11, -54); c.lineTo(11, -28); c.lineTo(27, -28); c.closePath(); c.fill(); c.stroke(); c.restore();
  }
  const hay = (fase: Pelota["fase"]) => pelotas.some((p) => p.fase === fase), grande = pelotas.some((p) => p.tiro.grande && p.fase === "apunta");
  const clave = estado.fase !== "juega" ? AVISOS.fiesta : estado.mareada > 0 ? AVISOS.pincha : dice ? AVISOS[dice.porque] : hay("vuelve") ? AVISOS.bien : hay("agua") ? AVISOS.cae : hay("sopla") ? AVISOS.sopla : grande ? AVISOS.grande : toca ? GUIA[toca.que] : null;
  if (clave) cartel(c, textoLienzo(clave), vista.x + vista.ancho / 2, 514, 20);
}
