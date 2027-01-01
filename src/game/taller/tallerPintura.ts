/**
 * Dibujo del Taller de las Pociones: la sala, sus calderos, Noa transformada, el Mago Puf y el mapa pequeño. Las láminas
 * se dibujan en `tallerArte.ts`; el fuego, las luces, las pompas y las chispas, por código.
 */
import { lista, pintarAntorcha, pintarBloque, pintarCara, pintarFondo, pintarForma, pintarHielo, pintarMago, pintarOlla, pintarPared, pintarPieza, pintarRepisa, pintarSuelo, POSES_FORMA, POSES_MAGO, type LaminasTaller } from "./tallerArte.ts";
import { ganado, sitioDe, type EstadoMago, type Escondite, type TipoEscondite, type TorreDelMago } from "./magoPuf.ts";
import { ALTO_BASE, pompasPuestas, repisaEn, repisasPuestas, SUELO, totalLuces, VIDA_LLAMA, type EstadoSala, type Forma, type FormaCaldero, type Repisa, type SalaTaller } from "./taller.ts";
import type { Rect } from "../comun/types";

export type ArteTaller = { hoja: HTMLImageElement; salto: HTMLImageElement; taller: LaminasTaller; objetos: HTMLImageElement; pegatinas?: HTMLImageElement; columna: number };
/** Lo que se ve del taller, en unidades de la sala. */
export type Vista = { ancho: number; alto: number; /** Desde qué escala se juega con la sala entera a la vista, sin que la cámara siga a Noa. */ entera: number };
export type CamaraTaller = { zoom: number; x: number; y: number; t: number };
export type Chispa = { x: number; y: number; angulo: number; vida: number };

const TINTA = "#2f1d33", MORADO = "#8d6cb8", MADERA = "#c58b52", HIELO = "#bff0ff", VERDE = "#7bd88f";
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

function llama(c: Lienzo, x: number, y: number, r: number, t: number) {
  const baila = Math.sin(t * 14) * r * .12;
  for (const [escala, color] of [[1, "#ff7a3c"], [.6, "#ffd23d"]] as const) {
    const q = r * escala, base = y + r * .7;
    c.fillStyle = color; c.beginPath(); c.moveTo(x + baila, base - q * 2.1);
    c.bezierCurveTo(x + q * 1.3, base - q, x + q, base, x, base); c.bezierCurveTo(x - q, base, x - q * 1.3, base - q, x + baila, base - q * 2.1); c.fill();
    if (escala === 1) { c.strokeStyle = TINTA; c.lineWidth = 2.5; c.stroke(); }
  }
}

function dibujarCaldero(c: Lienzo, laminas: LaminasTaller, { x, y, forma }: { x: number; y: number; forma: FormaCaldero }, t: number, llamaAtencion: boolean, quieto: boolean) {
  const sube = quieto ? 0 : Math.sin(t * 4) * 4;
  pintarOlla(c, laminas.calderos, forma, x, y);
  for (let n = 0; n < 3; n++) { const p = quieto ? n / 3 : (t * .6 + n / 3) % 1; c.globalAlpha = 1 - p; ovalo(c, x - 14 + n * 14, y - 58 - p * 30, 4.5, 4.5, COLOR[forma], TINTA, 2); }
  c.globalAlpha = 1;
  pintarCara(c, laminas.calderos, forma, x, y - 104 + sube, llamaAtencion ? 62 : 48);
  if (llamaAtencion) { const f = y - 158 + sube * 2; figura(c, "#ffd76a", [[x - 9, f - 22], [x + 9, f - 22], [x + 9, f - 6], [x + 18, f - 6], [x, f + 14], [x - 18, f - 6], [x - 9, f - 6]]); }
}

/** Una columna de pompas: apagada, solo se adivina; encendida, suben sin parar y arriba hacen espuma. */
function dibujarPompas(c: Lienzo, { x, y, width, height }: Rect, encendida: boolean, t: number) {
  const medio = x + width / 2, abajo = y + height;
  c.save();
  if (!encendida) c.globalAlpha = .25;
  const velo = c.createLinearGradient(x, 0, x + width, 0);
  velo.addColorStop(0, "#bfe9ff00"); velo.addColorStop(.5, "#bfe9ff66"); velo.addColorStop(1, "#bfe9ff00");
  c.fillStyle = velo; c.fillRect(x, y, width, height);
  const cuantas = Math.round(height / 34);
  for (let n = 0; n < cuantas; n++) {
    const sube = (n / cuantas + (encendida ? t * 150 / height : 0)) % 1, r = 6 + (n * 7) % 9, px = medio + Math.sin(n * 2.4 + sube * 9) * (width / 2 - r - 6), py = abajo - sube * height;
    ovalo(c, px, py, r, r, "#d9f4ff70", "#fff", 2); ovalo(c, px - r * .35, py - r * .35, r * .22, r * .22, "#fff", null);
  }
  if (encendida) for (let n = 0; n < 5; n++) ovalo(c, x + 10 + n * (width - 20) / 4, y + 8 + Math.sin(t * 4 + n * 1.7) * 3, 13, 11, "#eefaffd0", "#8fd3f2", 2);
  // La boca por la que salen.
  ovalo(c, medio, abajo - 3, width / 2 - 4, 9, encendida ? "#6fd0ff" : "#4d4350"); ovalo(c, medio, abajo - 5, width / 2 - 16, 4, encendida ? "#eefaff" : "#2f1d33", null);
  c.restore();
}

/** Una bandeja voladora: el camino, de puntos, y ella con sus dos alitas. Quieto el movimiento, sigue yendo y viniendo sin aletear. */
function dibujarBandeja(c: Lienzo, laminas: LaminasTaller, repisa: Repisa, aletea: boolean, t: number) {
  const { x, y, width } = repisaEn(repisa, t), desdeX = repisa.x + width / 2, desdeY = repisa.y + 10, largoX = repisa.va?.x ?? 0, largoY = repisa.va?.y ?? 0;
  const puntos = Math.round(Math.hypot(largoX, largoY) / 30);
  for (let n = 0; n <= puntos; n++) ovalo(c, desdeX + largoX * n / puntos, desdeY + largoY * n / puntos, n % puntos ? 3 : 7, n % puntos ? 3 : 7, "#fff6e3a0", null);
  for (const lado of [-1, 1]) {
    c.save(); c.translate(x + width / 2 + lado * (width / 2 - 6), y + 8); c.rotate(lado * (-.45 + (aletea ? Math.sin(t * 9) * .25 : 0)));
    ovalo(c, lado * 15, 0, 17, 8, "#fff6e3"); ovalo(c, lado * 12, 6, 11, 6, "#e9dcff"); c.restore();
  }
  pintarRepisa(c, laminas.terreno, { ...repisa, x, y }, true);
}

/** Segundos que Noa sigue soplando después de echar una llama. */
const SOPLA = .28;
function poseDe(sala: SalaTaller, s: EstadoSala, t: number): number {
  const { quieta, correr, salto, propia } = POSES_FORMA;
  if (s.forma === "pinguina" && s.desliza) return propia;
  if (s.forma === "dragona" && s.llamas.some((fuego) => fuego.vida > VIDA_LLAMA - SOPLA)) return propia;
  // En el aire, la abeja aletea: deprisa si planea.
  if (!s.pisa) return s.forma === "abeja" && Math.floor(t * (s.planea ? 14 : 6)) % 2 ? propia : salto;
  if (Math.abs(s.vx) > 25) return correr[Math.floor(t * 9) % correr.length];
  // La ratoncita, de puntillas bajo un techo bajo.
  const bajoTecho = s.forma === "raton" && sala.solidos.some((r) => r.x < s.x + s.width && r.x + r.width > s.x && r.y + r.height <= s.y && r.y + r.height > s.y - 40);
  return bajoTecho ? propia : quieta;
}

function dibujarNoa(c: Lienzo, sala: SalaTaller, s: EstadoSala, arte: ArteTaller, t: number) {
  c.save(); c.translate(s.x + s.width / 2, s.y + s.height); c.scale(s.mira, 1);
  if (s.forma !== "noa") {
    pintarForma(c, arte.taller[s.forma], s.forma, poseDe(sala, s, t));
    if (s.polen) { c.save(); c.translate(32, -36 + Math.sin(t * 5) * 3); c.scale(.7, .7); pintarPieza(c, arte.taller.piezas, "polen", 0, 0); c.restore(); }
  } else if (!s.pisa && lista(arte.salto)) c.drawImage(arte.salto, -72, -103, 145, 125);
  else if (lista(arte.hoja)) {
    const anda = Math.abs(s.vx) > 25, columna = anda ? Math.floor(t * 9) % 4 : 0, w = arte.hoja.naturalWidth / 4, k = arte.hoja.naturalHeight / 1330;
    c.drawImage(arte.hoja, columna * w + 14 * k, (anda ? 360 : 0) * k, w - 28 * k, (anda ? 300 : 342) * k, -50, -110, 100, 112);
  }
  c.restore();
}

function dibujarPuerta(c: Lienzo, piezas: HTMLImageElement, sala: SalaTaller, s: EstadoSala, t: number) {
  if (!sala.puerta) return;
  const { x, y } = sala.puerta, total = totalLuces(sala);
  pintarPieza(c, piezas, s.abierta ? "abierta" : "cerrada", x, y + 2);
  if (s.abierta) estrella(c, x + 12, y - 48 + Math.sin(t * 5) * 4, 15);
  for (let n = 0; n < total; n++) ovalo(c, x + (n - (total - 1) / 2) * 24, y - 122, 10, 10, n < s.luces.length ? "#7bff9a" : "#4d4350");
}

/** Lo que mide el mago de pie en cada escondite. En el agujero solo cabe agachado y pequeño. */
const ALTO_MAGO: Record<TipoEscondite, number> = { nido: 78, agujero: 34, burbuja: 64, cueva: 72 };
function dibujarEscondite(c: Lienzo, laminas: LaminasTaller, torre: TorreDelMago, escondite: Escondite, t: number, humo: boolean, quieto: boolean) {
  const { tipo: sitio, x, y } = sitioDe(torre, escondite), alto = ALTO_MAGO[sitio], bota = quieto || sitio === "burbuja" ? 0 : Math.abs(Math.sin(t * 5)) * (sitio === "agujero" ? 2 : 6);
  const flota = quieto || sitio !== "burbuja" ? 0 : Math.sin(t * 2) * 5, pies = sitio === "burbuja" ? y + 32 + flota : y - bota;
  c.globalAlpha = humo ? .42 : 1;
  // Un halo claro: el mago y su torre son del mismo morado.
  if (sitio === "burbuja") ovalo(c, x, y + flota, 46, 46, "#d9f2ffb0", null); else ovalo(c, x, pies - alto * .45, alto * .5, alto * .6, "#fff1c838", null);
  pintarMago(c, laminas.mago, x, pies, alto, sitio === "agujero" || sitio === "cueva" ? POSES_MAGO.escondido : POSES_MAGO.canta);
  if (sitio === "burbuja") { ovalo(c, x, y + flota, 46, 46, "#bfe9ff2a", "#fff"); ovalo(c, x - 18, y - 20 + flota, 8, 5, "#ffffffaa", null); }
  c.globalAlpha = 1;
  // El de verdad canturrea; el doble de humo, no.
  if (humo) return;
  const nx = x + alto * .42, ny = pies - alto * .95;
  c.strokeStyle = "#fff6e3"; c.lineWidth = 3; c.beginPath(); c.moveTo(nx + 4, ny); c.lineTo(nx + 4, ny - 15); c.lineTo(nx + 12, ny - 12); c.stroke(); ovalo(c, nx, ny, 5, 4, "#fff6e3", null);
}

/** El mago deja un escondite: con las manos arriba si lo han pillado, o corriendo si se escapa. */
export type Despedida = { sitio: Escondite; pillado: boolean; vida: number };
export const SEGUNDOS_DESPEDIDA = .9;
function dibujarDespedida(c: Lienzo, laminas: LaminasTaller, torre: TorreDelMago, { sitio, pillado, vida }: Despedida, quieto: boolean) {
  const { tipo, x, y } = sitioDe(torre, sitio), hecho = 1 - vida / SEGUNDOS_DESPEDIDA;
  c.globalAlpha = Math.min(1, vida * 3);
  pintarMago(c, laminas.mago, x + (pillado || quieto ? 0 : hecho * 90), y + (tipo === "burbuja" ? 32 : 0) - (pillado && !quieto ? Math.sin(hecho * Math.PI) * 26 : 0), ALTO_MAGO[tipo], pillado ? POSES_MAGO.susto : POSES_MAGO.huye);
  c.globalAlpha = 1;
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
  pompasPuestas(sala, s).forEach((r) => cuadro(r, "#8fd3f2"));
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
  despedida?: Despedida | null;
};

export function pintarTaller(c: Lienzo, { sala, noa: s, camara, vista, arte, chispas, quieto, margen, mago, despedida }: Escena) {
  const { t } = s, hecha = (luz: string) => s.luces.includes(luz), medio = centro(camara, sala, vista), arriba = ALTO_BASE - sala.alto;
  const { taller } = arte, avance = (valor: number, desde: number, largo: number) => Math.max(0, Math.min(1, (valor - desde) / largo));
  pintarFondo(c, taller, vista, avance(medio.x, 0, sala.ancho), avance(medio.y, arriba, sala.alto));
  c.save();
  c.translate(vista.ancho / 2, vista.alto / 2); c.scale(camara.zoom, camara.zoom); c.translate(-medio.x, -medio.y);
  // Lo de fuera de la sala, más oscuro.
  c.fillStyle = "rgba(27,20,51,.72)";
  c.fillRect(-2000, arriba - 2000, 2000, sala.alto + 4000); c.fillRect(sala.ancho, arriba - 2000, 2000, sala.alto + 4000);
  for (const repisa of sala.repisas) {
    const puesta = !repisa.con || hecha(repisa.con);
    c.save();
    if (!puesta) c.globalAlpha = .3;
    if (repisa.va) dibujarBandeja(c, taller, repisa, puesta && !quieto, t); else pintarRepisa(c, taller.terreno, repisa, Boolean(repisa.con));
    c.restore();
  }
  for (const columna of sala.pompas) dibujarPompas(c, columna, !columna.con || hecha(columna.con), quieto ? 0 : t);
  // Las paredes que llegan al techo siguen hacia arriba mientras se vea.
  const alTecho = (r: Rect): Rect => r.y <= -200 && sala.alto === ALTO_BASE ? { ...r, y: r.y - 1500, height: r.height + 1500 } : r;
  for (const r of sala.solidos.map(alTecho)) (r.y === SUELO ? pintarSuelo : pintarPared)(c, taller.terreno, r);
  sala.botones.forEach(({ x, y }, i) => pintarPieza(c, taller.piezas, hecha(`b${i}`) ? "pisado" : "suelto", x, y + 4));
  s.hielos.forEach((hielo) => {
    if (hielo.listo) ovalo(c, hielo.placa + 35, SUELO - 4, 52, 16, `${VERDE}b0`, null);
    pintarPieza(c, taller.piezas, "placa", hielo.placa + 35, SUELO + 6, .5); pintarBloque(c, taller.piezas, hielo);
  });
  if (!s.polen) for (const { x, y } of sala.polenes) { pintarPieza(c, taller.piezas, "polen", x, y + 38 + (quieto ? 0 : Math.sin(t * 3) * 6)); estrella(c, x + 18, y - 18, 9, "#fff6c9"); }
  sala.flores.forEach(({ x, y }, i) => pintarPieza(c, taller.piezas, hecha(`f${i}`) ? "flor" : "capullo", x, y + 2));
  sala.muros.forEach((muro, i) => {
    if (!s.muros[i]) return;
    const { y, height } = alTecho(muro);
    c.globalAlpha = s.muros[i] === 2 ? .92 : .6; pintarHielo(c, taller.terreno, { ...muro, y, height }); c.globalAlpha = 1;
  });
  sala.antorchas.forEach(({ x, y }, i) => {
    // Con el suelo cerca, el palo llega hasta él.
    pintarAntorcha(c, taller.piezas, x, y + 2, y > 200 ? SUELO + 2 : y + 88);
    if (hecha(`a${i}`)) llama(c, x, y, 22, quieto ? 0 : t);
  });
  dibujarPuerta(c, taller.piezas, sala, s, quieto ? 0 : t);
  if (mago) {
    for (const humo of mago.humos) dibujarEscondite(c, taller, mago.torre, humo, t, true, quieto);
    if (!ganado(mago)) dibujarEscondite(c, taller, mago.torre, mago.sitio, t, false, quieto);
    if (despedida) dibujarDespedida(c, taller, mago.torre, despedida, quieto);
  }
  for (const caldero of s.calderos) dibujarCaldero(c, taller, caldero, t, s.forma === "noa" && t > 8, quieto);
  for (const { x, y, forma } of sala.carteles) if (!tapada(forma, sala, s, x)) { ovalo(c, x, y, 24, 24, "#fff6e3"); pintarCara(c, taller.calderos, forma, x, y, 36); }
  for (const item of sala.items) {
    if (s.recogidos.includes(item.id)) continue;
    const y = item.y + (quieto ? 0 : Math.sin(t * 3 + item.x) * 4), hoja = item.kind === "sticker" && lista(arte.pegatinas) ? arte.pegatinas! : arte.objetos;
    if (!lista(hoja)) continue;
    if (hoja === arte.pegatinas) { const w = hoja.naturalWidth / 3; c.drawImage(hoja, arte.columna * w, 0, w, hoja.naturalHeight, item.x - 26, y - 26, 52, 52); }
    else { const w = hoja.naturalWidth / 4; c.drawImage(hoja, (item.kind === "apple" ? 0 : 2) * w + 4, 4, w - 8, hoja.naturalHeight / 2 - 8, item.x - 23, y - 23, 46, 46); }
  }
  for (const fuego of s.llamas) llama(c, fuego.x, fuego.y, 15, t);
  dibujarNoa(c, sala, s, arte, t);
  for (const chispa of chispas) { c.globalAlpha = Math.max(0, chispa.vida); estrella(c, chispa.x, chispa.y, 9); }
  c.restore();
  c.globalAlpha = 1;
  if (!mago && !enGeneral(camara) && !cabeEntera(sala, vista)) mapaPequeno(c, sala, s, vista, margen);
}

export const chispasEn = (s: EstadoSala): Chispa[] => Array.from({ length: 12 }, (_, i) => ({ x: s.x + s.width / 2, y: s.y + s.height / 2, angulo: i * Math.PI / 6, vida: 1 }));
export const moverChispas = (chispas: readonly Chispa[], dt: number) => chispas
  .map((chispa) => ({ ...chispa, x: chispa.x + Math.cos(chispa.angulo) * 180 * dt, y: chispa.y + Math.sin(chispa.angulo) * 180 * dt, vida: chispa.vida - 1.5 * dt })).filter((chispa) => chispa.vida > 0);
