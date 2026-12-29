/**
 * La escena de «El puente del Gran Lobo» sobre un lienzo (issue 671): el río visto desde arriba, el puente que sube por el
 * centro y las dos orillas con las madrigueras de los lobitos. La vista sigue a Noa río arriba. El río, las orillas, las
 * tablas y los faroles son provisionales, por código, hasta tener las láminas (issue 673).
 */
import { COLUMNAS, completado, esFarol, FILAS_POR_TRAMO, pista, SALIDA, SEGUNDOS_CHAPUZON, sitio, troncos, type Casilla, type EstadoPuente, type Paso } from "./puenteLobo.ts";

/** La escena: 800 de ancho en vertical y 640 de alto en apaisado; `y` es dónde se ve la fila de la que parte la vista. */
export type Escena = { ancho: number; alto: number; x: number; y: number };
export type Arte = Record<"lobo" | "aullido" | "risa" | "carbon" | "nube" | "tronco" | "mata" | "hoja" | "victoria", HTMLImageElement>;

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
const ALTO_LOBO = 250;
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

function pintarRio(g: CanvasRenderingContext2D, escena: Escena, vista: number, tiempo: number) {
  const { ancho, alto, x } = escena, baja = vista * FONDO_TABLA;
  g.fillStyle = "#22406f"; g.fillRect(0, 0, ancho, alto);
  // Rizos de luna que bajan despacio con la corriente.
  const corriente = baja + tiempo * 26, cada = 74;
  for (let i = Math.floor(-corriente / cada) - 1; i * cada + corriente < alto + cada; i++) {
    const y = i * cada + corriente, largo = 40 + azarDe(i) * 70;
    g.fillStyle = i % 3 ? "#315a92" : "#6f9bd1";
    g.fillRect(x - MEDIO_RIO + 30 + azarDe(i + 0.5) * (MEDIO_RIO * 2 - 60 - largo), y, largo, 6);
  }
  for (const lado of [-1, 1]) {
    const borde = x + lado * MEDIO_RIO, fuera = lado < 0 ? 0 : ancho;
    g.fillStyle = "#1d3a3a"; g.fillRect(Math.min(borde, fuera), 0, Math.abs(fuera - borde), alto);
    g.fillStyle = "#2d5548"; g.fillRect(Math.min(borde + lado * 14, fuera), 0, Math.max(0, Math.abs(fuera - borde) - 14), alto);
    // Los pinos, por filas y de atrás adelante.
    const hueco = 150;
    for (let i = Math.floor(-baja / hueco) - 1; i * hueco + baja < alto + 220; i++) {
      for (let fondo = 0; fondo * 120 < Math.abs(fuera - borde); fondo++) {
        const n = i * 17 + fondo * 5 + lado;
        pintarPino(g, borde + lado * (62 + fondo * 120 + azarDe(n) * 30), i * hueco + baja + azarDe(n + 0.3) * 60, 130 + azarDe(n + 0.7) * 50);
      }
    }
  }
}

function pintarPino(g: CanvasRenderingContext2D, x: number, y: number, alto: number) {
  g.fillStyle = TINTA; g.fillRect(x - 8, y - 18, 16, 20);
  for (const [abajo, ancho, color] of [[0.1, 0.36, "#173130"], [0.36, 0.29, "#1f4440"], [0.6, 0.2, "#2a5a4e"]] as const) {
    g.beginPath(); g.moveTo(x - alto * ancho, y - alto * abajo); g.lineTo(x + alto * ancho, y - alto * abajo); g.lineTo(x, y - alto * (abajo + 0.42)); g.closePath();
    g.fillStyle = color; g.fill(); g.strokeStyle = TINTA; g.lineWidth = 4; g.stroke();
  }
}

/** La hierba de la salida y la de la llegada, de orilla a orilla. */
function pintarPrados(g: CanvasRenderingContext2D, escena: Escena, vista: number, ultima: number) {
  const salida = aPantalla(escena, vista, { fila: -0.75, columna: 0 }).y, llegada = aPantalla(escena, vista, { fila: ultima + 0.75, columna: 0 }).y;
  g.fillStyle = "#2d5548";
  if (salida < escena.alto) { g.fillRect(0, salida, escena.ancho, escena.alto - salida); g.fillStyle = "#1d3a3a"; g.fillRect(escena.x - MEDIO_RIO, salida, MEDIO_RIO * 2, 12); }
  for (let i = -3; i <= 3; i++) if (i) pintarPino(g, escena.x + i * 105, salida + 150 + azarDe(i) * 70, 130 + azarDe(i + 0.5) * 40);
  g.fillStyle = "#2d5548";
  if (llegada > 0) { g.fillRect(0, 0, escena.ancho, llegada); g.fillStyle = "#1d3a3a"; g.fillRect(escena.x - MEDIO_RIO, llegada - 12, MEDIO_RIO * 2, 12); }
  for (let i = -3; i <= 3; i++) pintarPino(g, escena.x + i * 105, llegada - 60 - azarDe(i) * 70, 130 + azarDe(i + 0.5) * 40);
}

function pintarTabla(g: CanvasRenderingContext2D, x: number, y: number, ancho: number, paso: boolean) {
  const w = ancho - 6, h = FONDO_TABLA - 10;
  g.fillStyle = "rgba(10,16,40,.4)"; g.fillRect(x - w / 2 + 4, y - h / 2 + 12, w, h);
  caja(g, x - w / 2, y - h / 2, w, h, paso ? "#8a5a36" : "#b9814b", 8);
  g.fillStyle = paso ? "#6f4529" : "#9a6638";
  for (const parte of [1, 2]) g.fillRect(x - w / 2 + 4, y - h / 2 + parte * h / 3 - 2, w - 8, 4);
  g.fillStyle = TINTA;
  for (const lado of [-1, 1]) for (const parte of [0.17, 0.5, 0.83]) g.fillRect(x + lado * (w / 2 - 14) - 3, y - h / 2 + parte * h - 3, 6, 6);
}

function pintarFarol(g: CanvasRenderingContext2D, x: number, y: number, encendido: boolean) {
  if (encendido) {
    const luz = g.createRadialGradient(x, y - 118, 10, x, y - 118, 130);
    luz.addColorStop(0, "rgba(255,217,90,.6)"); luz.addColorStop(1, "rgba(255,217,90,0)");
    g.fillStyle = luz; g.fillRect(x - 130, y - 248, 260, 260);
  }
  caja(g, x - 8, y - 92, 16, 96, "#6f4529", 4);
  caja(g, x - 22, y - 142, 44, 52, encendido ? "#ffd95a" : "#5a6480", 8);
  caja(g, x - 28, y - 154, 56, 16, "#8a5a36", 6);
}

/** Los lobitos de un paso: duermen en su madriguera, avisan dando golpecitos y cruzan montados en su tronco. */
function pintarPaso(g: CanvasRenderingContext2D, escena: Escena, vista: number, fila: number, paso: Paso, estado: EstadoPuente, arte: Arte, quieto: boolean) {
  const { avisa, columnas } = troncos(paso, estado.tiempo);
  const lobito = fila % 4 ? arte.carbon : arte.nube;
  const y = aPantalla(escena, vista, { fila, columna: 0 }).y;
  const columnaDe = (recorrido: number) => paso.lado === 1 ? recorrido : COLUMNAS - 1 - recorrido;
  const casa = aPantalla(escena, vista, { fila, columna: columnaDe(SALIDA - 0.25) }).x;
  if (lista(arte.mata)) { const w = 210, h = w * arte.mata.naturalHeight / arte.mata.naturalWidth; g.drawImage(arte.mata, casa - paso.lado * 34 - w / 2, y + 34 - h, w, h); }
  const montado = (columna: number, pose: number, tiembla: number, claro: number) => {
    const x = aPantalla(escena, vista, { fila, columna }).x + tiembla;
    g.save(); g.globalAlpha = claro;
    if (columna > -1 && columna < COLUMNAS) { g.fillStyle = "rgba(10,16,40,.35)"; g.fillRect(x - 64, y + 26, 128, 12); }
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

function pintarLobo(g: CanvasRenderingContext2D, escena: Escena, vista: number, estado: EstadoPuente, arte: Arte) {
  const { fila, brinco, aulla } = sitioDelLobo(estado);
  const { x, y } = aPantalla(escena, vista, { fila, columna: COLUMNAS - 0.08 });
  if (!brinco) { g.fillStyle = "rgba(10,16,40,.4)"; g.beginPath(); g.ellipse(x, y + 24, 66, 15, 0, 0, Math.PI * 2); g.fill(); }
  // Sus dibujos dejan un margen por debajo.
  pintarCasilla(g, completado(estado) ? arte.risa : aulla ? arte.aullido : arte.lobo, 1, 0, x, y + 62 - brinco * 90, ALTO_LOBO, -1);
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
    const { x, y } = aPantalla(escena, vista, { fila: chapuzon.fila, columna: chapuzon.columna + chapuzon.lado * empuje * 1.05 });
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
  pintarRio(g, escena, vista, quieto ? 0 : tiempo);
  pintarPrados(g, escena, vista, ultima);
  const primera = Math.max(0, Math.floor(aPuente(escena, vista, 0, escena.alto + 60).fila)), final = Math.min(ultima, Math.ceil(aPuente(escena, vista, 0, 0).fila + 1));
  for (let fila = final; fila >= primera; fila--) {
    const y = aPantalla(escena, vista, { fila, columna: 0 }).y;
    // Las balsas de los faroles son más anchas: caben el farol y el Gran Lobo.
    if (esFarol(fila)) pintarTabla(g, escena.x, y, ANCHO_TABLA * (COLUMNAS + 1.7), false);
    else for (const columna of filas[fila].tablas) pintarTabla(g, aPantalla(escena, vista, { fila, columna }).x, y, ANCHO_TABLA, Boolean(filas[fila].paso));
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
    if (filas[fila] && esFarol(fila) && fila > 0) pintarFarol(g, aPantalla(escena, vista, { fila, columna: -0.95 }).x, aPantalla(escena, vista, { fila, columna: 0 }).y + 20, estado.faroles * FILAS_POR_TRAMO >= fila);
    if (fila === deLobo) pintarLobo(g, escena, vista, estado, arte);
    const paso = filas[fila]?.paso;
    if (paso) pintarPaso(g, escena, vista, fila, paso, estado, arte, quieto);
    if (fila === deNoa) pintarNoa(g, escena, vista, estado, arte, quieto);
  }
}
