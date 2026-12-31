/**
 * La escena de «El puente del Gran Lobo» sobre un lienzo (issue 671): el río visto desde arriba, el puente que sube por el
 * centro y las dos orillas con las madrigueras de los lobitos. La vista sigue a Noa río arriba. El arte sale de
 * `prototypes/tools/puente-lobo-recorte.py` (issue 673); los lobitos y el tronco son los del bosque de la casa.
 */
import { COLUMNAS, completado, esFarol, FILAS_POR_TRAMO, pista, SALIDA, SEGUNDOS_CHAPUZON, sitio, troncos, type Casilla, type EstadoPuente, type Paso } from "./puenteLobo.ts";

/** La escena: 800 de ancho en vertical y 640 de alto en apaisado; `y` es dónde se ve la fila de la que parte la vista. */
export type Escena = { ancho: number; alto: number; x: number; y: number };
export type Arte = Record<"rio" | "lobo" | "tabla" | "tablaPaso" | "balsa" | "farol" | "madriguera" | "pino" | "borde" | "carbon" | "nube" | "tronco" | "hoja" | "victoria", HTMLImageElement>;

export function escenaPara(ancho: number, alto: number): Escena {
  if (!(ancho > 0 && alto > 0)) return escenaPara(800, 1200);
  if (ancho < alto) {
    const altura = Math.round(800 * alto / ancho);
    return { ancho: 800, alto: altura, x: 400, y: Math.round(altura * 0.78) };
  }
  const largo = Math.round(640 * ancho / alto);
  return { ancho: largo, alto: 640, x: largo / 2, y: 500 };
}

export const ANCHO_TABLA = 132;
export const FONDO_TABLA = 100;
const TINTA = "#2f1d33";
/** Medio río: de aquí para fuera, la orilla. */
const MEDIO_RIO = 318;
const ALTO_NOA = 150;
const ALTO_LOBO = 196;
/** Casillas de la hoja del Gran Lobo. */
const LOBO = { quieto: 0, aulla: 1, brinca: 2, risa: 3 } as const;
/** En la lámina del río, lo que mide de ancho el agua, y el color de su hierba. */
const AGUA_DE_LA_LAMINA = 398;
const HIERBA = "#1d443b";
/** Lo que tarda el Gran Lobo en irse al farol siguiente, después de aullar. */
const AULLIDO = 1.3;
const BRINCO = 1.1;
const CENTRO = (COLUMNAS - 1) / 2;
const lista = (img: HTMLImageElement) => img.complete && img.naturalWidth > 0;

export const aPantalla = (escena: Escena, vista: number, { fila, columna }: Casilla) =>
  ({ x: escena.x + (columna - CENTRO) * ANCHO_TABLA, y: escena.y - (fila - vista) * FONDO_TABLA });
export const aPuente = (escena: Escena, vista: number, x: number, y: number): Casilla =>
  ({ fila: vista + (escena.y - y) / FONDO_TABLA, columna: CENTRO + (x - escena.x) / ANCHO_TABLA });

/** Un número fijo para cada sitio, para repartir pinos y piedras sin que bailen. */
const azarDe = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); };

function caja(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, relleno: string, radio = 10) {
  g.beginPath(); g.roundRect(x, y, w, h, radio); g.fillStyle = relleno; g.fill();
  g.strokeStyle = TINTA; g.lineWidth = 5; g.stroke();
}

/** Pinta una casilla de una hoja con el centro de abajo en (x, y), mirando a la derecha o, con -1, al revés. */
function pintarCasilla(g: CanvasRenderingContext2D, hoja: HTMLImageElement, columnas: number, columna: number, x: number, y: number, alto: number, mira = 1) {
  if (!lista(hoja)) return;
  const w = hoja.naturalWidth / columnas, h = hoja.naturalHeight, ancho = alto * w / h;
  g.save(); g.translate(x, y); g.scale(mira, 1);
  g.drawImage(hoja, columna * w, 0, w, h, -ancho / 2, -alto, ancho, alto);
  g.restore();
}

function pintarRio(g: CanvasRenderingContext2D, escena: Escena, vista: number, tiempo: number, rio: HTMLImageElement) {
  const { ancho, alto, x } = escena, baja = vista * FONDO_TABLA;
  g.fillStyle = "#1b2a5c"; g.fillRect(0, 0, ancho, alto);
  if (lista(rio)) {
    // La lámina casa consigo misma, así que se repite río arriba.
    const escala = MEDIO_RIO * 2 / AGUA_DE_LA_LAMINA, w = rio.naturalWidth * escala, h = rio.naturalHeight * escala;
    if (w < ancho) { g.fillStyle = "#17303a"; g.fillRect(0, 0, x - MEDIO_RIO, alto); g.fillRect(x + MEDIO_RIO, 0, x, alto); }
    for (let y = ((baja % h) + h) % h - h; y < alto; y += h) g.drawImage(rio, x - w / 2, Math.floor(y), w, Math.ceil(h) + 1);
  }
  // Rizos de luna que bajan despacio con la corriente.
  const corriente = baja + tiempo * 26, cada = 92;
  g.fillStyle = "rgba(120,160,230,.4)";
  for (let i = Math.floor(-corriente / cada) - 1; i * cada + corriente < alto + cada; i++) {
    const largo = 30 + azarDe(i) * 50;
    g.fillRect(x - MEDIO_RIO + 40 + azarDe(i + 0.5) * (MEDIO_RIO * 2 - 80 - largo), i * cada + corriente, largo, 5);
  }
}

/** La hierba de la salida y la de la llegada, de orilla a orilla, con su borde y unos pinos. */
function pintarPrados(g: CanvasRenderingContext2D, escena: Escena, vista: number, ultima: number, { borde, pino }: Arte) {
  const salida = aPantalla(escena, vista, { fila: -0.75, columna: 0 }).y, llegada = aPantalla(escena, vista, { fila: ultima + 0.75, columna: 0 }).y;
  const izquierda = escena.x - MEDIO_RIO, w = MEDIO_RIO * 2;
  const prado = (y: number, alto: number, filo: number, giro: 1 | -1) => {
    g.fillStyle = HIERBA; g.fillRect(izquierda - 40, y, w + 80, alto);
    if (lista(borde)) { g.save(); g.translate(0, filo); g.scale(1, giro); g.drawImage(borde, izquierda, -34, w, w * borde.naturalHeight / borde.naturalWidth); g.restore(); }
  };
  const pinar = (y: number, hileras: number) => {
    for (let hilera = 0; hilera < hileras; hilera++) for (let i = -2; i <= 2; i++) {
      const n = hilera * 7 + i;
      pintarCasilla(g, pino, 1, 0, escena.x + (i + (hilera % 2) / 2 - 0.25) * 124 + azarDe(n) * 26, y + hilera * 130 + azarDe(n + 0.5) * 40, 150);
    }
  };
  if (salida < escena.alto + 40) {
    prado(salida, escena.alto - salida + 40, salida, 1);
    pinar(salida + 190, 1);
  }
  if (llegada > -40) {
    prado(-40, llegada + 40, llegada, -1);
    pinar(llegada - 110 - 4 * 130, 5);
  }
}

function pintarTabla(g: CanvasRenderingContext2D, x: number, y: number, ancho: number, dibujo: HTMLImageElement) {
  const w = ancho - 4, h = FONDO_TABLA - 10;
  g.fillStyle = "rgba(8,12,34,.45)"; g.fillRect(x - w / 2 + 4, y - h / 2 + 10, w - 4, h);
  if (lista(dibujo)) g.drawImage(dibujo, x - w / 2, y - h / 2, w, h);
}

/** El carril de un paso, de orilla a orilla: dos listones sobre estacas clavadas en el río, por los que resbalan los troncos. */
function pintarCarril(g: CanvasRenderingContext2D, escena: Escena, y: number) {
  const desde = escena.x - MEDIO_RIO - 34, largo = MEDIO_RIO * 2 + 68, cada = 66;
  const madera = (x: number, arriba: number, w: number, h: number, color: string, luz: string) => {
    g.fillStyle = TINTA; g.fillRect(x - 3, arriba - 3, w + 6, h + 6);
    g.fillStyle = color; g.fillRect(x, arriba, w, h);
    g.fillStyle = luz; g.fillRect(x, arriba, w, 3);
  };
  for (let x = desde + 18; x < desde + largo; x += cada) {
    if (Math.abs(x - escena.x) < MEDIO_RIO - 10) { g.fillStyle = "rgba(120,160,230,.5)"; g.fillRect(x - 9, y + 50, 32, 4); }
    madera(x, y - 2, 14, 52, "#5e3b26", "#7c5236");
  }
  for (const liston of [2, 28]) madera(desde, y + liston, largo, 9, "#9a6a42", "#c08a58");
}

function pintarFarol(g: CanvasRenderingContext2D, x: number, y: number, encendido: boolean, dibujo: HTMLImageElement) {
  if (encendido) {
    const luz = g.createRadialGradient(x, y - 128, 10, x, y - 128, 130);
    luz.addColorStop(0, "rgba(255,217,90,.6)"); luz.addColorStop(1, "rgba(255,217,90,0)");
    g.fillStyle = luz; g.fillRect(x - 130, y - 258, 260, 260);
  }
  pintarCasilla(g, dibujo, 2, Number(encendido), x, y, 172);
}

/** Los lobitos de un paso: duermen en su madriguera, avisan dando golpecitos y cruzan montados en su tronco. */
function pintarPaso(g: CanvasRenderingContext2D, escena: Escena, vista: number, fila: number, paso: Paso, estado: EstadoPuente, arte: Arte, quieto: boolean) {
  const { avisa, columnas } = troncos(paso, estado.tiempo);
  const lobito = fila % 4 ? arte.carbon : arte.nube;
  const y = aPantalla(escena, vista, { fila, columna: 0 }).y;
  const columnaDe = (recorrido: number) => paso.lado === 1 ? recorrido : COLUMNAS - 1 - recorrido;
  const casa = aPantalla(escena, vista, { fila, columna: columnaDe(SALIDA - 0.25) }).x;
  pintarCasilla(g, arte.madriguera, 1, 0, casa - paso.lado * 34, y + 38, 126);
  const montado = (columna: number, pose: number, tiembla: number, claro: number) => {
    const x = aPantalla(escena, vista, { fila, columna }).x + tiembla;
    g.save(); g.globalAlpha = claro;
    g.fillStyle = "rgba(10,16,40,.5)"; g.fillRect(x - 62, y + 32, 124, 7);
    // Los lobitos de la hoja miran a la izquierda, y el tronco enseña el corte por delante.
    pintarCasilla(g, lobito, 10, pose, x, y - 10, 104, -paso.lado);
    pintarCasilla(g, arte.tronco, 1, 0, x, y + 32, 50, paso.lado);
    g.restore();
  };
  // Los que esperan: uno o, si salen dos, el segundo detrás.
  const quedan = (paso.dobles ? 2 : 1) - columnas.length;
  const cruzando = columnas.length > 0;
  if (!cruzando || (paso.dobles && quedan === 1 && Math.abs(columnas[0] - columnaDe(SALIDA)) < 2.4)) {
    for (let i = quedan - 1; i >= 0; i--) {
      const despierto = avisa || cruzando;
      montado(columnaDe(SALIDA - 0.1 - i * 0.55), despierto ? 7 : 5, despierto && !quieto ? Math.sin(estado.tiempo * 34) * 4 : 0, 1);
    }
  }
  for (const columna of columnas) {
    const recorrido = paso.lado === 1 ? columna : COLUMNAS - 1 - columna;
    montado(columna, quieto ? 1 : 1 + Math.floor(estado.tiempo * 8) % 4, 0, Math.min(1, Math.max(0, (3.6 - recorrido) * 2.5)));
  }
  if (avisa) {
    const x = aPantalla(escena, vista, { fila, columna: columnaDe(SALIDA + 0.35) }).x;
    caja(g, x - 20, y - 132, 40, 46, "#ffd95a", 10);
    g.fillStyle = TINTA; g.fillRect(x - 4, y - 124, 8, 18); g.fillRect(x - 4, y - 101, 8, 8);
  }
}

/** El Gran Lobo espera en el farol siguiente; cuando Noa llega, aúlla y se va de un brinco al otro. */
export function sitioDelLobo(estado: EstadoPuente): { fila: number; brinco: number; aulla: boolean } {
  const siguiente = (estado.faroles + 1) * FILAS_POR_TRAMO, desde = estado.faroles * FILAS_POR_TRAMO, luego = estado.tiempo - estado.farolEn;
  if (completado(estado)) return { fila: desde, brinco: 0, aulla: false };
  if (estado.faroles === 0 || luego > AULLIDO + BRINCO) return { fila: siguiente, brinco: 0, aulla: false };
  if (luego < AULLIDO) return { fila: desde, brinco: 0, aulla: true };
  const parte = (luego - AULLIDO) / BRINCO;
  return { fila: desde + (siguiente - desde) * parte, brinco: Math.sin(parte * Math.PI), aulla: false };
}

/** Sitio que pide el Gran Lobo por encima de su fila para verse entero. */
const HUECO_LOBO = ALTO_LOBO + 12;
/** Lo que puede adelantarse la vista, en filas, sin que Noa se salga por abajo. */
const ADELANTO = 0.8;
/**
 * La fila por la que debe ir la vista: la de Noa, salvo que el borde de arriba cortara al Gran Lobo. Entonces se adelanta
 * un poco para verlo entero o se queda atrás hasta que quepa.
 */
export function vistaPara(escena: Escena, estado: EstadoPuente): number {
  const { fila } = sitio(estado), lobo = sitioDelLobo(estado);
  if (completado(estado) || lobo.brinco) return fila;
  const fuera = lobo.fila - escena.y / FONDO_TABLA - 0.4, entero = lobo.fila - (escena.y - HUECO_LOBO) / FONDO_TABLA;
  if (fila <= fuera || fila >= entero) return fila;
  return fila >= entero - ADELANTO ? entero : fuera;
}

function pintarLobo(g: CanvasRenderingContext2D, escena: Escena, vista: number, estado: EstadoPuente, arte: Arte) {
  const { fila, brinco, aulla } = sitioDelLobo(estado);
  const { x, y } = aPantalla(escena, vista, { fila, columna: COLUMNAS - 0.08 });
  if (!brinco) { g.fillStyle = "rgba(10,16,40,.4)"; g.beginPath(); g.ellipse(x, y + 24, 66, 15, 0, 0, Math.PI * 2); g.fill(); }
  const pose = completado(estado) ? LOBO.risa : aulla ? LOBO.aulla : brinco ? LOBO.brinca : LOBO.quieto;
  pintarCasilla(g, arte.lobo, 4, pose, x, y + 28 - brinco * 90, ALTO_LOBO);
}

function pintarNoa(g: CanvasRenderingContext2D, escena: Escena, vista: number, estado: EstadoPuente, arte: Arte, quieto: boolean) {
  const hoja = (columna: number, arriba: number, alto: number, x: number, y: number, mira: number) => {
    if (!lista(arte.hoja)) return;
    const celda = arte.hoja.naturalWidth / 4, ancho = ALTO_NOA * (celda - 28) / 300, largo = ALTO_NOA * alto / 300;
    g.save(); g.translate(x, y); g.scale(mira, 1);
    g.drawImage(arte.hoja, columna * celda + 14, arriba, celda - 28, alto, -ancho / 2, -largo, ancho, largo);
    g.restore();
  };
  const { chapuzon } = estado;
  if (chapuzon) {
    // El tronco la lleva de lado, cae con un «chof» y flota mareada hasta que vuelve al farol.
    const luego = estado.tiempo - chapuzon.cuando, empuje = Math.min(1, luego / 0.35);
    // Cae al otro lado del carril, donde se ve el agua.
    const { x, y } = aPantalla(escena, vista, { fila: chapuzon.fila + empuje * 0.44, columna: chapuzon.columna + chapuzon.lado * empuje * 1.05 });
    g.save();
    g.globalAlpha = Math.min(1, Math.max(0, (SEGUNDOS_CHAPUZON - luego) * 4));
    if (empuje < 1) hoja(2, 668, 300, x, y + 30 - Math.sin(empuje * Math.PI) * 40, estado.mira);
    else {
      const flota = quieto ? 0 : Math.sin(estado.tiempo * 6) * 4, abre = Math.min(1, (luego - 0.35) / 0.4);
      g.strokeStyle = "#bfe0ff"; g.lineWidth = 6;
      g.beginPath(); g.ellipse(x, y + 24, 44 + abre * 36, 14 + abre * 10, 0, 0, Math.PI * 2); g.stroke();
      g.save(); g.beginPath(); g.rect(x - 120, y - 200, 240, 226); g.clip();
      hoja(2, 668, 300, x, y + 62 + flota, estado.mira);
      g.restore();
      g.fillStyle = "#dff0ff";
      for (let i = -2; i <= 2; i++) { const alto = Math.sin(Math.min(1, abre) * Math.PI) * (70 - Math.abs(i) * 14); g.fillRect(x + i * 26 - 5, y + 10 - alto, 10, 14 * (1 - abre)); }
    }
    g.restore();
    return;
  }
  const { x, y } = aPantalla(escena, vista, sitio(estado));
  g.fillStyle = "rgba(20,8,20,.35)"; g.beginPath(); g.ellipse(x, y + 28, 42, 12, 0, 0, Math.PI * 2); g.fill();
  if (completado(estado) && lista(arte.victoria)) {
    const alto = ALTO_NOA * 1.3, ancho = alto * arte.victoria.naturalWidth / arte.victoria.naturalHeight;
    g.drawImage(arte.victoria, x - ancho / 2, y + 34 - alto, ancho, alto);
  } else if (estado.andado < 1) hoja(quieto ? 0 : Math.floor(estado.tiempo * 10) % 4, 360, 300, x, y + 34, estado.mira);
  else hoja(0, 0, 342, x, y + 34, estado.mira);
}

export function pintar(g: CanvasRenderingContext2D, escena: Escena, vista: number, estado: EstadoPuente, arte: Arte, tocada: { casilla: Casilla; claro: number } | null, quieto: boolean) {
  const { filas, tiempo } = estado, ultima = filas.length - 1;
  pintarRio(g, escena, vista, quieto ? 0 : tiempo, arte.rio);
  pintarPrados(g, escena, vista, ultima, arte);
  const primera = Math.max(0, Math.floor(aPuente(escena, vista, 0, escena.alto + 60).fila)), final = Math.min(ultima, Math.ceil(aPuente(escena, vista, 0, 0).fila + 1));
  for (let fila = final; fila >= primera; fila--) {
    const y = aPantalla(escena, vista, { fila, columna: 0 }).y;
    // Las balsas de los faroles son más anchas: caben el farol y el Gran Lobo.
    if (esFarol(fila)) pintarTabla(g, escena.x, y, ANCHO_TABLA * (COLUMNAS + 1.7), arte.balsa);
    else for (const columna of filas[fila].tablas) pintarTabla(g, aPantalla(escena, vista, { fila, columna }).x, y, ANCHO_TABLA, filas[fila].paso ? arte.tablaPaso : arte.tabla);
    if (filas[fila].paso) pintarCarril(g, escena, y);
  }
  const marca = (casilla: Casilla, color: string, crece: number) => {
    const { x, y } = aPantalla(escena, vista, casilla);
    g.strokeStyle = color; g.lineWidth = 7; g.beginPath(); g.roundRect(x - 52 - crece, y - 32 - crece, 104 + crece * 2, 64 + crece * 2, 16); g.stroke();
  };
  const ayuda = pista(estado);
  if (ayuda) marca(ayuda.casilla, ayuda.dice === "espera" ? "#ffb35c" : "#ffe14a", quieto ? 0 : 3 + Math.sin(tiempo * 6) * 3);
  if (tocada) marca(tocada.casilla, `rgba(255,255,255,${tocada.claro})`, 0);

  // De atrás adelante, para que cada cual tape lo que tiene detrás.
  const deNoa = Math.floor(estado.chapuzon?.fila ?? sitio(estado).fila), deLobo = Math.floor(sitioDelLobo(estado).fila);
  for (let fila = Math.max(final, deLobo); fila >= Math.min(primera, deNoa); fila--) {
    if (filas[fila] && esFarol(fila) && fila > 0) pintarFarol(g, aPantalla(escena, vista, { fila, columna: -0.95 }).x, aPantalla(escena, vista, { fila, columna: 0 }).y + 20, estado.faroles * FILAS_POR_TRAMO >= fila, arte.farol);
    if (fila === deLobo) pintarLobo(g, escena, vista, estado, arte);
    const paso = filas[fila]?.paso;
    if (paso) pintarPaso(g, escena, vista, fila, paso, estado, arte, quieto);
    if (fila === deNoa) pintarNoa(g, escena, vista, estado, arte, quieto);
  }
}
