/**
 * Dibujo del bosque en un lienzo, con el arte de `docs/art/casa-bosque-v1.md` (recortado con
 * `prototypes/tools/casa-bosque-recorte.py`): fondos, hojas de los animales, nido y cosas. Por código van la noche, el
 * clima, la luna, las luciérnagas, las zetas y el revuelo de hojas. Lo usan la casa (cada cuadro) y las fotos (una
 * vez, quieto, tras `cargarArteBosque`). Coordenadas de la escena: 1280 × 540; en el jardín, la ampliación del portillo
 * va de x = 1280 a 1640. Sin texto dentro del lienzo.
 */
import { ESCENA_BOSQUE, type ComidaBosque, type IdAnimalBosque, type Nido } from "./casaBosque.ts";
import type { PoseBosque } from "./casaProgreso.ts";
import { pintarClima, type ZonaClima } from "./casaClimaArte.ts";
import type { Clima } from "./casaClima.ts";
import { luciernagaEn, LUCIERNAGAS } from "./casaJardin.ts";
import { RADIO_LUZ, RAMA_BAJA, sitioEscondite, type Escondite, type Hallazgo, type Punto } from "./casaBosqueMejoras.ts";
import { ANIMALITOS, type AnimalitoBosque } from "./casaProgreso.ts";

export type { PoseBosque };

/** Cuánto se amplía el jardín a la derecha. */
export const AMPLIACION_PORTILLO = 360;
export const PORTILLO = { x: 1460, y: 440, zona: { izquierda: 1370, derecha: 1550, arriba: 230, abajo: 540 } } as const;

type Lienzo = CanvasRenderingContext2D;
const TINTA = "#2f1d33";

// --- Imágenes ---------------------------------------------------------------------------------------------------------

const MUNDOS = "./assets/worlds/casa-bosque-";
const SPRITES = "./assets/sprites/casa-bosque-";
export const ARTE_BOSQUE = {
  claro: `${MUNDOS}claro-v1.webp`,
  copas: `${MUNDOS}copas-v1.webp`,
  /** Dos celdas de 360 × 540: abierto y cerrado con hiedra. */
  portillo: `${MUNDOS}portillo-v1.webp`,
  animales: {
    nube: `${SPRITES}nube-v1.webp`, carbon: `${SPRITES}carbon-v1.webp`, chispa: `${SPRITES}chispa-v1.webp`,
    mandarina: `${SPRITES}mandarina-v1.webp`, ulu: `${SPRITES}ulu-v1.webp`,
  },
  ardilla: `${SPRITES}ardilla-v1.webp`,
  pajaritos: `${SPRITES}pajaritos-v1.webp`,
  lecho: `${SPRITES}lecho-v1.webp`,
  adorno: `${SPRITES}adorno-v1.webp`,
  cosas: `${SPRITES}cosas-v1.webp`,
  /** Las mejoras (`docs/art/casa-bosque-mejoras-v1.md`). */
  uluVuelo: `${SPRITES}ulu-vuelo-v1.webp`,
  pata: { nube: `${SPRITES}nube-pata-v1.webp`, carbon: `${SPRITES}carbon-pata-v1.webp` },
  escondido: `${SPRITES}escondido-v1.webp`,
  animalitos: `${SPRITES}animalitos-v1.webp`,
  linterna: `${SPRITES}linterna-v1.webp`,
} as const;

const RUTAS: readonly string[] = Object.values(ARTE_BOSQUE).flatMap((valor) => typeof valor === "string" ? [valor] : Object.values(valor));

const imagenes = new Map<string, { imagen: HTMLImageElement; lista: Promise<void> }>();
function pedir(src: string) {
  let guardada = imagenes.get(src);
  if (!guardada) {
    const imagen = new Image();
    const lista = new Promise<void>((resolver) => { imagen.onload = () => resolver(); imagen.onerror = () => resolver(); });
    imagen.src = src;
    guardada = { imagen, lista };
    imagenes.set(src, guardada);
  }
  return guardada;
}
/** Espera a que estén todas las imágenes (las fotos, los iconos y lo que solo se pinta una vez). */
export const cargarArteBosque = (): Promise<void> => Promise.all(RUTAS.map((src) => pedir(src).lista)).then(() => undefined);

/** Pinta un trozo de una imagen, si ya ha cargado (si no, saldrá en el cuadro siguiente). */
function trozo(g: Lienzo, src: string, sx: number, sy: number, sw: number, sh: number, dx: number, dy: number, dw = sw, dh = sh) {
  const { imagen } = pedir(src);
  if (imagen.complete && imagen.naturalWidth) g.drawImage(imagen, sx, sy, sw, sh, dx, dy, dw, dh);
}
const celda = (g: Lienzo, src: string, indice: number, ancho: number, alto: number, dx: number, dy: number, escala = 1) =>
  trozo(g, src, indice * ancho, 0, ancho, alto, dx, dy, ancho * escala, alto * escala);

const elipse = (g: Lienzo, x: number, y: number, rx: number, ry: number, color: string) => {
  g.beginPath();
  g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, Math.PI * 2);
  g.fillStyle = color;
  g.fill();
};

// --- Cosas ------------------------------------------------------------------------------------------------------------

/** Celdas de 160 × 128 de la hoja de cosas. */
export const COSAS = { bellota: 0, seta: 1, pina: 2, brote: 3, palo: 4, hojas: 5, pluma: 6 } as const;
export type Cosa = keyof typeof COSAS;
/** Una cosa centrada en (x, y), con la celda a `ancho` px. */
export const pintarObjeto = (g: Lienzo, cosa: Cosa, x: number, y: number, ancho: number) =>
  celda(g, ARTE_BOSQUE.cosas, COSAS[cosa], 160, 128, x - ancho / 2, y - ancho * 0.4, ancho / 160);

/** Lo que se recoge, centrado en (x, y), de unos 40 px de alto a escala 1. */
export const pintarCosa = (g: Lienzo, comida: ComidaBosque, x: number, y: number, escala = 1) => pintarObjeto(g, comida, x, y, 56 * escala);

// --- Animales ---------------------------------------------------------------------------------------------------------

export type AnimalDibujo = { id: IdAnimalBosque; x: number; y: number; pose: PoseBosque; mira: 1 | -1; /** Ulu: cabeza girada (-1 a 1). */ giro?: number; /** Ulu: ojos abiertos. */ despierto?: boolean; /** Ulu: esponjado por el mal tiempo. */ esponjado?: boolean; /** Lleva el palo en la boca. */ palo?: boolean; /** Con hojas encima. */ hojas?: boolean; /** Lo que está comiendo. */ comida?: ComidaBosque; /** Voltereta, de 0 a 1. */ voltereta?: number; /** Ulu en el aire. */ vuela?: boolean; /** Ulu planeando. */ planea?: boolean; /** Ulu en la rama baja del claro. */ rama?: boolean; /** Mejor amigo. */ panuelo?: boolean; /** Estrellitas del truco del mejor amigo. */ estrellas?: boolean; /** Dormido y alumbrado: abre un ojo. */ ojo?: boolean };

/** Celdas de 200 × 160 de lobitos y zorritos, con los pies en la fila 152. Miran a la izquierda. */
function cuadroDeCachorro(pose: Exclude<PoseBosque, "pata">, t: number): number {
  if (pose === "andar") return 1 + (Math.floor(t * 7) % 4);
  return { sentado: 0, dormir: 5, comer: 6, jugar: 7, aullar: 8, feliz: 9 }[pose];
}

/** Dónde cae el cuello en cada cuadro (px respecto a los pies); dormido y comiendo no se le ve. */
const CUELLOS: Readonly<Partial<Record<PoseBosque, readonly [number, number]>>> = {
  sentado: [-19, -39], andar: [-18, -40], jugar: [-18, -46], aullar: [-32, -52], feliz: [-22, -39], pata: [-21, -47],
};

/** El pañuelo del mejor amigo, de su color con lunares. */
function panuelo(g: Lienzo, x: number, y: number, color: string) {
  g.beginPath();
  g.moveTo(x - 21, y - 7); g.quadraticCurveTo(x, y + 3, x + 23, y - 5); g.lineTo(x - 5, y + 24);
  g.closePath();
  g.fillStyle = color; g.fill();
  g.lineWidth = 4; g.lineJoin = "round"; g.strokeStyle = TINTA; g.stroke();
  for (const [dx, dy] of [[-8, 4], [4, 6], [-3, 13]]) elipse(g, x + dx, y + dy, 2.5, 2.5, "#fff8e9");
}
const PANUELOS: Readonly<Record<IdAnimalBosque, string>> = { nube: "#4f8fe0", carbon: "#e4485a", chispa: "#4fae5a", mandarina: "#8d64c9", ulu: "#e4485a" };

function estrella(g: Lienzo, x: number, y: number, r: number) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const l = i % 2 ? r * 0.45 : r;
    g[i ? "lineTo" : "moveTo"](x + Math.cos(a) * l, y + Math.sin(a) * l);
  }
  g.closePath();
  g.fillStyle = "#ffd76a"; g.fill();
  g.lineWidth = 3; g.strokeStyle = TINTA; g.stroke();
}
const estrellitas = (g: Lienzo, y: number, t: number) => {
  for (let i = 0; i < 6; i++) estrella(g, Math.cos(i * 1.05 + t * 3) * 82, y + Math.sin(i * 1.05 + t * 3) * 52, 10);
};

function pintarCachorro(g: Lienzo, a: AnimalDibujo, t: number) {
  const salto = a.pose === "jugar" && a.voltereta === undefined ? -Math.abs(Math.sin(t * 9)) * 34 : a.pose === "feliz" ? -Math.abs(Math.sin(t * 7)) * 12 : 0;
  const bocado = a.pose === "comer" ? Math.abs(Math.sin(t * 11)) * 8 : 0;
  g.save();
  g.translate(a.x, a.y + salto);
  g.scale(a.mira > 0 ? -1 : 1, 1);
  if (a.voltereta !== undefined) {
    // La voltereta: el dibujo del salto da una vuelta entera en el aire.
    g.translate(0, -60 - Math.sin(a.voltereta * Math.PI) * 70);
    g.rotate(a.voltereta * Math.PI * 2);
    g.translate(0, 60);
  }
  const pata = a.pose === "pata" ? ARTE_BOSQUE.pata[a.id as keyof typeof ARTE_BOSQUE.pata] : undefined;
  if (pata) celda(g, pata, Math.floor(t * 2.5) % 2, 200, 160, -100, -152);
  else celda(g, ARTE_BOSQUE.animales[a.id], cuadroDeCachorro(a.pose === "pata" ? "feliz" : a.pose, t), 200, 160, -100, -152 + bocado);
  const cuello = a.panuelo ? CUELLOS[a.pose] : undefined;
  if (cuello) panuelo(g, cuello[0], cuello[1], PANUELOS[a.id]);
  if (a.ojo && a.pose === "dormir") { elipse(g, -36, -34, 8, 9, TINTA); elipse(g, -38, -37, 3, 3, "#fff8e9"); }
  if (a.palo) pintarObjeto(g, "palo", -52, -46, 76);
  if (a.comida) { pintarCosa(g, a.comida, -62, -16, 1.1); migas(g, -62, -12, t); }
  if (a.hojas) for (const [dx, dy, color] of [[-38, -104, "#e0a23a"], [2, -74, "#c9602a"], [34, -60, "#d98f2e"]] as const) {
    elipse(g, dx, dy, 11, 7, TINTA);
    elipse(g, dx, dy, 8, 5, color);
  }
  g.restore();
  if (a.estrellas) { g.save(); g.translate(a.x, a.y); estrellitas(g, -70, t); g.restore(); }
}

/** Migas que caen mientras mastica. */
function migas(g: Lienzo, x: number, y: number, t: number) {
  for (let i = 0; i < 6; i++) {
    const cae = (t * 1.6 + i * 0.37) % 1;
    const px = x + (i - 2.5) * 11 + Math.sin(i * 2.1) * 4;
    elipse(g, px, y + cae * 44, 4.5, 4.5, TINTA);
    elipse(g, px, y + cae * 44, 3, 3, i % 2 ? "#d99a4e" : "#a9774f");
  }
}

/** Celdas de 160 × 160 de Ulu: dormido, despierto, con la cabeza girada, feliz, comiendo y aleteando. */
function pintarBuho(g: Lienzo, a: AnimalDibujo, t: number) {
  if (a.vuela) { pintarBuhoVolando(g, a, t); return; }
  const giro = a.giro ?? 0;
  const cuadro = a.pose === "comer" ? 4 : a.pose === "feliz" ? 3 : a.pose === "jugar" ? (Math.floor(t * 8) % 2 ? 5 : 3)
    : !a.despierto ? 0 : Math.abs(giro) > 0.35 ? 2 : 1;
  // Al comer, picotea: la cabeza baja y sube.
  const bota = a.pose === "comer" ? Math.abs(Math.sin(t * 11)) * 11 : a.pose === "jugar" || a.pose === "feliz" ? Math.abs(Math.sin(t * 8)) * -8 : Math.sin(t * 1.4) * 1.5;
  const ancho = a.esponjado ? 1.12 : 1;
  g.save();
  g.translate(a.x, a.y + bota);
  // La cabeza girada del dibujo mira a la derecha; hacia la izquierda se voltea.
  g.scale(cuadro === 2 && giro < 0 ? -ancho : ancho, 1);
  celda(g, ARTE_BOSQUE.animales.ulu, cuadro, 160, 160, -80, -148);
  if (a.comida) migas(g, 0, -56, t);
  if (a.panuelo) panuelo(g, 0, -70, PANUELOS.ulu);
  g.restore();
  if (a.estrellas) { g.save(); g.translate(a.x, a.y); estrellitas(g, -80, t); g.restore(); }
}

/** Celdas de 200 × 264, de perfil mirando a la izquierda: cuatro de aleteo y una de planeo. Las patas, en la fila 226. */
function pintarBuhoVolando(g: Lienzo, a: AnimalDibujo, t: number) {
  const cuadro = a.planea ? 4 : [0, 1, 2, 3, 2, 1][Math.floor(t * 11) % 6];
  g.save();
  g.translate(a.x, a.y + Math.sin(t * 7) * 5);
  g.scale(a.mira > 0 ? -0.9 : 0.9, 0.9);
  celda(g, ARTE_BOSQUE.uluVuelo, cuadro, 200, 264, -100, -226);
  if (a.panuelo) panuelo(g, -42, -104, PANUELOS.ulu);
  g.restore();
}

export function pintarAnimalBosque(g: Lienzo, a: AnimalDibujo, t: number) {
  if (a.id === "ulu") pintarBuho(g, a, t);
  else pintarCachorro(g, a, t);
}

/** Dos zetas dibujadas (sin letras) sobre quien duerme. */
export function pintarZetas(g: Lienzo, x: number, y: number, t: number) {
  g.strokeStyle = "#fff8e9"; g.lineCap = "round";
  for (const i of [0, 1]) {
    const lado = 12 + i * 5;
    const px = x + i * 20;
    const py = y - i * 20 + Math.sin(t * 2 + i) * 3;
    g.lineWidth = 4;
    g.beginPath(); g.moveTo(px, py - lado); g.lineTo(px + lado, py - lado); g.lineTo(px, py); g.lineTo(px + lado, py); g.stroke();
  }
}

// --- Avellana y los pajaritos ---------------------------------------------------------------------------------------

/** Avellana con los pies en (x, y); mira a la derecha. Con algo, lo abraza (y encima se ve qué es). */
export function pintarArdilla(g: Lienzo, x: number, y: number, mira: 1 | -1, t: number, lleva: ComidaBosque | null) {
  g.save();
  g.translate(x, y - Math.abs(Math.sin(t * 10)) * 6);
  g.scale(mira, 1);
  celda(g, ARTE_BOSQUE.ardilla, lleva ? 1 : 0, 120, 100, -60, -92);
  if (lleva && lleva !== "bellota") pintarCosa(g, lleva, 40, -40, 0.9);
  g.restore();
}

/** Celdas de 56 × 48: azul, rosa y amarillo, cada uno con las alas arriba y abajo. */
export function pintarPajarito(g: Lienzo, x: number, y: number, mira: 1 | -1, t: number, color: number) {
  g.save();
  g.translate(x, y);
  g.scale(mira, 1);
  celda(g, ARTE_BOSQUE.pajaritos, color * 2 + (Math.floor(t * 6) % 2), 56, 48, -28, -24);
  g.restore();
}

// --- El nido ----------------------------------------------------------------------------------------------------------

/** El lecho (celdas de 232 × 140) centrado en (x, y); `delante`: solo su borde de delante, por encima de Ulu. */
export function pintarNido(g: Lienzo, x: number, y: number, nido: Nido, delante = false) {
  const desde = delante ? 78 : 0;
  trozo(g, ARTE_BOSQUE.lecho, nido.lecho * 232, desde, 232, 140 - desde, x - 116, y - 50 + desde);
}
/** La guirnalda (celdas de 208 × 72) a lo largo del borde de delante del nido. */
export function pintarAdornoNido(g: Lienzo, x: number, y: number, nido: Nido) {
  trozo(g, ARTE_BOSQUE.adorno, nido.adorno * 208, 0, 208, 72, x - 104, y + 26);
}

// --- El claro ---------------------------------------------------------------------------------------------------------

const ZONA_CLARO: ZonaClima = { caida: { x: 0, y: 0, ancho: 1280, alto: 540 }, velo: false, arcoiris: { cx: 330, cy: 300, radio: 210 }, cielo: { x: 0, y: 0, ancho: 1280, alto: 200 }, nublado: [], gotas: 100, copos: 72 };
const ZONA_COPAS: ZonaClima = { ...ZONA_CLARO, arcoiris: { cx: 640, cy: 330, radio: 280 }, cielo: { x: 0, y: 0, ancho: 1280, alto: 540 } };

/** La noche y el gris del mal tiempo, sobre un fondo de día. */
function oscurecer(g: Lienzo, noche: boolean, clima: Clima) {
  if (clima === "lluvia" || clima === "nieve") { g.fillStyle = "rgba(112, 122, 142, 0.28)"; g.fillRect(0, 0, 1280, 540); }
  if (noche) { g.fillStyle = "rgba(14, 20, 62, 0.58)"; g.fillRect(0, 0, 1280, 540); }
}
/** Estrellas en los claros del cielo: la franja de arriba, sin pisar el roble. */
function estrellas(g: Lienzo) {
  const parte = (n: number) => n - Math.floor(n);
  for (let i = 0; i < 40; i++) {
    const x = parte(i * 0.618034 + 0.07) * 1280;
    const y = 12 + parte(i * 0.7548777 + 0.31) * 170;
    if (x > 390 && x < 900) continue;
    elipse(g, x, y, i % 4 ? 2.5 : 3.5, i % 4 ? 2.5 : 3.5, "#fff8e9");
  }
}
/** El sol o la luna en su sitio del cielo del claro (el fondo no los lleva pintados). */
function astro(g: Lienzo, noche: boolean, clima: Clima) {
  const { x, y } = ESCENA_BOSQUE.luna;
  if (noche) {
    const halo = g.createRadialGradient(x, y, 30, x, y, 90);
    halo.addColorStop(0, "#fff4c255"); halo.addColorStop(1, "#fff4c200");
    g.fillStyle = halo; g.fillRect(x - 90, y - 90, 180, 180);
    elipse(g, x, y, 42, 42, "#fff4c2");
    elipse(g, x - 12, y - 8, 9, 9, "#e9dc9d"); elipse(g, x + 14, y + 12, 6, 6, "#e9dc9d"); elipse(g, x + 8, y - 18, 4, 4, "#e9dc9d");
  } else if (clima !== "lluvia" && clima !== "nieve") {
    elipse(g, x, y, 44, 44, "#ffe27a");
  }
}

export type CosaEnEscena = { comida: ComidaBosque; x: number; y: number; brilla?: boolean; brote?: boolean; creciendo?: number };

function pintarCosas(g: Lienzo, cosas: readonly CosaEnEscena[], noche: boolean, t: number) {
  for (const cosa of cosas) {
    if (cosa.brilla || noche) { g.globalAlpha = cosa.brilla ? 0.55 + Math.sin(t * 6) * 0.3 : 0.3; elipse(g, cosa.x, cosa.y - 2, 32, 32, "#fff3a6"); g.globalAlpha = 1; }
    if (cosa.brote) pintarObjeto(g, "brote", cosa.x, cosa.y, 52);
    else pintarCosa(g, cosa.comida, cosa.x, cosa.y, cosa.creciendo ?? 1);
  }
}

export type EscenaClaro = {
  noche: boolean; clima: Clima; animales: readonly AnimalDibujo[]; cosas: readonly CosaEnEscena[];
  /** Palo en el suelo, si se ha lanzado. */
  palo?: { x: number; y: number } | null;
  /** El montón de hojas, saltando. */
  revuelo?: boolean;
  /** Quien se ha escondido (`asoma` 0: solo el sitio), su rastro y la flecha de pista. */
  escondite?: (Escondite & { huellas: readonly Punto[]; pista: boolean }) | null;
  mariposa?: Punto | null;
  confeti?: boolean;
  linterna?: LinternaEnEscena | null;
  /** Tiempo en segundos; `calma` deja quietas las partículas. */
  t: number; calma: boolean;
};

export type LinternaEnEscena = {
  luz: Punto;
  /** Los de esta vista: los que aún no han salido enseñan sus ojos. */
  hallazgos: readonly Hallazgo[];
  /** Los que están saludando ahora. */
  saludan: readonly AnimalitoBosque[];
};

/** Un arbusto redondo, para esconderse detrás (no está en la lámina del claro). */
function arbusto(g: Lienzo, x: number, y: number, noche: boolean) {
  const bolas = [[-46, -22, 28], [46, -22, 28], [-18, -40, 34], [22, -42, 32], [0, -20, 40]] as const;
  for (const [dx, dy, r] of bolas) elipse(g, x + dx, y + dy, r + 4, r * 0.82 + 4, TINTA);
  for (const [dx, dy, r] of bolas) elipse(g, x + dx, y + dy, r, r * 0.82, noche ? "#26503f" : "#3f7d4a");
  for (const [dx, dy] of [[-40, -34], [-10, -56], [28, -50], [44, -24], [6, -28]]) elipse(g, x + dx, y + dy, 10, 6, noche ? "#356650" : "#5b9a56");
}
const ARBUSTO = { x: 515, y: 474 } as const;

const HOJAS_DE_COLA = ["nube", "carbon", "chispa", "mandarina"];
/** Lo que asoma de quien se esconde (celdas de 120 × 100, apoyadas abajo): cola u orejas de cada uno. */
export function pintarEscondido(g: Lienzo, id: IdAnimalBosque, parte: "cola" | "orejas", x: number, y: number, t: number) {
  const indice = HOJAS_DE_COLA.indexOf(id) * 2 + (parte === "cola" ? 0 : 1);
  // De vez en cuando se mueve.
  const mueve = Math.sin(t * 1.7) > 0.55 ? Math.sin(t * 16) : 0;
  g.save();
  g.translate(x, y);
  if (parte === "cola") g.rotate(mueve * 0.16);
  celda(g, ARTE_BOSQUE.escondido, indice, 120, 100, -60, -100 - (parte === "orejas" ? Math.abs(mueve) * 6 : 0));
  g.restore();
}

function huella(g: Lienzo, x: number, y: number, color: string) {
  elipse(g, x, y, 8, 5, color);
  for (const [dx, dy] of [[-8, -7], [0, -10], [8, -7]]) elipse(g, x + dx, y + dy, 3.4, 3, color);
}

function flechaDePista(g: Lienzo, x: number, y: number, t: number) {
  const baja = Math.abs(Math.sin(t * 4)) * 12;
  g.save();
  g.translate(x, y - baja);
  g.beginPath();
  g.moveTo(-12, -46); g.lineTo(12, -46); g.lineTo(12, -22); g.lineTo(26, -22); g.lineTo(0, 6); g.lineTo(-26, -22); g.lineTo(-12, -22);
  g.closePath();
  g.fillStyle = "#ffd76a"; g.fill();
  g.lineWidth = 5; g.lineJoin = "round"; g.strokeStyle = TINTA; g.stroke();
  g.restore();
}

function pintarMariposa(g: Lienzo, x: number, y: number, t: number) {
  const ala = 0.35 + Math.abs(Math.sin(t * 12)) * 0.65;
  g.save();
  g.translate(x, y);
  for (const lado of [-1, 1]) {
    elipse(g, lado * 11 * ala, -5, 12 * ala + 2, 12, TINTA); elipse(g, lado * 11 * ala, -5, 12 * ala, 10, "#ff9ec4");
    elipse(g, lado * 8 * ala, 8, 8 * ala + 2, 8, TINTA); elipse(g, lado * 8 * ala, 8, 8 * ala, 6, "#ffd76a");
  }
  elipse(g, 0, 0, 4, 14, TINTA);
  g.restore();
}

function pintarConfeti(g: Lienzo, t: number) {
  for (let i = 0; i < 110; i++) {
    g.fillStyle = ["#ffd76a", "#e4485a", "#6bd0ff", "#8be36b", "#ff9ec4"][i % 5];
    g.fillRect((i * 131) % 1280 + Math.sin(t * 3 + i) * 12, (i * 47 + t * (130 + (i % 4) * 30)) % 540, 10, 10);
  }
}

/** La linterna de la bandeja, en un cuadrado de `lado` px. */
export const pintarLinternaSola = (g: Lienzo, lado: number) => celda(g, ARTE_BOSQUE.linterna, 0, 96, 96, 0, 0, lado / 96);

/** Un animalito de la linterna con los pies en (x, y). */
export function pintarAnimalito(g: Lienzo, id: AnimalitoBosque, x: number, y: number, t: number, saluda: boolean) {
  if (id === "luciernagas") {
    for (let i = 0; i < 7; i++) {
      const px = x + Math.cos(i * 0.9 + t * (saluda ? 3 : 1)) * (20 + i * 6);
      const py = y - 30 + Math.sin(i * 1.7 + t * (saluda ? 4 : 1.2)) * 26;
      g.globalAlpha = 0.35; elipse(g, px, py, 12, 12, "#f6ff8a"); g.globalAlpha = 1; elipse(g, px, py, 5, 5, "#f6ff8a");
    }
  } else if (id === "ardilla") {
    g.save(); g.translate(x, y); celda(g, ARTE_BOSQUE.ardilla, 0, 120, 100, -60, -92); g.restore();
  } else {
    const indice = ANIMALITOS.indexOf(id) + (saluda && Math.floor(t * 4) % 2 ? 3 : 0);
    celda(g, ARTE_BOSQUE.animalitos, indice, 96, 80, x - 48, y - 76);
  }
}

let sombra: HTMLCanvasElement | null = null;
/** Todo a oscuras menos el círculo de la linterna; las siluetas se siguen viendo. Encima, ojos y animalitos. */
function pintarLinterna(g: Lienzo, e: LinternaEnEscena, t: number) {
  sombra ??= document.createElement("canvas");
  sombra.width = 1280; sombra.height = 540;
  const s = sombra.getContext("2d")!;
  s.fillStyle = "rgba(6, 10, 36, 0.66)"; s.fillRect(0, 0, 1280, 540);
  s.globalCompositeOperation = "destination-out";
  const { x, y } = e.luz;
  const hueco = s.createRadialGradient(x, y, RADIO_LUZ * 0.35, x, y, RADIO_LUZ);
  hueco.addColorStop(0, "#000"); hueco.addColorStop(1, "#0000");
  s.fillStyle = hueco; s.fillRect(x - RADIO_LUZ, y - RADIO_LUZ, RADIO_LUZ * 2, RADIO_LUZ * 2);
  g.drawImage(sombra, 0, 0);
  const calida = g.createRadialGradient(x, y, 10, x, y, RADIO_LUZ);
  calida.addColorStop(0, "#ffe9a050"); calida.addColorStop(1, "#ffe9a000");
  g.fillStyle = calida; g.fillRect(x - RADIO_LUZ, y - RADIO_LUZ, RADIO_LUZ * 2, RADIO_LUZ * 2);
  for (const h of e.hallazgos) {
    if (e.saludan.includes(h.id)) pintarAnimalito(g, h.id, h.x, h.y, t, true);
    else if (h.encontrado) continue;
    else if (h.luz > 0) pintarAnimalito(g, h.id, h.x, h.y, t, false);
    else if (Math.sin(t * 2.3 + h.x) > -0.85) {
      // En la oscuridad solo brillan sus ojos, que parpadean.
      for (const dx of [-11, 11]) {
        g.globalAlpha = 0.3; elipse(g, h.x + dx, h.y - 34, 12, 12, "#ffe36b"); g.globalAlpha = 1;
        elipse(g, h.x + dx, h.y - 34, 6, 7, "#ffe36b"); elipse(g, h.x + dx, h.y - 34, 2, 4, TINTA);
      }
    }
  }
}

export function pintarClaro(g: Lienzo, e: EscenaClaro) {
  const t = e.calma ? 0 : e.t;
  const { noche } = e;
  g.fillStyle = "#97d0ee"; g.fillRect(0, 0, 1280, 540);
  trozo(g, ARTE_BOSQUE.claro, 0, 0, 1280, 540, 0, 0);
  oscurecer(g, noche, e.clima);
  if (noche) estrellas(g);
  astro(g, noche, e.clima);
  if (noche) {
    for (const [x, y] of [[300, 480], [860, 480]]) {
      const luz = g.createRadialGradient(x, y, 4, x, y, 95);
      luz.addColorStop(0, "#ffd76a77"); luz.addColorStop(1, "#ffd76a00");
      g.fillStyle = luz; g.fillRect(x - 95, y - 95, 190, 190);
    }
  }
  const { hojas } = ESCENA_BOSQUE;
  // Lo que asoma del escondido va antes que lo que lo tapa (el arbusto y el montón de hojas).
  const escondite = e.escondite;
  const asomar = () => { const sitio = sitioEscondite(escondite!.sitio); pintarEscondido(g, escondite!.id, escondite!.parte, sitio.x, sitio.y, t); };
  if (escondite?.sitio === "arbusto" || escondite?.sitio === "hojas") asomar();
  arbusto(g, ARBUSTO.x, ARBUSTO.y, noche);
  pintarObjeto(g, "hojas", hojas.x, hojas.y - 18, 150);
  if (escondite) {
    if (escondite.sitio !== "arbusto" && escondite.sitio !== "hojas") asomar();
    for (const p of escondite.huellas) huella(g, p.x, p.y, e.clima === "nieve" ? "#3f5a78" : "#4c6b3a");
  }
  if (e.revuelo) {
    for (let i = 0; i < 14; i++) {
      const salto = Math.abs(Math.sin(t * 8 + i)) * (30 + (i % 5) * 16);
      const x = hojas.x - 60 + ((i * 47) % 120);
      elipse(g, x, hojas.y - 20 - salto, 10, 7, TINTA);
      elipse(g, x, hojas.y - 20 - salto, 7, 5, ["#e0a23a", "#c9602a", "#d98f2e", "#a9542a"][i % 4]);
    }
  }
  pintarCosas(g, e.cosas, noche, t);
  if (e.palo) pintarObjeto(g, "palo", e.palo.x, e.palo.y, 80);
  // Ulu, si ha bajado, se posa en una rama baja del roble.
  if (e.animales.some((a) => a.rama)) {
    for (const [ancho, color] of [[24, TINTA], [16, "#6b4326"]] as const) {
      g.strokeStyle = color; g.lineWidth = ancho; g.lineCap = "round";
      g.beginPath(); g.moveTo(618, RAMA_BAJA.y + 14); g.quadraticCurveTo(575, RAMA_BAJA.y + 2, RAMA_BAJA.x - 46, RAMA_BAJA.y + 6); g.stroke();
    }
    elipse(g, RAMA_BAJA.x - 52, RAMA_BAJA.y - 2, 18, 11, TINTA); elipse(g, RAMA_BAJA.x - 52, RAMA_BAJA.y - 2, 14, 8, "#5b9a56");
  }
  for (const a of [...e.animales].sort((p, q) => p.y - q.y)) pintarAnimalBosque(g, a, t);
  if (e.mariposa) pintarMariposa(g, e.mariposa.x, e.mariposa.y, t);
  for (const a of e.animales) if (a.pose === "dormir" && !a.ojo) pintarZetas(g, a.x + 10, a.y - 78, t);
  if (noche) {
    for (let i = 0; i < LUCIERNAGAS; i++) {
      const { x, y } = luciernagaEn(i, t * 1000 + i * 900);
      g.globalAlpha = 0.3; elipse(g, x * 1.3 - 100, y + 40, 12, 12, "#f6ff8a"); g.globalAlpha = 1; elipse(g, x * 1.3 - 100, y + 40, 4, 4, "#f6ff8a");
    }
  }
  pintarClima(g, noche && e.clima === "arcoiris" ? "sol" : e.clima, ZONA_CLARO, e.t, e.calma);
  if (e.escondite?.pista) { const sitio = sitioEscondite(e.escondite.sitio); flechaDePista(g, sitio.x, sitio.y - 80, t); }
  if (e.confeti) pintarConfeti(g, t);
  if (e.linterna) pintarLinterna(g, e.linterna, e.t);
}

export type EscenaCopas = {
  noche: boolean; clima: Clima; ulu: AnimalDibujo | null; nido: Nido; cosas: readonly CosaEnEscena[];
  ardilla: { x: number; mira: 1 | -1; lleva: ComidaBosque | null } | null;
  /** Lo que Avellana ha dejado en la rama. */
  dejado: ComidaBosque | null;
  pajaritos: readonly { x: number; y: number; mira: 1 | -1; color: number }[];
  confeti?: boolean;
  linterna?: LinternaEnEscena | null;
  t: number; calma: boolean;
};

/** Dónde deja Avellana lo robado. */
export const DEJADO_EN = { x: 830, y: 410 } as const;

export function pintarCopas(g: Lienzo, e: EscenaCopas) {
  const t = e.calma ? 0 : e.t;
  const { noche } = e;
  g.fillStyle = "#b7e3f8"; g.fillRect(0, 0, 1280, 540);
  trozo(g, ARTE_BOSQUE.copas, 0, 0, 1280, 540, 0, 0);
  oscurecer(g, noche, e.clima);
  const { nido } = ESCENA_BOSQUE;
  pintarNido(g, nido.x, nido.y, e.nido);
  if (e.ulu && !e.ulu.vuela) pintarAnimalBosque(g, e.ulu, t);
  pintarNido(g, nido.x, nido.y, e.nido, true);
  pintarAdornoNido(g, nido.x, nido.y, e.nido);
  if (e.ulu && !e.ulu.despierto && !e.ulu.vuela) pintarZetas(g, e.ulu.x + 40, e.ulu.y - 110, t);
  pintarCosas(g, e.cosas, noche, t);
  if (e.dejado) pintarCosa(g, e.dejado, DEJADO_EN.x, DEJADO_EN.y);
  if (!noche) for (const p of e.pajaritos) pintarPajarito(g, p.x, p.y, p.mira, t + p.color * 0.3, p.color);
  if (e.ardilla) pintarArdilla(g, e.ardilla.x, ESCENA_BOSQUE.rama.y - 4, e.ardilla.mira, t, e.ardilla.lleva);
  // En el aire va por delante de todo.
  if (e.ulu?.vuela) pintarAnimalBosque(g, e.ulu, t);
  pintarClima(g, noche && e.clima === "arcoiris" ? "sol" : e.clima, ZONA_COPAS, e.t, e.calma);
  if (e.confeti) pintarConfeti(g, t);
  if (e.linterna) pintarLinterna(g, e.linterna, e.t);
}

// --- El portillo del jardín -----------------------------------------------------------------------------------------

/**
 * La ampliación derecha del jardín: el portillo abierto o cerrado con hiedra y, a veces, el lobo asomando. Siempre de
 * día: la noche y el clima del jardín caen encima, los mismos para todo el jardín.
 */
export function pintarPortillo(g: Lienzo, e: { abierto: boolean; asoma: number }) {
  const x0 = 1280;
  g.clearRect(x0, 0, AMPLIACION_PORTILLO, 540);
  celda(g, ARTE_BOSQUE.portillo, e.abierto ? 0 : 1, 360, 540, x0, 0);
  if (e.asoma > 0) {
    // Asoma en el hueco de la puerta, entre las dos hojas.
    g.save();
    g.globalAlpha = e.asoma;
    g.beginPath(); g.rect(PORTILLO.x - 62, 250, 124, 172); g.clip();
    pintarAnimalBosque(g, { id: "carbon", x: PORTILLO.x + 22, y: 424, pose: "sentado", mira: -1 }, 0);
    g.restore();
  }
}
