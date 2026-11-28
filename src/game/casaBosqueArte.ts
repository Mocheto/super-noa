/**
 * Dibujo provisional del bosque, todo por código en un lienzo (hasta que llegue su arte: `docs/art/casa-bosque-v1.md`).
 * Lo usan la casa (cada cuadro) y las fotos (una vez, quieto). Coordenadas de la escena: 1280 × 540; en el jardín, la
 * ampliación del portillo va de x = 1280 a 1640. Sin texto dentro del lienzo.
 */
import { ESCENA_BOSQUE, ANIMALES, type ComidaBosque, type IdAnimalBosque, type Nido } from "./casaBosque.ts";
import type { PoseBosque } from "./casaProgreso.ts";
import { pintarClima, type ZonaClima } from "./casaClimaArte.ts";
import type { Clima } from "./casaClima.ts";
import { luciernagaEn, LUCIERNAGAS } from "./casaJardin.ts";

/** Cuánto se amplía el jardín a la derecha. */
export const AMPLIACION_PORTILLO = 360;
export const PORTILLO = { x: 1460, y: 440, zona: { izquierda: 1370, derecha: 1550, arriba: 230, abajo: 540 } } as const;

type Lienzo = CanvasRenderingContext2D;
const TINTA = "#2f1d33";

const elipse = (g: Lienzo, x: number, y: number, rx: number, ry: number, color: string, borde = true, grosor = 5) => {
  g.beginPath();
  g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, Math.PI * 2);
  g.fillStyle = color;
  g.fill();
  if (borde) { g.lineWidth = grosor; g.strokeStyle = TINTA; g.stroke(); }
};
const rect = (g: Lienzo, x: number, y: number, ancho: number, alto: number, color: string, borde = false, grosor = 5) => {
  g.fillStyle = color;
  g.fillRect(x, y, ancho, alto);
  if (borde) { g.lineWidth = grosor; g.strokeStyle = TINTA; g.strokeRect(x, y, ancho, alto); }
};
const triangulo = (g: Lienzo, puntos: readonly [number, number][], color: string, borde = true, grosor = 4) => {
  g.beginPath();
  puntos.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fillStyle = color;
  g.fill();
  if (borde) { g.lineWidth = grosor; g.strokeStyle = TINTA; g.stroke(); }
};

function pino(g: Lienzo, x: number, suelo: number, s: number, noche = false) {
  rect(g, x - 11 * s, suelo - 70 * s, 22 * s, 70 * s, "#7a4c2e", true);
  for (let i = 0; i < 4; i++) {
    const base = suelo - (50 + i * 55) * s;
    triangulo(g, [[x - (80 - i * 13) * s, base], [x + (80 - i * 13) * s, base], [x, base - 85 * s]], noche ? (i % 2 ? "#24442f" : "#2b5036") : i % 2 ? "#3f7a4a" : "#4f8f55");
  }
}
function arbustoCopa(g: Lienzo, x: number, y: number, r: number, color: string) {
  elipse(g, x, y, r, r * 0.75, color, true, 4);
  elipse(g, x - r * 0.35, y - r * 0.2, r * 0.45, r * 0.3, "#ffffff22", false);
}

// --- Cosas de recoger -----------------------------------------------------------------------------------------------

export function pintarCosa(g: Lienzo, comida: ComidaBosque, x: number, y: number, escala = 1) {
  g.save();
  g.translate(x, y);
  g.scale(escala, escala);
  if (comida === "bellota") {
    elipse(g, 0, 4, 13, 16, "#d99a4e", true, 4);
    elipse(g, 0, -9, 16, 9, "#8a5a3b", true, 4);
    rect(g, -2, -22, 4, 8, TINTA);
  } else if (comida === "seta") {
    rect(g, -8, -4, 16, 24, "#fff0d8", true, 4);
    g.beginPath();
    g.arc(0, -2, 22, Math.PI, Math.PI * 2);
    g.closePath();
    g.fillStyle = "#d9503f"; g.fill(); g.lineWidth = 4; g.strokeStyle = TINTA; g.stroke();
    elipse(g, -8, -12, 4, 3, "#fff", false); elipse(g, 7, -8, 4, 3, "#fff", false);
  } else {
    elipse(g, 0, 2, 14, 20, "#9a6a3f", true, 4);
    g.lineWidth = 3; g.strokeStyle = "#5d3c22";
    for (let i = -1; i <= 2; i++) { g.beginPath(); g.moveTo(-12, i * 8 - 4); g.lineTo(0, i * 8 + 3); g.lineTo(12, i * 8 - 4); g.stroke(); }
    rect(g, -2, -24, 4, 8, TINTA);
  }
  g.restore();
}

// --- Animales ---------------------------------------------------------------------------------------------------------

export type { PoseBosque };

export type AnimalDibujo = { id: IdAnimalBosque; x: number; y: number; pose: PoseBosque; mira: 1 | -1; /** Ulu: cabeza girada (-1 a 1). */ giro?: number; /** Ulu: ojos abiertos. */ despierto?: boolean; /** Ulu: esponjado por el mal tiempo. */ esponjado?: boolean; /** Lleva el palo en la boca. */ palo?: boolean; /** Con hojas encima. */ hojas?: boolean };

/** Lobito o zorrito, con los pies en (x, y), mirando a `mira`. */
function pintarCachorro(g: Lienzo, a: AnimalDibujo, t: number) {
  const { color, claro, especie } = ANIMALES[a.id];
  const salto = a.pose === "jugar" ? -Math.abs(Math.sin(t * 9)) * 34 : a.pose === "feliz" ? -Math.abs(Math.sin(t * 7)) * 14 : 0;
  const paso = a.pose === "andar" ? Math.sin(t * 12) * 6 : 0;
  g.save();
  g.translate(a.x, a.y + salto);
  // El dibujo mira a la izquierda; hacia la derecha se voltea.
  g.scale(a.mira > 0 ? -1 : 1, 1);
  const dormido = a.pose === "dormir";
  const cabezaY = dormido ? -30 : a.pose === "aullar" ? -78 : a.pose === "comer" ? -34 + Math.sin(t * 14) * 4 : -60;
  const cola = Math.sin(t * (a.pose === "feliz" || a.pose === "jugar" ? 10 : 2.5)) * 6;
  if (especie === "zorro") { elipse(g, 48, -30 + cola, 34, 17, color); elipse(g, 74, -34 + cola, 12, 11, claro); }
  else elipse(g, 46, -36 + cola, 26, 13, color);
  if (!dormido) for (const [px, desfase] of [[-18, paso], [-2, -paso], [16, -paso], [30, paso]] as const) rect(g, px - 6 + desfase, -20, 12, 20, color, true, 4);
  elipse(g, 8, dormido ? -22 : -32, 38, dormido ? 22 : 25, color);
  elipse(g, -6, dormido ? -14 : -22, 22, 14, claro, false);
  const hx = -28;
  // Al aullar, la cabeza sube: el cuello la une al cuerpo.
  if (a.pose === "aullar") elipse(g, -18, -52, 19, 30, color);
  elipse(g, hx, cabezaY, 29, 26, color);
  for (const ox of [-16, 12]) {
    triangulo(g, [[hx + ox - 11, cabezaY - 17], [hx + ox + 11, cabezaY - 17], [hx + ox, cabezaY - 45]], color);
    triangulo(g, [[hx + ox - 5, cabezaY - 20], [hx + ox + 5, cabezaY - 20], [hx + ox, cabezaY - 35]], "#e8a0a8", false);
  }
  elipse(g, hx - 20, cabezaY + 8, 15, 11, claro, true, 3);
  elipse(g, hx - 32, cabezaY + 4, 5, 4, TINTA, false);
  if (dormido || a.pose === "aullar" || a.pose === "feliz") {
    g.lineWidth = 4; g.strokeStyle = TINTA; g.beginPath(); g.arc(hx - 4, cabezaY - 4, 6, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
  } else { elipse(g, hx - 4, cabezaY - 5, 5, 6, TINTA, false); elipse(g, hx - 5, cabezaY - 7, 1.8, 1.8, "#fff", false); }
  if (a.pose === "aullar") elipse(g, hx - 24, cabezaY + 16, 6, 8, "#8a3b4a", true, 3);
  if (a.palo) { g.lineWidth = 9; g.strokeStyle = "#8a5a3b"; g.lineCap = "round"; g.beginPath(); g.moveTo(hx - 50, cabezaY + 14); g.lineTo(hx + 8, cabezaY + 20); g.stroke(); }
  if (a.hojas) for (const [dx, dy, c] of [[-34, cabezaY - 30, "#e0a23a"], [4, -62, "#c9602a"], [30, -52, "#d98f2e"]] as const) elipse(g, dx, dy, 10, 6, c, true, 3);
  g.restore();
}

function pintarBuho(g: Lienzo, a: AnimalDibujo, t: number) {
  const { color, claro } = ANIMALES.ulu;
  const despierto = a.despierto ?? false;
  const aletea = a.pose === "jugar" || a.pose === "feliz";
  const ancho = a.esponjado ? 1.15 : 1;
  const bota = aletea ? Math.sin(t * 8) * 6 : Math.sin(t * 1.4) * 1.5;
  g.save();
  g.translate(a.x, a.y + bota);
  const alas = aletea ? Math.sin(t * 16) * 16 : 0;
  elipse(g, -36 * ancho, -34 - alas, 16, 28, "#8a6644");
  elipse(g, 36 * ancho, -34 - alas, 16, 28, "#8a6644");
  elipse(g, 0, -38, 38 * ancho, 46, color);
  elipse(g, 0, -26, 25 * ancho, 30, claro, false);
  for (const px of [-14, 14]) rect(g, px - 6, 6, 12, 10, "#f1b34c", true, 3);
  const giro = (a.giro ?? 0) * 24;
  g.translate(giro, 0);
  elipse(g, 0, -90, 38 * ancho, 32, color);
  for (const px of [-26, 26]) triangulo(g, [[px - 10, -112], [px + 10, -112], [px * 1.2, -138]], color);
  for (const px of [-15, 15]) {
    elipse(g, px, -92, 14, 14, "#fff8e9", true, 3);
    if (despierto && a.pose !== "feliz") { elipse(g, px, -92, 7, 7, TINTA, false); elipse(g, px - 2, -95, 2.5, 2.5, "#fff", false); }
    else { g.lineWidth = 4; g.strokeStyle = TINTA; g.beginPath(); g.arc(px, -94, 7, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); }
  }
  triangulo(g, [[-7, -82], [7, -82], [0, -68]], "#f1b34c");
  if (a.pose === "comer") elipse(g, 0, -62 + Math.sin(t * 14) * 3, 7, 7, "#d99a4e", true, 3);
  g.restore();
}

export function pintarAnimalBosque(g: Lienzo, a: AnimalDibujo, t: number) {
  if (a.id === "ulu") pintarBuho(g, a, t);
  else pintarCachorro(g, a, t);
}

/** Dos zetas dibujadas (sin letras) sobre quien duerme. */
export function pintarZetas(g: Lienzo, x: number, y: number, t: number) {
  g.strokeStyle = "#fff8e9"; g.lineCap = "round";
  for (const i of [0, 1]) {
    const lado = 12 + i * 5;
    const px = x + i * 20;
    const py = y - i * 20 + Math.sin(t * 2 + i) * 3;
    g.lineWidth = 4;
    g.beginPath(); g.moveTo(px, py - lado); g.lineTo(px + lado, py - lado); g.lineTo(px, py); g.lineTo(px + lado, py); g.stroke();
  }
}

// --- Avellana y los pajaritos ---------------------------------------------------------------------------------------

export function pintarArdilla(g: Lienzo, x: number, y: number, mira: 1 | -1, t: number, lleva: ComidaBosque | null) {
  g.save();
  g.translate(x, y - Math.abs(Math.sin(t * 10)) * 6);
  g.scale(mira, 1);
  elipse(g, -30, -34, 20, 30, "#c9702e");
  elipse(g, -34, -44, 9, 14, "#e2934d", false);
  elipse(g, 0, -20, 24, 20, "#c9702e");
  elipse(g, 4, -14, 13, 12, "#ffe3c8", false);
  elipse(g, 16, -42, 17, 16, "#c9702e");
  triangulo(g, [[8, -54], [18, -54], [12, -68]], "#c9702e");
  elipse(g, 22, -44, 3.5, 4, TINTA, false);
  elipse(g, 33, -38, 3, 3, TINTA, false);
  if (lleva) pintarCosa(g, lleva, 34, -18, 0.8);
  g.restore();
}

export function pintarPajarito(g: Lienzo, x: number, y: number, mira: 1 | -1, t: number, color: string) {
  g.save();
  g.translate(x, y);
  g.scale(mira, 1);
  elipse(g, 0, 0, 16, 12, color, true, 3);
  elipse(g, 12, -8, 10, 9, color, true, 3);
  triangulo(g, [[20, -10], [30, -7], [20, -4]], "#f1b34c", true, 3);
  elipse(g, 15, -10, 2, 2, TINTA, false);
  elipse(g, -2, -1 + Math.sin(t * 18) * 6, 10, 6, "#00000022", false);
  g.restore();
}
export const COLORES_PAJARITOS = ["#6fa8dc", "#e5707e", "#f3c64b"] as const;

// --- El nido ----------------------------------------------------------------------------------------------------------

/** Colores de cada versión del lecho (ramitas, paja, musgo, plumas, hojas de otoño) y del adorno. */
const LECHOS: readonly (readonly [string, string])[] = [["#a9774f", "#7a4c2e"], ["#e9c75a", "#b99430"], ["#7fb35a", "#527a38"], ["#e9eef6", "#aab6cc"], ["#d9692e", "#a33f1f"]];
export function pintarNido(g: Lienzo, x: number, y: number, nido: Nido) {
  const [base, sombra] = LECHOS[nido.lecho];
  elipse(g, x, y + 24, 108, 36, sombra);
  elipse(g, x, y + 12, 98, 28, base);
  g.lineWidth = 4; g.strokeStyle = sombra;
  for (let i = 0; i < 11; i++) { const px = x - 90 + i * 17; g.beginPath(); g.moveTo(px, y + 2 + (i % 3) * 6); g.lineTo(px + 24, y + 24 + (i % 2) * 8); g.stroke(); }
}
export function pintarAdornoNido(g: Lienzo, x: number, y: number, nido: Nido) {
  for (let i = 0; i < 5; i++) {
    const px = x - 76 + i * 38;
    const py = y + 36 + (i === 0 || i === 4 ? -8 : i === 2 ? 8 : 2);
    if (nido.adorno === 0) { for (const [dx, dy] of [[-7, 0], [7, 0], [0, -7], [0, 7]]) elipse(g, px + dx, py + dy, 5, 5, "#f4a8c0", false); elipse(g, px, py, 4, 4, "#ffd76a", false); }
    else if (nido.adorno === 1) { for (const [dx, dy] of [[-5, 2], [5, 2], [0, -6]]) elipse(g, px + dx, py + dy, 6, 6, "#c2334a", true, 2); }
    else if (nido.adorno === 2) { triangulo(g, [[px - 13, py - 7], [px, py], [px - 13, py + 7]], "#5aa9e6", true, 2); triangulo(g, [[px + 13, py - 7], [px, py], [px + 13, py + 7]], "#5aa9e6", true, 2); elipse(g, px, py, 4, 4, "#2f6fa8", false); }
    else if (nido.adorno === 3) pintarCosa(g, "pina", px, py - 2, 0.6);
    else { const radio = (k: number) => (k % 2 ? 5 : 12); g.beginPath(); for (let k = 0; k < 10; k++) { const a = (k * Math.PI) / 5 - Math.PI / 2; const f = k ? g.lineTo.bind(g) : g.moveTo.bind(g); f(px + Math.cos(a) * radio(k), py + Math.sin(a) * radio(k)); } g.closePath(); g.fillStyle = "#ffd76a"; g.fill(); g.lineWidth = 2; g.strokeStyle = TINTA; g.stroke(); }
  }
}

// --- El claro ---------------------------------------------------------------------------------------------------------

const ZONA_CLARO: ZonaClima = { caida: { x: 0, y: 0, ancho: 1280, alto: 540 }, velo: false, arcoiris: { cx: 330, cy: 300, radio: 210 }, cielo: { x: 0, y: 0, ancho: 1280, alto: 300 }, nublado: [{ x: 0, y: 0, ancho: 1280, alto: 260 }], gotas: 100, copos: 72 };
const ZONA_COPAS: ZonaClima = { ...ZONA_CLARO, arcoiris: { cx: 640, cy: 330, radio: 280 }, nublado: [] };

function cielo(g: Lienzo, noche: boolean, abajo: number) {
  const degradado = g.createLinearGradient(0, 0, 0, abajo);
  degradado.addColorStop(0, noche ? "#10163a" : "#7ccbf0");
  degradado.addColorStop(1, noche ? "#2a3364" : "#d3f0f8");
  g.fillStyle = degradado;
  g.fillRect(0, 0, 1280, 540);
}
/** Estrellas repartidas sin filas (proporción áurea). */
function estrellas(g: Lienzo) {
  const parte = (n: number) => n - Math.floor(n);
  for (let i = 0; i < 40; i++) elipse(g, parte(i * 0.618034 + 0.07) * 1280, 12 + parte(i * 0.7548777 + 0.31) * 230, i % 4 ? 2.5 : 3.5, i % 4 ? 2.5 : 3.5, "#fff8e9", false);
}

export type CosaEnEscena = { comida: ComidaBosque; x: number; y: number; brilla?: boolean; brote?: boolean; creciendo?: number };

function pintarCosas(g: Lienzo, cosas: readonly CosaEnEscena[], noche: boolean, t: number) {
  for (const cosa of cosas) {
    if (cosa.brilla || noche) { g.globalAlpha = cosa.brilla ? 0.55 + Math.sin(t * 6) * 0.3 : 0.25; elipse(g, cosa.x, cosa.y - 2, 34, 34, "#fff3a6", false); g.globalAlpha = 1; }
    if (cosa.brote) { rect(g, cosa.x - 3, cosa.y, 6, 14, "#4f8f55"); elipse(g, cosa.x - 9, cosa.y - 2, 9, 5, "#7fb35a", true, 3); elipse(g, cosa.x + 9, cosa.y - 4, 9, 5, "#7fb35a", true, 3); continue; }
    pintarCosa(g, cosa.comida, cosa.x, cosa.y, cosa.creciendo ?? 1);
  }
}

export type EscenaClaro = {
  noche: boolean; clima: Clima; animales: readonly AnimalDibujo[]; zorritos: boolean; cosas: readonly CosaEnEscena[];
  /** Palo en el suelo, si se ha lanzado. */
  palo?: { x: number; y: number } | null;
  /** El montón de hojas, saltando. */
  revuelo?: boolean;
  /** Tiempo en segundos; `calma` deja quietas las partículas. */
  t: number; calma: boolean;
};

export function pintarClaro(g: Lienzo, e: EscenaClaro) {
  const t = e.calma ? 0 : e.t;
  const { noche } = e;
  cielo(g, noche, 330);
  if (noche) { estrellas(g); elipse(g, ESCENA_BOSQUE.luna.x, ESCENA_BOSQUE.luna.y, 42, 42, "#fff4c2", false); elipse(g, ESCENA_BOSQUE.luna.x + 14, ESCENA_BOSQUE.luna.y - 8, 30, 30, "#10163a", false); }
  else if (e.clima !== "lluvia" && e.clima !== "nieve") elipse(g, ESCENA_BOSQUE.luna.x, ESCENA_BOSQUE.luna.y, 44, 44, "#ffe27a", false);
  for (let x = -40; x < 1320; x += 105) elipse(g, x, 335, 90, 85 + (x % 3) * 6, noche ? "#1c3427" : "#5c8f5a", false);
  for (let x = 20; x < 1320; x += 150) elipse(g, x, 370, 80, 50, noche ? "#223f2e" : "#6ca062", false);
  rect(g, 0, 400, 1280, 140, noche ? "#2a4a2f" : "#7aa865");
  for (let i = 0; i < 60; i++) rect(g, (i * 173) % 1280, 410 + ((i * 59) % 125), 10, 4, noche ? "#345a39" : "#8fbc74");
  pino(g, 120, 470, 1.1, noche);
  pino(g, 1180, 470, 1.25, noche);
  pino(g, 1260, 455, 0.8, noche);
  // El roble del búho, en medio.
  rect(g, ESCENA_BOSQUE.roble - 30, 110, 60, 360, "#7a4c2e", true);
  rect(g, ESCENA_BOSQUE.roble - 20, 120, 10, 330, "#8f5d38");
  for (const [dx, dy, r] of [[-110, 120, 90], [100, 110, 95], [0, 50, 115], [-40, 150, 80], [55, 155, 75]] as const) arbustoCopa(g, ESCENA_BOSQUE.roble + dx, dy, r, noche ? "#2c5236" : "#5d9a52");
  // Guarida de piedra de los lobitos.
  elipse(g, 300, 470, 170, 108, "#9a9488"); elipse(g, 210, 410, 46, 28, "#b6b0a4", false); elipse(g, 300, 492, 80, 62, "#2b2420");
  // Tronco hueco de los zorritos.
  rect(g, 850, 420, 290, 90, "#8a5a3b", true, 6);
  for (let i = 0; i < 5; i++) rect(g, 870 + i * 55, 440 + (i % 2) * 24, 34, 6, "#6b4128");
  elipse(g, 1140, 465, 22, 45, "#d9a56e"); elipse(g, 1140, 465, 10, 22, "#a9774f", false);
  elipse(g, 850, 465, 34, 45, "#3b2418");
  if (noche) {
    for (const [x, y] of [[300, 495], [852, 470]]) {
      const luz = g.createRadialGradient(x, y, 4, x, y, 90);
      luz.addColorStop(0, "#ffd76a88"); luz.addColorStop(1, "#ffd76a00");
      g.fillStyle = luz; g.fillRect(x - 90, y - 90, 180, 180);
    }
  }
  // Montón de hojas secas.
  const { hojas } = ESCENA_BOSQUE;
  for (let i = 0; i < 24; i++) {
    const salto = e.revuelo ? Math.abs(Math.sin(t * 8 + i)) * (20 + (i % 5) * 14) : 0;
    elipse(g, hojas.x - 55 + ((i * 47) % 110), hojas.y - ((i * 13) % 28) * (1 - Math.abs(((i * 47) % 110) - 55) / 80) - salto, 11, 7, ["#e0a23a", "#c9602a", "#d98f2e", "#a9542a"][i % 4], true, 2);
  }
  pintarCosas(g, e.cosas, noche, t);
  if (e.palo) { g.lineWidth = 12; g.strokeStyle = "#8a5a3b"; g.lineCap = "round"; g.beginPath(); g.moveTo(e.palo.x - 30, e.palo.y + 4); g.lineTo(e.palo.x + 30, e.palo.y - 6); g.stroke(); }
  for (const a of [...e.animales].sort((p, q) => p.y - q.y)) pintarAnimalBosque(g, a, t);
  for (const a of e.animales) if (a.pose === "dormir") pintarZetas(g, a.x + 10, a.y - 78, t);
  if (noche) {
    g.fillStyle = "#0a104033"; g.fillRect(0, 0, 1280, 540);
    for (let i = 0; i < LUCIERNAGAS; i++) {
      const { x, y } = luciernagaEn(i, t * 1000 + i * 900);
      g.globalAlpha = 0.3; elipse(g, x * 1.3 - 100, y + 40, 12, 12, "#f6ff8a", false); g.globalAlpha = 1; elipse(g, x * 1.3 - 100, y + 40, 4, 4, "#f6ff8a", false);
    }
  }
  pintarClima(g, noche && e.clima === "arcoiris" ? "sol" : e.clima, ZONA_CLARO, e.t, e.calma);
}

export type EscenaCopas = {
  noche: boolean; clima: Clima; ulu: AnimalDibujo | null; nido: Nido; cosas: readonly CosaEnEscena[];
  ardilla: { x: number; mira: 1 | -1; lleva: ComidaBosque | null } | null;
  /** Lo que Avellana ha dejado en la rama. */
  dejado: ComidaBosque | null;
  pajaritos: readonly { x: number; y: number; mira: 1 | -1 }[];
  t: number; calma: boolean;
};

/** Dónde deja Avellana lo robado. */
export const DEJADO_EN = { x: 830, y: 410 } as const;

export function pintarCopas(g: Lienzo, e: EscenaCopas) {
  const t = e.calma ? 0 : e.t;
  const { noche } = e;
  cielo(g, noche, 540);
  if (noche) { estrellas(g); elipse(g, 900, 80, 36, 36, "#fff4c2", false); elipse(g, 913, 72, 26, 26, "#17204a", false); }
  const verde = noche ? "#23432f" : "#5d9a52";
  for (const [x, y, r] of [[170, 120, 130], [1110, 110, 140], [90, 360, 110], [1190, 340, 130], [330, 40, 110], [950, 40, 105]] as const) arbustoCopa(g, x, y, r, noche ? "#1c3427" : "#4f8f55");
  // Tronco y ramas del roble.
  rect(g, 600, 120, 80, 420, "#7a4c2e", true);
  rect(g, 616, 130, 12, 400, "#8f5d38");
  g.strokeStyle = "#7a4c2e"; g.lineWidth = 26; g.lineCap = "round";
  g.beginPath(); g.moveTo(610, 270); g.lineTo(410, 170); g.moveTo(670, 270); g.lineTo(880, 160); g.stroke();
  g.lineWidth = 24; g.beginPath(); g.moveTo(ESCENA_BOSQUE.rama.desde - 20, ESCENA_BOSQUE.rama.y + 6); g.lineTo(ESCENA_BOSQUE.rama.hasta + 20, ESCENA_BOSQUE.rama.y); g.stroke();
  for (const [x, y, r] of [[420, 150, 78], [865, 140, 84], [640, 60, 110], [310, 430, 54], [985, 428, 60]] as const) arbustoCopa(g, x, y, r, verde);
  const { nido } = ESCENA_BOSQUE;
  pintarNido(g, nido.x, nido.y, e.nido);
  if (e.ulu) pintarAnimalBosque(g, e.ulu, t);
  if (e.ulu && !e.ulu.despierto) pintarZetas(g, e.ulu.x + 40, e.ulu.y - 110, t);
  pintarAdornoNido(g, nido.x, nido.y, e.nido);
  pintarCosas(g, e.cosas, noche, t);
  if (e.dejado) pintarCosa(g, e.dejado, DEJADO_EN.x, DEJADO_EN.y);
  if (!noche) e.pajaritos.forEach((p, i) => pintarPajarito(g, p.x, p.y, p.mira, t, COLORES_PAJARITOS[i % 3]));
  if (e.ardilla) pintarArdilla(g, e.ardilla.x, ESCENA_BOSQUE.rama.y - 8, e.ardilla.mira, t, e.ardilla.lleva);
  if (noche) { g.fillStyle = "#0a104033"; g.fillRect(0, 0, 1280, 540); }
  pintarClima(g, noche && e.clima === "arcoiris" ? "sol" : e.clima, ZONA_COPAS, e.t, e.calma);
}

// --- El portillo del jardín -----------------------------------------------------------------------------------------

/** La ampliación derecha del jardín: valla, pinos, portillo (con hiedra si está cerrado) y, a veces, el lobo asomando. */
export function pintarPortillo(g: Lienzo, e: { abierto: boolean; noche: boolean; brillo: number; asoma: number; t: number }) {
  const x0 = 1280;
  const ancho = AMPLIACION_PORTILLO;
  rect(g, x0, 0, ancho, 140, "#84d8ff"); rect(g, x0, 140, ancho, 125, "#9cdcfb"); rect(g, x0, 265, ancho, 163, "#f8e6cb"); rect(g, x0, 428, ancho, 112, "#8fb072");
  const { x } = PORTILLO;
  rect(g, x - 70, 250, 140, 180, e.noche ? "#24402a" : "#3f7a4a");
  pino(g, x - 110, 432, 0.95); pino(g, x + 112, 432, 0.9);
  for (let vx = x0 + 10; vx < x0 + ancho; vx += 46) if (Math.abs(vx + 11 - x) > 78) { rect(g, vx, 340, 22, 92, "#fdf4e4"); elipse(g, vx + 11, 340, 11, 11, "#fdf4e4", false); }
  rect(g, x0, 372, ancho / 2 - 120, 10, "#fdf4e4");
  triangulo(g, [[x - 62, 540], [x + 62, 540], [x + 32, 430], [x - 32, 430]], "#d9b48a", false);
  if (e.asoma > 0) {
    g.save();
    g.globalAlpha = e.asoma;
    pintarAnimalBosque(g, { id: "carbon", x: x + 28, y: 425, pose: "sentado", mira: -1 }, e.t);
    g.restore();
  }
  for (const px of [x - 66, x + 48]) rect(g, px, 300, 18, 134, "#b5865a", true, 4);
  if (!e.abierto) {
    rect(g, x - 48, 320, 96, 112, "#a8764a", true, 4);
    for (let i = 0; i < 30; i++) elipse(g, x - 62 + ((i * 37) % 124), 305 + ((i * 29) % 125), 12, 9, i % 2 ? "#4f8f55" : "#3f7a4a", true, 2);
  } else {
    rect(g, x - 48, 322, 24, 110, "#a8764a", true, 4); rect(g, x + 24, 322, 24, 110, "#a8764a", true, 4);
  }
  if (e.noche) { g.fillStyle = "#14123a99"; g.fillRect(x0, 0, ancho, 540); }
  if (e.abierto && e.brillo > 0) {
    g.globalAlpha = e.brillo; g.strokeStyle = "#ffd76a"; g.lineWidth = 7; g.strokeRect(x - 78, 290, 156, 150); g.globalAlpha = 1;
  }
}
