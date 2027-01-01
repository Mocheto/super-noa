/**
 * La escena de «El suelo es lava», vista desde arriba. En vertical el fondo de la sala queda arriba; en apaisado la sala se
 * tumba y queda a la derecha. Las losas van por código: cada estado se distingue también por su forma (la roca es gris y con
 * remaches; la tierra, alta; la que avisa tiembla y se agrieta; la lava, hundida), no solo por el color.
 */
import { drawGuindilla } from "../partida/globosRendering.ts";
import { pintarForma, POSES_FORMA } from "../taller/tallerArte.ts";
import { AVISO, azulesDe, columnas, dondeNoa, idGuindilla, losaEn, type Direccion, type EstadoSuelo, type Losa, type SalaSuelo } from "./suelo.ts";

type C = CanvasRenderingContext2D;
export type ArteSuelo = { noa: HTMLImageElement; fondo: HTMLImageElement };
/** Lo que se ve de la sala en el lienzo: `lado` es lo que mide una losa. */
export type Vista = { ancho: number; alto: number; tumbada: boolean; lado: number; x: number; y: number };
const TINTA = "#2f1d33", LOSA = 100;

export function vistaSuelo(sala: SalaSuelo, ancho: number, alto: number): Vista {
  const tumbada = ancho > alto, c = columnas(sala), f = sala.filas.length, w = tumbada ? f : c, h = tumbada ? c : f;
  // Arriba hace falta sitio para la cabeza de Noa en la primera fila.
  const lado = Math.min((ancho - 12) / w, (alto - 8) / (h + .45));
  // Apaisada se corre a la derecha: la cruz de flechas va encima, a la izquierda.
  return { ancho, alto, tumbada, lado, x: (ancho - w * lado) / 2 * (tumbada ? 1.32 : 1), y: (alto - (h + .45) * lado) / 2 + .4 * lado };
}
/** Centro de una losa (o de un punto entre losas) en el lienzo. */
export function enPantalla(sala: SalaSuelo, { tumbada, lado, x, y }: Vista, columna: number, fila: number) {
  const [a, b] = tumbada ? [sala.filas.length - 1 - fila, columna] : [columna, fila];
  return { x: x + (a + .5) * lado, y: y + (b + .5) * lado };
}
const TUMBAR: Record<Direccion, Direccion> = { derecha: "arriba", izquierda: "abajo", arriba: "izquierda", abajo: "derecha" };
/** De lo que se pulsa en la pantalla a la dirección en la sala. */
export const enLaSala = (vista: Pick<Vista, "tumbada">, hacia: Direccion): Direccion => vista.tumbada ? TUMBAR[hacia] : hacia;
/** Hacia dónde va Noa si el dedo está en ese punto del lienzo: por el lado que más falta; `null` si ya está ahí. */
export function haciaElDedo(sala: SalaSuelo, vista: Vista, s: EstadoSuelo, x: number, y: number): Direccion | null {
  const ancho = columnas(sala), noa = enPantalla(sala, vista, s.en % ancho, Math.floor(s.en / ancho)), dx = x - noa.x, dy = y - noa.y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < vista.lado * .5) return null;
  return enLaSala(vista, Math.abs(dx) > Math.abs(dy) ? dx > 0 ? "derecha" : "izquierda" : dy > 0 ? "abajo" : "arriba");
}

const azar = (n: number) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const caja = (c: C, x: number, y: number, w: number, h: number, r: number) => { c.beginPath(); c.roundRect(x, y, w, h, r); };

function pintarLava(c: C, i: number, t: number, quieto: boolean) {
  // Sin borde: las losas de lava vecinas se juntan en un charco.
  c.fillStyle = "#e5482d"; c.fillRect(-1, -1, LOSA + 2, LOSA + 2);
  const late = quieto ? .5 : (Math.sin(t * 2 + i * 1.7) + 1) / 2;
  c.fillStyle = "#ff8a2e";
  for (let k = 0; k < 3; k++) { const x = 18 + azar(i * 3 + k) * 62, y = 18 + azar(i * 5 + k) * 62, r = 13 + 7 * azar(i + k * 9) + late * 4; c.beginPath(); c.ellipse(x, y, r * 1.35, r, 0, 0, 7); c.fill(); }
  c.fillStyle = "#ffd23d";
  for (let k = 0; k < 2; k++) {
    const vida = quieto ? .5 : (t * .6 + azar(i * 7 + k)) % 1, x = 20 + azar(i * 11 + k) * 60, y = 24 + azar(i * 13 + k) * 56;
    c.beginPath(); c.arc(x, y, 3 + vida * 8, 0, 7);
    if (vida < .8) c.fill(); else { c.strokeStyle = "#ffd23d"; c.lineWidth = 3; c.stroke(); }
  }
}

function grietas(c: C, i: number, color: string, grosor: number) {
  c.strokeStyle = color; c.lineWidth = grosor; c.lineCap = "round"; c.lineJoin = "round";
  const g = azar(i) * 14;
  c.beginPath(); c.moveTo(12, 30 + g); c.lineTo(38, 44); c.lineTo(50, 30 + g / 2); c.lineTo(86, 42 + g); c.moveTo(38, 44); c.lineTo(46, 66); c.lineTo(30, 82); c.moveTo(46, 66); c.lineTo(78, 76 - g / 2); c.stroke();
}

/** Un bloque con canto: cara de arriba y lado, `alto` por encima de la lava. */
function bloque(c: C, cara: string, canto: string, luz: string, alto: number, radio: number) {
  c.lineWidth = 5; c.strokeStyle = TINTA;
  caja(c, 4, 6 - alto / 2, LOSA - 8, LOSA - 8 + alto / 2, radio); c.fillStyle = canto; c.fill(); c.stroke();
  caja(c, 4, 4 - alto / 2, LOSA - 8, LOSA - 10 - alto / 2, radio); c.fillStyle = cara; c.fill(); c.stroke();
  c.fillStyle = luz; caja(c, 12, 9 - alto / 2, LOSA - 24, 7, 3); c.fill();
}

function pintarLosa(c: C, losa: Losa, i: number, t: number, falta: number, quieto: boolean) {
  if (losa === "lava") { pintarLava(c, i, t, quieto); return; }
  if (losa === "cuaja") {
    // Trozos de costra: la tierra está a punto de volver.
    pintarLava(c, i, t, quieto);
    c.fillStyle = "#8c3424";
    for (const [x, y, r] of [[28, 30, 9], [66, 26, 7], [72, 64, 10], [34, 70, 8], [50, 48, 6]] as const) { c.beginPath(); c.ellipse(x, y, r * 1.2, r, 0, 0, 7); c.fill(); }
    return;
  }
  pintarLava(c, i, t, quieto);
  if (losa === "roca") {
    bloque(c, "#8f87a6", "#575070", "#b9b2cc", 16, 12);
    c.fillStyle = "#6c6485"; for (const [x, y] of [[20, 24], [80, 24], [20, 66], [80, 66]]) { c.beginPath(); c.arc(x, y - 4, 5, 0, 7); c.fill(); }
    return;
  }
  if (losa === "ceniza") {
    bloque(c, "#d6cdd8", "#9c90a3", "#eee8ef", 12, 22);
    c.fillStyle = "#bdb1c2"; for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(24 + k % 2 * 44 + azar(i + k) * 10, 30 + (k > 1 ? 34 : 0) + azar(i * 3 + k) * 8, 14, 9, 0, 0, 7); c.fill(); }
    return;
  }
  if (losa === "avisa") {
    // Cada vez más hundida, y a parpadeos.
    const parte = 1 - falta / AVISO, brilla = quieto || Math.floor(parte * parte * 9) % 2 === 0, tiembla = quieto ? 0 : Math.sin(t * 50 + i) * 2.4;
    c.translate(tiembla, 0);
    bloque(c, brilla ? "#f0a04a" : "#b5643a", "#8c2f22", "#ffcf7a", 12 * (1 - parte), 16);
    grietas(c, i, "#8c1f16", 9); grietas(c, i, "#ffdf57", 5);
    c.translate(-tiembla, 0);
    return;
  }
  bloque(c, "#b97a4b", "#70402c", "#dba26c", 14, 16);
  c.fillStyle = "#9a5f39"; for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(20 + azar(i * 3 + k) * 60, 24 + azar(i * 7 + k) * 48, 6, 4, 0, 0, 7); c.fill(); }
}

/** La azul: un cristal con halo sobre su losa. Apagada, deja una estrella. */
function pintarAzul(c: C, hecha: boolean, t: number, quieto: boolean) {
  if (hecha) {
    c.fillStyle = "#ffe98a"; c.strokeStyle = TINTA; c.lineWidth = 4; c.lineJoin = "round"; c.beginPath();
    for (let p = 0; p < 10; p++) { const a = p * Math.PI / 5 - Math.PI / 2, r = p % 2 ? 10 : 21; c.lineTo(50 + Math.cos(a) * r, 46 + Math.sin(a) * r); }
    c.closePath(); c.fill(); c.stroke();
    return;
  }
  const late = quieto ? .5 : (Math.sin(t * 4) + 1) / 2;
  caja(c, 8, 1, LOSA - 16, LOSA - 20, 14); c.fillStyle = "#2f9df0"; c.fill(); c.lineWidth = 7; c.strokeStyle = late > .5 ? "#d9f6ff" : "#8fdcff"; c.stroke();
  c.lineWidth = 3; c.strokeStyle = TINTA; caja(c, 4, -3, LOSA - 8, LOSA - 12, 17); c.stroke();
  const y = 41 - late * 4, punta = (puntos: number[][], color: string) => { c.beginPath(); for (const [dx, dy] of puntos) c.lineTo(50 + dx, y + dy); c.closePath(); c.fillStyle = color; c.fill(); };
  punta([[-24, -8], [-12, -24], [12, -24], [24, -8], [0, 27]], "#c9f3ff"); c.lineJoin = "round"; c.lineWidth = 5; c.strokeStyle = TINTA; c.stroke();
  punta([[-24, -8], [24, -8], [0, 27]], "#6fd6ff"); punta([[-9, -8], [9, -8], [0, 27]], "#effcff");
}

export function pintarSuelo(c: C, sala: SalaSuelo, s: EstadoSuelo, vista: Vista, arte: ArteSuelo, ayuda: Direccion | null, quieto: boolean) {
  const { ancho, alto, lado, tumbada } = vista, ancho7 = columnas(sala), total = sala.filas.length * ancho7, escala = lado / LOSA;
  c.fillStyle = "#4a1f33"; c.fillRect(0, 0, ancho, alto);
  if (arte.fondo.complete && arte.fondo.naturalWidth) {
    const e = Math.max(ancho / arte.fondo.naturalWidth, alto / arte.fondo.naturalHeight), w = arte.fondo.naturalWidth * e, h = arte.fondo.naturalHeight * e;
    c.drawImage(arte.fondo, (ancho - w) / 2, (alto - h) / 2, w, h);
    c.fillStyle = "rgba(47, 20, 45, .6)"; c.fillRect(0, 0, ancho, alto);
  }
  const noa = dondeNoa(sala, s), azules = new Set(azulesDe(sala)), desde = s.despejado;
  const sitio = (i: number) => { const p = enPantalla(sala, vista, i % ancho7, Math.floor(i / ancho7)); return { x: p.x - lado / 2, y: p.y - lado / 2 }; };
  // El marco de roca alrededor del suelo.
  const w = (tumbada ? sala.filas.length : ancho7) * lado, h = (tumbada ? ancho7 : sala.filas.length) * lado;
  c.fillStyle = TINTA; caja(c, vista.x - 6, vista.y - 6, w + 12, h + 12, 10); c.fill();
  c.save(); caja(c, vista.x - 2, vista.y - 14 * escala, w + 4, h + 14 * escala + 2, 4); c.clip();
  const orden = Array.from({ length: total }, (_, i) => i).sort((a, b) => sitio(a).y - sitio(b).y);
  for (const i of orden) {
    const { x, y } = sitio(i);
    let { losa } = losaEn(sala, s, i);
    // Al despejarse, el suelo se enfría en círculo desde Noa.
    if (desde !== null && losa !== "roca") {
      const lejos = Math.hypot(i % ancho7 - s.en % ancho7, Math.floor(i / ancho7) - Math.floor(s.en / ancho7));
      if (quieto || s.t - desde > lejos * .09) losa = "tierra";
    }
    c.save(); c.translate(x, y); c.scale(escala, escala);
    let falta = 0;
    if (losa === "avisa") { const hunde = s.hunde[i]; falta = hunde !== undefined && hunde > s.t ? hunde - s.t : sala.turno! - s.t % sala.turno!; }
    pintarLosa(c, losa, i, s.t, falta, quieto);
    // La azul se ve también sobre la lava, más apagada: se sabe adónde ir cuando vuelva la tierra.
    if (azules.has(i)) {
      const hecha = s.azules.includes(i), mala = losa === "lava" || losa === "cuaja";
      if (!hecha || !mala) { c.globalAlpha = mala || losa === "avisa" ? .55 : 1; pintarAzul(c, hecha, s.t, quieto); c.globalAlpha = 1; }
    }
    c.restore();
  }
  c.restore();
  sala.guindillas.forEach(([columna, fila], n) => {
    if (s.recogidas.includes(idGuindilla(sala, n))) return;
    const p = enPantalla(sala, vista, columna, fila), e = escala * 1.25, sube = quieto ? 0 : Math.sin(s.t * 3 + n) * 4 * escala;
    c.fillStyle = "rgba(47, 29, 51, .35)"; c.beginPath(); c.ellipse(p.x, p.y + 14 * escala, 20 * escala, 8 * escala, 0, 0, 7); c.fill();
    c.save(); c.translate(p.x - 20 * e, p.y - 34 * e + sube); c.scale(e, e); drawGuindilla(c, 0, 0); c.restore();
  });
  // Noa, con los pies en su losa y la sombra en el suelo.
  const p = enPantalla(sala, vista, noa.columna, noa.fila), pies = p.y + 18 * escala, quema = s.vuelo?.como === "quema";
  c.fillStyle = "rgba(47, 29, 51, .4)"; c.beginPath(); c.ellipse(p.x, pies, (30 - noa.sube * 8) * escala, (11 - noa.sube * 3) * escala, 0, 0, 7); c.fill();
  c.save(); c.translate(p.x, pies - noa.sube * lado);
  if (quema && !quieto) { c.translate(0, -50 * escala); c.rotate((s.t - s.vuelo!.desde) * 8.4 * s.mira); c.translate(0, 50 * escala); }
  c.scale(s.mira * escala * 1.08, escala * 1.08);
  const fiesta = desde !== null, pose = s.vuelo ? s.vuelo.como === "salto" ? POSES_FORMA.correr[Math.floor(s.t * 10) % 4] : POSES_FORMA.salto : fiesta ? POSES_FORMA.salto : POSES_FORMA.quieta;
  if (fiesta && !quieto) c.translate(0, -Math.abs(Math.sin((s.t - desde) * 8)) * 22);
  pintarForma(c, arte.noa, "dragona", pose);
  c.restore();
  if (quema) {
    c.fillStyle = "#6a5a70";
    for (let k = 0; k < 4; k++) { const v = Math.max(0, s.t - s.vuelo!.desde - k * .09), q = dondeNoa(sala, { ...s, t: s.t - k * .09 }), pq = enPantalla(sala, vista, q.columna, q.fila); c.globalAlpha = Math.max(0, .6 - k * .13); c.beginPath(); c.arc(pq.x, pq.y - q.sube * lado - 30 * escala, (9 + k * 5) * escala * Math.min(1, v * 9), 0, 7); c.fill(); }
    c.globalAlpha = 1;
  }
  // La primera vez, una flecha sobre la losa a la que se puede ir.
  if (ayuda && !s.vuelo) {
    const [dx, dy] = { arriba: [0, -1], abajo: [0, 1], izquierda: [-1, 0], derecha: [1, 0] }[ayuda], va = quieto ? 0 : Math.sin(s.t * 6) * .08;
    c.save(); c.translate(p.x + dx * lado * (1.05 + va), p.y + dy * lado * (1.05 + va)); c.rotate(Math.atan2(dy, dx)); c.scale(escala, escala);
    c.beginPath(); for (const [a, b] of [[30, 0], [0, -28], [0, -11], [-26, -11], [-26, 11], [0, 11], [0, 28]]) c.lineTo(a, b); c.closePath();
    c.fillStyle = "#fff8e9"; c.strokeStyle = TINTA; c.lineWidth = 6; c.lineJoin = "round"; c.fill(); c.stroke(); c.restore();
  }
}
