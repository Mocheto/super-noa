/** La tortuga de la isla final, con las piezas de la lámina `isla-tortuga-v1` (docs/art/isla-final-v1.md): caparazón con hierba, cabeza, patas, hielo de la nariz y erizos. */
import { getImage } from "../comun/assets";
import { LAMINAS_TALLER, pintarCara } from "../taller/tallerArte";
import { CABEZA_X, CAPARAZON, despierta, donde, FORMA_DE, guia, PATAS, type EstadoTortuga } from "./tortuga";
import { pintarMar } from "../partida/marRendering";

type C = CanvasRenderingContext2D;
type Vista = { x: number; ancho: number; camara: number };
const TINTA = "#2f1d33";
export const ARTE_TORTUGA = "./assets/sprites/isla-tortuga-v1.webp";
/** Recortes de la lámina: x, y, ancho y alto. */
const TORTUGA_ARTE = {
  dormida: [0, 0, 239, 220], pena: [243, 0, 240, 220], risa: [487, 0, 239, 223], cuello: [730, 0, 124, 232], pata: [858, 0, 162, 242],
  cola: [0, 246, 214, 144], placa: [218, 246, 180, 108], hierba: [402, 246, 280, 107], hielo: [686, 246, 215, 255],
} as const;
/** Una pieza de la lámina en su caja. */
function pieza(c: C, cual: keyof typeof TORTUGA_ARTE, x: number, y: number, ancho: number, alto: number) {
  const hoja = getImage(ARTE_TORTUGA), [sx, sy, sw, sh] = TORTUGA_ARTE[cual];
  if (hoja.complete && hoja.naturalWidth) c.drawImage(hoja, sx, sy, sw, sh, x, y, ancho, alto);
}
/** La cabeza y el cuello se reducen igual. */
const CABEZA = .72;

/** Detrás de Noa y del queso: patas, cola, cabeza y caparazón. */
export function drawTortuga(c: C, e: EstadoTortuga, { camara }: Vista, t: number, quieto: boolean) {
  const nada = quieto ? 0 : Math.sin(t * (e.fase === "fiesta" ? 5 : 1.3)), contenta = e.fase === "calma" || e.fase === "fiesta" || e.fase === "fin", y = e.cabezaY;
  c.save(); c.translate(-Math.round(camara), 0); c.lineJoin = "round"; c.lineCap = "round";
  c.save(); c.translate(390, 590); c.rotate(nada * .07); pieza(c, "cola", -140, -40, 161, 108); c.restore();
  for (const { x, y: pie } of PATAS) pieza(c, "pata", x - 68, pie - 195, 136, 203);
  // El cuello va del caparazón a la nuca y se estira lo que haga falta.
  const nuca = { x: CABEZA_X - 42, y: y + 34 }, base = { x: 1072, y: 602 }, largo = Math.hypot(nuca.x - base.x, nuca.y - base.y), grueso = 124 * CABEZA;
  c.save(); c.translate(base.x, base.y); c.rotate(Math.atan2(nuca.y - base.y, nuca.x - base.x) + Math.PI / 2); pieza(c, "cuello", -grueso / 2, -largo, grueso, largo + 20); c.restore();
  const cara = contenta ? "risa" : despierta(e) && (quieto || t % 4 > .14) ? "pena" : "dormida", [, , ancho, alto] = TORTUGA_ARTE[cara];
  pieza(c, cara, CABEZA_X - 92, y - 88, ancho * CABEZA, alto * CABEZA);
  const hielo = e.cosas.find(({ tipo, sale }) => tipo === "nariz" && sale >= 0);
  if (hielo && hielo.hecha < .5) {
    const queda = hielo.hecha < 0 ? 1 : 1 - hielo.hecha * 2, tiembla = quieto ? 0 : Math.sin(t * 26) * 2;
    c.save(); c.globalAlpha = .94 * queda; pieza(c, "hielo", CABEZA_X + 28 + tiembla, y - 42, 76, 90); c.restore();
  }
  // El caparazón es uno solo: el borde va por fuera de los cuatro anillos y las placas siguen de uno a otro. Dormida, parece una isla.
  c.strokeStyle = TINTA; c.lineWidth = 10; c.beginPath(); for (const r of CAPARAZON) c.roundRect(r.x, r.y, r.width, r.height, 26); c.stroke();
  c.save(); c.clip(); c.fillStyle = "#a96f4a"; c.fillRect(350, 262, 760, 378);
  for (let b = 262; b < 640; b += 70) for (let a = 324; a < 1110; a += 116) pieza(c, "placa", a, b, 117, 71);
  c.restore();
  CAPARAZON.forEach((r, i) => {
    const encima = CAPARAZON[i + 1], tramos = encima ? [[r.x, encima.x - 5], [encima.x + encima.width + 5, r.x + r.width]] : [[r.x, r.x + r.width]];
    c.save(); c.beginPath(); c.roundRect(r.x, r.y, r.width, r.height, 26); c.clip();
    for (const [de, hasta] of tramos) { c.fillStyle = "#5f8f34"; c.fillRect(de, r.y, hasta - de, 16); c.fillStyle = "#8fc04a"; c.fillRect(de, r.y, hasta - de, 6); }
    c.restore();
    for (const [de, hasta] of tramos) for (let a = de + 4; a + 66 <= hasta; a += 88) pieza(c, "hierba", a, r.y - 12, 72, 28);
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
