/**
 * La escena de «El tiovivo del Conde Vampiro» sobre un lienzo (issue 649): el tiovivo visto de lado, con el Conde en su
 * tarima del centro y Noa delante. El suelo, las bombillas y las barras giran por código; lo demás sale de
 * `prototypes/tools/tiovivo-conde-recorte.py` (issue 651).
 */
import { altura, completado, LEJOS, type Cosa, type EstadoTiovivo } from "./tiovivoConde.ts";

/** La escena: 800 de ancho en vertical y 640 de alto en apaisado; el centro del suelo y sus dos radios. */
export type Escena = { ancho: number; alto: number; x: number; y: number; rx: number; ry: number; techo: number };
export type Arte = Record<"vertical" | "apaisado" | "conde" | "techo" | "tarima" | "montura" | "cosas" | "hoja" | "salto" | "victoria", HTMLImageElement>;
/** Casillas de la hoja del Conde y de la de lo que se salta (dos cuadros de cada cosa). */
export const CONDE = { quieto: 0, travesura: 1, bien: 2, risa: 3 } as const;
const COSAS = ["calabaza", "libros", "fantasma"] as const;

export function escenaPara(ancho: number, alto: number): Escena {
  if (!(ancho > 0 && alto > 0)) return escenaPara(800, 1200);
  if (ancho < alto) {
    const altura = Math.round(800 * alto / ancho), y = Math.round(altura * 0.7);
    return { ancho: 800, alto: altura, x: 400, y, rx: 370, ry: 130, techo: y - 540 };
  }
  const largo = Math.round(640 * ancho / alto);
  return { ancho: largo, alto: 640, x: largo / 2, y: 460, rx: Math.min(470, largo * 0.42), ry: 105, techo: 78 };
}

const TINTA = "#2f1d33";
const FRANJAS = ["#6b4aa0", "#8d6cc4"];
const BARRAS = 8;
const ALTO_NOA = 180;
const SUBE = 190;
const lista = (img: HTMLImageElement) => img.complete && img.naturalWidth > 0;
/** Un punto del suelo del tiovivo: ángulo desde Noa y parte del radio. */
const punto = ({ x, y, rx, ry }: Escena, angulo: number, radio = 1) => ({ x: x + Math.sin(angulo) * rx * radio, y: y + Math.cos(angulo) * ry * radio });

function elipse(g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, relleno: string, borde = true) {
  g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.fillStyle = relleno; g.fill();
  if (borde) { g.strokeStyle = TINTA; g.lineWidth = 6; g.stroke(); }
}

function pintarSuelo(g: CanvasRenderingContext2D, escena: Escena, vuelta: number) {
  const { x, y, rx, ry } = escena;
  // El canto, con bombillas que dan la vuelta.
  g.beginPath(); g.ellipse(x, y + 34, rx, ry, 0, 0, Math.PI); g.lineTo(x - rx, y); g.ellipse(x, y, rx, ry, 0, Math.PI, 0, true); g.closePath();
  g.fillStyle = "#3b2560"; g.fill(); g.strokeStyle = TINTA; g.lineWidth = 6; g.stroke();
  elipse(g, x, y, rx, ry, FRANJAS[0]);
  for (let i = 0; i < BARRAS * 2; i += 2) {
    g.beginPath(); g.moveTo(x, y);
    for (let paso = 0; paso <= 6; paso++) { const p = punto(escena, (i + paso / 6) * Math.PI / BARRAS - vuelta, 0.99); g.lineTo(p.x, p.y); }
    g.closePath(); g.fillStyle = FRANJAS[1]; g.fill();
  }
  for (let i = 0; i < BARRAS * 3; i++) {
    const angulo = i * Math.PI * 2 / (BARRAS * 3) - vuelta;
    if (Math.cos(angulo) < 0.08) continue;
    const p = punto(escena, angulo);
    g.beginPath(); g.arc(p.x, p.y + 17, 7, 0, Math.PI * 2); g.fillStyle = i % 2 ? "#ffd95a" : "#fff3c4"; g.fill();
  }
}

/** Pinta una casilla de una hoja con el centro de abajo en (x, y). */
function pintarCasilla(g: CanvasRenderingContext2D, hoja: HTMLImageElement, [columnas, filas]: readonly [number, number], columna: number, fila: number, x: number, y: number, alto: number) {
  if (!lista(hoja)) return;
  const w = hoja.naturalWidth / columnas, h = hoja.naturalHeight / filas, ancho = alto * w / h;
  g.drawImage(hoja, columna * w, fila * h, w, h, x - ancho / 2, y - alto, ancho, alto);
}

/** Las barras del tiovivo, una de cada dos con su murciélago de madera; solo por detrás: delante taparían lo que llega. */
function pintarBarras(g: CanvasRenderingContext2D, escena: Escena, { vuelta, sentido, tiempo }: EstadoTiovivo, montura: HTMLImageElement, quieto: boolean) {
  for (let i = 0; i < BARRAS; i++) {
    const angulo = (i + 0.5) * Math.PI * 2 / BARRAS - vuelta, fondo = -Math.cos(angulo);
    if (fondo < 0) continue;
    const p = punto(escena, angulo, 0.93);
    g.save();
    g.globalAlpha = Math.min(1, fondo * 4);
    g.fillStyle = TINTA; g.fillRect(p.x - 8, escena.techo, 16, p.y - escena.techo);
    g.fillStyle = "#e0b04a"; g.fillRect(p.x - 4, escena.techo, 8, p.y - escena.techo - 3);
    if (i % 2) {
      // Por detrás todo va al revés que por delante, así que miran hacia donde van.
      g.translate(p.x, p.y - 60 + (quieto ? 0 : Math.sin(tiempo * 2 + i) * 10));
      g.scale(sentido, 1);
      pintarCasilla(g, montura, [1, 1], 0, 0, 0, 0, 92);
    }
    g.restore();
  }
}

/** El techo: en apaisado asoma solo el toldo, porque la punta no cabe. */
function pintarTecho(g: CanvasRenderingContext2D, { x, rx, techo }: Escena, dibujo: HTMLImageElement) {
  if (!lista(dibujo)) return;
  const ancho = rx * 2.12, alto = ancho * dibujo.naturalHeight / dibujo.naturalWidth;
  g.drawImage(dibujo, x - ancho / 2, techo + 45 - alto, ancho, alto);
}

function pintarCosa(g: CanvasRenderingContext2D, escena: Escena, cosa: Cosa, estado: EstadoTiovivo, arte: Arte, quieto: boolean) {
  const angulo = cosa.falta * estado.sentido;
  const p = punto(escena, angulo, 0.8), escala = 0.82 + 0.18 * Math.cos(angulo);
  const pasado = cosa.estado === "chocada" ? Math.max(0, -cosa.falta) : 0;
  g.save();
  // Aparece y se va por detrás, sin saltar a la vista; la que choca sale rodando.
  g.globalAlpha = Math.max(0, Math.min(1, (LEJOS - Math.abs(cosa.falta)) * 3, 1 - pasado * 2));
  g.translate(p.x, p.y);
  g.scale(escala, escala);
  g.fillStyle = "rgba(20,8,40,.4)"; g.beginPath(); g.ellipse(0, 0, 46, 14, 0, 0, Math.PI * 2); g.fill();
  const fantasma = cosa.tipo === "fantasma", ritmo = estado.tiempo + cosa.id;
  // La calabaza solo cierra los ojos de vez en cuando; los libros dan saltitos y el fantasma saca la lengua.
  const cuadro = quieto ? 0 : Number(cosa.tipo === "calabaza" ? ritmo % 1.5 > 1.1 : fantasma ? ritmo % 1.2 > 0.6 : ritmo % 0.6 > 0.3);
  g.scale(estado.sentido, 1);
  pintarCasilla(g, arte.cosas, [3, 2], COSAS.indexOf(cosa.tipo), cuadro, 0, fantasma ? -8 + (quieto ? 0 : Math.sin(estado.tiempo * 5 + cosa.id) * 5) : 8, 104);
  g.restore();
}

/** Noa anda sobre el suelo que gira, mirando a lo que llega; salta, se marea un momento y celebra al final. */
function pintarNoa(g: CanvasRenderingContext2D, escena: Escena, estado: EstadoTiovivo, arte: Arte, quieto: boolean) {
  const p = punto(escena, 0, 0.8), sube = altura(estado);
  g.fillStyle = "rgba(20,8,40,.45)"; g.beginPath(); g.ellipse(p.x, p.y, 52 - sube * 18, 15 - sube * 5, 0, 0, Math.PI * 2); g.fill();
  g.save();
  g.translate(p.x, p.y - sube * SUBE);
  const entera = (img: HTMLImageElement, alto: number) => {
    if (lista(img)) { const ancho = alto * img.naturalWidth / img.naturalHeight; g.drawImage(img, -ancho / 2, 8 - alto, ancho, alto); }
  };
  if (completado(estado)) entera(arte.victoria, ALTO_NOA * 1.25);
  else {
    g.scale(estado.sentido, 1);
    if (estado.salto !== null) entera(arte.salto, ALTO_NOA * 1.1);
    else if (lista(arte.hoja)) {
      const celda = arte.hoja.naturalWidth / 4, mareada = estado.tiempo < estado.mareo;
      const [columna, arriba] = mareada ? [2, 668] : quieto ? [0, 0] : [Math.floor(estado.tiempo * 7) % 4, 360];
      const alto = arriba ? 300 : 342;
      const ancho = ALTO_NOA * (celda - 28) / 300;
      g.drawImage(arte.hoja, columna * celda + 14, arriba, celda - 28, alto, -ancho / 2, 8 - ALTO_NOA * alto / 300, ancho, ALTO_NOA * alto / 300);
    }
  }
  g.restore();
}

export function pintar(g: CanvasRenderingContext2D, escena: Escena, estado: EstadoTiovivo, arte: Arte, pose: number, quieto: boolean) {
  const { ancho, alto, x, y } = escena;
  g.fillStyle = "#1c1238"; g.fillRect(0, 0, ancho, alto);
  const fondo = ancho < alto ? arte.vertical : arte.apaisado;
  if (lista(fondo)) {
    const escala = Math.max(ancho / fondo.naturalWidth, alto / fondo.naturalHeight);
    const w = fondo.naturalWidth * escala, h = fondo.naturalHeight * escala;
    g.drawImage(fondo, (ancho - w) / 2, (alto - h) / 2, w, h);
  }
  pintarSuelo(g, escena, estado.vuelta);
  pintarBarras(g, escena, estado, arte.montura, quieto);
  const detras = (cosa: Cosa) => Math.cos(cosa.falta) < 0;
  for (const cosa of estado.cosas) if (detras(cosa)) pintarCosa(g, escena, cosa, estado, arte, quieto);
  pintarCasilla(g, arte.tarima, [1, 1], 0, 0, x, y + 44, 102);
  pintarCasilla(g, arte.conde, [4, 1], completado(estado) ? CONDE.risa : pose, 0, x, y - 26, Math.min(290, (y - escena.techo) * 0.76));
  pintarTecho(g, escena, arte.techo);
  for (const cosa of estado.cosas) if (!detras(cosa)) pintarCosa(g, escena, cosa, estado, arte, quieto);
  pintarNoa(g, escena, estado, arte, quieto);
}
