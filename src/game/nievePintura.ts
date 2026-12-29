/**
 * La escena de «La nieve de la Osa Boreal» sobre un lienzo (issue 680): al fondo, los tres muros de nieve con la Osa y sus
 * amigos; delante, Noa en su carril. Las bolas crecen al acercarse. El arte sale de `prototypes/tools/nieve-osa-recorte.py`
 * (issue 682); los copos, las sombras, las marcas del suelo y las salpicaduras van por código.
 */
import { CARRILES, completado, DURA, estaNevada, pista, RIVALES, SEGUNDOS_SACUDIR, type Bola, type EstadoNieve, type Rival } from "./nieveOsa.ts";

/** La escena: 800 de ancho en vertical y 640 de alto en apaisado. `lejos` es el pie de los muros y `cerca`, el de Noa; con cada uno, lo que separa los carriles. */
export type Escena = { ancho: number; alto: number; x: number; lejos: number; cerca: number; pasoLejos: number; pasoCerca: number; talla: number };
export type Arte = Record<"vertical" | "apaisado" | "osa" | "amigos" | "muro" | "bola" | "bolon" | "hoja" | "tira" | "victoria", HTMLImageElement>;
/** Casillas de la hoja de la Osa; las cuatro primeras son también las de sus amigos. */
export const OSA = { asoma: 0, avisa: 1, tira: 2, nevado: 3, risa: 4 } as const;
/** Una bola que se ha deshecho, para dibujar su salpicadura. */
export type Salpicadura = { x: number; y: number; cuando: number; grande: boolean };

export function escenaPara(ancho: number, alto: number): Escena {
  if (!(ancho > 0 && alto > 0)) return escenaPara(800, 1200);
  if (ancho < alto) {
    const altura = Math.round(800 * alto / ancho);
    return { ancho: 800, alto: altura, x: 400, lejos: Math.round(altura * 0.47), cerca: Math.round(altura * 0.88), pasoLejos: 250, pasoCerca: 262, talla: 1 };
  }
  const largo = Math.round(640 * ancho / alto);
  return { ancho: largo, alto: 640, x: largo / 2, lejos: 318, cerca: 596, pasoLejos: Math.min(290, largo * 0.29), pasoCerca: Math.min(320, largo * 0.31), talla: 0.82 };
}

const TINTA = "#2f1d33";
const ALTO_NOA = 200;
const ALTO_MURO = 118;
/** La parte de su casilla que ocupa el cuerpo: por encima solo llega la bola en alto. */
const CUERPO = { osa: 0.7, amigos: 0.7 };
const lista = (img: HTMLImageElement) => img.complete && img.naturalWidth > 0;
const CENTRO = (CARRILES - 1) / 2;
export const delante = (escena: Escena, carril: number) => ({ x: escena.x + (carril - CENTRO) * escena.pasoCerca, y: escena.cerca });
export const detras = (escena: Escena, carril: number) => ({ x: escena.x + (carril - CENTRO) * escena.pasoLejos, y: escena.lejos });
/** El carril que se ha tocado, a cualquier altura de la escena. */
export function carrilTocado(escena: Escena, x: number, y: number) {
  const parte = Math.max(0, Math.min(1, (y - escena.lejos) / (escena.cerca - escena.lejos)));
  const paso = escena.pasoLejos + (escena.pasoCerca - escena.pasoLejos) * parte;
  return Math.max(0, Math.min(CARRILES - 1, Math.round((x - escena.x) / paso + CENTRO)));
}

/** Pinta una casilla de una hoja con el centro de abajo en (x, y). */
function pintarCasilla(g: CanvasRenderingContext2D, hoja: HTMLImageElement, columnas: number, filas: number, columna: number, fila: number, x: number, y: number, alto: number) {
  if (!lista(hoja)) return;
  const w = hoja.naturalWidth / columnas, h = hoja.naturalHeight / filas, ancho = alto * w / h;
  g.drawImage(hoja, columna * w, fila * h, w, h, x - ancho / 2, y - alto, ancho, alto);
}
const sombra = (g: CanvasRenderingContext2D, x: number, y: number, rx: number, color = "rgba(40,60,120,.35)") => {
  g.fillStyle = color; g.beginPath(); g.ellipse(x, y, rx, rx * 0.28, 0, 0, Math.PI * 2); g.fill();
};

function pintarFondo(g: CanvasRenderingContext2D, { ancho, alto }: Escena, arte: Arte) {
  g.fillStyle = "#dcebff"; g.fillRect(0, 0, ancho, alto);
  const fondo = ancho < alto ? arte.vertical : arte.apaisado;
  if (!lista(fondo)) return;
  const escala = Math.max(ancho / fondo.naturalWidth, alto / fondo.naturalHeight), w = fondo.naturalWidth * escala, h = fondo.naturalHeight * escala;
  // En apaisado sobra cielo por arriba: los muros tienen que quedar sobre la nieve.
  g.drawImage(fondo, (ancho - w) / 2, (alto - h) * (ancho < alto ? 0.5 : 1), w, h);
}

function pintarCopos(g: CanvasRenderingContext2D, { ancho, alto }: Escena, tiempo: number) {
  g.fillStyle = "rgba(255,255,255,.85)";
  for (let i = 0; i < 34; i++) {
    const baja = 34 + i % 5 * 13, lado = 4 + i % 3 * 2;
    g.fillRect(((i * 197 + Math.sin(tiempo * 0.7 + i) * 26) % ancho + ancho) % ancho, (i * 131 + tiempo * baja) % alto, lado, lado);
  }
}

/** Cuánto se le ve por encima del muro, de 0 a 1. */
export function seVe({ fase, desde }: Rival, tiempo: number) {
  const lleva = tiempo - desde;
  if (fase === "escondido") return 0;
  if (fase === "asoma") return Math.min(1, lleva / 0.25);
  if (fase === "tira" || fase === "nevado") return Math.min(1, Math.max(0, (DURA[fase] - lleva) / 0.25));
  return 1;
}

function pintarMuro(g: CanvasRenderingContext2D, escena: Escena, carril: number, estado: EstadoNieve, arte: Arte, quieto: boolean) {
  const { x, y } = detras(escena, carril), { talla } = escena, rival = estado.rivales[carril], fin = completado(estado);
  const osa = RIVALES[carril] === "osa", alto = (osa ? 270 / CUERPO.osa : 230 / CUERPO.amigos) * talla, muro = ALTO_MURO * talla;
  // Tras cada muñeco, la Osa asoma riéndose.
  const rie = osa && estado.tiempo - estado.travesura < 1.5, visto = fin || rie ? 1 : seVe(rival, estado.tiempo);
  sombra(g, x, y - 4, 132 * talla);
  if (visto) {
    const pose = osa && (fin || rie) ? OSA.risa : fin || rival.fase === "escondido" ? OSA.asoma : OSA[rival.fase];
    const salta = quieto ? 0 : fin || rie ? Math.abs(Math.sin(estado.tiempo * 7)) * 12 : rival.fase === "avisa" ? Math.sin(estado.tiempo * 22) * 3 : 0;
    const base = y - 8 * talla + (1 - visto) * alto * 0.86 - salta;
    g.save();
    // Lo que asoma por debajo del filo del muro queda tapado.
    g.beginPath(); g.rect(x - 200, 0, 400, y - 12 * talla); g.clip();
    if (osa) pintarCasilla(g, arte.osa, 5, 1, pose, 0, x, base, alto);
    else pintarCasilla(g, arte.amigos, 4, 2, pose, carril === 0 ? 0 : 1, x, base, alto);
    g.restore();
  }
  pintarCasilla(g, arte.muro, 1, 1, 0, 0, x, y, muro);
  if (rival.fase === "avisa") {
    // A un lado de la bola que tiene en alto.
    const w = 44 * talla, arriba = y - alto + 10 * talla, medio = x + 92 * talla;
    g.beginPath(); g.roundRect(medio - w / 2, arriba, w, 50 * talla, 10);
    g.fillStyle = rival.bolon ? "#ffb45a" : "#ffd95a"; g.fill(); g.strokeStyle = TINTA; g.lineWidth = 5; g.stroke();
    g.fillStyle = TINTA; g.fillRect(medio - 4, arriba + 8 * talla, 8, 20 * talla); g.fillRect(medio - 4, arriba + 33 * talla, 8, 8);
  }
}

/** Dónde va una bola y su tamaño: de lejos pequeña y de cerca grande. */
function enVuelo(escena: Escena, bola: Bola, tiempo: number) {
  const parte = Math.max(0, Math.min(1, (tiempo - bola.sale) / (bola.llega - bola.sale))), grande = bola.a.length > 1;
  const alli = detras(escena, bola.deNoa ? bola.a[0] : bola.desde), aqui = delante(escena, bola.deNoa ? bola.desde : (bola.a[0] + bola.a[bola.a.length - 1]) / 2);
  const cerca = bola.deNoa ? 1 - parte : parte, sube = grande ? 0 : Math.sin(parte * Math.PI) * 110 * escena.talla;
  const altura = (grande ? 0 : 118 - cerca * 28) * escena.talla;
  return { x: alli.x + (aqui.x - alli.x) * cerca, suelo: alli.y + (aqui.y - alli.y) * cerca, y: alli.y + (aqui.y - alli.y) * cerca - altura - sube, cerca, grande };
}

/** Los carriles donde va a caer lo que lanzan, marcados en la nieve. */
function pintarMarcas(g: CanvasRenderingContext2D, escena: Escena, estado: EstadoNieve, quieto: boolean) {
  for (const bola of estado.bolas) {
    if (bola.deNoa) continue;
    const parte = (estado.tiempo - bola.sale) / (bola.llega - bola.sale);
    for (const carril of bola.a) {
      const { x, y } = delante(escena, carril), radio = (112 - (quieto ? 0 : parte * 26)) * escena.talla;
      g.beginPath(); g.ellipse(x, y - 4, radio, radio * 0.34, 0, 0, Math.PI * 2);
      g.fillStyle = "rgba(255,140,60,.35)"; g.fill();
      g.strokeStyle = "#e0662a"; g.lineWidth = 7; g.setLineDash([20, 12]); g.stroke(); g.setLineDash([]);
    }
  }
}

function pintarBola(g: CanvasRenderingContext2D, escena: Escena, bola: Bola, arte: Arte, tiempo: number, quieto: boolean) {
  const { x, y, suelo, cerca, grande } = enVuelo(escena, bola, tiempo);
  const alto = (grande ? 130 + cerca * 170 : 40 + cerca * (bola.deNoa ? 12 : 34)) * escena.talla;
  sombra(g, x, suelo - 2, alto * 0.45);
  const img = grande ? arte.bolon : arte.bola;
  if (!lista(img)) return;
  g.save(); g.translate(x, grande ? suelo - alto / 2 + 8 : y);
  if (!quieto) g.rotate((bola.deNoa ? -1 : 1) * tiempo * (grande ? 3 : 7));
  g.drawImage(img, -alto / 2, -alto / 2, alto, alto);
  g.restore();
}

/** Dónde se deshace una bola que ha llegado. */
export function salpicaduraDe(escena: Escena, bola: Bola, cuando: number): Salpicadura {
  const { x, y, suelo, grande } = enVuelo(escena, bola, bola.llega);
  return { x, y: grande ? suelo - 60 : y, cuando, grande };
}
export const SEGUNDOS_SALPICADURA = 0.5;
function pintarSalpicadura(g: CanvasRenderingContext2D, { x, y, cuando, grande }: Salpicadura, tiempo: number, talla: number) {
  const parte = (tiempo - cuando) / SEGUNDOS_SALPICADURA;
  if (parte < 0 || parte >= 1) return;
  const lejos = (grande ? 170 : 78) * talla, lado = (grande ? 30 : 18) * (1 - parte) * talla;
  for (let i = 0; i < 10; i++) {
    const angulo = i * Math.PI / 5 + 0.3, radio = lejos * Math.sqrt(parte) * (i % 2 ? 1 : 0.65);
    const px = x + Math.cos(angulo) * radio - lado / 2, py = y + Math.sin(angulo) * radio * 0.8 + parte * parte * 60 - lado / 2;
    g.fillStyle = "#8fb4e8"; g.fillRect(px - 2, py - 2, lado + 4, lado + 4);
    g.fillStyle = "#ffffff"; g.fillRect(px, py, lado, lado);
  }
}

function pintarNoa(g: CanvasRenderingContext2D, escena: Escena, estado: EstadoNieve, arte: Arte, quieto: boolean) {
  const { x, y } = delante(escena, estado.sitio), alto = ALTO_NOA * escena.talla, { tiempo } = estado;
  const nevada = estaNevada(estado), corre = !nevada && estado.sitio !== estado.destino, tirando = tiempo - estado.lanzo < 0.28;
  // Mira hacia donde corre y, parada, hacia el muro del centro.
  const mira = corre ? Math.sign(estado.destino - estado.sitio) : estado.sitio > CENTRO ? -1 : 1;
  sombra(g, x, y, 60 * escena.talla);
  g.save(); g.translate(x + (nevada && !quieto ? Math.sin(tiempo * 40) * 4 : 0), y);
  const entera = (img: HTMLImageElement, h: number) => { if (lista(img)) { const w = h * img.naturalWidth / img.naturalHeight; g.drawImage(img, -w / 2, 8 - h, w, h); } };
  if (completado(estado)) { entera(arte.victoria, alto * 1.25); g.restore(); return; }
  g.save(); g.scale(mira, 1);
  if (tirando && !corre) entera(arte.tira, alto * 1.12);
  else if (lista(arte.hoja)) {
    const celda = arte.hoja.naturalWidth / 4;
    const [columna, arriba, largo] = nevada ? [2, 668, 300] : corre ? [quieto ? 0 : Math.floor(tiempo * 12) % 4, 360, 300] : [0, 0, 342];
    const w = alto * (celda - 28) / 300, h = alto * largo / 300;
    g.drawImage(arte.hoja, columna * celda + 14, arriba, celda - 28, largo, -w / 2, 8 - h, w, h);
  }
  // La bola que está haciendo crece en su mano.
  if (!nevada && !tirando && estado.bola > 0 && lista(arte.bola)) {
    const lado = (14 + estado.bola * 36) * escena.talla;
    g.drawImage(arte.bola, alto * 0.34 - lado / 2, -alto * 0.4 - lado / 2, lado, lado);
  }
  g.restore();
  if (nevada) {
    // Un gorro y unos montoncitos de nieve que se le caen al sacudirse.
    const queda = (estado.nevada - tiempo) / SEGUNDOS_SACUDIR, cae = (1 - queda) * alto * 0.5;
    g.globalAlpha = Math.min(1, queda * 2.5);
    for (const [dx, dy, r] of [[0, -0.98, 0.25], [-0.22, -0.55, 0.13], [0.24, -0.5, 0.14], [0.02, -0.34, 0.12]]) {
      g.beginPath(); g.ellipse(dx * alto, dy * alto + cae * (dy < -0.9 ? 0.3 : 1), r * alto, r * alto * 0.62, 0, 0, Math.PI * 2);
      g.fillStyle = "#ffffff"; g.fill(); g.strokeStyle = "#8fb4e8"; g.lineWidth = 4; g.stroke();
    }
  }
  g.restore();
}

/** La ayuda: un aro en el suelo donde conviene ir o alrededor de quien asoma. */
function pintarPista(g: CanvasRenderingContext2D, escena: Escena, estado: EstadoNieve, quieto: boolean) {
  const ayuda = pista(estado);
  if (!ayuda) return;
  const late = quieto ? 0 : Math.sin(estado.tiempo * 8) * 6, { talla } = escena;
  g.strokeStyle = "#2f9e5b"; g.lineWidth = 9;
  g.beginPath();
  if (ayuda.dice === "aparta") { const { x, y } = delante(escena, ayuda.carril); g.ellipse(x, y - 4, (92 + late) * talla, (32 + late / 3) * talla, 0, 0, Math.PI * 2); }
  else { const { x, y } = detras(escena, ayuda.carril); g.arc(x, y - 128 * talla, (112 + late) * talla, 0, Math.PI * 2); }
  g.stroke();
}

export function pintar(g: CanvasRenderingContext2D, escena: Escena, estado: EstadoNieve, arte: Arte, salpicaduras: readonly Salpicadura[], quieto: boolean) {
  pintarFondo(g, escena, arte);
  for (let carril = 0; carril < CARRILES; carril++) pintarMuro(g, escena, carril, estado, arte, quieto);
  pintarMarcas(g, escena, estado, quieto);
  pintarPista(g, escena, estado, quieto);
  // Lo que viene de lejos pasa por detrás de Noa hasta que casi le llega.
  for (const bola of estado.bolas) pintarBola(g, escena, bola, arte, estado.tiempo, quieto);
  pintarNoa(g, escena, estado, arte, quieto);
  for (const bola of estado.bolas) if (!bola.deNoa && (estado.tiempo - bola.sale) / (bola.llega - bola.sale) > 0.85) pintarBola(g, escena, bola, arte, estado.tiempo, quieto);
  for (const una of salpicaduras) pintarSalpicadura(g, una, estado.tiempo, escena.talla);
  if (!quieto) pintarCopos(g, escena, estado.tiempo);
}
