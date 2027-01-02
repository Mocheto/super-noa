/**
 * «La tortuga que es la isla», la guardiana de la isla final. La isla se mueve: es una tortuga gigante dormida. Noa le quita lo que le molesta
 * cambiando de animal: roe el queso pegado al caparazón, derrite el hielo de la nariz, abre sus flores con polen y le saca los erizos de las patas de un cabezazo.
 * Cuando hay varias cosas, ella elige por dónde empezar. No se pierde. Reglas puras.
 */
import type { ColorPolen, FormaIsla, Level, Rect } from "../comun/types";
import type { LiveEnemy, Player } from "../partida/gameState.ts";
import type { EstadoGlobos } from "../partida/globos.ts";
import { rectanglesOverlap } from "../partida/gameplay.ts";
import type { EstadoPolen } from "../partida/polen.ts";
import type { EstadoRoer } from "../partida/roer.ts";
import { cajaDeLlama } from "../partida/transformacion.ts";

const S = 540;
export const FONDO_MAR = 960;
const de = (x: number, hasta: number, y: number, abajo: number): Rect => ({ x, y, width: hasta - x, height: abajo - y });
/** Los anillos del caparazón, de abajo arriba: se sube por ellos como por una escalera. */
export const CAPARAZON: readonly Rect[] = [de(350, 1110, 470, 640), de(430, 1030, 400, 640), de(520, 940, 330, 640), de(600, 860, 262, 640)];
/** El trozo de queso de cada sitio: columna, fila de arriba, columnas y filas. */
const QUESOS = [{ x: 634, y: 166, columnas: 2, filas: 2 }, { x: 962, y: 304, columnas: 1, filas: 2 }, { x: 367, y: 374, columnas: 1, filas: 2 }] as const;
const celdas = QUESOS.map(({ x, y, columnas, filas }) => Array.from({ length: columnas * filas }, (_, i): Rect => ({ x: x + i % columnas * 48, y: y + Math.floor(i / columnas) * 48, width: 48, height: 48 })));
/** De qué celda a qué celda va cada trozo en `isla.quesos`. */
const tramo = (sitio: number) => { const desde = celdas.slice(0, sitio).flat().length; return [desde, desde + celdas[sitio].length] as const; };
export const FLORES: readonly { x: number; y: number; color: ColorPolen }[] = [{ x: 900, y: 330, color: "rosa" }, { x: 475, y: 400, color: "azul" }];
/** El pie de cada pata, donde se clava el erizo. */
export const PATAS = [{ x: 470, y: 780 }, { x: 990, y: 780 }] as const;
export const CABEZA_X = 1250;
const CABEZA_BAJA = 500, CABEZA_ALTA = 380;

export type Molestia = { tipo: "queso" | "nariz" | "flor" | "pata"; sitio: number };
export const FORMA_DE: Record<Molestia["tipo"], FormaIsla> = { queso: "raton", nariz: "dragona", flor: "abeja", pata: "pinguina" };
const m = (tipo: Molestia["tipo"], sitio = 0): Molestia => ({ tipo, sitio });
export const RONDAS: readonly (readonly Molestia[])[] = [
  [m("queso")], [m("nariz")], [m("flor")], [m("pata", 1)],
  [m("queso", 1), m("pata")], [m("queso", 2), m("nariz"), m("flor", 1)], [m("queso"), m("nariz"), m("flor"), m("pata", 1)],
];
export const PRACTICA = RONDAS.slice(0, 4);
/** Desde esta ronda está despierta: mueve la cabeza y salen los bichos. */
export const DESPIERTA = 4;
export const molestiasDe = (rondas: EstadoTortuga["rondas"]) => rondas.reduce((n, ronda) => n + ronda.length, 0);
const ENTRE = 1.8, FIESTA = 4, PACIENCIA = 9, GOLPE = 430;
/** Con más empujones se gana igual, pero sin el marco. */
export const EMPUJONES_RETO = 2;

export type EstadoTortuga = {
  rondas: readonly (readonly Molestia[])[]; ronda: number; /** Cuándo apareció cada una, o -1 si aún no; `hecha`, hace cuánto se quitó, o -1. */ cosas: (Molestia & { sale: number; hecha: number })[];
  hechas: number; fase: "entra" | "juega" | "calma" | "fiesta" | "fin"; reloj: number; tiempo: number; cabezaY: number; /** Segundos desde la última que le quitó. */ espera: number; /** Una llama le ha dado en la nuca: por detrás no se derrite. */ nuca: number; empezada: boolean; /** Veces que la ha tocado un bicho, para el reto. */ empujones: number;
};
export type SucesoTortuga = "sale" | "quita" | "despierta" | "nuca" | "gana";

const sacar = (ronda: readonly Molestia[]) => ronda.map((una) => ({ ...una, sale: -1, hecha: -1 }));
export const crearTortuga = (practica: boolean): EstadoTortuga => {
  const rondas = practica ? PRACTICA : RONDAS;
  return { rondas, ronda: 0, cosas: sacar(rondas[0]), hechas: 0, fase: "entra", reloj: 0, tiempo: 0, cabezaY: CABEZA_BAJA, espera: 0, nuca: 0, empezada: false, empujones: 0 };
};
export const despierta = ({ ronda }: EstadoTortuga) => ronda >= DESPIERTA;
/** El hielo está en la punta de la nariz: se derrite de frente, desde la orilla derecha. */
export const cajaNariz = ({ cabezaY }: EstadoTortuga): Rect => ({ x: CABEZA_X + 30, y: cabezaY - 34, width: 62, height: 62 });
const cajaNuca = ({ cabezaY }: EstadoTortuga): Rect => ({ x: CABEZA_X - 62, y: cabezaY - 56, width: 80, height: 104 });
export const cajaPata = (sitio: number): Rect => ({ x: PATAS[sitio].x - 46, y: PATAS[sitio].y - 6, width: 92, height: 56 });
/** Dónde está cada cosa, para la guía. */
export function donde(estado: EstadoTortuga, { tipo, sitio }: Molestia): { x: number; y: number } {
  if (tipo === "queso") return { x: QUESOS[sitio].x + QUESOS[sitio].columnas * 24, y: QUESOS[sitio].y };
  if (tipo === "nariz") return { x: CABEZA_X + 60, y: estado.cabezaY - 50 };
  return tipo === "flor" ? { x: FLORES[sitio].x, y: FLORES[sitio].y - 170 } : PATAS[sitio];
}
/** Lo que falta por quitar: con una sola, al momento; con varias, solo si tarda. */
export function guia(estado: EstadoTortuga): (Molestia & { sale: number }) | null {
  if (estado.fase !== "juega") return null;
  const quedan = estado.cosas.filter(({ sale, hecha }) => sale >= 0 && hecha < 0);
  return quedan.length && (!despierta(estado) || estado.espera > PACIENCIA) ? quedan[0] : null;
}
/** El animal cuyo botón late: con varias cosas a la vez, solo si tarda. */
export const animalQuePide = (estado: EstadoTortuga): FormaIsla | null => { const toca = guia(estado); return toca && FORMA_DE[toca.tipo]; };

type Mundo = { player: Player; enemies: LiveEnemy[]; roer: EstadoRoer; volcan?: EstadoGlobos; polen?: EstadoPolen; delta: number };

export function avanzarTortuga(estado: EstadoTortuga, { player, enemies, roer, volcan, polen, delta }: Mundo): SucesoTortuga[] {
  const sucesos: SucesoTortuga[] = [];
  if (!estado.empezada) {
    estado.empezada = true;
    celdas.flat().forEach((_, i) => roer.comidos.add(i));
    if (polen) polen.abiertas = polen.abiertas.map(() => 99);
  }
  estado.tiempo += delta; estado.reloj += delta; estado.espera += delta; estado.nuca = Math.max(0, estado.nuca - delta);
  for (const enemy of enemies) if (!despierta(estado)) enemy.active = false;
  const meta = despierta(estado) ? (CABEZA_BAJA + CABEZA_ALTA) / 2 + Math.sin(estado.tiempo * .9) * (CABEZA_BAJA - CABEZA_ALTA) / 2 : CABEZA_BAJA;
  estado.cabezaY += Math.max(-90 * delta, Math.min(90 * delta, meta - estado.cabezaY));
  for (const cosa of estado.cosas) if (cosa.hecha >= 0) cosa.hecha += delta;

  if (estado.fase === "entra" || estado.fase === "calma") {
    if (estado.reloj < ENTRE) return sucesos;
    if (estado.fase === "calma") {
      if (estado.ronda + 1 >= estado.rondas.length) { estado.fase = "fiesta"; estado.reloj = 0; return sucesos; }
      estado.ronda += 1; estado.cosas = sacar(estado.rondas[estado.ronda]);
      if (estado.ronda === DESPIERTA) { enemies.forEach((enemy) => { enemy.active = true; }); sucesos.push("despierta"); }
    }
    estado.fase = "juega"; estado.reloj = 0; estado.espera = 0;
  }
  if (estado.fase === "fiesta") {
    if (estado.reloj >= FIESTA) { estado.fase = "fin"; sucesos.push("gana"); }
    return sucesos;
  }
  if (estado.fase === "fin") return sucesos;

  for (const cosa of estado.cosas) {
    if (cosa.hecha >= 0) continue;
    const [desde, hasta] = cosa.tipo === "queso" ? tramo(cosa.sitio) : [0, 0];
    if (cosa.sale < 0) {
      // El queso no le cae encima: espera a que se aparte.
      if (cosa.tipo === "queso" && celdas[cosa.sitio].some((celda) => rectanglesOverlap(player, { x: celda.x - 20, y: celda.y - 10, width: 88, height: 70 }))) continue;
      cosa.sale = 0;
      if (cosa.tipo === "queso") for (let i = desde; i < hasta; i += 1) roer.comidos.delete(i);
      if (cosa.tipo === "flor" && polen) polen.abiertas[cosa.sitio] = -1;
      sucesos.push("sale");
      continue;
    }
    cosa.sale += delta;
    let quitada = false;
    if (cosa.tipo === "queso") { quitada = true; for (let i = desde; i < hasta; i += 1) quitada &&= roer.comidos.has(i); }
    if (cosa.tipo === "flor") quitada = (polen?.abiertas[cosa.sitio] ?? -1) >= 0;
    if (cosa.tipo === "pata") quitada = player.forma === "pinguina" && player.vy < -GOLPE && rectanglesOverlap(player, cajaPata(cosa.sitio));
    if (cosa.tipo === "nariz") for (const llama of volcan?.llamas ?? []) {
      if (llama.vida <= 0) continue;
      if (llama.v < 0 && rectanglesOverlap(cajaDeLlama(llama), cajaNariz(estado))) { llama.vida = 0; quitada = true; }
      else if (rectanglesOverlap(cajaDeLlama(llama), cajaNuca(estado))) { llama.vida = 0; if (estado.nuca <= 0) sucesos.push("nuca"); estado.nuca = 1.2; }
    }
    if (quitada) { cosa.hecha = 0; estado.hechas += 1; estado.espera = 0; sucesos.push("quita"); }
  }
  if (estado.cosas.every(({ hecha }) => hecha >= 0)) { estado.fase = "calma"; estado.reloj = 0; }
  return sucesos;
}

/** Su charca: la orilla del polen rosa, la tortuga y la orilla del polen azul, desde donde se le sopla a la nariz. */
export const playaDeLaTortuga: Level = {
  id: "Z-6", title: "", subtitle: "", world: 11, screen: 6, theme: "giant-valley", width: 1620, height: 1040, start: { x: 90, y: S - 60 }, goalX: 99999,
  beats: { development: 500, twist: 900, finale: 1200, twistKind: "combine" },
  platforms: [], rewardBlocks: [], items: [], checkpoints: [],
  enemies: [
    { id: "z6e1", kind: "ant", x: 780, y: 226, width: 54, height: 36, minX: 745, maxX: 805, speed: 40 },
    { id: "z6u1", kind: "urchin", x: 300, y: 860, width: 54, height: 54, minX: 220, maxX: 1260, speed: 75 },
  ],
  isla: {
    id: "final", letreros: [], quesos: celdas.flat(), globos: [], braseros: [],
    jardin: {
      panales: [], polenes: [{ x: 60, y: S, color: "rosa" }, { x: 1510, y: S, color: "azul" }],
      // No ponen nada: el puente queda lejos, fuera de la vista.
      flores: FLORES.map((flor) => ({ ...flor, da: "puente" as const, caja: { x: flor.x, y: 3000, width: 2, height: 2 } })),
    },
    mar: { y: 560, finos: [], hielos: CAPARAZON.map((r) => ({ ...r })), fondo: [de(-40, 190, S, 1100), de(188, 1402, FONDO_MAR, 1100), de(1400, 1660, S, 1100)] },
    formas: { primera: "raton", pistas: [], tortuga: true },
  },
};
