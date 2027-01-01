/** El Oso Goloso, de la lámina `isla-oso-v1` (docs/art/isla-abeja-v1.md): el oso sentado en el centro, los tarros, las zarpas con su color y la miel que gotea. */
import "../../textos/zonas/minijuegos.oso";
import { textoLienzo } from "../../textos";
import { getImage } from "../comun/assets";
import { COLORES_POLEN, drawGota, pintarJardin, pintarPolen, pintarSimbolo } from "../partida/jardinRendering.ts";
import { abierta, aLaVista, cosquillasDe, guia, OSO, TARROS, type EstadoOso, type Zarpa } from "./osoGoloso.ts";

type C = CanvasRenderingContext2D;
type Vista = { x: number; ancho: number; camara: number };
const TINTA = "#2f1d33";
export const ARTE_OSO = "./assets/sprites/isla-oso-v1.webp";
/** Recortes de la lámina: x, y, ancho y alto. El cuerpo y los dos brazos que cuelgan miden lo mismo y se pintan en el mismo sitio. */
const OSO_ARTE = {
  cuerpo: [0, 0, 293, 253], brazoIzquierdo: [297, 0, 293, 253], brazoDerecho: [594, 0, 293, 253], atento: [891, 0, 274, 245], pilla: [0, 257, 274, 245],
  risa: [278, 257, 275, 245], relame: [557, 257, 275, 245], brazo: [836, 257, 150, 96], puno: [990, 257, 194, 183], zarpa_rosa: [0, 506, 220, 205],
  zarpa_azul: [224, 506, 220, 205], zarpa_amarillo: [448, 506, 220, 205],
} as const;
const bola = (c: C, x: number, y: number, rx: number, ry: number, color: string, giro = 0) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, giro, 0, 7); c.fill(); c.stroke(); };

function cartel(c: C, texto: string, x: number, y: number, letra: number) {
  c.font = `${letra}px "Press Start 2P", monospace`; c.textAlign = "center"; c.textBaseline = "middle";
  const w = c.measureText(texto).width + 40, h = letra * 2.2;
  c.fillStyle = "#fff8e9"; c.strokeStyle = TINTA; c.lineWidth = 5; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, 12); c.fill(); c.stroke();
  c.fillStyle = TINTA; c.fillText(texto, x, y + 2);
}

function pieza(c: C, cual: keyof typeof OSO_ARTE, x: number, y: number, e: number) {
  const hoja = getImage(ARTE_OSO), [sx, sy, sw, sh] = OSO_ARTE[cual];
  if (hoja.complete && hoja.naturalWidth) c.drawImage(hoja, sx, sy, sw, sh, x, y, sw * e, sh * e);
}

function tarro(c: C, x: number, y: number, lleno: boolean, peligro: number) {
  pintarJardin(c, lleno ? "lleno" : "vacio", x - 42 + Math.sin(peligro * 40) * (peligro ? 3 : 0), y - 90, 84, 91);
}

const CUERPO = .72, CABEZA = .63, SUELO = 458, ARRIBA = SUELO - 253 * CUERPO;
function oso(c: C, estado: EstadoOso, t: number, quieto: boolean) {
  const { zarpas, fase } = estado, risa = fase !== "juega" || zarpas.some((z) => z.fase === "risa"), come = zarpas.some((z) => z.fase === "relame");
  const mira = zarpas.find(aLaVista) ?? zarpas.find((z) => z.fase === "mira"), meta = mira && TARROS[mira.tarro], duda = zarpas.some((z) => z.fase === "duda");
  const salto = quieto ? 0 : risa ? Math.abs(Math.sin(t * 11)) * 6 : Math.sin(t * 2) * 2;
  pieza(c, "cuerpo", OSO.x - 146.5 * CUERPO, ARRIBA, CUERPO);
  for (const lado of [-1, 1] as const) if (fase !== "juega" || !zarpas.some((z) => z.lado === lado && fuera(z))) pieza(c, lado < 0 ? "brazoIzquierdo" : "brazoDerecho", OSO.x - 146.5 * CUERPO, ARRIBA, CUERPO);
  c.save(); c.translate(OSO.x, ARRIBA + 34 - salto); c.rotate(!quieto && risa ? Math.sin(t * 14) * .05 : 0); c.scale(CABEZA, CABEZA); c.translate(-137, -245);
  pieza(c, risa ? "risa" : come ? "relame" : duda ? "pilla" : "atento", 0, 0, 1);
  // Las pupilas van al tarro que quiere: es la pista.
  if (!risa && !come && !duda) {
    const dx = meta ? Math.sign(meta.x - OSO.x) * 8 : 0, dy = meta ? meta.y < 250 ? -8 : 7 : 0;
    for (const x of [85, 191]) { c.fillStyle = TINTA; c.beginPath(); c.ellipse(x + dx, 118 + dy, 13, 15, 0, 0, 7); c.fill(); c.fillStyle = "#fff"; c.fillRect(x + dx - 7, 109 + dy, 6, 6); }
  }
  c.restore();
}

/** El brazo que se alarga y su mano, aparte: el brazo va detrás del oso y la mano, delante de todo. */
const fuera = ({ fase }: Zarpa) => fase !== "fuera" && fase !== "mira";
function geometria(zarpa: Zarpa, t: number, quieto: boolean) {
  const { fase } = zarpa, h = { x: OSO.x + zarpa.lado * 24, y: 322 };
  const tiembla = quieto ? 0 : zarpa.no > 0 || fase === "tantea" ? Math.sin(t * 30) * 4 : fase === "risa" ? Math.sin(t * 40) * 6 : 0;
  const x = zarpa.x + tiembla, y = zarpa.y, lejos = Math.hypot(x - h.x, y - h.y);
  return { h, x, y, cx: (h.x + x) / 2, cy: (h.y + y) / 2 + Math.max(0, 70 - lejos * .15) };
}

function brazo(c: C, zarpa: Zarpa, t: number, quieto: boolean) {
  const hoja = getImage(ARTE_OSO), { h, x, y, cx, cy } = geometria(zarpa, t, quieto), [sx, sy, sw, sh] = OSO_ARTE.brazo;
  if (!hoja.complete || !hoja.naturalWidth) return;
  const trozos = Math.max(4, Math.ceil(Math.hypot(x - h.x, y - h.y) / 14)), punto = (k: number) => ({ x: (1 - k) ** 2 * h.x + 2 * k * (1 - k) * cx + k * k * x, y: (1 - k) ** 2 * h.y + 2 * k * (1 - k) * cy + k * k * y });
  for (let i = 0; i < trozos; i += 1) {
    const a = punto(i / trozos), b = punto((i + 1) / trozos), largo = Math.hypot(b.x - a.x, b.y - a.y);
    c.save(); c.translate(a.x, a.y); c.rotate(Math.atan2(b.y - a.y, b.x - a.x)); if (b.x < a.x) c.scale(1, -1);
    c.drawImage(hoja, sx + (i * 13) % (sw - 20), sy, 16, sh, -2, -24, largo + 5, 48); c.restore();
  }
}

function mano(c: C, zarpa: Zarpa, t: number, quieto: boolean) {
  const { x, y, cx, cy } = geometria(zarpa, t, quieto), { intento: { color }, fase } = zarpa, abre = abierta(zarpa);
  if (abre && !quieto) { c.globalAlpha = .45 + Math.sin(t * 8) * .25; c.fillStyle = COLORES_POLEN[color][2]; c.beginPath(); c.arc(x, y, 68, 0, 7); c.fill(); c.globalAlpha = 1; }
  // Los dedos, hacia donde va el brazo.
  c.save(); c.translate(x, y); c.rotate(Math.atan2(y - cy, x - cx) + Math.PI / 2);
  if (abre) pieza(c, `zarpa_${color}`, -62, -64, .56); else pieza(c, "puno", -46, -44, .47);
  c.restore();
  if (abre) pintarSimbolo(c, color, x, y, 15); else pintarPolen(c, color, x, y, 19);
  if (fase === "roba" || fase === "relame") drawGota(c, x - 20, y - 66);
}

/** Detrás de Noa. */
export function drawOsoGoloso(c: C, estado: EstadoOso, vista: Vista, t: number, quieto: boolean) {
  c.save(); c.translate(-Math.round(vista.camara), 0); c.lineJoin = "round";
  const suyas = estado.fase === "juega" ? estado.zarpas.filter(fuera) : [];
  for (const zarpa of suyas) brazo(c, zarpa, t, quieto);
  oso(c, estado, t, quieto); piensa(c, estado);
  TARROS.forEach(({ x, y }, i) => { const z = estado.zarpas.find((zarpa) => zarpa.tarro === i && zarpa.fase === "tantea"); tarro(c, x, y, !estado.zarpas.some((zarpa) => zarpa.tarro === i && (zarpa.fase === "roba" || zarpa.fase === "relame")), z && !quieto ? z.reloj : 0); });
  for (const zarpa of suyas) mano(c, zarpa, t, quieto);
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
  if (estado.pegada > 0) pintarJardin(c, "charco", estado.noa.x - 52, estado.noa.y - 52, 104, 62);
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
