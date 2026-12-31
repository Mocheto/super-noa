/**
 * La escena de «Las piedras de lava» sobre un lienzo (issue 740): la lava de lado, las piedras que asoman, Noa a la
 * izquierda y la Dragona Rubí mirando desde su isla. La vista sigue a Noa. La marca, la pompa, los rubíes y el movimiento de
 * la lava van por código; los chorros y la superficie son los del volcán, y el resto del arte sale de
 * `prototypes/tools/lava-rubi-recorte.py` (issue 742).
 */
import { chorroDe, CHORRO, completado, diana, SEGUNDOS_POMPA, sitio, xDe, xDeChorro, type EstadoLava } from "./lavaRubi.ts";

/** La escena: 800 de ancho en vertical y 640 de alto en apaisado. `noa` es dónde se la ve, `suelo` lo alto de las piedras, `lava` su superficie y `talla`, la escala del mundo. */
export type Escena = { ancho: number; alto: number; noa: number; suelo: number; lava: number; talla: number; dragona: { x: number; y: number; alto: number } };
export type Arte = Record<"vertical" | "apaisado" | "dragona" | "piedra" | "piedraRubi" | "isla" | "lava" | "chorro" | "hoja" | "salto" | "victoria", HTMLImageElement>;
/** Casillas de la hoja de la Dragona. */
export const DRAGONA = { mira: 0, aletea: 1, uy: 2, risa: 3 } as const;

export function escenaPara(ancho: number, alto: number): Escena {
  if (!(ancho > 0 && alto > 0)) return escenaPara(800, 1200);
  if (ancho < alto) {
    const altura = Math.round(800 * alto / ancho), suelo = Math.round(altura * 0.74);
    return { ancho: 800, alto: altura, noa: 170, suelo, lava: suelo + 88, talla: 1, dragona: { x: 560, y: Math.round(altura * 0.37), alto: 310 } };
  }
  const largo = Math.round(640 * ancho / alto);
  return { ancho: largo, alto: 640, noa: Math.round(largo * 0.24), suelo: 470, lava: 540, talla: 0.85, dragona: { x: Math.round(largo * 0.76), y: 236, alto: 196 } };
}

const TINTA = "#2f1d33";
const ALTO_NOA = 178;
const lista = (img: HTMLImageElement) => img.complete && img.naturalWidth > 0;
export const aPantalla = (escena: Escena, vista: number, x: number) => escena.noa + (x - vista) * escena.talla;

/** Dónde se ve a Noa: su sitio en el mundo y cuánto sube sobre las piedras (o baja). */
export function dondeNoa(estado: EstadoLava): { x: number; sube: number; giro: number } {
  const { salto, pompa, tiempo } = estado;
  if (salto) {
    const parte = Math.min(1, (tiempo - salto.desde) / salto.dura), cae = salto.cae === "lava" ? 70 : salto.cae === "chorro" ? -60 : 0;
    return { x: salto.de + (salto.a - salto.de) * parte, sube: Math.sin(parte * Math.PI) * (salto.cae === "propia" ? 50 : 190) - parte * cae, giro: 0 };
  }
  if (pompa) {
    // Sube, vuelve por encima y baja despacio a su piedra.
    const parte = Math.min(1, (tiempo - pompa.desde) / SEGUNDOS_POMPA), viaje = Math.max(0, Math.min(1, (parte - 0.2) / 0.6)), suave = viaje * viaje * (3 - 2 * viaje);
    const arriba = 190, sube = parte < 0.3 ? -70 + (arriba + 70) * Math.sin(parte / 0.3 * Math.PI / 2) : parte < 0.75 ? arriba : arriba * (1 - (parte - 0.75) / 0.25);
    return { x: pompa.de + (xDe(estado, estado.en) - pompa.de) * suave, sube, giro: Math.sin(tiempo * 5) * 0.12 };
  }
  return { x: sitio(estado), sube: 0, giro: 0 };
}

function pintarFondo(g: CanvasRenderingContext2D, { ancho, alto, lava }: Escena, arte: Arte, vista: number) {
  g.fillStyle = "#7a2f4c"; g.fillRect(0, 0, ancho, alto);
  const fondo = ancho < alto ? arte.vertical : arte.apaisado;
  if (lista(fondo)) {
    // Un poco más ancho que la escena: se desliza despacio al avanzar. Se coloca por la orilla del lago, y nunca enseña su borde.
    const escala = Math.max(ancho * 1.12 / fondo.naturalWidth, (lava + 40) / fondo.naturalHeight), w = fondo.naturalWidth * escala, h = fondo.naturalHeight * escala;
    const corre = Math.min(w - ancho, vista * 0.03), y = Math.min(0, Math.max(lava + 40 - h, alto * 0.54 - h * (ancho < alto ? 0.53 : 0.615)));
    g.drawImage(fondo, -Math.max(0, corre), y, w, h);
  }
  // Un velo, para que se lean las piedras y Noa.
  g.fillStyle = "rgba(60,20,58,.22)"; g.fillRect(0, 0, ancho, alto);
}

function pintarLava(g: CanvasRenderingContext2D, escena: Escena, arte: Arte, vista: number, tiempo: number) {
  const { ancho, alto, lava, talla } = escena, alta = 64 * talla * 1.2;
  g.fillStyle = "#d9482f"; g.fillRect(0, lava + alta - 2, ancho, alto);
  if (lista(arte.lava)) {
    const w = 256 * talla * 1.2, corre = (((vista * talla + tiempo * 14) % w) + w) % w;
    for (let x = -corre; x < ancho; x += w) g.drawImage(arte.lava, Math.floor(x), lava, Math.ceil(w) + 1, alta);
  } else { g.fillStyle = "#f08a35"; g.fillRect(0, lava, ancho, alta); }
  // Rizos más claros, que se mueven con la vista.
  for (let i = 0; i < 26; i++) {
    const y = lava + alta + 18 + i % 9 * 44 * talla, largo = (50 + i % 4 * 26) * talla;
    const x = ((i * 233 - vista * talla - tiempo * (10 + i % 3 * 6)) % (ancho + 200) + ancho + 200) % (ancho + 200) - 150;
    if (y < alto) { g.fillStyle = i % 2 ? "#f08a35" : "#b8322c"; g.fillRect(x, y, largo, 7); }
  }
}

export function pintarRubi(g: CanvasRenderingContext2D, x: number, y: number, r: number) {
  const punta = (puntos: readonly (readonly [number, number])[], color: string, borde = false) => {
    g.beginPath(); puntos.forEach(([dx, dy], i) => i ? g.lineTo(x + dx * r, y + dy * r) : g.moveTo(x + dx * r, y + dy * r)); g.closePath();
    g.fillStyle = color; g.fill();
    if (borde) { g.strokeStyle = TINTA; g.lineWidth = Math.max(3, r * 0.16); g.lineJoin = "round"; g.stroke(); }
  };
  punta([[-0.6, -0.7], [0.6, -0.7], [1, -0.15], [0, 1], [-1, -0.15]], "#e8325a", true);
  punta([[-0.6, -0.7], [0.6, -0.7], [0.4, -0.15], [-0.4, -0.15]], "#ff8ba4");
  punta([[-0.4, -0.15], [0.4, -0.15], [0, 1]], "#f7577b");
}

function pintarPiedra(g: CanvasRenderingContext2D, escena: Escena, vista: number, estado: EstadoLava, i: number, arte: Arte, quieto: boolean) {
  const { media, rubi } = estado.piedras[i], { suelo, talla } = escena, x = aPantalla(escena, vista, xDe(estado, i));
  const dibujo = rubi ? arte.piedraRubi : arte.piedra, w = media * 2 * talla + 6, h = lista(dibujo) ? w * dibujo.naturalHeight / dibujo.naturalWidth : 150 * talla;
  if (x + w < 0 || x - w > escena.ancho) return;
  // Se hunde un pelín bajo sus pies.
  const pisa = i === estado.en && !estado.salto && !estado.pompa && !quieto ? Math.max(0, 1 - (estado.tiempo - estado.parada) * 4) * 8 : 0;
  // Se pisa a mitad de su cara de arriba.
  if (lista(dibujo)) g.drawImage(dibujo, x - w / 2, suelo - 13 * talla + pisa, w, h);
  else { g.fillStyle = "#3b2f3a"; g.fillRect(x - w / 2, suelo + pisa, w, h); }
  if (rubi && i > estado.en) pintarRubi(g, x, suelo - (62 + (quieto ? 0 : Math.sin(estado.tiempo * 3) * 6)) * talla, 34 * talla);
}

function pintarChorro(g: CanvasRenderingContext2D, escena: Escena, vista: number, estado: EstadoLava, i: number, arte: Arte, quieto: boolean) {
  const chorro = chorroDe(estado, i);
  if (!chorro || i <= estado.en) return;
  const { lava, talla } = escena, x = aPantalla(escena, vista, xDeChorro(estado, i));
  const cuadro = quieto ? 0 : Math.floor(estado.tiempo * 9);
  if (chorro.fase === "sube") {
    const parte = Math.min(1, chorro.lleva / 0.25, (CHORRO.sube - chorro.lleva) / 0.25), alto = 330 * talla * Math.max(0.05, parte), w = 104 * talla;
    if (lista(arte.chorro)) g.drawImage(arte.chorro, cuadro % 4 * 64, 0, 64, 192, x - w / 2, lava + 14 - alto, w, alto);
    else { g.fillStyle = "#ffb35c"; g.fillRect(x - w / 2, lava + 14 - alto, w, alto); }
    return;
  }
  // Siempre se ve dónde está; antes de subir, burbujea fuerte.
  const cuantas = chorro.fase === "avisa" ? 7 : 3, viva = chorro.fase === "avisa" ? 60 : 16;
  for (let n = 0; n < cuantas; n++) {
    const sube = quieto ? 0.5 : (estado.tiempo * (chorro.fase === "avisa" ? 2.4 : 0.9) + n * 0.37) % 1, lado = (chorro.fase === "avisa" ? 20 : 14) * talla * (1.2 - sube * 0.6);
    g.fillStyle = "#b8322c"; g.fillRect(x + (n - (cuantas - 1) / 2) * 15 * talla - lado / 2 - 3, lava - sube * viva * talla - 3, lado + 6, lado + 6);
    g.fillStyle = "#ffe08a"; g.fillRect(x + (n - (cuantas - 1) / 2) * 15 * talla - lado / 2, lava - sube * viva * talla, lado, lado);
  }
}

function pintarDragona(g: CanvasRenderingContext2D, { dragona, talla }: Escena, estado: EstadoLava, arte: Arte, quieto: boolean) {
  const luego = estado.tiempo - estado.travesura, traviesa = luego < 1.6, fin = completado(estado);
  const flota = quieto ? 0 : Math.sin(estado.tiempo * 1.3) * 7, brinca = quieto || !(fin || traviesa) ? 0 : Math.abs(Math.sin(estado.tiempo * 7)) * 12;
  const { x, alto } = dragona, y = dragona.y + flota;
  if (lista(arte.isla)) { const w = alto * 1.12, h = w * arte.isla.naturalHeight / arte.isla.naturalWidth; g.drawImage(arte.isla, x - w / 2, y - 20 * talla, w, h); }
  if (lista(arte.dragona)) {
    const pose = fin ? DRAGONA.risa : estado.pompa ? DRAGONA.uy : traviesa ? DRAGONA.aletea : DRAGONA.mira, w = arte.dragona.naturalWidth / 4, h = arte.dragona.naturalHeight, ancho = alto * w / h;
    g.drawImage(arte.dragona, pose * w, 0, w, h, x - ancho / 2, y - alto - brinca, ancho, alto);
  }
}

/** La marca: puntitos hasta donde va a caer y un aro, verde y con un sí sobre la piedra, naranja si la tapa un chorro. */
function pintarMarca(g: CanvasRenderingContext2D, escena: Escena, vista: number, estado: EstadoLava, quieto: boolean) {
  const punto = diana(estado);
  if (!punto) return;
  const { suelo, talla } = escena, de = aPantalla(escena, vista, sitio(estado)), x = aPantalla(escena, vista, punto.x), buena = punto.cae === "piedra", late = quieto || !buena ? 0 : Math.sin(estado.tiempo * 9) * 4;
  const alto = punto.cae === "propia" ? 50 : 190, cuantos = Math.max(2, Math.round(Math.abs(x - de) / 38));
  g.lineWidth = 3; g.strokeStyle = TINTA;
  for (let i = 1; i < cuantos; i++) {
    const parte = i / cuantos;
    g.beginPath(); g.arc(de + (x - de) * parte, suelo - (60 * (1 - parte) + Math.sin(parte * Math.PI) * alto) * talla, 7 * talla, 0, Math.PI * 2);
    g.fillStyle = "#fff6e3"; g.fill(); g.stroke();
  }
  const aro = (color: string, grueso: number) => { g.beginPath(); g.ellipse(x, suelo + 2, (52 + late) * talla, (19 + late / 3) * talla, 0, 0, Math.PI * 2); g.strokeStyle = color; g.lineWidth = grueso; g.stroke(); };
  if (buena) { g.beginPath(); g.ellipse(x, suelo + 2, 52 * talla, 19 * talla, 0, 0, Math.PI * 2); g.fillStyle = "rgba(94,214,120,.55)"; g.fill(); }
  aro(TINTA, 14); aro(buena ? "#5ed678" : punto.cae === "chorro" ? "#ffb35c" : "#fff6e3", 8);
  const w = 24 * talla, y = suelo - 58 * talla;
  if (!buena && punto.cae !== "chorro") return;
  g.beginPath(); g.arc(x, y, w, 0, Math.PI * 2); g.fillStyle = buena ? "#5ed678" : "#ffb35c"; g.fill(); g.strokeStyle = TINTA; g.lineWidth = 5; g.stroke();
  g.beginPath();
  if (buena) { g.moveTo(x - w * 0.45, y); g.lineTo(x - w * 0.1, y + w * 0.38); g.lineTo(x + w * 0.5, y - w * 0.35); }
  else { g.moveTo(x - w * 0.25, y - w * 0.4); g.lineTo(x - w * 0.25, y + w * 0.4); g.moveTo(x + w * 0.25, y - w * 0.4); g.lineTo(x + w * 0.25, y + w * 0.4); }
  g.lineWidth = 7; g.stroke();
}

function pintarNoa(g: CanvasRenderingContext2D, escena: Escena, vista: number, estado: EstadoLava, arte: Arte, quieto: boolean) {
  const { x: enMundo, sube, giro } = dondeNoa(estado), { talla, suelo } = escena, x = aPantalla(escena, vista, enMundo), y = suelo - sube * talla, alto = ALTO_NOA * talla;
  const { marca, salto, pompa, tiempo } = estado, fin = completado(estado);
  if (!pompa && !salto) { g.fillStyle = "rgba(20,8,20,.4)"; g.beginPath(); g.ellipse(x, suelo + 2, 46 * talla, 11 * talla, 0, 0, Math.PI * 2); g.fill(); }
  g.save(); g.translate(x, y - (pompa ? alto * 0.55 : 0)); g.rotate(quieto ? 0 : giro);
  const entera = (img: HTMLImageElement, h: number) => { if (lista(img)) { const w = h * img.naturalWidth / img.naturalHeight; g.drawImage(img, -w / 2, 8 - h, w, h); } };
  const hoja = (columna: number, arriba: number, largo: number) => {
    if (!lista(arte.hoja)) return;
    const celda = arte.hoja.naturalWidth / 4, w = alto * (celda - 28) / 300, h = alto * largo / 300;
    g.drawImage(arte.hoja, columna * celda + 14, arriba, celda - 28, largo, -w / 2, 8 - h, w, h);
  };
  if (pompa) {
    g.save(); g.translate(0, alto * 0.42); g.scale(0.84, 0.84); hoja(2, 668, 300); g.restore();
    const r = alto * 0.66;
    g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fillStyle = "rgba(150,220,255,.35)"; g.fill();
    g.strokeStyle = "#e4f7ff"; g.lineWidth = 7; g.stroke();
    g.beginPath(); g.arc(0, 0, r * 0.76, Math.PI * 1.1, Math.PI * 1.4); g.strokeStyle = "#fff"; g.lineWidth = 9; g.stroke();
  } else if (fin) entera(arte.victoria, alto * 1.25);
  else if (salto) entera(arte.salto, alto * 1.1);
  else {
    // Al apretar se encoge como un muelle.
    const muelle = marca ? Math.min(1, marca.lejos / 260) * 0.17 + (quieto ? 0 : Math.sin(tiempo * 30) * 0.008) : 0;
    g.scale(1 + muelle * 0.6, 1 - muelle); hoja(0, 0, 342);
  }
  g.restore();
}

/** Ceniza dorada que sube despacio. */
function pintarChispas(g: CanvasRenderingContext2D, { ancho, lava }: Escena, tiempo: number) {
  for (let i = 0; i < 22; i++) {
    const lado = 4 + i % 3 * 2;
    g.fillStyle = i % 2 ? "rgba(255,217,90,.8)" : "rgba(255,150,80,.8)";
    g.fillRect(((i * 197 + Math.sin(tiempo * 0.8 + i) * 24) % ancho + ancho) % ancho, lava - (i * 131 + tiempo * (24 + i % 5 * 9)) % lava, lado, lado);
  }
}

/** `vista` es el sitio del mundo que se ve donde está Noa. */
export function pintar(g: CanvasRenderingContext2D, escena: Escena, vista: number, estado: EstadoLava, arte: Arte, quieto: boolean) {
  pintarFondo(g, escena, arte, vista);
  if (!quieto) pintarChispas(g, escena, estado.tiempo);
  pintarDragona(g, escena, estado, arte, quieto);
  for (let i = 1; i < estado.piedras.length; i++) pintarChorro(g, escena, vista, estado, i, arte, quieto);
  for (let i = 0; i < estado.piedras.length; i++) pintarPiedra(g, escena, vista, estado, i, arte, quieto);
  pintarMarca(g, escena, vista, estado, quieto);
  pintarLava(g, escena, arte, vista, quieto ? 0 : estado.tiempo);
  pintarNoa(g, escena, vista, estado, arte, quieto);
}
