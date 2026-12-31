/**
 * Dibujo del bosque en un lienzo, con el arte de `docs/art/casa-bosque-v1.md` (recortado con
 * `prototypes/tools/casa-bosque-recorte.py`): fondos, hojas de los animales, nido y cosas. Por código van la noche, el
 * clima, la luna, las luciérnagas, las zetas y el revuelo de hojas. Lo usan la casa (cada cuadro) y las fotos (una
 * vez, quieto, tras `cargarArteBosque`). Coordenadas de la escena: 1280 × 540; en el jardín, la ampliación del portillo
 * va de x = 1280 a 1640. Sin texto dentro del lienzo.
 */
import { ARROYO, ESCENA_BOSQUE, MARGARITAS, MARGARITAS_PIE, type ComidaBosque, type IdAnimalBosque, type Nido } from "./casaBosque.ts";
import type { PoseBosque } from "../casa/casaProgreso.ts";
import { pintarClima, type ZonaClima } from "../casa/casaClimaArte.ts";
import type { Clima } from "../casa/casaClima.ts";
import { luciernagaEn, LUCIERNAGAS } from "../casa/casaJardin.ts";
import { RADIO_LUZ, RAMA_BAJA, sitioEscondite, SITIOS_ESCONDITE, type Escondite, type Hallazgo, type Punto } from "./casaBosqueMejoras.ts";
import { ANIMALITOS, type AnimalitoBosque } from "../casa/casaProgreso.ts";
import { AGUA, ANCHO_CLARO, ANCHO_COPAS, type TipoBicho } from "./casaEstanque.ts";
import type { AguilaDibujo, TortugaDibujo } from "./casaFauna.ts";
import { cargarImagen } from "../comun/cargaImagenes.ts";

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
  claro: `${MUNDOS}claro-v2.webp`,
  /** Las pantallas de los cachorros (`docs/art/casa-mas-animales-v1.md`). */
  lobitos: `${MUNDOS}lobitos-v1.webp`,
  zorritos: `${MUNDOS}zorritos-v1.webp`,
  ciervos: `${MUNDOS}ciervos-v2.webp`,
  /** Corona, arroyo y «¡Ven!» (`docs/art/casa-ciervos-acciones-v1.md`): seis poses, margaritas y corona. */
  acciones: { castana: `${SPRITES}castana-acciones-v1.webp`, trebol: `${SPRITES}trebol-acciones-v1.webp` },
  margaritas: `${SPRITES}margaritas-v1.webp`,
  corona: `${SPRITES}corona-v1.webp`,
  osos: `${MUNDOS}osos-v1.webp`,
  /** El tronco rodante (220 × 74) y las abejas (dos celdas de 48 × 48). */
  tronco: `${SPRITES}tronco-v1.webp`,
  abeja: `${SPRITES}abeja-v1.webp`,
  /** La Reina Melisa de «La abeja ninja» (fila de abajo del atlas del mundo 11: cinco poses) y su miel. */
  melisa: "./assets/atlases/giant-valley-characters-v1.webp",
  miel: "./assets/sprites/tarro-miel-v1.webp",
  /** El aro de flores de los ciervos (182 × 220). */
  aro: `${SPRITES}aro-v1.webp`,
  /** Celdas de 128 × 200: dos cortinas altas (salidas de los lados) y dos en arco (huecos del fondo). */
  hiedra: `${SPRITES}hiedra-v1.webp`,
  copas: `${MUNDOS}copas-v1.webp`,
  /** Dos celdas de 360 × 540: abierto y cerrado con hiedra. */
  portillo: `${MUNDOS}portillo-v1.webp`,
  animales: {
    nube: `${SPRITES}nube-v1.webp`, carbon: `${SPRITES}carbon-v1.webp`, chispa: `${SPRITES}chispa-v1.webp`,
    mandarina: `${SPRITES}mandarina-v1.webp`, ulu: `${SPRITES}ulu-v1.webp`,
    castana: `${SPRITES}castana-v1.webp`, trebol: `${SPRITES}trebol-v1.webp`,
    mora: `${SPRITES}mora-v1.webp`, turron: `${SPRITES}turron-v1.webp`,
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
  /** El estanque (`docs/art/casa-estanque-v1.md`): cinco celdas de 112 × 96 de rana. */
  rana: `${SPRITES}rana-v1.webp`,
  /** Las tortugas (celdas de 112 × 80) y el águila (192 × 136): `docs/art/casa-mas-animales-v1.md`. */
  tortugas: `${SPRITES}tortugas-v1.webp`,
  aguila: `${SPRITES}aguila-v1.webp`,
  /** La pelota de la casa (128 × 128): también la de los zorritos. */
  pelota: "./assets/sprites/casa-pelota-v1.webp",
} as const;

const RUTAS: readonly string[] = Object.values(ARTE_BOSQUE).flatMap((valor) => typeof valor === "string" ? [valor] : Object.values(valor));

const imagenes = new Map<string, { imagen: HTMLImageElement; lista: Promise<void> }>();
function pedir(src: string) {
  let guardada = imagenes.get(src);
  if (!guardada) {
    const imagen = cargarImagen(src);
    const lista = new Promise<void>((resolver) => { imagen.addEventListener("load", () => resolver(), { once: true }); imagen.addEventListener("error", () => resolver(), { once: true }); });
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

export type AnimalDibujo = { id: IdAnimalBosque; x: number; y: number; pose: PoseBosque; mira: 1 | -1; /** Ulu: cabeza girada (-1 a 1). */ giro?: number; /** Ulu: ojos abiertos. */ despierto?: boolean; /** Ulu: esponjado por el mal tiempo. */ esponjado?: boolean; /** Lleva el palo en la boca. */ palo?: boolean; /** Con hojas encima. */ hojas?: boolean; /** Lo que está comiendo. */ comida?: ComidaBosque | "miel"; /** Voltereta, de 0 a 1. */ voltereta?: number; /** Ulu en el aire. */ vuela?: boolean; /** Ulu planeando. */ planea?: boolean; /** Ulu en la rama baja del claro. */ rama?: boolean; /** Mejor amigo. */ panuelo?: boolean; /** Estrellitas del truco del mejor amigo. */ estrellas?: boolean; /** Dormido y alumbrado: abre un ojo. */ ojo?: boolean; /** Salto alto del ciervo, de 0 a 1. */ salto?: number; /** Con estela de pétalos (el gran salto). */ petalos?: boolean; /** El baile del oso, de 0 a 1. */ baile?: number; /** Abrazando: sin botar. */ abrazo?: boolean; /** La corona de flores, puesta o resbalada sobre un ojo. */ corona?: true | "caida"; /** Cuánto se ha levantado del suelo (px). */ brinco?: number };

/** Celdas de 200 × 160 de lobitos y zorritos, con los pies en la fila 152. Miran a la izquierda. */
/** Las poses de la hoja de acciones de los ciervos, en su orden. */
const ACCIONES = ["chapoteo1", "chapoteo2", "resbala", "sacude", "ladea", "empuja"] as const;
type PoseDeAccion = (typeof ACCIONES)[number];
const CELDA_ACCION = { castana: { ancho: 200, alto: 192, pies: 186 }, trebol: { ancho: 160, alto: 160, pies: 154 } } as const;

/** Dónde se apoya la corona en cada pose (px respecto a los pies, mirando a la izquierda). */
const CORONILLAS: Readonly<Record<keyof typeof CELDA_ACCION, Partial<Record<PoseBosque, readonly [number, number]>>>> = {
  castana: {
    sentado: [-42, -136], andar: [-42, -136], dormir: [-36, -54], comer: [-36, -67], jugar: [-43, -131], aullar: [-43, -131], feliz: [-33, -137],
    chapoteo1: [-26, -153], chapoteo2: [-35, -131], resbala: [-32, -127], sacude: [-31, -125], ladea: [-31, -137], empuja: [-36, -94],
  },
  trebol: {
    sentado: [-28, -88], andar: [-28, -96], dormir: [-34, -37], comer: [-30, -52], jugar: [-34, -110], aullar: [-34, -110], feliz: [-29, -112],
    chapoteo1: [-21, -126], chapoteo2: [-27, -105], resbala: [-30, -103], sacude: [-26, -103], ladea: [-26, -112], empuja: [-32, -85],
  },
};

function coronaPuesta(g: Lienzo, a: AnimalDibujo, pose: PoseBosque) {
  if (a.id !== "castana" && a.id !== "trebol") return;
  const punto = CORONILLAS[a.id][pose];
  if (!punto) return;
  const ancho = a.id === "castana" ? 64 : 52;
  const alto = ancho * 38 / 72;
  g.save();
  g.translate(punto[0], punto[1]);
  // Resbalada: ladeada y caída sobre el ojo.
  if (a.corona === "caida") { g.translate(-10, 22); g.rotate(-0.55); }
  trozo(g, ARTE_BOSQUE.corona, 0, 0, 72, 38, -ancho / 2, -alto * 0.7, ancho, alto);
  g.restore();
}

function cuadroDeCachorro(pose: Exclude<PoseBosque, "pata" | PoseDeAccion>, t: number): number {
  if (pose === "andar") return 1 + (Math.floor(t * 7) % 4);
  return { sentado: 0, dormir: 5, comer: 6, jugar: 7, aullar: 8, feliz: 9 }[pose];
}

/** Dónde cae el cuello en cada cuadro (px respecto a los pies); dormido y comiendo no se le ve. */
const CUELLOS: Readonly<Partial<Record<PoseBosque, readonly [number, number]>>> = {
  sentado: [-19, -39], andar: [-18, -40], jugar: [-18, -46], aullar: [-32, -52], feliz: [-22, -39], pata: [-21, -47],
};

/** Las hojas que no son de 200 × 160: celda y fila de los pies (`docs/art/casa-mas-animales-v1.md`). */
const HOJAS: Readonly<Partial<Record<IdAnimalBosque, { ancho: number; alto: number; pies: number }>>> = {
  castana: { ancho: 200, alto: 192, pies: 186 }, trebol: { ancho: 160, alto: 144, pies: 138 },
  mora: { ancho: 224, alto: 192, pies: 186 }, turron: { ancho: 160, alto: 144, pies: 138 },
};
const CUELLOS_PROPIOS: Readonly<Partial<Record<IdAnimalBosque, typeof CUELLOS>>> = {
  castana: { sentado: [-38, -68], andar: [-32, -91], jugar: [-38, -96], aullar: [-38, -96], feliz: [-35, -104] },
  trebol: { sentado: [-28, -45], andar: [-31, -65], jugar: [-39, -75], aullar: [-39, -75], feliz: [-26, -78] },
  mora: { sentado: [-17, -101], andar: [-48, -76], jugar: [0, -104], aullar: [0, -104], feliz: [-48, -71] },
  turron: { sentado: [-12, -68], andar: [-35, -45], jugar: [0, -65], aullar: [0, -65], feliz: [-35, -45] },
};

/** El salto alto: cuánto se desplaza en el momento `p`, en una lazada que vuelve a su sitio. */
const enElSalto = (p: number) => ({ dx: Math.sin(p * Math.PI * 2) * 45, dy: -Math.sin(p * Math.PI) * 120 });
function petalos(g: Lienzo, x: number, y: number, p: number) {
  for (let i = 1; i <= 12; i++) {
    const q = p - i * 0.045;
    if (q <= 0) return;
    const { dx, dy } = enElSalto(q);
    elipse(g, x + dx + Math.sin(i * 2.3) * 18, y + dy - 50 + i * 4, 8, 5, TINTA);
    elipse(g, x + dx + Math.sin(i * 2.3) * 18, y + dy - 50 + i * 4, 6, 3.5, ["#ff9ec4", "#ffd76a", "#fff8e9"][i % 3]);
  }
}

/** El pañuelo del mejor amigo, de su color con lunares. */
function panuelo(g: Lienzo, x: number, y: number, color: string) {
  g.beginPath();
  g.moveTo(x - 21, y - 7); g.quadraticCurveTo(x, y + 3, x + 23, y - 5); g.lineTo(x - 5, y + 24);
  g.closePath();
  g.fillStyle = color; g.fill();
  g.lineWidth = 4; g.lineJoin = "round"; g.strokeStyle = TINTA; g.stroke();
  for (const [dx, dy] of [[-8, 4], [4, 6], [-3, 13]]) elipse(g, x + dx, y + dy, 2.5, 2.5, "#fff8e9");
}
const PANUELOS: Readonly<Record<IdAnimalBosque, string>> = { nube: "#4f8fe0", carbon: "#e4485a", chispa: "#4fae5a", mandarina: "#8d64c9", ulu: "#e4485a", castana: "#4f8fe0", trebol: "#8d64c9", mora: "#4fae5a", turron: "#4f8fe0" };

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
  if (a.petalos && a.salto !== undefined) petalos(g, a.x, a.y, a.salto);
  const salto = a.salto !== undefined || a.abrazo ? 0 : a.baile !== undefined ? -Math.abs(Math.sin(a.baile * Math.PI * 6)) * 14 : a.pose === "jugar" && a.voltereta === undefined ? -Math.abs(Math.sin(t * 9)) * 34 : a.pose === "feliz" ? -Math.abs(Math.sin(t * 7)) * 12 : 0;
  const bocado = a.pose === "comer" ? Math.abs(Math.sin(t * 11)) * 8 : 0;
  g.save();
  const alto = a.salto !== undefined ? enElSalto(a.salto) : { dx: 0, dy: 0 };
  g.translate(a.x + (a.petalos ? alto.dx : 0), a.y + salto + alto.dy - (a.brinco ?? 0));
  g.scale(a.mira > 0 ? -1 : 1, 1);
  if (a.baile !== undefined) {
    // El baile: se balancea y, a mitad, da una vuelta entera (el dibujo se estrecha y se voltea).
    g.rotate(Math.sin(a.baile * Math.PI * 6) * 0.14);
    if (a.baile > 0.4 && a.baile < 0.7) g.scale(Math.cos(((a.baile - 0.4) / 0.3) * Math.PI * 2), 1);
  }
  if (a.voltereta !== undefined) {
    // La voltereta: el dibujo del salto da una vuelta entera en el aire.
    g.translate(0, -60 - Math.sin(a.voltereta * Math.PI) * 70);
    g.rotate(a.voltereta * Math.PI * 2);
    g.translate(0, 60);
  }
  const pata = a.pose === "pata" ? ARTE_BOSQUE.pata[a.id as keyof typeof ARTE_BOSQUE.pata] : undefined;
  const accion = (ACCIONES as readonly PoseBosque[]).indexOf(a.pose);
  if (pata) celda(g, pata, Math.floor(t * 2.5) % 2, 200, 160, -100, -152);
  else if (accion >= 0 && (a.id === "castana" || a.id === "trebol")) {
    const { ancho, alto: altoCelda, pies } = CELDA_ACCION[a.id];
    celda(g, ARTE_BOSQUE.acciones[a.id], accion, ancho, altoCelda, -ancho / 2, -pies);
  } else {
    const { ancho, alto: altoCelda, pies } = HOJAS[a.id] ?? { ancho: 200, alto: 160, pies: 152 };
    const pose = a.pose === "pata" || accion >= 0 ? "feliz" : a.pose as Exclude<PoseBosque, "pata" | PoseDeAccion>;
    celda(g, ARTE_BOSQUE.animales[a.id], cuadroDeCachorro(pose, t), ancho, altoCelda, -ancho / 2, -pies + bocado);
  }
  if (a.corona) coronaPuesta(g, a, a.pose);
  const cuello = a.panuelo ? (CUELLOS_PROPIOS[a.id] ?? CUELLOS)[a.pose] : undefined;
  if (cuello) panuelo(g, cuello[0], cuello[1], PANUELOS[a.id]);
  if (a.ojo && a.pose === "dormir") { elipse(g, -36, -34, 8, 9, TINTA); elipse(g, -38, -37, 3, 3, "#fff8e9"); }
  if (a.palo) pintarObjeto(g, "palo", -52, -46, 76);
  if (a.comida) { if (a.comida === "miel") pintarTarrito(g, -62, 8, 46); else pintarCosa(g, a.comida, -62, -16, 1.1); migas(g, -62, -12, t); }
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

const ZONA_CLARO: ZonaClima = { caida: { x: 0, y: 0, ancho: ANCHO_CLARO, alto: 540 }, velo: false, arcoiris: { cx: 330, cy: 300, radio: 210 }, cielo: { x: 0, y: 0, ancho: 1280, alto: 200 }, nublado: [], gotas: 100, copos: 72 };
const ZONA_PANTALLA: ZonaClima = { ...ZONA_CLARO, caida: { x: 0, y: 0, ancho: ANCHO_COPAS, alto: 540 }, arcoiris: { cx: 450, cy: 300, radio: 210 } };
const ZONA_COPAS: ZonaClima = { ...ZONA_CLARO, caida: { x: 0, y: 0, ancho: ANCHO_COPAS, alto: 540 }, arcoiris: { cx: 640, cy: 330, radio: 280 }, cielo: { x: 0, y: 0, ancho: 1280, alto: 540 } };

/** La noche y el gris del mal tiempo, sobre un fondo de día. */
function oscurecer(g: Lienzo, noche: boolean, clima: Clima, ancho: number) {
  if (clima === "lluvia" || clima === "nieve") { g.fillStyle = "rgba(112, 122, 142, 0.28)"; g.fillRect(0, 0, ancho, 540); }
  if (noche) { g.fillStyle = "rgba(14, 20, 62, 0.58)"; g.fillRect(0, 0, ancho, 540); }
}
/** Estrellas en los claros del cielo: la franja de arriba, sin pisar el roble. */
function estrellas(g: Lienzo, ancho: number, sinRoble = true) {
  const parte = (n: number) => n - Math.floor(n);
  for (let i = 0; i < Math.round((40 * ancho) / 1280); i++) {
    const x = parte(i * 0.618034 + 0.07) * ancho;
    const y = 12 + parte(i * 0.7548777 + 0.31) * 170;
    if (sinRoble && x > 390 && x < 900) continue;
    elipse(g, x, y, i % 4 ? 2.5 : 3.5, i % 4 ? 2.5 : 3.5, "#fff8e9");
  }
}
/** El sol o la luna en su sitio del cielo del claro (el fondo no los lleva pintados). */
function astro(g: Lienzo, noche: boolean, clima: Clima, { x, y }: Punto = ESCENA_BOSQUE.luna) {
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
  /** El estanque: las ranas (ya colocadas), los bichos y las salpicaduras. */
  estanque?: EstanqueEnEscena | null;
  aguila?: AguilaEnCielo | null;
  confeti?: boolean;
  linterna?: LinternaEnEscena | null;
  /** Los senderos del fondo, ya sin hiedra. */
  ciervos?: boolean;
  osos?: boolean;
  /** Tiempo en segundos; `calma` deja quietas las partículas. */
  t: number; calma: boolean;
};

/** La pantalla de una pareja. */
export type EscenaPantalla = {
  vista: "lobitos" | "zorritos" | "ciervos" | "osos";
  noche: boolean; clima: Clima; animales: readonly AnimalDibujo[];
  /** Palo en el suelo, si se ha lanzado. */
  palo?: { x: number; y: number } | null;
  /** El montón de hojas, saltando. */
  revuelo?: boolean;
  /** Quien se ha escondido (`asoma` 0: solo el sitio), su rastro y la flecha de pista. */
  escondite?: (Escondite & { huellas: readonly Punto[]; pista: boolean }) | null;
  mariposa?: Punto | null;
  /** La pantalla de los osos: el tronco (`rueda` en px girados), la pose de Melisa, el tarrito y las abejas en la nariz. */
  osos?: { tronco: { x: number; rueda: number }; melisa: number | null; tarrito: boolean; nariz?: Punto | null };
  /** El aro de flores, apoyado en (x, y). */
  aro?: { x: number; y: number } | null;
  /** En el prado: qué margaritas están en capullo y las ondas del arroyo (`p` de 0 a 1). */
  prado?: { capullos: readonly boolean[]; ondas: readonly { x: number; y: number; p: number }[] } | null;
  /** La pelota que los zorritos persiguen. */
  pelota?: PelotaEnEscena | null;
  confeti?: boolean;
  linterna?: LinternaEnEscena | null;
  /** Tiempo en segundos; `calma` deja quietas las partículas. */
  t: number; calma: boolean;
};

/** Lo que va por código sobre el arroyo del fondo: hielo, brillos, la luna, la lluvia y las ondas. */
function pintarArroyo(g: Lienzo, e: EscenaPantalla, t: number) {
  const alto = 34;
  const arriba = ARROYO.y - alto / 2;
  if (e.clima === "nieve") {
    g.fillStyle = "#e4f5ffd9"; g.fillRect(0, arriba, ANCHO_COPAS, alto);
    g.fillStyle = "#ffffff";
    for (let i = 0; i < 24; i++) g.fillRect((i * 97 + 30) % ANCHO_COPAS, arriba + 6 + (i * 11) % (alto - 14), 22, 3);
  } else {
    g.fillStyle = "#ffffff88";
    for (let i = 0; i < 18; i++) g.fillRect((i * 79 + t * 30) % ANCHO_COPAS, arriba + 6 + (i * 13) % (alto - 14), 14, 3);
    if (e.clima === "lluvia") for (let i = 0; i < 14; i++) onda(g, (i * 193 + 60) % ANCHO_COPAS, arriba + 8 + (i * 7) % (alto - 16), (t * 1.4 + i * 0.31) % 1);
  }
  if (e.noche) { elipse(g, 705, ARROYO.y, 15, 10, "#fff3b0"); elipse(g, 705, ARROYO.y, 26, 14, "#fff3b033"); }
  for (const o of e.prado?.ondas ?? []) onda(g, o.x, o.y, o.p);
}
function onda(g: Lienzo, x: number, y: number, p: number) {
  g.beginPath(); g.ellipse(x, y, 8 + p * 34, 3 + p * 11, 0, 0, Math.PI * 2);
  g.lineWidth = 3; g.strokeStyle = `rgba(255,255,255,${Math.max(0, 0.9 * (1 - p))})`; g.stroke();
}

export type PelotaEnEscena = { x: number; y: number; z: number; giro: number; /** Abrazada, queda detrás de las patas. */ detras: boolean };

/** La pelota con su sombra: `y` es su punto del suelo y `z`, lo que sube. */
function pintarPelota(g: Lienzo, p: PelotaEnEscena) {
  const sombra = Math.max(0.35, 1 - p.z / 300);
  g.globalAlpha = 0.28 * sombra; elipse(g, p.x, p.y, 24 * sombra, 8 * sombra, "#1f2b1c"); g.globalAlpha = 1;
  g.save();
  g.translate(p.x, p.y - p.z - 26);
  g.rotate((p.giro * Math.PI) / 180);
  trozo(g, ARTE_BOSQUE.pelota, 0, 0, 128, 128, -26, -26, 52, 52);
  g.restore();
}
/** La pelota de la bandeja, en un cuadrado de `lado` px. */
export const pintarPelotaSola = (g: Lienzo, lado: number) => trozo(g, ARTE_BOSQUE.pelota, 0, 0, 128, 128, 0, 0, lado, lado);

export type LinternaEnEscena = {
  luz: Punto;
  /** Los de esta vista: los que aún no han salido enseñan sus ojos. */
  hallazgos: readonly Hallazgo[];
  /** Los que están saludando ahora. */
  saludan: readonly AnimalitoBosque[];
};

export type EstanqueEnEscena = {
  ranas: readonly { id: number; x: number; y: number; pose: "sentada" | "croa" | "agachada" | "aire" | "lengua"; mira: 1 | -1; agua: boolean }[];
  bichos: readonly { x: number; y: number; tipo: TipoBicho }[];
  /** Cada salpicadura: dónde y cómo va (0 a 1). */
  salpicaduras: readonly { x: number; y: number; p: number }[];
  tortugas?: readonly TortugaDibujo[];
};

/** El águila (con los pies o el centro del cuerpo en su sitio) y la pluma que ha dejado caer. */
export type AguilaEnCielo = { aguila: AguilaDibujo | null; pluma: { x: number; y: number; giro: number; alfa: number } | null };

/** Un arbusto redondo, para esconderse detrás (no está en las láminas). */
function arbusto(g: Lienzo, x: number, y: number, noche: boolean) {
  const bolas = [[-46, -22, 28], [46, -22, 28], [-18, -40, 34], [22, -42, 32], [0, -20, 40]] as const;
  for (const [dx, dy, r] of bolas) elipse(g, x + dx, y + dy, r + 4, r * 0.82 + 4, TINTA);
  for (const [dx, dy, r] of bolas) elipse(g, x + dx, y + dy, r, r * 0.82, noche ? "#26503f" : "#3f7d4a");
  for (const [dx, dy] of [[-40, -34], [-10, -56], [28, -50], [44, -24], [6, -28]]) elipse(g, x + dx, y + dy, 10, 6, noche ? "#356650" : "#5b9a56");
}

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

function pintarConfeti(g: Lienzo, t: number, ancho: number) {
  for (let i = 0; i < 110; i++) {
    g.fillStyle = ["#ffd76a", "#e4485a", "#6bd0ff", "#8be36b", "#ff9ec4"][i % 5];
    g.fillRect((i * 131) % ancho + Math.sin(t * 3 + i) * 12, (i * 47 + t * (130 + (i % 4) * 30)) % 540, 10, 10);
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
function pintarLinterna(g: Lienzo, e: LinternaEnEscena, t: number, ancho: number) {
  sombra ??= document.createElement("canvas");
  sombra.width = ancho; sombra.height = 540;
  const s = sombra.getContext("2d")!;
  s.fillStyle = "rgba(6, 10, 36, 0.66)"; s.fillRect(0, 0, ancho, 540);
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

// --- El estanque -----------------------------------------------------------------------------------------------------

const CELDAS_RANA = { sentada: 0, croa: 1, agachada: 2, aire: 3, lengua: 4 } as const;
const tonosDeRana = new Map<number, HTMLCanvasElement>();
/** La hoja de rana en su tono: la 0 tal cual, la 1 más amarilla y la 2 más azulada y oscura (se tiñen una vez). */
function hojaDeRana(tono: number): CanvasImageSource | null {
  const { imagen } = pedir(ARTE_BOSQUE.rana);
  if (!imagen.complete || !imagen.naturalWidth) return null;
  if (tono === 0) return imagen;
  let hoja = tonosDeRana.get(tono);
  if (!hoja) {
    hoja = document.createElement("canvas");
    hoja.width = imagen.naturalWidth; hoja.height = imagen.naturalHeight;
    const c = hoja.getContext("2d")!;
    c.drawImage(imagen, 0, 0);
    const datos = c.getImageData(0, 0, hoja.width, hoja.height);
    const d = datos.data;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0 || d[i + 1] < d[i] + 8 || d[i + 1] < d[i + 2] + 8) continue;
      if (tono === 1) { d[i] = Math.min(255, d[i] + (d[i + 1] - d[i]) * 0.6); }
      else { d[i + 2] = Math.min(255, d[i + 2] + (d[i + 1] - d[i + 2]) * 0.55); d[i] *= 0.8; d[i + 1] *= 0.92; }
    }
    c.putImageData(datos, 0, 0);
    tonosDeRana.set(tono, hoja);
  }
  return hoja;
}

function pintarRana(g: Lienzo, r: EstanqueEnEscena["ranas"][number]) {
  const hoja = hojaDeRana(r.id);
  if (!hoja || r.agua) return;
  g.save();
  g.translate(r.x, r.y);
  g.scale(r.mira > 0 ? -1 : 1, 1);
  g.drawImage(hoja, CELDAS_RANA[r.pose] * 112, 0, 112, 96, -56, -90, 112, 96);
  g.restore();
}

function pintarBicho(g: Lienzo, b: EstanqueEnEscena["bichos"][number], t: number) {
  if (b.tipo === "luciernaga") {
    g.globalAlpha = 0.35; elipse(g, b.x, b.y, 12, 12, "#f6ff8a"); g.globalAlpha = 1; elipse(g, b.x, b.y, 4, 4, "#f6ff8a");
    return;
  }
  const ala = Math.sin(t * 60) > 0 ? 5 : 2;
  elipse(g, b.x - 4, b.y - 3, ala, 2.5, "#e9f6ff"); elipse(g, b.x + 4, b.y - 3, ala, 2.5, "#e9f6ff");
  elipse(g, b.x, b.y, 3.5, 3, TINTA);
}

const trazoAgua = (g: Lienzo) => { g.beginPath(); g.ellipse(AGUA.x, AGUA.y, AGUA.rx, AGUA.ry, 0, 0, Math.PI * 2); };
const parteDe = (n: number) => n - Math.floor(n);

/** Lo que el agua refleja o cubre según la noche y el tiempo: luna y estrellas, ondas de lluvia, hielo y arcoíris. */
function pintarAgua(g: Lienzo, noche: boolean, clima: Clima, t: number) {
  g.save();
  trazoAgua(g);
  g.clip();
  if (noche) {
    g.fillStyle = "rgba(20, 30, 80, 0.45)"; g.fillRect(AGUA.x - AGUA.rx, AGUA.y - AGUA.ry, AGUA.rx * 2, AGUA.ry * 2);
    const brillo = 0.75 + Math.sin(t * 2) * 0.15;
    g.globalAlpha = brillo; elipse(g, AGUA.x + 22, AGUA.y - 2, 15, 6, "#fff4c2"); g.globalAlpha = 0.5; elipse(g, AGUA.x + 22, AGUA.y - 2, 24, 9, "#fff4c2");
    g.globalAlpha = 1;
    for (let i = 0; i < 9; i++) elipse(g, AGUA.x - 100 + parteDe(i * 0.618 + 0.2) * 200, AGUA.y - 22 + parteDe(i * 0.754 + 0.4) * 44, 2, 1.2, "#fff8e9");
  }
  if (clima === "arcoiris") {
    ["#ff6b6b", "#ffd76a", "#8be36b", "#6bd0ff", "#b58cff"].forEach((color, i) => {
      g.strokeStyle = color; g.globalAlpha = 0.45; g.lineWidth = 5;
      g.beginPath(); g.ellipse(AGUA.x - 10, AGUA.y + 48, 120 - i * 9, 52 - i * 4, 0, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
    });
    g.globalAlpha = 1;
  }
  if (clima === "lluvia") {
    g.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const vuelta = t * 0.9 + i * 0.37;
      const p = parteDe(vuelta);
      const semilla = Math.floor(vuelta) * 7 + i * 13;
      const x = AGUA.x + (parteDe(semilla * 0.618) * 2 - 1) * (AGUA.rx - 20);
      const y = AGUA.y + (parteDe(semilla * 0.382 + 0.5) * 2 - 1) * (AGUA.ry - 10);
      g.strokeStyle = `rgba(240, 250, 255, ${0.8 * (1 - p)})`;
      g.beginPath(); g.ellipse(x, y, 4 + p * 18, 1.5 + p * 6, 0, 0, Math.PI * 2); g.stroke();
    }
  }
  if (clima === "nieve") {
    g.fillStyle = "rgba(236, 247, 255, 0.72)"; g.fillRect(AGUA.x - AGUA.rx, AGUA.y - AGUA.ry, AGUA.rx * 2, AGUA.ry * 2);
    g.strokeStyle = "rgba(255, 255, 255, 0.9)"; g.lineWidth = 3;
    for (const [dx, dy, l] of [[-70, -12, 26], [-10, 8, 34], [55, -6, 22], [88, 14, 18]]) { g.beginPath(); g.moveTo(AGUA.x + dx, AGUA.y + dy); g.lineTo(AGUA.x + dx + l, AGUA.y + dy - l / 3); g.stroke(); }
  }
  g.restore();
}

function pintarSalpicadura(g: Lienzo, s: EstanqueEnEscena["salpicaduras"][number]) {
  g.strokeStyle = `rgba(240, 250, 255, ${1 - s.p})`; g.lineWidth = 3;
  g.beginPath(); g.ellipse(s.x, s.y + 6, 8 + s.p * 34, 3 + s.p * 12, 0, 0, Math.PI * 2); g.stroke();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI;
    elipse(g, s.x + Math.cos(a) * 26 * s.p - (i % 2 ? 6 : 0), s.y - Math.sin(a) * 46 * (1 - (s.p - 0.4) * (s.p - 0.4) * 5) - 4, 3, 3, "#dff3ff");
  }
}

function pintarTortuga(g: Lienzo, d: TortugaDibujo, t: number) {
  const enAgua = d.id === "agua";
  if (enAgua && !d.hundida && !d.ojo) {
    g.strokeStyle = "rgba(240, 250, 255, 0.75)"; g.lineWidth = 3;
    g.beginPath(); g.ellipse(d.x, d.y - 4, 44, 9, 0, 0, Math.PI * 2); g.stroke();
  }
  if (!d.hundida) {
    g.save();
    g.translate(d.x, d.y - (d.cuadro === 1 ? Math.abs(Math.sin(t * 5)) * 2 : 0));
    // Las celdas miran a la izquierda.
    g.scale(d.mira > 0 ? -1 : 1, 1);
    celda(g, ARTE_BOSQUE.tortugas, d.cuadro, 112, 80, -56, -72);
    g.restore();
    if (d.ojo) { elipse(g, d.x - 22, d.y - 10, 6, 6, TINTA); elipse(g, d.x - 22, d.y - 11, 4, 4, "#fff8e9"); elipse(g, d.x - 23, d.y - 11, 2, 2.5, TINTA); }
  }
  if (d.burbujas !== undefined) {
    g.strokeStyle = "rgba(240, 250, 255, 0.9)"; g.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const p = (d.burbujas * 2 + i * 0.25) % 1;
      g.beginPath(); g.arc(d.x - 18 + i * 12, d.y - 10 - p * 30, 3 + (i % 2) * 2, 0, Math.PI * 2); g.stroke();
    }
  }
  if (d.zetas) pintarZetas(g, d.x + 8, d.y - 52, t);
}

function pintarAguila(g: Lienzo, e: AguilaEnCielo) {
  const a = e.aguila;
  if (a) {
    // Posada, los pies (su palo) en el punto; volando, centrada.
    const posada = a.cuadro === 4;
    g.save();
    g.translate(a.x, posada ? a.y : a.y - 40);
    g.rotate(a.giro);
    celda(g, ARTE_BOSQUE.aguila, a.cuadro, 192, 136, -96, posada ? -114 : -68);
    g.restore();
  }
  if (e.pluma) {
    g.save();
    g.globalAlpha = e.pluma.alfa;
    g.translate(e.pluma.x, e.pluma.y);
    g.rotate(e.pluma.giro);
    trozo(g, ARTE_BOSQUE.aguila, 5 * 192, 0, 192, 136, -96, -100);
    g.restore();
  }
}

/** Todo lo del estanque: el agua, los bichos, las tortugas, las ranas, y sus salpicaduras por delante. */
function pintarEstanque(g: Lienzo, e: EstanqueEnEscena, noche: boolean, clima: Clima, t: number) {
  pintarAgua(g, noche, clima, t);
  // Con hielo, copos sobre los nenúfares.
  if (clima === "nieve") for (const [x, y] of [[1455, 420], [1508, 420], [1437, 448], [1570, 446]]) { elipse(g, x - 6, y - 3, 8, 3, "#fff"); elipse(g, x + 8, y + 1, 6, 2.5, "#fff"); }
  for (const b of e.bichos) pintarBicho(g, b, t);
  const tortugas = e.tortugas ?? [];
  for (const d of tortugas) if (d.id === "agua") pintarTortuga(g, d, t);
  for (const r of [...e.ranas].sort((p, q) => p.y - q.y)) pintarRana(g, r);
  for (const d of tortugas) if (d.id === "orilla") pintarTortuga(g, d, t);
  for (const s of e.salpicaduras) pintarSalpicadura(g, s);
}

/** La noche del bosque: las siete luciérnagas, repartidas por el ancho. */
function luciernagas(g: Lienzo, t: number) {
  for (let i = 0; i < LUCIERNAGAS; i++) {
    const { x, y } = luciernagaEn(i, t * 1000 + i * 900);
    g.globalAlpha = 0.3; elipse(g, x * 1.7 - 130, y + 40, 12, 12, "#f6ff8a"); g.globalAlpha = 1; elipse(g, x * 1.7 - 130, y + 40, 4, 4, "#f6ff8a");
  }
}

function luzCalida(g: Lienzo, x: number, y: number, radio: number) {
  const luz = g.createRadialGradient(x, y, 4, x, y, radio);
  luz.addColorStop(0, "#ffd76a77"); luz.addColorStop(1, "#ffd76a00");
  g.fillStyle = luz; g.fillRect(x - radio, y - radio, radio * 2, radio * 2);
}

/** Los animales de más lejos a más cerca, con las zetas de quien duerme. */
function pintarAnimales(g: Lienzo, animales: readonly AnimalDibujo[], t: number) {
  for (const a of [...animales].sort((p, q) => p.y - q.y)) pintarAnimalBosque(g, a, t);
  for (const a of animales) if (a.pose === "dormir" && !a.ojo) pintarZetas(g, a.x + 10, a.y - 78, t);
}

/** El aro, de 182 × 220 apoyado en (x, y): la mitad de un lado detrás y la del otro delante de quien salta. */
function pintarAro(g: Lienzo, aro: { x: number; y: number }, delante: boolean) {
  trozo(g, ARTE_BOSQUE.aro, delante ? 0 : 91, 0, 91, 220, aro.x - (delante ? 91 : 0), aro.y - 214);
}
/** El aro de la bandeja, en un cuadrado de `lado` px. */
export const pintarCoronaSola = (g: Lienzo, lado: number) => trozo(g, ARTE_BOSQUE.corona, 0, 0, 72, 38, 0, lado * 0.24, lado, lado * 38 / 72);
export const pintarAroSolo = (g: Lienzo, lado: number) => trozo(g, ARTE_BOSQUE.aro, 0, 0, 182, 220, lado * 0.09, 0, lado * 0.82, lado);

// --- Los osos ---------------------------------------------------------------------------------------------------------

/** El tarrito lleno (celda 4 de 188 × 240), apoyado en (x, y). */
export const pintarTarrito = (g: Lienzo, x: number, y: number, alto: number) =>
  trozo(g, ARTE_BOSQUE.miel, 4 * 188, 0, 188, 240, x - alto * 0.39, y - alto, alto * 0.783, alto);

/** La Reina Melisa, centrada en (x, y): celdas de la fila de abajo de su atlas. */
function pintarMelisa(g: Lienzo, pose: number, x: number, y: number, t: number) {
  const { imagen } = pedir(ARTE_BOSQUE.melisa);
  if (!imagen.complete || !imagen.naturalWidth) return;
  const ancho = imagen.naturalWidth / 5;
  const alto = imagen.naturalHeight / 2;
  g.drawImage(imagen, pose * ancho, alto, ancho, alto, x - 75, y - 75 + Math.sin(t * 3) * 6, 150, 150);
}

/** El tronco de lado, con los pies del oso encima en `y - 66`; al rodar, la corteza da la vuelta. */
function pintarTronco(g: Lienzo, x: number, y: number, rueda: number) {
  elipse(g, x, y, 112, 10, "rgba(30, 40, 20, 0.25)");
  trozo(g, ARTE_BOSQUE.tronco, 0, 0, 220, 74, x - 110, y - 72);
  const vuelta = ((rueda % 60) + 60) % 60;
  if (!vuelta) return;
  // Solo el cuerpo (sin el corte ni el borde): la corteza se desliza hacia abajo y reaparece por arriba.
  g.save();
  g.beginPath(); g.rect(x - 102, y - 66, 186, 60); g.clip();
  for (const dy of [vuelta, vuelta - 60]) trozo(g, ARTE_BOSQUE.tronco, 8, 6, 186, 60, x - 102, y - 66 + dy);
  g.restore();
}

/** El tronco para el bocadillo, en un cuadrado de `lado` px. */
export const pintarTroncoSolo = (g: Lienzo, lado: number) => trozo(g, ARTE_BOSQUE.tronco, 0, 0, 220, 74, 0, lado * 0.33, lado, lado * 0.336);

/** Las abejas dan vueltas junto al panal o, en su escena, rondan la nariz de Turrón. */
function pintarAbejas(g: Lienzo, t: number, nariz: Punto | null | undefined) {
  const centro = nariz ?? ESCENA_BOSQUE.panal;
  const radio = nariz ? 24 : 76;
  for (let i = 0; i < 3; i++) {
    const a = t * (nariz ? 4 : 1.3) + i * 2.1;
    g.save();
    g.translate(centro.x + Math.cos(a) * (radio + i * 8), centro.y + Math.sin(a * 1.7) * (radio * 0.5));
    g.scale(Math.sin(a) > 0 ? 1 : -1, 1);
    celda(g, ARTE_BOSQUE.abeja, Math.floor(t * 12 + i) % 2, 48, 48, -18, -18, 0.75);
    g.restore();
  }
}

/** El claro, el centro del bosque: el roble, lo que se recoge, el estanque y, si ha bajado, Ulu en su rama. */
export function pintarClaro(g: Lienzo, e: EscenaClaro) {
  const t = e.calma ? 0 : e.t;
  const { noche } = e;
  g.fillStyle = "#97d0ee"; g.fillRect(0, 0, ANCHO_CLARO, 540);
  trozo(g, ARTE_BOSQUE.claro, 0, 0, ANCHO_CLARO, 540, 0, 0);
  // Los huecos de ciervos y osos, tapados con hiedra hasta que se abren.
  ESCENA_BOSQUE.huecos.forEach(({ x, y }, i) => { if (!(i === 0 ? e.ciervos : e.osos)) trozo(g, ARTE_BOSQUE.hiedra, (2 + i) * 128, 0, 128, 200, x - 42, y - 116, 84, 131); });
  oscurecer(g, noche, e.clima, ANCHO_CLARO);
  if (noche) estrellas(g, ANCHO_CLARO);
  astro(g, noche, e.clima);
  pintarCosas(g, e.cosas, noche, t);
  if (e.estanque) pintarEstanque(g, e.estanque, noche, e.clima, e.t);
  // Ulu, si ha bajado, se posa en una rama baja del roble.
  if (e.animales.some((a) => a.rama)) {
    for (const [ancho, color] of [[24, TINTA], [16, "#6b4326"]] as const) {
      g.strokeStyle = color; g.lineWidth = ancho; g.lineCap = "round";
      g.beginPath(); g.moveTo(618, RAMA_BAJA.y + 14); g.quadraticCurveTo(575, RAMA_BAJA.y + 2, RAMA_BAJA.x - 46, RAMA_BAJA.y + 6); g.stroke();
    }
    elipse(g, RAMA_BAJA.x - 52, RAMA_BAJA.y - 2, 18, 11, TINTA); elipse(g, RAMA_BAJA.x - 52, RAMA_BAJA.y - 2, 14, 8, "#5b9a56");
  }
  pintarAnimales(g, e.animales, t);
  if (e.aguila) pintarAguila(g, e.aguila);
  if (noche) luciernagas(g, t);
  pintarClima(g, noche && e.clima === "arcoiris" ? "sol" : e.clima, ZONA_CLARO, e.t, e.calma);
  if (e.confeti) pintarConfeti(g, t, ANCHO_CLARO);
  if (e.linterna) pintarLinterna(g, e.linterna, e.t, ANCHO_CLARO);
}

/** La pantalla de una pareja: su casa, sus juegos y su escondite. */
export function pintarPantalla(g: Lienzo, e: EscenaPantalla) {
  const t = e.calma ? 0 : e.t;
  const { noche } = e;
  g.fillStyle = "#97d0ee"; g.fillRect(0, 0, ANCHO_COPAS, 540);
  trozo(g, ARTE_BOSQUE[e.vista], 0, 0, ANCHO_COPAS, 540, 0, 0);
  oscurecer(g, noche, e.clima, ANCHO_COPAS);
  if (noche) estrellas(g, ANCHO_COPAS, false);
  astro(g, noche, e.clima, ESCENA_BOSQUE.lunaPantalla);
  if (noche && (e.vista === "lobitos" || e.vista === "zorritos")) luzCalida(g, e.vista === "lobitos" ? 660 : 440, e.vista === "lobitos" ? 440 : 385, 110);
  const { hojas } = ESCENA_BOSQUE;
  const escondite = e.escondite;
  if (escondite) {
    const sitio = sitioEscondite(escondite.id, escondite.sitio);
    pintarEscondido(g, escondite.id, escondite.parte, sitio.x, sitio.y, t);
  }
  // El arbusto tapa a quien se esconde detrás.
  const delArbusto = e.vista === "ciervos" || e.vista === "osos" ? undefined : SITIOS_ESCONDITE.find((s) => s.id === "arbusto" && s.de === (e.vista === "lobitos" ? "lobo" : "zorro"));
  if (delArbusto) arbusto(g, delArbusto.x, delArbusto.y + 36, noche);
  if (escondite) for (const p of escondite.huellas) huella(g, p.x, p.y, e.clima === "nieve" ? "#3f5a78" : "#4c6b3a");
  if (e.revuelo) {
    for (let i = 0; i < 14; i++) {
      const salto = Math.abs(Math.sin(t * 8 + i)) * (30 + (i % 5) * 16);
      const x = hojas.x - 60 + ((i * 47) % 120);
      elipse(g, x, hojas.y - 20 - salto, 10, 7, TINTA);
      elipse(g, x, hojas.y - 20 - salto, 7, 5, ["#e0a23a", "#c9602a", "#d98f2e", "#a9542a"][i % 4]);
    }
  }
  if (e.palo) pintarObjeto(g, "palo", e.palo.x, e.palo.y, 80);
  if (e.pelota?.detras) pintarPelota(g, e.pelota);
  const { osos } = e;
  if (osos) {
    const { melisa, tronco } = ESCENA_BOSQUE;
    if (osos.melisa !== null) pintarMelisa(g, osos.melisa, melisa.x, melisa.y, t);
    pintarTronco(g, osos.tronco.x, tronco.y, osos.tronco.rueda);
  }
  if (e.vista === "ciervos") pintarArroyo(g, e, t);
  if (e.aro) pintarAro(g, e.aro, false);
  pintarAnimales(g, e.animales, t);
  if (e.aro) pintarAro(g, e.aro, true);
  // Las margaritas van por delante de los ciervos, para que siempre se vean y se puedan tocar.
  if (e.vista === "ciervos") MARGARITAS.forEach((x, i) => celda(g, ARTE_BOSQUE.margaritas, e.prado?.capullos[i] ? 1 : 0, 64, 80, x - 32, MARGARITAS_PIE - 80));
  // El tarrito, por delante de los osos: es lo que se coge.
  if (osos?.tarrito) pintarTarrito(g, ESCENA_BOSQUE.tarrito.x, ESCENA_BOSQUE.tarrito.y + 4, 62);
  if (e.pelota && !e.pelota.detras) pintarPelota(g, e.pelota);
  if (e.mariposa) pintarMariposa(g, e.mariposa.x, e.mariposa.y, t);
  if (osos && !noche) pintarAbejas(g, t, osos.nariz);
  if (noche) luciernagas(g, t);
  pintarClima(g, noche && e.clima === "arcoiris" ? "sol" : e.clima, ZONA_PANTALLA, e.t, e.calma);
  if (escondite?.pista) { const sitio = sitioEscondite(escondite.id, escondite.sitio); flechaDePista(g, sitio.x, sitio.y - 80, t); }
  if (e.confeti) pintarConfeti(g, t, ANCHO_COPAS);
  if (e.linterna) pintarLinterna(g, e.linterna, e.t, ANCHO_COPAS);
}

export type EscenaCopas = {
  noche: boolean; clima: Clima; ulu: AnimalDibujo | null; nido: Nido; cosas: readonly CosaEnEscena[];
  ardilla: { x: number; mira: 1 | -1; lleva: ComidaBosque | null } | null;
  /** Lo que Avellana ha dejado en la rama. */
  dejado: ComidaBosque | null;
  aguila?: AguilaEnCielo | null;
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
  oscurecer(g, noche, e.clima, ANCHO_COPAS);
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
  if (e.aguila) pintarAguila(g, e.aguila);
  pintarClima(g, noche && e.clima === "arcoiris" ? "sol" : e.clima, ZONA_COPAS, e.t, e.calma);
  if (e.confeti) pintarConfeti(g, t, ANCHO_COPAS);
  if (e.linterna) pintarLinterna(g, e.linterna, e.t, ANCHO_COPAS);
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
