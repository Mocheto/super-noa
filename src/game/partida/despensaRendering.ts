/** La despensa gigante de la isla de la ratoncita: láminas de docs/art/isla-ratoncita-v1.md, recortadas con `prototypes/tools/isla-ratoncita-recorte.py`. El contorno, las migas y la fondue, por código. */
import "../../textos/zonas/islas.ts";
import { textoLienzo } from "../../textos/index.ts";
import type { Level, Platform, Rect } from "../comun/types";
import { VIEW_HEIGHT, VIEW_WIDTH } from "./constants.ts";
import { getImage } from "../comun/assets.ts";
import type { EstadoRoer } from "./roer.ts";

type C = CanvasRenderingContext2D;
const TINTA = "#3d1430";
const FONDO = "./assets/worlds/isla-despensa-fondo-v1.webp";
const COSAS = "./assets/atlases/isla-despensa-v1.webp";
const PERSONAJES = "./assets/sprites/isla-personajes-v1.webp";
/** Lo que la isla dibuja fuera de `RasterAssets`, para pedirlo antes de que entre en escena. */
export const ARTE_ISLA = [FONDO, COSAS, PERSONAJES, "./assets/stickers/world-19-v1.webp"];
/** Recortes de la lámina de cosas: x, y, ancho y alto. */
const DESPENSA = {
  queso: [0, 0, 156, 156], galleta: [160, 0, 156, 156], madera: [320, 0, 184, 192], quesito: [520, 0, 180, 144],
  cuchara: [0, 200, 296, 72], ratonera: [310, 200, 220, 152], pisada: [540, 200, 220, 148], letrero: [0, 300, 256, 138], cuerda: [280, 360, 24, 52],
} as const;
const pinta = (c: C, [x, y, w, h]: readonly [number, number, number, number], a: number, b: number, ancho: number, alto: number) => c.drawImage(getImage(COSAS), x, y, w, h, a, b, ancho, alto);

/** Rellena un hueco con un trozo que se repite cada `ancho` × `alto`, sujeto al mundo: dos piezas que se tocan casan. */
function rellena(c: C, [sx, sy, sw, sh]: readonly [number, number, number, number], ancho: number, alto: number, r: Rect, cameraX: number, origenY = 0) {
  const fin = Math.min(r.x + r.width, cameraX + VIEW_WIDTH + 4), bajo = r.y + r.height, hoja = getImage(COSAS);
  for (let x = Math.max(r.x, cameraX - 4); x < fin;) {
    const u = ((x % ancho) + ancho) % ancho, w = Math.min(ancho - u, fin - x);
    for (let y = r.y; y < bajo;) {
      const v = (((y - origenY) % alto) + alto) % alto, h = Math.min(alto - v, bajo - y);
      c.drawImage(hoja, sx + u / ancho * sw, sy + v / alto * sh, w / ancho * sw, h / alto * sh, Math.round(x - cameraX), y, Math.round(x + w - cameraX) - Math.round(x - cameraX), h);
      y += h;
    }
    x += w;
  }
}

/** Una casilla de la lámina de personajes: fila 0, la Rata Reina; fila 1, el erizo y la hormiga. `pie` es donde apoya. */
export function drawPersonajeIsla(c: C, columna: number, fila: 0 | 1, x: number, pie: number, escala: number, izquierda = false) {
  c.save(); c.translate(Math.round(x), Math.round(pie)); if (izquierda) c.scale(-1, 1);
  c.drawImage(getImage(PERSONAJES), columna * 272, fila * 296, 272, 296, -136 * escala, -296 * escala, 272 * escala, 296 * escala);
  c.restore();
}

/** La alacena, más lenta que el juego: con esos tarros se nota que Noa es pequeña. */
export function drawDespensa(c: C, cameraX: number) {
  const ancho = 823, x0 = -Math.round((cameraX * .3) % ancho);
  c.fillStyle = "#6b4630"; c.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  for (let x = x0; x < VIEW_WIDTH; x += ancho) c.drawImage(getImage(FONDO), x, 0, ancho, VIEW_HEIGHT);
}

/** Las baldas de madera: tablones, con el canto de arriba más claro. */
function drawBalda(c: C, p: Platform, x: number, cameraX: number) {
  c.fillStyle = "#b5763f"; c.fillRect(x, p.y, p.width, p.height);
  rellena(c, DESPENSA.madera, 184, 120, p, cameraX, p.y + 16);
  c.fillStyle = "#e3a968"; c.fillRect(x, p.y, p.width, 12);
  c.fillStyle = "#f4c98c"; c.fillRect(x, p.y + 4, p.width, 3);
  c.fillStyle = "#7f4b28"; c.fillRect(x, p.y + 12, p.width, 4);
  c.fillStyle = TINTA; c.fillRect(x, p.y, p.width, 4);
}

export function drawMuebleDespensa(c: C, p: Platform, cameraX: number, hundido: boolean) {
  const x = Math.round(p.x - cameraX);
  if (x + p.width < -20 || x > VIEW_WIDTH + 20) return;
  if (p.kind === "castle-ground") drawBalda(c, p, x, cameraX);
  else if (p.kind === "castle-wall") {
    // Galleta: no se roe.
    const alto = Math.max(0, p.y), h = p.y + p.height - alto;
    c.fillStyle = "#c98646"; c.fillRect(x, alto, p.width, h);
    rellena(c, DESPENSA.galleta, 96, 96, { x: p.x, y: alto, width: p.width, height: h }, cameraX);
  } else if (p.kind === "castle-ledge") pinta(c, DESPENSA.cuchara, x - 8, p.y - 4, p.width + 16, (p.width + 16) * .25);
  // La ratonera, que aquí es un trampolín: el cojín asoma por encima de donde se pisa y se hunde al saltar.
  else if (p.kind === "spring") pinta(c, hundido ? DESPENSA.pisada : DESPENSA.ratonera, x - 13, p.y + p.height - (hundido ? 36 : 50), p.width + 26, hundido ? 40 : 54);
}

/** Contorno de cada mole de galleta, sin rayas entre las que se tocan. */
export function drawBordes(c: C, moles: readonly Rect[], cameraX: number) {
  c.fillStyle = TINTA;
  const dentro = (x: number, y: number) => moles.some((m) => x > m.x && x < m.x + m.width && y > m.y && y < m.y + m.height);
  for (const m of moles) {
    const x = Math.round(m.x - cameraX);
    if (x + m.width < -60 || x > VIEW_WIDTH + 60) continue;
    for (let a = 0; a < m.width; a += 24) {
      if (!dentro(m.x + a + 12, m.y - 4)) c.fillRect(x + a, m.y - 2, 24, 4);
      if (!dentro(m.x + a + 12, m.y + m.height + 4)) c.fillRect(x + a, m.y + m.height - 2, 24, 4);
    }
    for (let a = 0; a < m.height; a += 24) {
      if (!dentro(m.x - 4, m.y + a + 12)) c.fillRect(x - 2, m.y + a, 4, 24);
      if (!dentro(m.x + m.width + 4, m.y + a + 12)) c.fillRect(x + m.width - 2, m.y + a, 4, 24);
    }
  }
}

export function drawQuesos(c: C, quesos: readonly Rect[], estado: EstadoRoer, diana: number, cameraX: number, t: number, huecos = true) {
  const enteros = quesos.filter((q, i) => !estado.comidos.has(i) && q.x - cameraX > -60 && q.x - cameraX < VIEW_WIDTH + 60);
  // Lo ya roído queda en sombra: se ve el túnel.
  c.fillStyle = "#6b3f1f99";
  if (huecos) quesos.forEach((q, i) => { if (estado.comidos.has(i)) c.fillRect(Math.round(q.x - cameraX), q.y, 48, 48); });
  for (const q of enteros) {
    c.fillStyle = "#ffcf45"; c.fillRect(Math.round(q.x - cameraX), q.y, 48, 48);
    rellena(c, DESPENSA.queso, 96, 96, q, cameraX);
  }
  drawBordes(c, enteros, cameraX);
  if (diana >= 0) {
    const q = quesos[diana];
    c.strokeStyle = "#fff"; c.lineWidth = 4; c.globalAlpha = .6 + .4 * Math.sin(t * 8);
    c.strokeRect(Math.round(q.x - cameraX) + 5, q.y + 5, 38, 38); c.globalAlpha = 1;
  }
  for (const m of estado.migas) for (let k = 0; k < 7; k += 1) {
    const pasa = (.5 - m.vida) * 2, a = k * .9;
    c.fillStyle = k % 2 ? "#ffcf3f" : "#e29d20";
    c.fillRect(Math.round(m.x - cameraX + Math.cos(a) * 46 * pasa), m.y + Math.sin(a) * 34 * pasa + 50 * pasa * pasa, 8, 8);
  }
}

export function drawFondue(c: C, z: Rect, cameraX: number, t: number) {
  const x = Math.round(z.x - cameraX);
  if (x + z.width < 0 || x > VIEW_WIDTH) return;
  c.fillStyle = "#f5a81c"; c.fillRect(x, z.y, z.width, z.height);
  c.fillStyle = "#ffd35c"; for (let k = 0; k < z.width; k += 10) c.fillRect(x + k, z.y - 3 + Math.sin(t * 2 + k / 24) * 3, 10, 9);
  c.fillStyle = "#ffe69a"; for (let k = 30; k < z.width; k += 80) { const s = (t * .6 + k / 90) % 1; c.beginPath(); c.arc(x + k, z.y + 46 - s * 40, 4 + s * 5, 0, 7); c.fill(); }
}

export function drawHormiga(c: C, e: Rect & { vx: number; active: boolean }, cameraX: number, t: number) {
  if (e.active) drawPersonajeIsla(c, 3 + Math.floor(t * 7) % 2, 1, e.x + e.width / 2 - cameraX, e.y + e.height + 1, .36, e.vx < 0);
}

/** El erizo gigante: los pinchos dicen que no se pisa. Si Noa está escondida cerca, olisquea y no la ve. */
export function drawErizo(c: C, e: Rect & { vx: number }, cameraX: number, t: number, duda: boolean) {
  const x = Math.round(e.x + e.width / 2 - cameraX), pie = e.y + e.height;
  if (x < -120 || x > VIEW_WIDTH + 120) return;
  drawPersonajeIsla(c, duda ? 2 : Math.floor(t * 6) % 2, 1, x, pie + 2 - (duda ? 0 : Math.abs(Math.sin(t * 9)) * 2), .54, e.vx < 0);
  if (duda) { c.font = '28px "Press Start 2P", monospace'; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.lineWidth = 7; c.strokeStyle = TINTA; c.strokeText("?", x, e.y - 10); c.fillStyle = "#ffd45f"; c.fillText("?", x, e.y - 10); }
}

export const drawQuesito = (c: C, x: number, y: number) => pinta(c, DESPENSA.quesito, x - 3, y, 44, 35);

/** Letreros de madera con lo que hay que hacer, colgados del techo que tengan encima. */
export function drawLetreros(c: C, letreros: NonNullable<Level["isla"]>["letreros"], techos: readonly Rect[], cameraX: number) {
  for (const { x, y, letrero } of letreros) {
    const texto = textoLienzo(`islas.letrero.${letrero}.rotulo`);
    const a = Math.round(x - cameraX);
    if (a < -240 || a > VIEW_WIDTH + 240) continue;
    c.font = '20px "Press Start 2P", monospace'; c.textAlign = "left"; c.textBaseline = "middle";
    const w = Math.max(96, c.measureText(texto).width + 46), izq = Math.round(a - w / 2), [sx, sy, sw, sh] = DESPENSA.letrero, hoja = getImage(COSAS);
    for (const lado of [izq + 20, izq + w - 30]) {
      const techo = Math.max(-40, ...techos.filter((p) => x - w / 2 < p.x + p.width && x + w / 2 > p.x && p.y + p.height <= y).map((p) => p.y + p.height));
      for (let b = y - 8; b > techo; b -= 22) { const alto = Math.min(22, b - techo); pinta(c, [280, 360, 24, alto * 52 / 22], lado, b - alto, 10, alto); }
    }
    // Los dos cantos con su dibujo y el centro, estirado.
    c.drawImage(hoja, sx, sy, 32, sh, izq, y - 10, 15, 66);
    c.drawImage(hoja, sx + 32, sy, sw - 64, sh, izq + 15, y - 10, w - 30, 66);
    c.drawImage(hoja, sx + sw - 32, sy, 32, sh, izq + w - 15, y - 10, 15, 66);
    c.fillStyle = TINTA; c.fillText(texto, Math.round(a - c.measureText(texto).width / 2), y + 25);
  }
}
