/**
 * La escena de «La rueda de la Reina Arcoíris» sobre un lienzo (issue 730): la Reina bajo el arcoíris que se está
 * pintando, la nube de la que caen las gotas y la rueda, con Noa al lado. En vertical va todo en una columna; en
 * apaisado, el arcoíris a la izquierda y la rueda a la derecha. El arte sale de `prototypes/tools/rueda-reina-recorte.py`
 * (issue 732); el arcoíris, los gajos, las gotas y sus dibujos van por código, porque cada ronda tiene otros colores; cada color lleva además su dibujo, para quien no los distinga.
 */
import { arriba, colores, completado, descansa, pista, primera, type Caida, type ColorId, type EstadoRueda } from "./ruedaReina.ts";

type Sitio = { x: number; y: number };
/** `arco` es el centro del arcoíris (y el pie de la Reina) y `radio`, el de su franja de fuera; `pico`, por donde sale la gota (de radio `gota`) de la nube (de ancho `nube`). */
export type Escena = { ancho: number; alto: number; arco: Sitio; radio: number; pico: Sitio; nube: number; gota: number; rueda: Sitio; r: number; noa: Sitio; talla: number };
export type Arte = Record<"vertical" | "apaisado" | "reina" | "nube" | "nubecita" | "aro" | "pie" | "hoja" | "victoria", HTMLImageElement>;
/** Casillas de la hoja de la Reina. */
export const REINA = { quieta: 0, sopla: 1, orgullosa: 2, risa: 3 } as const;
export type Efecto = Caida & { cuando: number };

export const COLOR: Record<ColorId, string> = { rojo: "#e5484d", naranja: "#f58a2c", amarillo: "#ffd43b", verde: "#4fb35a", azul: "#3f8fe0", violeta: "#9a5fd0" };
const TINTA = "#2f1d33";
const VUELTA = Math.PI * 2;

export function escenaPara(ancho: number, alto: number): Escena {
  if (!(ancho > 0 && alto > 0)) return escenaPara(800, 1200);
  if (ancho < alto) {
    const a = Math.round(800 * alto / ancho), r = Math.min(236, a * 0.185), y = Math.round(a - r - 64), radio = Math.min(372, a * 0.29);
    const arco = { x: 400, y: Math.round(Math.max(radio + 24, (y - r) * 0.52)) };
    return { ancho: 800, alto: a, arco, radio, pico: { x: 400, y: arco.y + 112 * radio / 372 }, nube: 244 * radio / 372, gota: 40, rueda: { x: 400, y }, r, noa: { x: 82, y: a - 34 }, talla: radio / 372 };
  }
  const largo = Math.round(640 * ancho / alto), x = largo * 0.68, r = 146;
  const radio = Math.min(largo * 0.255, 380);
  return { ancho: largo, alto: 640, arco: { x: largo * 0.275, y: 596 }, radio, pico: { x, y: 136 }, nube: 184, gota: 34, rueda: { x, y: 452 }, r, noa: { x: Math.min(largo - 66, x + r + 92), y: 618 }, talla: radio / 372 };
}

const lista = (img: HTMLImageElement) => img.complete && img.naturalWidth > 0;
const gajoDe = (estado: Pick<EstadoRueda, "ronda">) => VUELTA / colores(estado).length;
/** El ángulo de un punto de la escena respecto al centro de la rueda: 0 arriba y creciendo hacia la derecha. */
export const anguloEn = ({ rueda }: Escena, x: number, y: number) => Math.atan2(x - rueda.x, rueda.y - y);
/** Se ha tocado la rueda (con algo de margen para el dedo). */
export const enLaRueda = ({ rueda, r }: Escena, x: number, y: number) => Math.hypot(x - rueda.x, y - rueda.y) <= r * 1.15;
/** El gajo que se ha tocado. */
export function gajoTocado(estado: Pick<EstadoRueda, "ronda" | "giro">, angulo: number) {
  const total = colores(estado).length;
  return ((Math.round(angulo / gajoDe(estado) + estado.giro) % total) + total) % total;
}
/** Cuánto gira la rueda, en gajos, si el dedo la lleva ese ángulo. */
export const gajosDe = (estado: Pick<EstadoRueda, "ronda">, angulo: number) => -angulo / gajoDe(estado);

/** El dibujo de cada color, centrado en (0, 0) y con un lado de 2. */
const DIBUJOS: Record<ColorId, (g: CanvasRenderingContext2D) => void> = {
  rojo: (g) => { g.moveTo(0, 0.85); g.bezierCurveTo(-1.35, -0.1, -0.75, -1.05, 0, -0.4); g.bezierCurveTo(0.75, -1.05, 1.35, -0.1, 0, 0.85); },
  naranja: (g) => puntas(g, 8, 0.95, 0.6),
  amarillo: (g) => puntas(g, 5, 1, 0.46),
  verde: (g) => { g.moveTo(-0.8, 0.8); g.bezierCurveTo(-1.05, -0.5, 0, -0.95, 0.9, -0.9); g.bezierCurveTo(0.95, 0, 0.5, 1.05, -0.8, 0.8); },
  azul: (g) => { g.moveTo(-0.65, 0.55); g.arc(-0.6, 0.15, 0.4, Math.PI * 0.55, Math.PI * 1.4); g.arc(-0.05, -0.2, 0.55, Math.PI * 1.05, Math.PI * 1.85); g.arc(0.6, 0.15, 0.4, Math.PI * 1.55, Math.PI * 0.45); g.closePath(); },
  violeta: (g) => { for (let i = 0; i < 5; i++) { const a = i * VUELTA / 5 - Math.PI / 2, x = Math.cos(a) * 0.55, y = Math.sin(a) * 0.55; g.moveTo(x + 0.42, y); g.arc(x, y, 0.42, 0, VUELTA); } },
};
function puntas(g: CanvasRenderingContext2D, cuantas: number, fuera: number, dentro: number) {
  for (let i = 0; i < cuantas * 2; i++) {
    const a = i * Math.PI / cuantas - Math.PI / 2, radio = i % 2 ? dentro : fuera;
    g.lineTo(Math.cos(a) * radio, Math.sin(a) * radio);
  }
  g.closePath();
}
function pintarDibujo(g: CanvasRenderingContext2D, color: ColorId, x: number, y: number, lado: number) {
  g.save(); g.translate(x, y); g.scale(lado / 2, lado / 2);
  g.beginPath(); DIBUJOS[color](g);
  g.lineJoin = "round"; g.lineWidth = 0.3; g.strokeStyle = TINTA; g.stroke();
  g.fillStyle = "#fffaf0"; g.fill();
  // El sol y la flor llevan su centro: así el sol no se confunde con la estrella.
  if (color === "violeta" || color === "naranja") { g.beginPath(); g.arc(0, 0, color === "naranja" ? 0.4 : 0.3, 0, VUELTA); g.fillStyle = color === "naranja" ? COLOR.naranja : COLOR.amarillo; g.fill(); }
  g.restore();
}

function pintarFondo(g: CanvasRenderingContext2D, { ancho, alto }: Escena, arte: Arte) {
  g.fillStyle = "#a4dafc"; g.fillRect(0, 0, ancho, alto);
  const fondo = ancho < alto ? arte.vertical : arte.apaisado;
  if (!lista(fondo)) return;
  const escala = Math.max(ancho / fondo.naturalWidth, alto / fondo.naturalHeight), w = fondo.naturalWidth * escala, h = fondo.naturalHeight * escala;
  // Lo que sobra se quita del cielo: el suelo de nubes tiene que verse.
  g.drawImage(fondo, (ancho - w) / 2, alto - h, w, h);
}

/** Lo que asoma el aro por fuera de los gajos: por dentro los tapa un poco. */
const ARO = 1.1;
/** Pinta un dibujo entero con su centro de abajo en (x, y). */
function pintarEntero(g: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, ancho: number) {
  if (!lista(img)) return;
  const alto = ancho * img.naturalHeight / img.naturalWidth;
  g.drawImage(img, x - ancho / 2, y - alto, ancho, alto);
}

/** El arcoíris de esta ronda: las franjas sin pintar se ven muy claritas, con su dibujo. */
function pintarArcoiris(g: CanvasRenderingContext2D, { arco, radio }: Escena, estado: EstadoRueda, quieto: boolean) {
  const franjas = colores(estado), grueso = radio * 0.4 / franjas.length, entero = descansa(estado);
  franjas.forEach((color, i) => {
    const medio = radio - grueso * (i + 0.5), pintada = estado.pintadas.includes(color);
    g.beginPath(); g.arc(arco.x, arco.y, medio, Math.PI, 0);
    g.lineWidth = grueso; g.strokeStyle = pintada ? COLOR[color] : "rgba(255,255,255,.7)"; g.stroke();
    if (!pintada) { g.globalAlpha = 0.22; g.strokeStyle = COLOR[color]; g.stroke(); g.globalAlpha = 1; }
    if (!pintada) for (const lado of [-1, 1]) { g.globalAlpha = 0.85; pintarDibujo(g, color, arco.x + lado * medio * Math.cos(0.42), arco.y - medio * Math.sin(0.42), Math.min(30, grueso * 0.72)); g.globalAlpha = 1; }
  });
  g.strokeStyle = TINTA; g.lineWidth = 4;
  for (let i = 0; i <= franjas.length; i++) { g.beginPath(); g.arc(arco.x, arco.y, radio - grueso * i, Math.PI, 0); g.stroke(); }
  if (entero && !quieto) for (let i = 0; i < 9; i++) {
    const a = Math.PI * (i + 0.5) / 9, lejos = radio * (0.6 + 0.4 * ((i * 7) % 10) / 10), lado = 20 + Math.sin(estado.tiempo * 9 + i * 2) * 10;
    pintarDibujo(g, "amarillo", arco.x - Math.cos(a) * lejos, arco.y - Math.sin(a) * lejos, lado);
  }
}

function pintarReina(g: CanvasRenderingContext2D, { arco, talla }: Escena, estado: EstadoRueda, { reina }: Arte, quieto: boolean) {
  if (!lista(reina)) return;
  const pose = completado(estado) ? REINA.risa : descansa(estado) ? REINA.orgullosa : estado.tiempo - estado.soplo < 0.9 ? REINA.sopla : REINA.quieta;
  const celda = reina.naturalWidth / 4, alto = 254 * talla, ancho = alto * celda / reina.naturalHeight;
  const salta = !quieto && descansa(estado) ? Math.abs(Math.sin(estado.tiempo * 6)) * 10 : 0;
  g.drawImage(reina, pose * celda, 0, celda, reina.naturalHeight, arco.x - ancho / 2, arco.y - 4 - alto - salta, ancho, alto);
}

const SOPLIDO = 0.8;
/** Unas rayas de viento alrededor de la rueda. */
function pintarSoplido(g: CanvasRenderingContext2D, { rueda, r }: Escena, estado: EstadoRueda) {
  const parte = (estado.tiempo - estado.soplo) / SOPLIDO;
  if (parte < 0 || parte >= 1) return;
  g.lineCap = "round"; g.globalAlpha = 1 - parte;
  for (const [mas, tono] of [[12, "#7fa8d8"], [6, "#ffffff"]] as const) for (let i = 0; i < 4; i++) {
    const a = i * VUELTA / 4 + parte * 3;
    g.beginPath(); g.arc(rueda.x, rueda.y, r * (1.18 + (i % 2) * 0.07), a, a + 0.8); g.lineWidth = mas; g.strokeStyle = tono; g.stroke();
  }
  g.globalAlpha = 1; g.lineCap = "butt";
}

function pintarRueda(g: CanvasRenderingContext2D, escena: Escena, estado: EstadoRueda, arte: Arte, quieto: boolean) {
  const { rueda, r } = escena, franjas = colores(estado), gajo = gajoDe(estado), ayuda = pista(estado);
  const abajo = rueda.y + r * ARO + 26;
  // El eje queda en la horquilla del pie, detrás de los gajos.
  pintarEntero(g, arte.pie, rueda.x, abajo, (abajo - rueda.y + 24) * 382 / 301);
  franjas.forEach((color, i) => {
    const medio = (i - estado.giro) * gajo - Math.PI / 2;
    g.beginPath(); g.moveTo(rueda.x, rueda.y); g.arc(rueda.x, rueda.y, r, medio - gajo / 2, medio + gajo / 2); g.closePath();
    g.fillStyle = COLOR[color]; g.fill(); g.strokeStyle = TINTA; g.lineWidth = 5; g.stroke();
  });
  if (lista(arte.aro)) {
    const lado = r * ARO * 2;
    g.save(); g.translate(rueda.x, rueda.y); g.rotate(-estado.giro * gajo); g.drawImage(arte.aro, -lado / 2, -lado / 2, lado, lado); g.restore();
  }
  franjas.forEach((color, i) => {
    const medio = (i - estado.giro) * gajo - Math.PI / 2, x = rueda.x + Math.cos(medio) * r * 0.62, y = rueda.y + Math.sin(medio) * r * 0.62, lado = r * (franjas.length > 4 ? 0.3 : 0.4);
    pintarDibujo(g, color, x, y, lado);
    if (ayuda?.gajo === i && ayuda.lado) {
      g.beginPath(); g.arc(x, y, lado * 0.82 + (quieto ? 0 : Math.sin(estado.tiempo * 8) * 5), 0, VUELTA);
      g.strokeStyle = TINTA; g.lineWidth = 14; g.stroke(); g.strokeStyle = "#ffffff"; g.lineWidth = 7; g.stroke();
    }
  });
  g.beginPath(); g.arc(rueda.x, rueda.y, r * 0.2, 0, VUELTA); g.fillStyle = "#f2bd4b"; g.fill(); g.strokeStyle = TINTA; g.lineWidth = 5; g.stroke();
  pintarDibujo(g, "amarillo", rueda.x, rueda.y, r * 0.24);
  // Dónde caen las gotas: dos hojitas a los lados, sin taparlas.
  const alto = rueda.y - r * ARO - 2, color = COLOR[arriba(estado)];
  for (const lado of [-1, 1]) {
    g.beginPath(); g.moveTo(rueda.x + lado * 34, alto + 16); g.lineTo(rueda.x + lado * 66, alto - 34); g.lineTo(rueda.x + lado * 84, alto - 20); g.lineTo(rueda.x + lado * 62, alto + 20); g.closePath();
    g.fillStyle = color; g.fill(); g.strokeStyle = TINTA; g.lineWidth = 5; g.stroke();
  }
}

function pintarGota(g: CanvasRenderingContext2D, color: ColorId, x: number, y: number, radio: number) {
  g.beginPath(); g.moveTo(x, y - radio * 1.75); g.bezierCurveTo(x + radio * 0.3, y - radio * 1.1, x + radio, y - radio * 0.65, x + radio, y);
  g.arc(x, y, radio, 0, Math.PI); g.bezierCurveTo(x - radio, y - radio * 0.65, x - radio * 0.3, y - radio * 1.1, x, y - radio * 1.75); g.closePath();
  g.fillStyle = COLOR[color]; g.fill(); g.strokeStyle = TINTA; g.lineWidth = 5; g.lineJoin = "round"; g.stroke();
  pintarDibujo(g, color, x, y + 2, radio * 1.1);
}
/** De la nube a la rueda; al final la gota queda apoyada en su borde. */
const alturaDe = (escena: Escena, caida: number) => { const sale = escena.pico.y, llega = escena.rueda.y - escena.r * ARO - escena.gota - 4; return sale + (llega - sale) * caida; };
/** Sale pequeña del pico y enseguida se hace grande. */
const radioDe = ({ gota }: Escena, caida: number) => gota * Math.min(1, 0.4 + caida * 6);

export const SEGUNDOS_EFECTO = 0.7;
function pintarEfecto(g: CanvasRenderingContext2D, escena: Escena, { color, bien, cuando }: Efecto, tiempo: number) {
  const parte = (tiempo - cuando) / SEGUNDOS_EFECTO, { x } = escena.rueda, y = alturaDe(escena, 1);
  if (parte < 0 || parte >= 1) return;
  g.globalAlpha = 1 - parte * parte;
  if (!bien) pintarGota(g, color, x + parte * 190, y - Math.sin(parte * Math.PI) * 90 + parte * parte * 120, escena.gota * (1 - parte * 0.4));
  else for (let i = 0; i < 9; i++) {
    const a = Math.PI * (i + 0.5) / 9, lejos = 130 * Math.sqrt(parte), lado = 20 * (1 - parte * 0.6);
    g.fillStyle = TINTA; g.fillRect(x - Math.cos(a) * lejos - lado / 2 - 3, y + 30 - Math.sin(a) * lejos - lado / 2 - 3, lado + 6, lado + 6);
    g.fillStyle = COLOR[color]; g.fillRect(x - Math.cos(a) * lejos - lado / 2, y + 30 - Math.sin(a) * lejos - lado / 2, lado, lado);
  }
  g.globalAlpha = 1;
}

function pintarNoa(g: CanvasRenderingContext2D, { noa, rueda }: Escena, estado: EstadoRueda, arte: Arte, quieto: boolean) {
  const alto = 170, gira = estado.cogida || estado.giro !== estado.destino;
  g.fillStyle = "rgba(60,60,120,.25)"; g.beginPath(); g.ellipse(noa.x, noa.y, 54, 14, 0, 0, VUELTA); g.fill();
  g.save(); g.translate(noa.x, noa.y);
  if (completado(estado) || descansa(estado)) {
    if (lista(arte.victoria)) { const h = alto * 1.2, w = h * arte.victoria.naturalWidth / arte.victoria.naturalHeight; g.drawImage(arte.victoria, -w / 2, 8 - h, w, h); }
  } else if (lista(arte.hoja)) {
    if (noa.x > rueda.x) g.scale(-1, 1);
    const celda = arte.hoja.naturalWidth / 4, [columna, arribaHoja, largo] = gira && !quieto ? [Math.floor(estado.tiempo * 12) % 4, 360, 300] : [0, 0, 342];
    const w = alto * (celda - 28) / 300, h = alto * largo / 300;
    g.drawImage(arte.hoja, columna * celda + 14, arribaHoja, celda - 28, largo, -w / 2, 8 - h, w, h);
  }
  g.restore();
}

export function pintar(g: CanvasRenderingContext2D, escena: Escena, estado: EstadoRueda, arte: Arte, efectos: readonly Efecto[], quieto: boolean) {
  const { arco, pico, nube, talla } = escena, siguiente = primera(estado);
  pintarFondo(g, escena, arte);
  pintarArcoiris(g, escena, estado, quieto);
  pintarReina(g, escena, estado, arte, quieto);
  for (const lado of [-1, 1]) pintarEntero(g, arte.nubecita, arco.x + lado * escena.radio * 0.8, arco.y + 44 * talla, 200 * talla);
  pintarRueda(g, escena, estado, arte, quieto);
  if (!quieto) pintarSoplido(g, escena, estado);
  for (const gota of estado.gotas) pintarGota(g, gota.color, pico.x + (gota === siguiente || quieto ? 0 : Math.sin(estado.tiempo * 3) * 5), alturaDe(escena, gota.caida), radioDe(escena, gota.caida));
  // El pico de la nube tapa las gotas al salir.
  pintarEntero(g, arte.nube, pico.x, pico.y + (quieto ? 0 : Math.sin(estado.tiempo * 2) * 3), nube);
  for (const efecto of efectos) pintarEfecto(g, escena, efecto, estado.tiempo);
  pintarNoa(g, escena, estado, arte, quieto);
}
