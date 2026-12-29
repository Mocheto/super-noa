/**
 * La escena de «El tiovivo del Conde Vampiro» sobre un lienzo (issue 649): el tiovivo visto de lado, con el Conde en su
 * tarima del centro y Noa delante. El tiovivo, las calabazas y los libros son provisionales, por código, hasta que se
 * monte su arte (issue 651).
 */
import { altura, completado, LEJOS, type Cosa, type EstadoTiovivo } from "./tiovivoConde.ts";

/** La escena: 800 de ancho en vertical y 640 de alto en apaisado; el centro del suelo y sus dos radios. */
export type Escena = { ancho: number; alto: number; x: number; y: number; rx: number; ry: number; techo: number };
export type Arte = { fondo: HTMLImageElement; conde: readonly HTMLImageElement[]; hoja: HTMLImageElement; salto: HTMLImageElement; victoria: HTMLImageElement; bichos: HTMLImageElement };
/** Dibujos del Conde: los de su duelo de siempre. */
export const CONDE = { quieto: 0, travesura: 2, bien: 3, risa: 4 } as const;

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

/** Las barras del tiovivo, solo por detrás: delante taparían lo que llega. */
function pintarBarras(g: CanvasRenderingContext2D, escena: Escena, vuelta: number) {
  for (let i = 0; i < BARRAS; i++) {
    const angulo = (i + 0.5) * Math.PI * 2 / BARRAS - vuelta, fondo = -Math.cos(angulo);
    if (fondo < 0) continue;
    const p = punto(escena, angulo, 0.93);
    g.save();
    g.globalAlpha = Math.min(1, fondo * 4);
    g.fillStyle = TINTA; g.fillRect(p.x - 8, escena.techo, 16, p.y - escena.techo);
    g.fillStyle = "#e0b04a"; g.fillRect(p.x - 4, escena.techo, 8, p.y - escena.techo - 3);
    elipse(g, p.x, p.y - 110, 20, 20, i % 2 ? "#f2c14e" : "#b9a2ea");
    g.restore();
  }
}

function pintarTecho(g: CanvasRenderingContext2D, { x, rx, techo }: Escena) {
  const alto = Math.min(150, techo + 10), ondas = 10, ancho = rx * 2.08 / ondas, izquierda = x - rx * 1.04;
  for (let i = 0; i < ondas; i++) {
    const desde = izquierda + i * ancho;
    g.fillStyle = i % 2 ? "#f3e6ff" : "#7a2f6b"; g.strokeStyle = TINTA; g.lineWidth = 5;
    g.beginPath(); g.moveTo(x, techo - alto); g.lineTo(desde, techo); g.lineTo(desde + ancho, techo); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(desde, techo - 2); g.arc(desde + ancho / 2, techo, ancho / 2, Math.PI, 0, true); g.closePath(); g.fill(); g.stroke();
  }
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
  if (cosa.tipo === "fantasma") {
    const flota = quieto ? 0 : Math.sin(estado.tiempo * 5 + cosa.id) * 5;
    if (lista(arte.bichos)) {
      const w = arte.bichos.naturalWidth / 3, h = arte.bichos.naturalHeight;
      g.scale(-estado.sentido, 1);
      g.drawImage(arte.bichos, w * 2, 0, w, h, -56, -100 + flota, 112, 112 * h / w);
    }
  } else if (cosa.tipo === "calabaza") {
    g.fillStyle = "#4d8a3c"; g.strokeStyle = TINTA; g.lineWidth = 5; g.fillRect(-7, -82, 14, 20); g.strokeRect(-7, -82, 14, 20);
    elipse(g, -22, -32, 26, 32, "#e87c22"); elipse(g, 22, -32, 26, 32, "#e87c22"); elipse(g, 0, -32, 24, 34, "#f79a3a");
    g.fillStyle = TINTA; g.beginPath(); g.arc(-14, -38, 5, 0, 7); g.arc(14, -38, 5, 0, 7); g.fill();
    g.beginPath(); g.arc(0, -30, 13, 0.2, Math.PI - 0.2); g.lineWidth = 5; g.stroke();
  } else {
    [["#c0405a", -44, 88], ["#3f8f8a", -38, 80], ["#e0b04a", -42, 82]].forEach(([color, izquierda, ancho], i) => {
      g.fillStyle = color as string; g.strokeStyle = TINTA; g.lineWidth = 5;
      g.fillRect(izquierda as number, -24 * (i + 1), ancho as number, 24); g.strokeRect(izquierda as number, -24 * (i + 1), ancho as number, 24);
      g.fillStyle = "#fff6e3"; g.fillRect((izquierda as number) + 12, -24 * (i + 1) + 9, (ancho as number) - 18, 6);
    });
  }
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
  if (lista(arte.fondo)) {
    const escala = Math.max(ancho / arte.fondo.naturalWidth, alto / arte.fondo.naturalHeight);
    const w = arte.fondo.naturalWidth * escala, h = arte.fondo.naturalHeight * escala;
    g.drawImage(arte.fondo, (ancho - w) / 2, (alto - h) / 2, w, h);
    g.fillStyle = "rgba(18,10,44,.35)"; g.fillRect(0, 0, ancho, alto);
  }
  pintarSuelo(g, escena, estado.vuelta);
  pintarBarras(g, escena, estado.vuelta);
  const detras = (cosa: Cosa) => Math.cos(cosa.falta) < 0;
  for (const cosa of estado.cosas) if (detras(cosa)) pintarCosa(g, escena, cosa, estado, arte, quieto);
  // La tarima del Conde.
  g.fillStyle = "#4a2f78"; g.strokeStyle = TINTA; g.lineWidth = 6;
  g.beginPath(); g.ellipse(x, y + 8, 120, 34, 0, 0, Math.PI); g.lineTo(x - 120, y - 40); g.lineTo(x + 120, y - 40); g.closePath(); g.fill(); g.stroke();
  elipse(g, x, y - 40, 120, 34, "#c9a4f0");
  const conde = arte.conde[completado(estado) ? CONDE.risa : pose];
  if (lista(conde)) {
    const altoConde = Math.min(330, (y - escena.techo) * 0.86), anchoConde = altoConde * conde.naturalWidth / conde.naturalHeight;
    g.drawImage(conde, x - anchoConde / 2, y - 32 - altoConde * 0.905, anchoConde, altoConde);
  }
  pintarTecho(g, escena);
  for (const cosa of estado.cosas) if (!detras(cosa)) pintarCosa(g, escena, cosa, estado, arte, quieto);
  pintarNoa(g, escena, estado, arte, quieto);
}
