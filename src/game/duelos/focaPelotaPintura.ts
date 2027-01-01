/** La Foca Pelotera, de la lámina `isla-foca-v1` (docs/art/isla-pinguina-v1.md): la foca en su témpano, la pelota, la diana del agujero, la flecha que dice qué hacer y la cuenta. */
import "../../textos/zonas/minijuegos.foca";
import { textoLienzo } from "../../textos";
import { getImage } from "../comun/assets";
import { AGUA, AGUJEROS, cabezazosDe, enElAire, FOCA, guia, radio, type EstadoFoca, type Pelota } from "./focaPelota.ts";

type C = CanvasRenderingContext2D;
type Vista = { x: number; ancho: number; camara: number };
const TINTA = "#2f1d33";
export const ARTE_FOCA = "./assets/sprites/isla-foca-v1.webp";
/** Recortes de la lámina: x, y, ancho y alto. */
const FOCA_ARTE = {
  cuerpo: [0, 0, 415, 247], contenta: [419, 0, 294, 242], risa: [717, 0, 294, 242], sopla: [0, 251, 294, 242], pena: [298, 251, 294, 242], pelota: [596, 251, 242, 241], aro: [842, 251, 294, 130],
} as const;
/** Centrada en `x`, con el pie en `y`. */
function pieza(c: C, cual: keyof typeof FOCA_ARTE, x: number, y: number, e: number) {
  const hoja = getImage(ARTE_FOCA), [sx, sy, sw, sh] = FOCA_ARTE[cual];
  if (hoja.complete && hoja.naturalWidth) c.drawImage(hoja, sx, sy, sw, sh, x - sw * e / 2, y - sh * e, sw * e, sh * e);
}

function cartel(c: C, texto: string, x: number, y: number, letra: number) {
  c.font = `${letra}px "Press Start 2P", monospace`; c.textAlign = "center"; c.textBaseline = "middle";
  const w = c.measureText(texto).width + 40, h = letra * 2.2;
  c.fillStyle = "#fff8e9"; c.strokeStyle = TINTA; c.lineWidth = 5; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, 12); c.fill(); c.stroke();
  c.fillStyle = TINTA; c.fillText(texto, x, y + 2);
}

function pelota(c: C, p: Pelota, t: number, quieto: boolean) {
  const r = radio(p), bota = p.fase === "apunta" && !quieto ? -Math.abs(Math.sin(t * 7)) * 12 : p.fase === "agua" ? Math.sin(t * 5) * 4 : 0;
  c.save(); c.translate(p.x, p.y + bota); c.rotate(quieto || p.fase === "apunta" ? 0 : t * 2); pieza(c, "pelota", 0, r, r * 2 / 241); c.restore();
}

const CUERPO = .46, CABEZA = .36;
function foca(c: C, estado: EstadoFoca, t: number, quieto: boolean) {
  const { pelotas, fase } = estado, mira = pelotas.find(enElAire) ?? pelotas.find((p) => p.fase === "apunta"), feliz = fase !== "juega" || pelotas.some((p) => p.fase === "vuelve"), sopla = pelotas.some((p) => p.fase === "sopla"), pena = pelotas.some((p) => p.fase === "agua");
  const bota = quieto ? 0 : feliz ? Math.abs(Math.sin(t * 10)) * 10 : Math.sin(t * 2.2) * 2, lado = mira ? Math.sign(AGUJEROS[mira.agujero] - FOCA.x) : 0;
  c.save(); c.translate(FOCA.x, FOCA.y + 4);
  // El pecho, y no la cola, va en el centro del témpano.
  pieza(c, "cuerpo", 50 * CUERPO, 0, CUERPO);
  c.save(); c.translate(lado * 4, -247 * CUERPO + 18 - bota); c.rotate(!quieto && feliz ? Math.sin(t * 14) * .06 : 0);
  pieza(c, sopla ? "sopla" : feliz ? "risa" : pena ? "pena" : "contenta", 0, 0, CABEZA);
  // Las pupilas van a la pelota.
  if (!sopla && !feliz && !pena) for (const s of [-1, 1]) {
    const x = s * 59 * CABEZA + lado * 2.5, y = -138 * CABEZA + (mira && mira.y < 150 ? -2.5 : 2.5);
    c.fillStyle = TINTA; c.beginPath(); c.ellipse(x, y, 4.6, 5.4, 0, 0, 7); c.fill(); c.fillStyle = "#fff"; c.fillRect(x - 3, y - 3.5, 2.4, 2.4);
  }
  if (sopla) { c.strokeStyle = "#eafcff"; c.lineWidth = 4; c.lineCap = "round"; for (const k of [0, 1, 2]) { c.beginPath(); c.moveTo(lado * (58 + k * 8), -26 - k * 16); c.lineTo(lado * (104 + k * 14 + (quieto ? 0 : Math.sin(t * 20) * 8)), -44 - k * 26); c.stroke(); } }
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
      if (p.tiro.grande) { c.strokeStyle = "#ff6b8b"; c.lineWidth = 5; c.beginPath(); c.ellipse(x, AGUA + 2, r * 1.3, r * .46, 0, 0, 7); c.stroke(); }
      pieza(c, "aro", x, AGUA + 2 + r * .46, r * 2.3 / 294);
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
