/**
 * Motor del Taller de las Pociones (mapa «Super Noa: transformaciones…»): una sala con calderos que transforman a Noa y
 * cosas que solo se resuelven con la forma que toca. Reglas puras, sin página ni reloj propio: la sala es un dato
 * (`tallerSalas.ts`) y `pasoSala` avanza el estado un paso. El salto es el de la campaña (`gameplay.ts`).
 *
 * La vertical va al revés de la pantalla: `SUELO` es el suelo de la sala y las alturas negativas están por encima. Una
 * sala ocupa de `ALTO_BASE - alto` a `ALTO_BASE`.
 */
import type { Rect } from "../comun/types";

export type FormaCaldero = "raton" | "abeja" | "pinguina" | "dragona";
export type Forma = "noa" | FormaCaldero;
type Punto = { x: number; y: number };

/** Repisa. `con`: solo aparece al encender esa luz. `va`: es una bandeja voladora, que va y vuelve esa distancia cada `ciclo` segundos. */
export type Repisa = Rect & { con?: string; va?: { x?: number; y?: number; ciclo: number } };
export type ItemSala = Punto & { id: string; kind: "apple" | "sticker" };
/** Sala tal como se declara. Cada cerrojo (botón, flor, hielo en su placa o antorcha) enciende una luz de la puerta. */
export type SalaTaller = {
  id: string;
  ancho: number;
  alto: number;
  /** Dónde aparece Noa. */
  inicio: number;
  calderos: (Punto & { forma: FormaCaldero })[];
  solidos: Rect[];
  /** Se atraviesan desde abajo. `con`: solo aparece al encender esa luz (`a0` es la primera antorcha; `b0`, el primer botón). */
  repisas: Repisa[];
  /** Columnas de pompas: solo suben a la ratoncita, que no pesa, hasta su borde de arriba. `con`, como en las repisas. */
  pompas: (Rect & { con?: string })[];
  /** Muros de hielo: se derriten con dos llamas. */
  muros: Rect[];
  botones: Punto[];
  antorchas: Punto[];
  polenes: Punto[];
  flores: Punto[];
  hielos: { x: number; placa: number }[];
  /** Medallones que dicen con qué forma se pasa por ahí. */
  carteles: (Punto & { forma: FormaCaldero })[];
  /** Sin puerta, la sala no se resuelve con luces (la del guardián). */
  puerta?: Punto;
  items: ItemSala[];
};

export type Mandos = { izquierda: boolean; derecha: boolean; salto: boolean; fuego: boolean };
export type SucesoSala = "salto" | "forma" | "luz" | "abre" | "pompas" | "polen" | "fuego" | "derrite" | "hielo" | "caida" | "manzana" | "pegatina" | "sale";

export type Hielo = Rect & { vx: number; placa: number; listo: boolean };
export type Llama = Punto & { v: number; vida: number };
export type EstadoSala = {
  /** Segundos desde que se entró. */
  t: number;
  forma: Forma;
  x: number; y: number; width: number; height: number;
  vx: number; vy: number;
  mira: -1 | 1;
  pisa: boolean;
  /** Los calderos se guardan en el estado porque en el duelo cambian de sitio. */
  calderos: SalaTaller["calderos"];
  /** Luces encendidas, por identificador. */
  luces: string[];
  abierta: boolean;
  polen: boolean;
  hielos: Hielo[];
  /** Llamas que aún aguanta cada muro. */
  muros: number[];
  llamas: Llama[];
  recogidos: string[];
  planea: boolean;
  /** La bandeja voladora que pisa, por su puesto en `repisas`. */
  bandeja: number | null;
  /** Una columna de pompas la lleva. */
  flota: boolean;
  desliza: boolean;
  fin: boolean;
  // Interno del salto y de la reaparición.
  coyote: number; bufer: number; saltos: number; saltoAntes: boolean; fuegoAntes: boolean; seguro: number;
};

export const SUELO = 456;
export const ALTO_BASE = 540;
export const PASO = 1 / 60;
/** Segundos que vuela una llama. */
export const VIDA_LLAMA = 2.2;
/** Lo mismo que en la campaña; `PLANEAR` es lo que baja la abeja por segundo con el salto pulsado. */
const GRAVEDAD = 1650, SALTO = 625, SEGUNDO_SALTO = .94, ANDAR = 250, DESLIZAR = 1.3, PLANEAR = 50, SUBIR_EN_POMPAS = 190, LADO_HIELO = 48;
const TAMANOS: Record<Forma, readonly [number, number]> = { noa: [42, 66], abeja: [42, 66], dragona: [42, 66], raton: [28, 26], pinguina: [42, 58] };
/** La pingüina tumbada. */
const TUMBADA = [54, 34] as const;

const chocan = (a: Rect, b: Rect) => a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
const dentro = (p: Punto, r: Rect) => p.x > r.x && p.x < r.x + r.width && p.y > r.y && p.y < r.y + r.height;

export const nuevoHielo = (hielo: { x: number; placa: number }): Hielo => ({ x: hielo.x, y: SUELO - LADO_HIELO, width: LADO_HIELO, height: LADO_HIELO, vx: 0, placa: hielo.placa, listo: false });
export const totalLuces = (sala: SalaTaller) => sala.botones.length + sala.flores.length + sala.hielos.length + sala.antorchas.length;

/** Noa a la entrada de la sala, sin nada resuelto. `recogidos` conserva lo que ya se llevó al volver a empezar. */
export function empezarSala(sala: SalaTaller, recogidos: readonly string[] = []): EstadoSala {
  const [width, height] = TAMANOS.noa;
  return {
    t: 0, forma: "noa", x: sala.inicio, y: SUELO - height, width, height, vx: 0, vy: 0, mira: 1, pisa: true,
    calderos: sala.calderos.map((caldero) => ({ ...caldero })), luces: [], abierta: false, polen: false,
    hielos: sala.hielos.map(nuevoHielo), muros: sala.muros.map(() => 2), llamas: [], recogidos: [...recogidos],
    planea: false, bandeja: null, flota: false, desliza: false, fin: false,
    coyote: 0, bufer: 0, saltos: 0, saltoAntes: false, fuegoAntes: false, seguro: sala.inicio,
  };
}

const duros = (sala: SalaTaller, s: EstadoSala): Rect[] => [...sala.solidos, ...sala.muros.filter((_, i) => s.muros[i] > 0), ...s.hielos];
const puestas = <T extends { con?: string }>(cosas: readonly T[], s: EstadoSala) => cosas.filter(({ con }) => !con || s.luces.includes(con));
/** Dónde está una repisa a los `t` segundos: las bandejas salen de su sitio y frenan en cada punta. */
export function repisaEn(repisa: Repisa, t: number): Repisa {
  if (!repisa.va) return repisa;
  const { x = 0, y = 0, ciclo } = repisa.va, ida = (1 - Math.cos(t / ciclo * Math.PI * 2)) / 2;
  return { ...repisa, x: repisa.x + x * ida, y: repisa.y + y * ida };
}
export const repisasPuestas = (sala: SalaTaller, s: EstadoSala) => puestas(sala.repisas, s).map((repisa) => repisaEn(repisa, s.t));
export const pompasPuestas = (sala: SalaTaller, s: EstadoSala) => puestas(sala.pompas, s);

/** Cambia el tamaño de Noa sin moverle los pies; si no cabe, lo deja como estaba. */
function medir(sala: SalaTaller, s: EstadoSala, [width, height]: readonly [number, number]): boolean {
  const nueva = { x: s.x + (s.width - width) / 2, y: s.y + s.height - height, width, height };
  if (duros(sala, s).some((duro) => chocan(nueva, duro))) return false;
  Object.assign(s, nueva);
  return true;
}

function andar(sala: SalaTaller, s: EstadoSala, mandos: Mandos, dt: number) {
  const lado = (mandos.derecha ? 1 : 0) - (mandos.izquierda ? 1 : 0);
  s.vx = lado ? lado * ANDAR * (s.desliza ? DESLIZAR : 1) : s.vx * Math.pow(s.desliza ? .05 : .0008, dt);
  if (lado) s.mira = lado as -1 | 1;
  if (s.forma !== "pinguina") { s.desliza = false; return; }
  // La pingüina se tumba sola al andar y se levanta al parar, si cabe.
  const quiere = s.pisa && Math.abs(s.vx) > 40;
  if (quiere && !s.desliza) { medir(sala, s, TUMBADA); s.desliza = true; }
  else if (!quiere && s.desliza && medir(sala, s, TAMANOS.pinguina)) s.desliza = false;
}

function saltar(s: EstadoSala, mandos: Mandos, dt: number, sucesos: SucesoSala[]) {
  const pulsa = mandos.salto && !s.saltoAntes;
  s.saltoAntes = mandos.salto;
  s.bufer = pulsa ? .13 : Math.max(0, s.bufer - dt);
  s.coyote = s.pisa ? .12 : Math.max(0, s.coyote - dt);
  if (s.pisa) s.saltos = 0;
  if (s.bufer && s.coyote && !s.saltos) { s.vy = -SALTO; s.saltos = 1; s.bufer = s.coyote = 0; s.pisa = false; sucesos.push("salto"); }
  else if (s.bufer && !s.pisa && s.saltos === 1) { s.vy = -SALTO * SEGUNDO_SALTO; s.saltos = 2; s.bufer = 0; sucesos.push("salto"); }
  if (!mandos.salto && s.vy < -220) s.vy += GRAVEDAD * 1.4 * dt;
  s.vy += GRAVEDAD * dt;
  s.planea = s.forma === "abeja" && mandos.salto && s.vy > PLANEAR;
  if (s.planea) s.vy = PLANEAR;
}

/** Las pompas suben a la ratoncita y la sujetan en el borde de arriba, desde donde puede salir andando o saltar. */
function flotar(sala: SalaTaller, s: EstadoSala, mandos: Mandos, dt: number, sucesos: SucesoSala[]) {
  const pies = s.y + s.height, x = s.x + s.width / 2;
  const columna = s.forma === "raton" ? pompasPuestas(sala, s).find((r) => x > r.x && x < r.x + r.width && pies > r.y - 2 && s.y < r.y + r.height) : undefined;
  const antes = s.flota;
  s.flota = Boolean(columna) && s.vy > -SUBIR_EN_POMPAS - 60;
  if (!columna || !s.flota) return;
  if (!antes) sucesos.push("pompas");
  const falta = pies - columna.y;
  s.vy -= GRAVEDAD * dt;
  s.vy += (-Math.min(SUBIR_EN_POMPAS, falta * 6) - s.vy) * Math.min(1, dt * 9);
  // Sin mandos, se queda en medio de la columna.
  if (mandos.derecha === mandos.izquierda) s.vx = (columna.x + columna.width / 2 - x) * 5;
  if (falta < 14) { s.coyote = .12; s.saltos = 0; }
}

/** La bandeja lleva a Noa. Si no cabe por donde pasa, la bandeja sigue sin ella. */
function llevar(sala: SalaTaller, s: EstadoSala, dt: number) {
  if (s.bandeja === null) return;
  const repisa = sala.repisas[s.bandeja], antes = repisaEn(repisa, s.t - dt), ahora = repisaEn(repisa, s.t);
  for (const [eje, cuanto] of [["y", ahora.y - antes.y], ["x", ahora.x - antes.x]] as const) {
    const nueva = { x: s.x, y: s.y, width: s.width, height: s.height, [eje]: s[eje] + cuanto };
    if (!duros(sala, s).some((duro) => chocan(nueva, duro))) s[eje] = nueva[eje];
  }
}

function mover(sala: SalaTaller, s: EstadoSala, dt: number, sucesos: SucesoSala[]) {
  llevar(sala, s, dt);
  s.bandeja = null;
  for (const hielo of s.hielos) {
    const hacia = Math.sign(hielo.placa - hielo.x);
    const toca = hacia > 0 ? s.x + s.width <= hielo.x + 1 && s.x + s.width + s.vx * dt > hielo.x
      : s.x >= hielo.x + hielo.width - 1 && s.x + s.vx * dt < hielo.x + hielo.width;
    if (s.desliza && !hielo.vx && !hielo.listo && toca && s.y + s.height > hielo.y + 8) { hielo.vx = 320 * hacia; sucesos.push("hielo"); }
  }
  s.x = Math.max(0, Math.min(sala.ancho - s.width, s.x + s.vx * dt));
  for (const duro of duros(sala, s)) if (chocan(s, duro)) { s.x = s.vx > 0 ? duro.x - s.width : duro.x + duro.width; s.vx = 0; }
  const pies = s.y + s.height;
  s.y += s.vy * dt;
  s.pisa = false;
  if (s.vy >= 0) sala.repisas.forEach((dato, i) => {
    if (dato.con && !s.luces.includes(dato.con)) return;
    const repisa = repisaEn(dato, s.t), antes = repisaEn(dato, s.t - dt).y;
    if (s.x < repisa.x + repisa.width && s.x + s.width > repisa.x && pies <= Math.max(repisa.y, antes) + 1 && s.y + s.height >= repisa.y) { s.y = repisa.y - s.height; s.vy = 0; s.pisa = true; s.bandeja = dato.va ? i : null; }
  });
  for (const duro of duros(sala, s)) if (chocan(s, duro)) {
    if (s.vy > 0) { s.y = duro.y - s.height; s.pisa = true; } else s.y = duro.y + duro.height;
    s.vy = 0;
  }
  // El último sitio firme del suelo, lejos del borde: ahí se vuelve al caer.
  if (s.pisa && s.y + s.height === SUELO && sala.solidos.some((duro) => duro.y === SUELO && s.x > duro.x + 12 && s.x + s.width < duro.x + duro.width - 12)) s.seguro = s.x;
  if (s.y > 600) { s.x = s.seguro; s.y = SUELO - s.height - 40; s.vx = s.vy = 0; sucesos.push("caida"); }
}

export const centroDe = (s: EstadoSala) => s.x + s.width / 2;
const cerca = (s: EstadoSala, x: number, radio: number) => Math.abs(centroDe(s) - x) < radio;
const piesEn = (s: EstadoSala, y: number) => s.pisa && Math.abs(s.y + s.height - y) < 2;

/** Avanza la sala un paso de `dt` segundos. Cambia `s` y devuelve lo que ha pasado. */
export function pasoSala(sala: SalaTaller, s: EstadoSala, mandos: Mandos, dt = PASO): SucesoSala[] {
  const sucesos: SucesoSala[] = [];
  if (s.fin) return sucesos;
  s.t += dt;
  andar(sala, s, mandos, dt);
  saltar(s, mandos, dt, sucesos);
  flotar(sala, s, mandos, dt, sucesos);
  mover(sala, s, dt, sucesos);

  for (const { x, y, forma } of s.calderos) {
    const pies = s.y + s.height;
    if (s.forma === forma || !cerca(s, x, 34) || pies <= y - 60 || pies >= y + 4) continue;
    s.forma = forma; s.desliza = false;
    medir(sala, s, TAMANOS[forma]);
    sucesos.push("forma");
  }

  const encender = (luz: string) => {
    if (!sala.puerta || s.luces.includes(luz)) return;
    s.luces.push(luz);
    s.abierta = s.luces.length === totalLuces(sala);
    sucesos.push(s.abierta ? "abre" : "luz");
  };
  sala.botones.forEach((boton, i) => { if (piesEn(s, boton.y) && cerca(s, boton.x, 26)) encender(`b${i}`); });
  if (!s.polen && s.forma === "abeja" && sala.polenes.some((polen) => cerca(s, polen.x, 60) && Math.abs(s.y + 33 - polen.y) < 90)) { s.polen = true; sucesos.push("polen"); }
  sala.flores.forEach((flor, i) => { if (s.polen && cerca(s, flor.x, 60) && s.y + s.height < flor.y + 2 && s.y + s.height > flor.y - 150) encender(`f${i}`); });
  s.hielos.forEach((hielo, i) => {
    if (!hielo.vx) return;
    hielo.x += hielo.vx * dt;
    const parada = hielo.placa + 11;
    if ((parada - hielo.x) * hielo.vx > 0) return;
    Object.assign(hielo, { x: parada, vx: 0, listo: true });
    encender(`h${i}`);
  });

  if (mandos.fuego && !s.fuegoAntes && s.forma === "dragona") { s.llamas.push({ x: centroDe(s), y: s.y + 26, v: s.mira * 430, vida: VIDA_LLAMA }); sucesos.push("fuego"); }
  s.fuegoAntes = mandos.fuego;
  for (const llama of s.llamas) {
    llama.x += llama.v * dt; llama.vida -= dt;
    sala.muros.forEach((muro, i) => { if (llama.vida > 0 && s.muros[i] > 0 && dentro(llama, muro)) { llama.vida = 0; s.muros[i]--; sucesos.push("derrite"); } });
    if (sala.solidos.some((duro) => dentro(llama, duro))) llama.vida = 0;
    sala.antorchas.forEach((antorcha, i) => { if (llama.vida > 0 && Math.abs(llama.x - antorcha.x) < 34 && Math.abs(llama.y - antorcha.y) < 55) { llama.vida = 0; encender(`a${i}`); } });
  }
  s.llamas = s.llamas.filter((llama) => llama.vida > 0);

  for (const item of sala.items) {
    if (s.recogidos.includes(item.id) || !chocan(s, { x: item.x - 20, y: item.y - 20, width: 40, height: 40 })) continue;
    s.recogidos.push(item.id);
    sucesos.push(item.kind === "apple" ? "manzana" : "pegatina");
  }
  if (sala.puerta && s.abierta && piesEn(s, sala.puerta.y) && cerca(s, sala.puerta.x, 24)) { s.fin = true; sucesos.push("sale"); }
  return sucesos;
}
