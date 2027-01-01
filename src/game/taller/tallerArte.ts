/**
 * Las láminas del Taller de las Pociones y cómo se dibuja cada una: fondos, suelo, paredes, repisas, piezas de las salas, calderos, las cuatro
 * formas de Noa y el Mago Puf. Salen de `prototypes/tools/taller-pociones-recorte.py`. Mientras una carga, no se pinta.
 */
import type { FormaCaldero } from "./taller.ts";
import type { Rect } from "../comun/types";

type Lienzo = CanvasRenderingContext2D;
type Trozo = readonly [x: number, y: number, ancho: number, alto: number];

export const LAMINAS_TALLER = {
  raton: "./assets/sprites/taller-raton-v1.webp", abeja: "./assets/sprites/taller-abeja-v1.webp", pinguina: "./assets/sprites/taller-pinguina-v1.webp", dragona: "./assets/sprites/taller-dragona-v1.webp",
  mago: "./assets/sprites/taller-mago-v1.webp", calderos: "./assets/sprites/taller-calderos-v1.webp", piezas: "./assets/sprites/taller-piezas-v1.webp", terreno: "./assets/atlases/taller-terreno-v1.webp",
  fondo: "./assets/worlds/taller-fondo-v1.webp", fondoApaisado: "./assets/worlds/taller-fondo-apaisado-v1.webp",
} as const;
export type LaminasTaller = Record<keyof typeof LAMINAS_TALLER, HTMLImageElement>;
export const lista = (imagen?: HTMLImageElement) => Boolean(imagen?.complete && imagen.naturalWidth);

/** Recortes de `taller-terreno-v1`. */
export const TERRENO = {
  pared: [0, 0, 317, 318], hielo: [320, 0, 317, 318], tablas: [640, 0, 74, 64], ladrillos: [640, 70, 117, 65],
  arriba: [640, 140, 79, 34], abajo: [640, 180, 79, 34], izquierda: [640, 220, 34, 77], derecha: [680, 220, 34, 77],
  repisa: [0, 325, 495, 61], magica: [0, 390, 495, 61],
} as const satisfies Record<string, Trozo>;
const COLUMNA: Record<FormaCaldero, number> = { raton: 0, abeja: 1, pinguina: 2, dragona: 3 };

/** Cada trozo que se repite, una vez por lámina y lienzo. */
const tramas = new WeakMap<HTMLImageElement, Map<Trozo, CanvasPattern>>();
function repetir(c: Lienzo, lamina: HTMLImageElement, trozo: Trozo, { x, y, width, height }: Rect, escala: number) {
  if (width <= 0 || height <= 0) return;
  let suyas = tramas.get(lamina);
  if (!suyas) tramas.set(lamina, suyas = new Map());
  let trama = suyas.get(trozo);
  if (!trama) {
    const [sx, sy, w, h] = trozo, pieza = document.createElement("canvas");
    pieza.width = w; pieza.height = h;
    pieza.getContext("2d")!.drawImage(lamina, sx, sy, w, h, 0, 0, w, h);
    trama = c.createPattern(pieza, "repeat")!;
    suyas.set(trozo, trama);
  }
  trama.setTransform(new DOMMatrix([escala, 0, 0, escala, x, y]));
  c.fillStyle = trama; c.fillRect(x, y, width, height);
}

/** Lado del marco de una pared, en la lámina y en la sala. */
const MARCO = 34, MARCO_SALA = 15;
/** Bloque de ladrillo de cualquier tamaño: esquinas enteras y el resto, repetido. */
export function pintarPared(c: Lienzo, lamina: HTMLImageElement, { x, y, width, height }: Rect) {
  if (!lista(lamina)) return;
  const m = Math.min(MARCO_SALA, width / 2, height / 2), e = m / MARCO, [sx, sy, w, h] = TERRENO.pared;
  repetir(c, lamina, TERRENO.ladrillos, { x: x + m, y: y + m, width: width - 2 * m, height: height - 2 * m }, .45);
  repetir(c, lamina, TERRENO.arriba, { x: x + m, y, width: width - 2 * m, height: m }, e);
  repetir(c, lamina, TERRENO.abajo, { x: x + m, y: y + height - m, width: width - 2 * m, height: m }, e);
  repetir(c, lamina, TERRENO.izquierda, { x, y: y + m, width: m, height: height - 2 * m }, e);
  repetir(c, lamina, TERRENO.derecha, { x: x + width - m, y: y + m, width: m, height: height - 2 * m }, e);
  for (const i of [0, 1]) for (const j of [0, 1])
    c.drawImage(lamina, sx + i * (w - MARCO), sy + j * (h - MARCO), MARCO, MARCO, x + i * (width - m), y + j * (height - m), m, m);
}

/** Suelo: tablas arriba y ladrillo debajo. */
export function pintarSuelo(c: Lienzo, lamina: HTMLImageElement, { x, y, width, height }: Rect) {
  if (!lista(lamina)) return;
  const tablas = 28, e = tablas / TERRENO.tablas[3];
  repetir(c, lamina, TERRENO.ladrillos, { x, y: y + tablas - 4, width, height: height - tablas + 4 }, .45);
  repetir(c, lamina, TERRENO.tablas, { x, y: y - 3, width, height: tablas }, e);
  c.fillStyle = "#2f1d33"; c.fillRect(x, y - 3, 3, height); c.fillRect(x + width - 3, y - 3, 3, height);
}

/** Muro o bloque de hielo: esquinas con sus grietas y el centro, estirado. */
export function pintarHielo(c: Lienzo, lamina: HTMLImageElement, { x, y, width, height }: Rect) {
  if (!lista(lamina)) return;
  const [sx, sy, w, h] = TERRENO.hielo, corte = 110, m = Math.min(40, width / 2, height / 2);
  const columnas = [[0, corte, 0, m], [corte, w - 2 * corte, m, width - 2 * m], [w - corte, corte, width - m, m]] as const;
  const filas = [[0, corte, 0, m], [corte, h - 2 * corte, m, height - 2 * m], [h - corte, corte, height - m, m]] as const;
  for (const [ox, ow, dx, dw] of columnas) for (const [oy, oh, dy, dh] of filas) if (dw > 0 && dh > 0) c.drawImage(lamina, sx + ox, sy + oy, ow, oh, x + dx, y + dy, dw + .5, dh + .5);
}

/** Repisa: remates enteros y el centro, estirado. */
export function pintarRepisa(c: Lienzo, lamina: HTMLImageElement, { x, y, width }: Rect, magica: boolean) {
  if (!lista(lamina)) return;
  const [sx, sy, w, h] = magica ? TERRENO.magica : TERRENO.repisa, corte = 56, alto = 26, m = corte * alto / h;
  c.drawImage(lamina, sx, sy, corte, h, x, y - 3, m, alto);
  c.drawImage(lamina, sx + corte, sy, w - 2 * corte, h, x + m - .5, y - 3, width - 2 * m + 1, alto);
  c.drawImage(lamina, sx + w - corte, sy, corte, h, x + width - m, y - 3, m, alto);
}

/** El fondo llena la vista y se mueve un poco con la cámara. `avanceX` y `avanceY`, de 0 a 1. */
export function pintarFondo(c: Lienzo, laminas: LaminasTaller, vista: { ancho: number; alto: number }, avanceX: number, avanceY: number) {
  c.fillStyle = "#54407c"; c.fillRect(0, 0, vista.ancho, vista.alto);
  const lamina = vista.ancho > vista.alto ? laminas.fondoApaisado : laminas.fondo;
  if (lista(lamina)) {
    const e = Math.max(vista.ancho / lamina.naturalWidth, vista.alto / lamina.naturalHeight) * 1.1, w = lamina.naturalWidth * e, h = lamina.naturalHeight * e;
    c.drawImage(lamina, (vista.ancho - w) * avanceX, (vista.alto - h) * avanceY, w, h);
  }
  // Más apagado: las repisas de verdad son las de delante.
  c.fillStyle = "rgba(48, 30, 84, .4)"; c.fillRect(0, 0, vista.ancho, vista.alto);
}

const CELDA = 288, ALTO_CARA = 240;
/** La cara del animal, para los calderos, los medallones y el mapa pequeño. */
export function pintarCara(c: Lienzo, lamina: HTMLImageElement, forma: FormaCaldero, x: number, y: number, lado: number) {
  if (lista(lamina)) c.drawImage(lamina, COLUMNA[forma] * CELDA + 24, 0, ALTO_CARA, ALTO_CARA, x - lado / 2, y - lado / 2, lado, lado);
}
/** El caldero, con las patas en `y`; la poción queda a 58 de altura. */
export function pintarOlla(c: Lienzo, lamina: HTMLImageElement, forma: FormaCaldero, x: number, y: number) {
  if (lista(lamina)) c.drawImage(lamina, COLUMNA[forma] * CELDA, ALTO_CARA, CELDA, 240, x - 43, y - 71, 86, 72);
}

const ANCHO_PIEZA = 232, ALTO_PIEZA = 300;
/** Casilla de cada pieza en `taller-piezas-v1` y cuánto mide en la sala. */
const PIEZAS = {
  cerrada: [0, 0, .38], abierta: [1, 0, .38], suelto: [2, 0, .29], pisado: [3, 0, .29], bloque: [4, 0, 1],
  capullo: [0, 1, .43], flor: [1, 1, .43], antorcha: [2, 1, .4], polen: [3, 1, .34], placa: [4, 1, .36],
} as const satisfies Record<string, readonly [columna: number, fila: number, escala: number]>;
/** Una pieza, con el pie en `y`. `aplasta`: parte de su alto que se ve. */
export function pintarPieza(c: Lienzo, lamina: HTMLImageElement, pieza: keyof typeof PIEZAS, x: number, y: number, aplasta = 1) {
  if (!lista(lamina)) return;
  const [columna, fila, e] = PIEZAS[pieza], alto = ALTO_PIEZA * e * aplasta;
  c.drawImage(lamina, columna * ANCHO_PIEZA, fila * ALTO_PIEZA, ANCHO_PIEZA, ALTO_PIEZA, x - ANCHO_PIEZA * e / 2, y - alto, ANCHO_PIEZA * e, alto);
}
/** El bloque de hielo que se empuja. */
export function pintarBloque(c: Lienzo, lamina: HTMLImageElement, { x, y, width, height }: Rect) {
  const lado = 174, [columna, fila] = PIEZAS.bloque;
  if (lista(lamina)) c.drawImage(lamina, columna * ANCHO_PIEZA + (ANCHO_PIEZA - lado) / 2, (fila + 1) * ALTO_PIEZA - lado, lado, lado, x, y, width, height);
}
/** Antorcha sin fuego: el borde del cuenco en `y` y el palo, estirado, hasta `pie`. */
export function pintarAntorcha(c: Lienzo, lamina: HTMLImageElement, x: number, y: number, pie: number) {
  if (!lista(lamina)) return;
  const [columna, fila, e] = PIEZAS.antorcha, alto = 223, cuenco = 94, sx = columna * ANCHO_PIEZA, sy = (fila + 1) * ALTO_PIEZA - alto, w = ANCHO_PIEZA * e;
  c.drawImage(lamina, sx, sy + cuenco, ANCHO_PIEZA, alto - cuenco, x - w / 2, y + cuenco * e - .5, w, pie - y - cuenco * e + .5);
  c.drawImage(lamina, sx, sy, ANCHO_PIEZA, cuenco, x - w / 2, y, w, cuenco * e);
}

/** Poses de las formas de Noa: quieta, tres de correr, salto y la suya (de puntillas, alas abajo, deslizarse o soplar). */
export const POSES_FORMA = { quieta: 0, correr: [1, 2, 3, 2], salto: 4, propia: 5 } as const;
export const COLUMNAS_FORMA = 6, COLUMNAS_MAGO = 5;
/** De píxeles de la lámina a unidades de la sala. */
export const ESCALA_FORMA: Record<FormaCaldero, number> = { raton: .152, abeja: .33, pinguina: .31, dragona: .335 };
/** Con los pies en el origen, mirando a la derecha. */
export function pintarForma(c: Lienzo, lamina: HTMLImageElement, forma: FormaCaldero, pose: number) {
  if (!lista(lamina)) return;
  const w = lamina.naturalWidth / COLUMNAS_FORMA, h = lamina.naturalHeight;
  // Tumbada, algo más pequeña: cabe mejor por los túneles.
  const e = ESCALA_FORMA[forma] * (forma === "pinguina" && pose === POSES_FORMA.propia ? .85 : 1);
  c.drawImage(lamina, pose * w, 0, w, h, -w * e / 2, -h * e + 2, w * e, h * e);
}

export const POSES_MAGO = { canta: 0, escondido: 1, susto: 2, huye: 3, rie: 4 } as const;
/** `alto`, lo que mide de pie; `y`, sus pies. */
export function pintarMago(c: Lienzo, lamina: HTMLImageElement, x: number, y: number, alto: number, pose: number) {
  if (!lista(lamina)) return;
  const w = lamina.naturalWidth / COLUMNAS_MAGO, h = lamina.naturalHeight, e = alto / 380;
  c.drawImage(lamina, pose * w, 0, w, h, x - w * e / 2, y - h * e, w * e, h * e);
}
