/**
 * La escena de «La ruta del tesoro» sobre un lienzo (issue 750; el arte sale de `prototypes/tools/ruta-capitan-recorte.py`, issue 752): el barco del Capitán arriba (a la izquierda en apaisado)
 * y, debajo, el cielo por el que navega Noa, con su camino, las monedas, los nubarrones, el cofre y las dianas. El camino,
 * las monedas y las dianas van por código.
 */
import { abierto, descansa, dentro, mareada, MAREO, DIANA, nubesEn, pista, tropieza, viajeDe, type EstadoRuta, type Mundo, type Punto, type Suceso } from "./rutaCapitan.ts";

type Sitio = { x: number; y: number };
/** `cielo` es por donde se navega; `k`, lo que mide en la escena una unidad de las reglas, para que quepa igual en cualquier pantalla. `capitan` es el centro de abajo de su barco, de ancho `barco`, y `proa`, hacia dónde mira su cañón: siempre al cielo. */
export type Escena = { ancho: number; alto: number; cielo: Sitio & { ancho: number; alto: number }; k: number; capitan: Sitio; barco: number; proa: 1 | -1 };
export type Arte = Record<"vertical" | "apaisado" | "capitan" | "barco" | "barquito" | "nube" | "cofre" | "bala" | "hoja" | "victoria", HTMLImageElement>;
/** Casillas de la hoja del Capitán. */
export const CAPITAN = { quieto: 0, busca: 1, dispara: 2, saluda: 3 } as const;
/** Algo que se enseña un momento en un sitio del cielo. */
export type Efecto = Punto & { cual: Extract<Suceso, "moneda" | "salpica" | "tocada" | "choca">; cuando: number };

const TINTA = "#2f1d33", ORO = "#ffd43b", VUELTA = Math.PI * 2;
/** Lado, en unidades, del cuadrado que ocuparía el cielo. */
const LADO = 720;

export function escenaPara(ancho: number, alto: number): Escena {
  if (!(ancho > 0 && alto > 0)) return escenaPara(800, 1200);
  let largo = 800, a = Math.round(800 * alto / ancho), cielo: Escena["cielo"], capitan: Sitio, barco: number;
  if (ancho < alto * 1.3) {
    const arriba = Math.min(330, a * 0.27);
    cielo = { x: 70, y: arriba + 66, ancho: 660, alto: a - arriba - 66 - 62 };
    capitan = { x: 520, y: arriba }; barco = (arriba - 14) / 0.95;
  } else {
    largo = Math.round(640 * ancho / alto); a = 640;
    const lado = Math.min(330, largo * 0.27);
    cielo = { x: lado + 62, y: 76, ancho: largo - lado - 62 - 66, alto: 500 };
    capitan = { x: lado / 2 + 8, y: 545 }; barco = lado * 0.98;
  }
  return { ancho: largo, alto: a, cielo, k: Math.min(1.2, Math.sqrt(cielo.ancho * cielo.alto) / LADO), capitan, barco, proa: ancho < alto * 1.3 ? -1 : 1 };
}
export const mundoDe = ({ cielo, k }: Escena): Mundo => ({ ancho: cielo.ancho / k, alto: cielo.alto / k });
export const enEscena = ({ cielo }: Escena, { x, y }: Punto): Sitio => ({ x: cielo.x + x * cielo.ancho, y: cielo.y + y * cielo.alto });
export const enCielo = ({ cielo }: Escena, x: number, y: number): Punto => dentro({ x: (x - cielo.x) / cielo.ancho, y: (y - cielo.y) / cielo.alto });

const lista = (img: HTMLImageElement) => img.complete && img.naturalWidth > 0;
/** Pinta una casilla de una hoja en fila, centrada en (x, y). */
function casilla(g: CanvasRenderingContext2D, img: HTMLImageElement, columna: number, columnas: number, x: number, y: number, ancho: number) {
  if (!lista(img)) return;
  const celda = img.naturalWidth / columnas, alto = ancho * img.naturalHeight / celda;
  g.drawImage(img, columna * celda, 0, celda, img.naturalHeight, x - ancho / 2, y - alto / 2, ancho, alto);
}

function pintarFondo(g: CanvasRenderingContext2D, { ancho, alto }: Escena, arte: Arte) {
  g.fillStyle = "#8fd0f5"; g.fillRect(0, 0, ancho, alto);
  const fondo = ancho < alto ? arte.vertical : arte.apaisado;
  if (!lista(fondo)) return;
  const escala = Math.max(ancho / fondo.naturalWidth, alto / fondo.naturalHeight), w = fondo.naturalWidth * escala, h = fondo.naturalHeight * escala;
  g.drawImage(fondo, (ancho - w) / 2, (alto - h) / 2, w, h);
}

/** El barco del Capitán: lo que mide de alto por cada unidad de ancho. */
const CASCO = 255 / 804;
function pintarCapitan(g: CanvasRenderingContext2D, { capitan, barco, proa }: Escena, estado: EstadoRuta, arte: Arte, quieto: boolean) {
  const bala = estado.balas[0], desde = bala ? estado.tiempo - bala.sale : 9;
  const pose = descansa(estado) ? CAPITAN.saluda : desde < 0.6 ? CAPITAN.dispara : desde < 1.5 ? CAPITAN.busca : CAPITAN.quieto;
  const y = capitan.y + (quieto ? 0 : Math.sin(estado.tiempo * 1.6) * 6), alto = barco * CASCO;
  // Los dibujos miran a la izquierda.
  g.save(); g.translate(capitan.x, 0); g.scale(-proa, 1);
  // Va de pie en la cubierta baja: la borda le tapa las botas.
  if (lista(arte.capitan)) {
    const celda = arte.capitan.naturalWidth / 4, h = barco * 0.7, w = h * celda / arte.capitan.naturalHeight;
    g.drawImage(arte.capitan, pose * celda, 0, celda, arte.capitan.naturalHeight, barco * 0.015 - w / 2, y - alto * 0.7 - h, w, h);
  }
  if (lista(arte.barco)) g.drawImage(arte.barco, -barco / 2, y - alto, barco, alto);
  g.restore();
}
/** Por dónde salen las balas: la boca de su cañón. */
const bocaDe = ({ capitan, barco, proa }: Escena): Sitio => ({ x: capitan.x + proa * barco * 0.45, y: capitan.y - barco * CASCO * 0.47 });

function pintarCamino(g: CanvasRenderingContext2D, escena: Escena, estado: EstadoRuta, puntos: readonly Punto[]) {
  if (puntos.length < 2) return;
  const mundo = mundoDe(escena), nubes = nubesEn(estado), { k } = escena;
  g.lineCap = "round"; g.lineJoin = "round";
  const trazo = (ancho: number, color: string) => { g.beginPath(); puntos.forEach((punto, i) => { const { x, y } = enEscena(escena, punto); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.lineWidth = ancho * k; g.strokeStyle = color; g.stroke(); };
  trazo(20, TINTA); trazo(12, "#fff6e3");
  // Lo que pasa por un nubarrón se ve naranja antes de chocar.
  g.lineWidth = 12 * k; g.strokeStyle = "#ff7a2f";
  for (let i = 1; i < puntos.length; i++) if (tropieza(mundo, nubes, puntos[i - 1], puntos[i])) { const a = enEscena(escena, puntos[i - 1]), b = enEscena(escena, puntos[i]); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
  const fin = enEscena(escena, puntos.at(-1)!);
  g.beginPath(); g.arc(fin.x, fin.y, 15 * k, 0, VUELTA); g.fillStyle = "#e5484d"; g.fill(); g.lineWidth = 5 * k; g.strokeStyle = TINTA; g.stroke();
  g.lineCap = "butt";
}

/** La ayuda: puntitos blancos y un dedo que los recorre desde el barco. */
function pintarPista(g: CanvasRenderingContext2D, escena: Escena, estado: EstadoRuta, puntos: readonly Punto[], quieto: boolean) {
  const sitios = puntos.map((punto) => enEscena(escena, punto)), largos = sitios.map((sitio, i) => i ? Math.hypot(sitio.x - sitios[i - 1].x, sitio.y - sitios[i - 1].y) : 0), total = largos.reduce((a, b) => a + b, 0), { k } = escena;
  const en = (cuanto: number) => { let i = 1; while (i < sitios.length - 1 && cuanto > largos[i]) cuanto -= largos[i++]; const parte = largos[i] ? Math.min(1, cuanto / largos[i]) : 0; return { x: sitios[i - 1].x + (sitios[i].x - sitios[i - 1].x) * parte, y: sitios[i - 1].y + (sitios[i].y - sitios[i - 1].y) * parte }; };
  for (let d = 70 * k; d < total; d += 34 * k) { const { x, y } = en(d); g.beginPath(); g.arc(x, y, 8 * k, 0, VUELTA); g.fillStyle = "#ffffff"; g.fill(); g.lineWidth = 4 * k; g.strokeStyle = TINTA; g.stroke(); }
  const dedo = en(quieto ? total : total * ((estado.tiempo * 0.45) % 1));
  g.beginPath(); g.arc(dedo.x, dedo.y, 24 * k, 0, VUELTA); g.fillStyle = "rgba(255,255,255,.75)"; g.fill(); g.lineWidth = 6 * k; g.strokeStyle = TINTA; g.stroke();
}

function pintarMoneda(g: CanvasRenderingContext2D, x: number, y: number, radio: number, giro: number) {
  g.save(); g.translate(x, y); g.scale(Math.max(0.25, Math.abs(Math.cos(giro))), 1);
  g.beginPath(); g.arc(0, 0, radio, 0, VUELTA); g.fillStyle = ORO; g.fill(); g.lineWidth = radio * 0.2; g.strokeStyle = TINTA; g.stroke();
  g.beginPath(); g.arc(0, 0, radio * 0.72, 0, VUELTA); g.lineWidth = radio * 0.13; g.strokeStyle = "#e09a1f"; g.stroke();
  g.beginPath();
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = radio * (i % 2 ? 0.24 : 0.52); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  g.closePath(); g.fillStyle = "#fff6c9"; g.fill();
  g.restore();
}

function pintarCofre(g: CanvasRenderingContext2D, escena: Escena, estado: EstadoRuta, arte: Arte, quieto: boolean) {
  const { x, y } = enEscena(escena, viajeDe(estado).cofre), { k } = escena, listo = abierto(estado);
  if (listo) {
    // Los rayos dicen «ven aquí».
    g.save(); g.translate(x, y); g.rotate(quieto ? 0 : estado.tiempo * 0.6); g.fillStyle = "rgba(255,226,110,.8)";
    for (let i = 0; i < 8; i++) { g.rotate(VUELTA / 8); g.beginPath(); g.moveTo(0, 0); g.lineTo(-16 * k, -96 * k); g.lineTo(16 * k, -96 * k); g.closePath(); g.fill(); }
    g.restore();
  }
  const salta = listo && !quieto ? Math.abs(Math.sin(estado.tiempo * 5)) * 8 * k : 0;
  casilla(g, arte.cofre, descansa(estado) ? 1 : 0, 2, x, y - 14 * k - salta, 104 * k);
}

function pintarBarco(g: CanvasRenderingContext2D, escena: Escena, estado: EstadoRuta, arte: Arte, quieto: boolean) {
  const { x, y } = enEscena(escena, estado.barco), { k } = escena, mareo = (estado.tiempo - estado.golpe) / MAREO;
  const fiesta = descansa(estado);
  g.save(); g.translate(x, y + (quieto ? 0 : Math.sin(estado.tiempo * 3) * 3 * k));
  if (mareada(estado) && !quieto) g.rotate(Math.sin(mareo * VUELTA * 2) * 0.5 * (1 - mareo));
  // Mientras no le puede pasar nada, parpadea.
  if (!mareada(estado) && estado.tiempo - estado.golpe < 2 && !quieto) g.globalAlpha = 0.65 + 0.35 * Math.sin(estado.tiempo * 20);
  if (estado.mira < 0) g.scale(-1, 1);
  if (lista(arte.barquito)) {
    const { naturalWidth: w, naturalHeight: h } = arte.barquito, ancho = 132 * k, alto = ancho * h / w, arriba = -alto * 0.62;
    g.drawImage(arte.barquito, -ancho / 2, arriba, ancho, alto);
    // Noa va en la proa, delante de la vela, y la borda le tapa los pies.
    const img = fiesta ? arte.victoria : arte.hoja;
    if (lista(img)) {
      const [corte, largo, tramo] = fiesta ? [0, img.naturalWidth, img.naturalHeight] : [14, img.naturalWidth / 4 - 28, 342];
      const altura = (fiesta ? 84 : 72) * k, anchura = altura * largo / tramo;
      g.drawImage(img, corte, 0, largo, tramo, 20 * k - anchura / 2, arriba + alto * 0.84 - altura, anchura, altura);
    }
    g.drawImage(arte.barquito, 0, h * BORDA, w, h * (1 - BORDA), -ancho / 2, arriba + alto * BORDA, ancho, alto * (1 - BORDA));
  }
  g.restore();
}
/** Desde aquí hacia abajo, el casco del barquito va por delante de Noa. */
const BORDA = 0.67;

/** La diana en el sitio donde va a caer; el aro de fuera se cierra y, cuando llega al de dentro, cae. */
function pintarDiana(g: CanvasRenderingContext2D, escena: Escena, estado: EstadoRuta, bala: EstadoRuta["balas"][number], quieto: boolean) {
  const { x, y } = enEscena(escena, bala), { k } = escena, r = DIANA * k, parte = Math.min(1, (estado.tiempo - bala.sale) / (bala.llega - bala.sale));
  g.beginPath(); g.arc(x, y, r, 0, VUELTA); g.fillStyle = "rgba(229,72,77,.32)"; g.fill();
  g.setLineDash([18 * k, 12 * k]); g.lineDashOffset = quieto ? 0 : -estado.tiempo * 40; g.lineWidth = 7 * k; g.strokeStyle = "#c92f3a"; g.stroke(); g.setLineDash([]);
  g.beginPath(); g.arc(x, y, r * (0.25 + 0.75 * (1 - parte)), 0, VUELTA); g.lineWidth = 6 * k; g.strokeStyle = "#ffffff"; g.stroke();
  g.lineWidth = 10 * k; g.strokeStyle = "#c92f3a"; g.lineCap = "round";
  for (const lado of [-1, 1]) { g.beginPath(); g.moveTo(x - 15 * k, y - lado * 15 * k); g.lineTo(x + 15 * k, y + lado * 15 * k); g.stroke(); }
  g.lineCap = "butt";
}
function pintarBala(g: CanvasRenderingContext2D, escena: Escena, estado: EstadoRuta, { bala }: Arte, una: EstadoRuta["balas"][number]) {
  const parte = Math.min(1, (estado.tiempo - una.sale) / (una.llega - una.sale)), desde = bocaDe(escena), hasta = enEscena(escena, una);
  const x = desde.x + (hasta.x - desde.x) * parte, y = desde.y + (hasta.y - desde.y) * parte - Math.sin(parte * Math.PI) * 130 * escena.k;
  casilla(g, bala, 0, 1, x, y, (44 + Math.sin(parte * Math.PI) * 30) * escena.k);
}

export const SEGUNDOS_EFECTO = 0.7;
function pintarEfecto(g: CanvasRenderingContext2D, escena: Escena, efecto: Efecto, tiempo: number) {
  const parte = (tiempo - efecto.cuando) / SEGUNDOS_EFECTO, { x, y } = enEscena(escena, efecto), { k } = escena;
  if (parte < 0 || parte >= 1) return;
  g.globalAlpha = 1 - parte * parte;
  const color = efecto.cual === "moneda" ? ORO : "#ffffff";
  for (let i = 0; i < 9; i++) {
    const a = i * VUELTA / 9, lejos = (30 + 70 * Math.sqrt(parte)) * k, radio = (efecto.cual === "moneda" ? 9 : 17) * (1 - parte * 0.5) * k;
    g.beginPath(); g.arc(x + Math.cos(a) * lejos, y + Math.sin(a) * lejos, radio, 0, VUELTA); g.fillStyle = color; g.fill(); g.lineWidth = 4 * k; g.strokeStyle = TINTA; g.stroke();
  }
  g.globalAlpha = 1;
}

export function pintar(g: CanvasRenderingContext2D, escena: Escena, estado: EstadoRuta, arte: Arte, efectos: readonly Efecto[], quieto: boolean) {
  const { k } = escena, ayuda = pista(estado, mundoDe(escena));
  pintarFondo(g, escena, arte);
  pintarCapitan(g, escena, estado, arte, quieto);
  for (const bala of estado.balas) pintarDiana(g, escena, estado, bala, quieto);
  pintarCofre(g, escena, estado, arte, quieto);
  if (estado.camino.length) pintarCamino(g, escena, estado, [estado.barco, ...estado.camino]);
  estado.monedas.forEach((moneda, i) => { if (!moneda.cogida) { const { x, y } = enEscena(escena, moneda); pintarMoneda(g, x, y, 30 * k, quieto ? 0 : estado.tiempo * 2 + i); } });
  if (!descansa(estado)) nubesEn(estado).forEach((nube, i) => { const { x, y } = enEscena(escena, nube); casilla(g, arte.nube, 0, 2, x, y + (quieto ? 0 : Math.sin(estado.tiempo * 2 + i) * 4 * k), 178 * k); });
  if (ayuda) pintarPista(g, escena, estado, ayuda, quieto);
  pintarBarco(g, escena, estado, arte, quieto);
  for (const efecto of efectos) pintarEfecto(g, escena, efecto, estado.tiempo);
  for (const bala of estado.balas) pintarBala(g, escena, estado, arte, bala);
}
