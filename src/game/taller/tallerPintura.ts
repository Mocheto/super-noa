/**
 * Dibujo del Taller de las Pociones: la sala, sus calderos, Noa transformada, el Mago Puf y el mapa pequeño. Todo por
 * código y provisional, hasta que esté el arte del mundo; solo Noa, las manzanas y las pegatinas usan láminas.
 */
import { ESCONDITES, type EstadoMago, type Escondite } from "./magoPuf.ts";
import { ALTO_BASE, repisasPuestas, SUELO, totalLuces, type EstadoSala, type Forma, type FormaCaldero, type SalaTaller } from "./taller.ts";
import type { Rect } from "../comun/types";

export type ArteTaller = { hoja: HTMLImageElement; salto: HTMLImageElement; abeja: HTMLImageElement; objetos: HTMLImageElement; pegatinas?: HTMLImageElement; columna: number };
/** Lo que se ve del taller, en unidades de la sala. */
export type Vista = { ancho: number; alto: number; /** Desde qué escala se juega con la sala entera a la vista, sin que la cámara siga a Noa. */ entera: number };
export type CamaraTaller = { zoom: number; x: number; y: number; t: number };
export type Chispa = { x: number; y: number; angulo: number; vida: number };

const TINTA = "#2f1d33", MORADO = "#8d6cb8", MADERA = "#c58b52", HIELO = "#bff0ff", BORDE_HIELO = "#4a9fd0", VERDE = "#7bd88f";
const COLOR: Record<FormaCaldero, string> = { raton: "#c9b8ff", abeja: "#ffd23d", pinguina: "#6fd0ff", dragona: "#ff7a5c" };
type Lienzo = CanvasRenderingContext2D;

/** En apaisado se ven 540 de alto; en vertical, 720 de ancho y todo el alto que quepa. */
export function vistaPara(ancho: number, alto: number): Vista {
  const forma = Math.max(.5, ancho / Math.max(1, alto));
  const entera = ancho >= 600 ? .72 : .95;
  return forma >= 1.25 ? { ancho: 540 * forma, alto: 540, entera } : { ancho: 720, alto: 720 / forma, entera };
}

const zoomEntero = (sala: SalaTaller, vista: Vista) => Math.min(vista.ancho / sala.ancho, vista.alto / sala.alto, 1.25);
export const cabeEntera = (sala: SalaTaller, vista: Vista) => zoomEntero(sala, vista) >= vista.entera;
const zoomCerca = (sala: SalaTaller, vista: Vista) => cabeEntera(sala, vista) ? zoomEntero(sala, vista) : 1;

export function camaraDe(sala: SalaTaller, vista: Vista): CamaraTaller {
  return { zoom: zoomEntero(sala, vista), x: sala.ancho / 2, y: ALTO_BASE - sala.alto / 2, t: 0 };
}

/** Segundos que se enseña la sala entera al entrar, si Noa no se mueve antes. */
const SEGUNDOS_GENERAL = 2.4;
export const enGeneral = (camara: CamaraTaller) => camara.t < SEGUNDOS_GENERAL;

/** Avanza la cámara un paso: la sala entera al entrar y luego Noa. `fija`: siempre la sala entera (la torre del mago). */
export function moverCamara(camara: CamaraTaller, sala: SalaTaller, noa: EstadoSala, vista: Vista, { fija, moviendo, quieto, dt }: { fija: boolean; moviendo: boolean; quieto: boolean; dt: number }) {
  camara.t = moviendo ? SEGUNDOS_GENERAL : camara.t + dt;
  if (fija || enGeneral(camara)) { Object.assign(camara, { ...camaraDe(sala, vista), t: camara.t }); return; }
  const suave = (valor: number) => quieto ? 1 : valor;
  camara.zoom += (zoomCerca(sala, vista) - camara.zoom) * suave(.08);
  camara.x += (noa.x + noa.width / 2 - camara.x) * suave(.12);
  camara.y += (noa.y - 10 - camara.y) * suave(.12);
}

/** Suelo que se ve por debajo de una sala más baja que la vista. */
const SUELO_DE_MAS = 40;
/** Centro que se pinta: sin salirse de la sala, o centrado si la sala cabe (y pegado al suelo, si sobra alto). */
function centro(camara: CamaraTaller, sala: SalaTaller, vista: Vista) {
  const eje = (valor: number, desde: number, hasta: number, medio: number) => hasta - desde <= medio * 2 ? (desde + hasta) / 2 : Math.max(desde + medio, Math.min(hasta - medio, valor));
  const medioAlto = vista.alto / 2 / camara.zoom, sobra = medioAlto * 2 - sala.alto;
  return { x: eje(camara.x, 0, sala.ancho, vista.ancho / 2 / camara.zoom), y: sobra > 0 ? ALTO_BASE + Math.min(sobra / 2, SUELO_DE_MAS) - medioAlto : eje(camara.y, ALTO_BASE - sala.alto, ALTO_BASE, medioAlto) };
}

const caja = (c: Lienzo, x: number, y: number, w: number, h: number, relleno: string, borde = TINTA) => {
  c.fillStyle = relleno; c.fillRect(x, y, w, h);
  c.fillStyle = "rgba(255,255,255,.22)"; c.fillRect(x + 4, y + 4, w - 8, Math.min(5, h / 4));
  c.strokeStyle = borde; c.lineWidth = 4; c.strokeRect(x + 2, y + 2, w - 4, h - 4);
};
const ovalo = (c: Lienzo, x: number, y: number, rx: number, ry: number, relleno: string, borde: string | null = TINTA, grosor = 3) => {
  c.fillStyle = relleno; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill();
  if (borde) { c.strokeStyle = borde; c.lineWidth = grosor; c.stroke(); }
};
const figura = (c: Lienzo, relleno: string, puntos: readonly (readonly [number, number])[], borde: string | null = TINTA) => {
  c.beginPath(); puntos.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath();
  c.fillStyle = relleno; c.fill();
  if (borde) { c.strokeStyle = borde; c.lineWidth = 3; c.lineJoin = "round"; c.stroke(); }
};
const estrella = (c: Lienzo, x: number, y: number, r: number, relleno = "#ffd76a") =>
  figura(c, relleno, Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q] as const; }));
const lista = (imagen?: HTMLImageElement) => Boolean(imagen?.complete && imagen.naturalWidth);

function llama(c: Lienzo, x: number, y: number, r: number, t: number) {
  const baila = Math.sin(t * 14) * r * .12;
  for (const [escala, color] of [[1, "#ff7a3c"], [.6, "#ffd23d"]] as const) {
    const q = r * escala, base = y + r * .7;
    c.fillStyle = color; c.beginPath(); c.moveTo(x + baila, base - q * 2.1);
    c.bezierCurveTo(x + q * 1.3, base - q, x + q, base, x, base); c.bezierCurveTo(x - q, base, x - q * 1.3, base - q, x + baila, base - q * 2.1); c.fill();
    if (escala === 1) { c.strokeStyle = TINTA; c.lineWidth = 2.5; c.stroke(); }
  }
}

/** La cara del animal, para los calderos, los medallones y el mapa pequeño. */
export function dibujarCara(c: Lienzo, forma: FormaCaldero, x: number, y: number, r: number) {
  c.save(); c.translate(x, y); c.scale(r / 20, r / 20);
  const ojos = (separa: number, alto: number) => { for (const lado of [-1, 1]) ovalo(c, lado * separa, alto, 2.6, 3.4, "#2b1b30", null); };
  if (forma === "raton") {
    for (const lado of [-1, 1]) { ovalo(c, lado * 15, -13, 10, 10, "#c9b8ff"); ovalo(c, lado * 15, -13, 5, 5, "#ffb7d5", null); }
    ovalo(c, 0, 2, 17, 15, "#c9b8ff"); ojos(6, 0); ovalo(c, 0, 8, 3, 2.4, "#ff7fae", null);
  } else if (forma === "abeja") {
    for (const lado of [-1, 1]) { c.strokeStyle = TINTA; c.lineWidth = 3; c.beginPath(); c.moveTo(lado * 6, -14); c.lineTo(lado * 11, -24); c.stroke(); ovalo(c, lado * 11, -25, 3.5, 3.5, "#ffd23d", TINTA, 2); }
    ovalo(c, 0, 0, 17, 16, "#ffd23d"); c.fillStyle = "#4b341f"; c.fillRect(-15, 6, 30, 5); ojos(6, -3);
  } else if (forma === "pinguina") {
    ovalo(c, 0, 0, 17, 18, "#30405f"); ovalo(c, 0, 4, 12, 12, "#fff", null); ojos(5, 0); figura(c, "#ff9d2e", [[-5, 5], [5, 5], [0, 12]]);
  } else {
    for (const lado of [-1, 1]) figura(c, "#ffd76a", [[lado * 5, -13], [lado * 10, -27], [lado * 15, -10]]);
    ovalo(c, 0, 0, 17, 16, "#e8503a"); ovalo(c, 0, 8, 10, 6, "#ff9b7d", null); ojos(6, -3); ovalo(c, -4, 7, 1.4, 1.8, "#8d2417", null); ovalo(c, 4, 7, 1.4, 1.8, "#8d2417", null);
  }
  c.restore();
}

function fondo(c: Lienzo, vista: Vista, camara: { x: number; y: number }) {
  const cielo = c.createLinearGradient(0, 0, 0, vista.alto);
  cielo.addColorStop(0, "#4a3978"); cielo.addColorStop(1, "#8b5a94");
  c.fillStyle = cielo; c.fillRect(0, 0, vista.ancho, vista.alto);
  // Estanterías con frascos, que se mueven más despacio que la sala.
  const paso = 112, dy = ((-camara.y * .3) % paso + paso) % paso, dx = -camara.x * .3;
  for (let fila = -1; fila * paso + dy < vista.alto + paso; fila++) {
    const y = fila * paso + dy, numero = Math.round((y + camara.y * .3) / paso);
    c.fillStyle = "#3a2b60"; c.fillRect(0, y, vista.ancho, 10);
    for (let x = ((dx % 70) + 70) % 70 - 70; x < vista.ancho; x += 70) {
      const k = Math.round((x - dx) / 70);
      c.fillStyle = `hsla(${((k * 67 + numero * 40) % 360 + 360) % 360} 60% 70% / .26)`;
      c.beginPath(); c.roundRect(x + 20, y - 40, 26, 40, 9); c.fill(); c.fillRect(x + 28, y - 50, 10, 12);
    }
  }
}

function dibujarCaldero(c: Lienzo, { x, y, forma }: { x: number; y: number; forma: FormaCaldero }, t: number, llamaAtencion: boolean, quieto: boolean) {
  const sube = quieto ? 0 : Math.sin(t * 4) * 5;
  ovalo(c, x, y - 17, 34, 22, "#4b4157"); ovalo(c, x, y - 34, 30, 9, COLOR[forma]);
  for (let n = 0; n < 3; n++) { const p = quieto ? n / 3 : (t * .6 + n / 3) % 1; c.globalAlpha = 1 - p; ovalo(c, x - 14 + n * 14, y - 40 - p * 38, 5, 5, COLOR[forma], TINTA, 2); }
  c.globalAlpha = 1;
  dibujarCara(c, forma, x, y - 94 + sube, llamaAtencion ? 27 : 20);
  if (llamaAtencion) { const f = y - 146 + sube * 2; figura(c, "#ffd76a", [[x - 9, f - 22], [x + 9, f - 22], [x + 9, f - 6], [x + 18, f - 6], [x, f + 14], [x - 18, f - 6], [x - 9, f - 6]]); }
}

function dibujarNoa(c: Lienzo, s: EstadoSala, arte: ArteTaller, t: number) {
  c.save(); c.translate(s.x + s.width / 2, s.y + s.height); c.scale(s.mira, 1);
  const anda = Math.abs(s.vx) > 25, columna = anda ? Math.floor(t * 9) % 4 : 0;
  const noa = (escala: number) => {
    if (!s.pisa && lista(arte.salto)) { c.drawImage(arte.salto, -72 * escala, -103 * escala, 145 * escala, 125 * escala); return; }
    if (!lista(arte.hoja)) return;
    const w = arte.hoja.naturalWidth / 4, k = arte.hoja.naturalHeight / 1330;
    c.drawImage(arte.hoja, columna * w + 14 * k, (anda ? 360 : 0) * k, w - 28 * k, (anda ? 300 : 342) * k, -50 * escala, -110 * escala, 100 * escala, 112 * escala);
  };
  if (s.forma === "raton") {
    for (const x of [-8, 9]) ovalo(c, x, -47, 9, 9, "#c9b8ff");
    c.strokeStyle = "#c9b8ff"; c.lineWidth = 4; c.beginPath(); c.moveTo(-9, -8); c.quadraticCurveTo(-30, -2, -32, -20); c.stroke();
    noa(.45);
  } else if (s.forma === "abeja") {
    const aletea = Math.sin(t * (s.pisa ? 6 : 45)) * 4;
    ovalo(c, -26, -58, 16, 9 + aletea, "#e8f8ffcc"); ovalo(c, -24, -40, 13, 7 + aletea, "#e8f8ffcc");
    if (lista(arte.abeja)) { const w = arte.abeja.naturalWidth / 4; c.drawImage(arte.abeja, (s.pisa ? 0 : 3) * w, 0, w, arte.abeja.naturalHeight, -48, -106, 96, 108); }
    if (s.polen) ovalo(c, 24, -96, 9, 9, "#ffd23d");
  } else if (s.forma === "pinguina") {
    if (s.desliza) { c.translate(0, -17); c.rotate(Math.PI / 2); c.translate(0, 27); }
    ovalo(c, -8, 0, 8, 4, "#ff9d2e"); ovalo(c, 9, 0, 8, 4, "#ff9d2e"); ovalo(c, 0, -29, 21, 29, "#30405f"); ovalo(c, 3, -24, 14, 21, "#fff");
    ovalo(c, 5, -44, 3, 4, "#222", null); figura(c, "#ff9d2e", [[12, -42], [27, -38], [12, -34]]); ovalo(c, -10, -54, 6, 6, "#ff4c5b");
  } else {
    if (s.forma === "dragona") { figura(c, "#e8503a", [[-14, -50], [-56, -82], [-46, -38]]); figura(c, "#e8503a", [[-10, -20], [-52, -6], [-14, -8]]); }
    noa(1);
    if (s.forma === "dragona") for (const x of [-16, 12]) figura(c, "#ffd76a", [[x - 6, -100], [x, -122], [x + 7, -101]]);
  }
  c.restore();
}

function dibujarPuerta(c: Lienzo, sala: SalaTaller, s: EstadoSala, t: number) {
  if (!sala.puerta) return;
  const { x, y } = sala.puerta, total = totalLuces(sala);
  caja(c, x - 32, y - 96, 64, 96, s.abierta ? "#5a3b22" : "#e0a04e");
  if (s.abierta) estrella(c, x, y - 48 + Math.sin(t * 5) * 4, 20);
  else { c.strokeStyle = TINTA; c.lineWidth = 6; c.beginPath(); c.arc(x, y - 52, 10, Math.PI, 0); c.stroke(); caja(c, x - 15, y - 52, 30, 24, "#ffd76a"); }
  for (let n = 0; n < total; n++) ovalo(c, x + (n - (total - 1) / 2) * 24, y - 114, 10, 10, n < s.luces.length ? "#7bff9a" : "#4d4350");
}

/** El Mago Puf, provisional: sombrero de estrellas, barba y capa. `y` son sus pies. */
function dibujarMago(c: Lienzo, x: number, y: number, talla: number, alfa: number) {
  c.save(); c.globalAlpha = alfa; c.translate(x, y); c.scale(talla / 60, talla / 60);
  figura(c, "#5b48b8", [[-20, 0], [-11, -28], [11, -28], [20, 0]]);
  ovalo(c, 0, -32, 13, 12, "#ffd9b8"); figura(c, "#fff", [[-13, -30], [13, -30], [6, -14], [0, -6], [-6, -14]]);
  for (const lado of [-1, 1]) ovalo(c, lado * 5, -35, 2.2, 3, "#2b1b30", null);
  ovalo(c, 0, -31, 3, 2.4, "#ff9d8a", null);
  figura(c, "#5b48b8", [[-22, -41], [22, -41], [10, -47], [5, -74], [-9, -47]]); estrella(c, 1, -54, 5);
  c.restore();
}

function dibujarEscondite(c: Lienzo, sitio: Escondite, t: number, humo: boolean, quieto: boolean) {
  const { x, y } = ESCONDITES[sitio], chico = sitio === "agujero", bota = quieto ? 0 : Math.abs(Math.sin(t * 5)) * (chico ? 2 : 7);
  const alfa = humo ? .42 : 1, talla = chico ? 22 : 46;
  if (sitio === "burbuja") {
    const flota = quieto ? 0 : Math.sin(t * 2) * 5;
    c.globalAlpha = alfa; ovalo(c, x, y + flota, 46, 46, "#bfe9ff55", "#fff"); dibujarMago(c, x, y + 24 + flota, 40, alfa);
  } else dibujarMago(c, x, y - bota, talla, alfa);
  c.globalAlpha = 1;
  // El de verdad canturrea; el doble de humo, no.
  if (humo) return;
  const nx = x + talla * .7, ny = y - talla * (sitio === "burbuja" ? 1 : 1.3) - bota;
  c.strokeStyle = "#fff6e3"; c.lineWidth = 3; c.beginPath(); c.moveTo(nx + 4, ny); c.lineTo(nx + 4, ny - 15); c.lineTo(nx + 12, ny - 12); c.stroke(); ovalo(c, nx, ny, 5, 4, "#fff6e3", null);
}

function mapaPequeno(c: Lienzo, sala: SalaTaller, s: EstadoSala, vista: Vista, margen: number) {
  const e = Math.min(190 / sala.ancho, 130 / sala.alto), X = vista.ancho - 10 - sala.ancho * e, arriba = ALTO_BASE - sala.alto;
  const px = (x: number) => X + x * e, py = (y: number) => margen + (y - arriba) * e;
  const cuadro = (r: { x: number; y: number; width: number; height: number }, color: string, alto = r.height) => {
    const y = Math.max(r.y, arriba); c.fillStyle = color; c.fillRect(px(r.x), py(y), r.width * e, Math.min(alto - (y - r.y), ALTO_BASE - y) * e);
  };
  const punto = (x: number, y: number, color: string, r = 4) => ovalo(c, px(x), py(y), r, r, color, null);
  c.fillStyle = "#1b1433dd"; c.beginPath(); c.roundRect(X - 6, margen - 6, sala.ancho * e + 12, sala.alto * e + 12, 8); c.fill();
  sala.solidos.forEach((r) => cuadro(r, MORADO)); repisasPuestas(sala, s).forEach((r) => cuadro(r, MADERA, 24));
  sala.muros.forEach((r, i) => { if (s.muros[i]) cuadro(r, HIELO); });
  s.calderos.forEach(({ x, y, forma }) => punto(x, y - 30, COLOR[forma]));
  const falta = (luz: string, x: number, y: number) => punto(x, y, s.luces.includes(luz) ? "#7bff9a" : "#fff", 3);
  sala.botones.forEach(({ x, y }, i) => falta(`b${i}`, x, y - 15)); sala.antorchas.forEach(({ x, y }, i) => falta(`a${i}`, x, y));
  sala.flores.forEach(({ x, y }, i) => falta(`f${i}`, x, y - 40)); sala.hielos.forEach(({ x }, i) => falta(`h${i}`, x, 430));
  if (sala.puerta) { c.fillStyle = "#e0a04e"; c.fillRect(px(sala.puerta.x) - 5, py(sala.puerta.y) - 13, 10, 13); }
  ovalo(c, px(s.x + s.width / 2), py(s.y + s.height / 2), 6, 6, "#e0483e", "#fff", 2);
}

const tapada = (forma: Forma, sala: SalaTaller, s: EstadoSala, x: number) => forma === "dragona" && sala.muros.some((muro, i) => !s.muros[i] && muro.x <= x && x <= muro.x + muro.width);

export type Escena = {
  sala: SalaTaller; noa: EstadoSala; camara: CamaraTaller; vista: Vista; arte: ArteTaller; chispas: readonly Chispa[]; quieto: boolean;
  /** Hueco de arriba para el HUD, en unidades de la vista. */
  margen: number;
  mago?: EstadoMago;
};

export function pintarTaller(c: Lienzo, { sala, noa: s, camara, vista, arte, chispas, quieto, margen, mago }: Escena) {
  const { t } = s, hecha = (luz: string) => s.luces.includes(luz), medio = centro(camara, sala, vista), arriba = ALTO_BASE - sala.alto;
  fondo(c, vista, medio);
  c.save();
  c.translate(vista.ancho / 2, vista.alto / 2); c.scale(camara.zoom, camara.zoom); c.translate(-medio.x, -medio.y);
  // Lo de fuera de la sala, más oscuro.
  c.fillStyle = "rgba(27,20,51,.72)";
  c.fillRect(-2000, arriba - 2000, 2000, sala.alto + 4000); c.fillRect(sala.ancho, arriba - 2000, 2000, sala.alto + 4000);
  for (const repisa of sala.repisas) {
    const puesta = !repisa.con || hecha(repisa.con);
    c.save();
    if (!puesta) { c.globalAlpha = .3; c.setLineDash([12, 8]); }
    caja(c, repisa.x, repisa.y, repisa.width, repisa.height, repisa.con ? VERDE : MADERA);
    c.restore();
  }
  // Las paredes que llegan al techo siguen hacia arriba mientras se vea.
  const alTecho = (r: Rect): Rect => r.y <= -200 && sala.alto === ALTO_BASE ? { ...r, y: r.y - 1500, height: r.height + 1500 } : r;
  for (const r of sala.solidos.map(alTecho)) caja(c, r.x, r.y, r.width, r.height, r.y === SUELO ? MADERA : MORADO);
  sala.botones.forEach(({ x, y }, i) => caja(c, x - 24, y - (hecha(`b${i}`) ? 3 : 10), 48, 12, hecha(`b${i}`) ? VERDE : "#ff8fc0"));
  s.hielos.forEach((hielo) => { caja(c, hielo.placa, SUELO - 5, 70, 9, hielo.listo ? VERDE : "#6fd0ff"); caja(c, hielo.x, hielo.y, hielo.width, hielo.height, HIELO, BORDE_HIELO); });
  if (!s.polen) for (const { x, y } of sala.polenes) { ovalo(c, x, y + Math.sin(t * 3) * 6, 17, 17, "#ffd23d"); estrella(c, x + 18, y - 18, 9, "#fff6c9"); }
  sala.flores.forEach(({ x, y }, i) => {
    const abierta = hecha(`f${i}`);
    c.strokeStyle = "#3f9d57"; c.lineWidth = 8; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 70); c.stroke();
    if (abierta) for (let a = 0; a < 6; a++) ovalo(c, x + Math.cos(a * 1.047) * 25, y - 82 + Math.sin(a * 1.047) * 25, 15, 15, "#ff8fc0");
    ovalo(c, x, y - 82, 16, abierta ? 16 : 24, abierta ? "#ffd23d" : "#c86a9a");
  });
  sala.muros.forEach((muro, i) => {
    if (!s.muros[i]) return;
    const { y, height } = alTecho(muro);
    c.globalAlpha = s.muros[i] === 2 ? .92 : .6; caja(c, muro.x, y, muro.width, height, HIELO, BORDE_HIELO); c.globalAlpha = 1;
  });
  sala.antorchas.forEach(({ x, y }, i) => {
    // Con el suelo cerca, el palo llega hasta él.
    caja(c, x - 9, y + 16, 18, y > 200 ? SUELO - y - 16 : 46, "#7a4a30");
    if (hecha(`a${i}`)) llama(c, x, y, 22, quieto ? 0 : t); else ovalo(c, x, y + 6, 20, 13, "#4d4350");
  });
  dibujarPuerta(c, sala, s, quieto ? 0 : t);
  if (mago) { if (mago.humo) dibujarEscondite(c, mago.humo, t, true, quieto); dibujarEscondite(c, mago.sitio, t, false, quieto); }
  for (const caldero of s.calderos) dibujarCaldero(c, caldero, t, s.forma === "noa" && t > 8, quieto);
  for (const { x, y, forma } of sala.carteles) if (!tapada(forma, sala, s, x)) { ovalo(c, x, y, 24, 24, "#fff6e3"); dibujarCara(c, forma, x, y + 2, 14); }
  for (const item of sala.items) {
    if (s.recogidos.includes(item.id)) continue;
    const y = item.y + (quieto ? 0 : Math.sin(t * 3 + item.x) * 4), hoja = item.kind === "sticker" && lista(arte.pegatinas) ? arte.pegatinas! : arte.objetos;
    if (!lista(hoja)) continue;
    if (hoja === arte.pegatinas) { const w = hoja.naturalWidth / 3; c.drawImage(hoja, arte.columna * w, 0, w, hoja.naturalHeight, item.x - 26, y - 26, 52, 52); }
    else { const w = hoja.naturalWidth / 4; c.drawImage(hoja, (item.kind === "apple" ? 0 : 2) * w + 4, 4, w - 8, hoja.naturalHeight / 2 - 8, item.x - 23, y - 23, 46, 46); }
  }
  for (const fuego of s.llamas) llama(c, fuego.x, fuego.y, 15, t);
  dibujarNoa(c, s, arte, t);
  for (const chispa of chispas) { c.globalAlpha = Math.max(0, chispa.vida); estrella(c, chispa.x, chispa.y, 9); }
  c.restore();
  c.globalAlpha = 1;
  if (!mago && !enGeneral(camara) && !cabeEntera(sala, vista)) mapaPequeno(c, sala, s, vista, margen);
}

export const chispasEn = (s: EstadoSala): Chispa[] => Array.from({ length: 12 }, (_, i) => ({ x: s.x + s.width / 2, y: s.y + s.height / 2, angulo: i * Math.PI / 6, vida: 1 }));
export const moverChispas = (chispas: readonly Chispa[], dt: number) => chispas
  .map((chispa) => ({ ...chispa, x: chispa.x + Math.cos(chispa.angulo) * 180 * dt, y: chispa.y + Math.sin(chispa.angulo) * 180 * dt, vida: chispa.vida - 1.5 * dt })).filter((chispa) => chispa.vida > 0);
