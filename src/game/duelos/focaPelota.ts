/**
 * «La foca de la pelota», la guardiana de la isla de la pingüina (issue 810). Lanza su pelota a un agujero del hielo, donde se ve la diana, y Noa se la devuelve
 * de un cabezazo al salir disparada del agua. Si se cae al agua, la foca la recoge y repite. No se pierde. Reglas puras.
 */
import type { Enemy, Level, Rect } from "../comun/types";
import type { EstadoMar } from "../partida/bucear.ts";
import { IMPULSO, TOPE_SUBIDA } from "../partida/bucear.ts";
import type { LiveEnemy, Player } from "../partida/gameState.ts";

export const AGUA = 280, FONDO = 488;
/** El centro de los cuatro agujeros. */
export const AGUJEROS = [140, 330, 630, 820] as const;
const MEDIO = 62;
export const FOCA = { x: 480, y: AGUA - 20 };
/** La pelota en la punta de la nariz. */
export const NARIZ = { x: 480, y: 66 };
/** `cambia`: a media caída la foca sopla y se va a ese agujero. `grande`: solo la devuelve quien viene de muy hondo. */
export type Tiro = { agujero: number; cambia?: number; grande?: boolean };
/** `hiela`: antes de tirar, da un coletazo y se hielan los agujeros menos el que Noa tiene más cerca. */
export type Ronda = { tiros: readonly Tiro[]; cae: number; hiela?: boolean; /** Cuántos erizos de mar se pasean: uno por el fondo y otro a media agua. */ erizos: number };
export const RONDAS: readonly Ronda[] = [
  { tiros: [{ agujero: 1 }], cae: 38, erizos: 0 },
  { tiros: [{ agujero: 3 }], cae: 42, erizos: 1 },
  { tiros: [{ agujero: 0, cambia: 2 }], cae: 46, erizos: 1 },
  { tiros: [{ agujero: 1, grande: true }], cae: 46, erizos: 2 },
  { tiros: [{ agujero: 3 }], cae: 46, hiela: true, erizos: 2 },
  { tiros: [{ agujero: 0 }, { agujero: 2 }], cae: 46, erizos: 2 },
  { tiros: [{ agujero: 3, cambia: 1 }, { agujero: 2, grande: true }], cae: 48, hiela: true, erizos: 2 },
];
export const PRACTICA: readonly Ronda[] = RONDAS.slice(0, 3);
export const cabezazosDe = (rondas: readonly Ronda[]) => rondas.reduce((n, { tiros }) => n + tiros.length, 0);
/** El reto: que se le caigan, como mucho, estas veces. */
export const CAIDAS_RETO = 2;

/** Segundos que apunta, que tarda en subir, que sopla, que vuelve a la nariz y que tarda en recogerla del agua. */
export const APUNTA = 1.6, SUBE = 1.1, SOPLA = 1.3, VUELVE = .8, RECOGE = 1.8;
/** A qué altura la sopla: antes de que Noa llegue a darle. */
const SOPLO = 40;
/** Cuánto se apartan los erizos de la diana. */
const RONDA = [190, 240] as const;
const MAREO = 1.2, ENTRE = 3.4, FIESTA = 2.8, ARRIBA = 0, BOTE = .55;
/** Con cuánto hay que salir del agua para la pelota grande. */
const FUERTE = 640;
export const radio = ({ tiro }: Pelota) => tiro.grande ? 44 : 31;

export type Pelota = {
  tiro: Tiro; agujero: number; fase: "espera" | "apunta" | "sube" | "cae" | "sopla" | "bota" | "vuelve" | "agua" | "hecha";
  reloj: number; x: number; y: number; /** De dónde sale el vuelo de ahora. */ de: { x: number; y: number }; soplada: boolean; /** Por qué no ha valido el golpe. */ porque: "agua" | "hondo"; dice: number;
};
export type EstadoFoca = {
  rondas: readonly Ronda[]; practica: boolean; ronda: number; cabezazos: number; caidas: number; pelotas: Pelota[];
  /** La velocidad con la que salió del agua la última vez; 0, si ha vuelto a pisar. */ impulso: number; dentro: boolean; helar: boolean; /** Lo que le queda mareada por un pinchazo: no puede coger impulso. */ mareada: number;
  /** Noa, para la guía: su centro y los pies. */ noa: { x: number; y: number; vy: number }; /** Se le ha caído en esta ronda. */ falla: boolean; /** Y cuántas veces. */ seguidas: number; fase: "juega" | "fiesta" | "fin"; reloj: number;
};
export type SucesoFoca = "apunta" | "lanza" | "sopla" | "cabezazo" | "boing" | "cae" | "hiela" | "pincha" | "contenta" | "gana";

const sacar = ({ tiros }: Ronda): Pelota[] => tiros.map((tiro, i) => ({ tiro, agujero: tiro.agujero, fase: "espera", reloj: -i * ENTRE, ...NARIZ, de: NARIZ, soplada: false, porque: "agua", dice: 0 }));
export const crearFoca = (practica: boolean): EstadoFoca => {
  const rondas = practica ? PRACTICA : RONDAS;
  return { rondas, practica, ronda: 0, cabezazos: 0, caidas: 0, pelotas: sacar(rondas[0]), impulso: 0, dentro: false, helar: false, mareada: 0, noa: { x: 0, y: 0, vy: 0 }, falla: false, seguidas: 0, fase: "juega", reloj: 0 };
};
export const enElAire = ({ fase }: Pelota) => fase === "sube" || fase === "cae" || fase === "sopla" || fase === "bota";

/** Un paso, después de mover a Noa. */
export function avanzarFoca(foca: EstadoFoca, noa: Player, mar: EstadoMar, delta: number, erizos: LiveEnemy[] = []): SucesoFoca[] {
  const sucesos: SucesoFoca[] = [], cx = noa.x + noa.width / 2, cy = noa.y + noa.height / 2;
  if (foca.fase === "fin") return sucesos;
  foca.reloj += delta;
  foca.noa = { x: cx, y: cy, vy: noa.vy };
  if (foca.dentro && !mar.dentro) foca.impulso = Math.max(0, -noa.vy); else if (mar.dentro || noa.grounded) foca.impulso = 0;
  foca.dentro = mar.dentro;
  // Cada erizo entra por el lado más lejos de Noa, y en la fiesta se van. Por cada pelota que se le cae en la ronda se marcha uno.
  erizos.forEach((erizo, i) => {
    const toca = foca.fase === "juega" && i < foca.rondas[foca.ronda].erizos - foca.seguidas;
    if (toca && !erizo.active) { const porLaDerecha = cx < 480; erizo.x = porLaDerecha ? erizo.maxX : erizo.minX; erizo.vx = porLaDerecha ? -erizo.speed : erizo.speed; }
    erizo.active = toca;
    // Ronda por debajo de la diana: hay que elegir el momento de bajar y de subir.
    const p = foca.pelotas.filter((una) => enElAire(una) || una.fase === "apunta").sort((a, b) => b.y - a.y)[0], a = erizo.x + erizo.width / 2 - (p ? AGUJEROS[p.agujero] : 480);
    if (Math.abs(a) > RONDA[i]) erizo.vx = -Math.sign(a) * erizo.speed;
  });
  foca.mareada = Math.max(0, foca.mareada - delta);
  if (foca.mareada > 0 && mar.dentro) noa.vy = Math.max(noa.vy, -70);
  if (foca.fase === "fiesta") { if (foca.reloj >= FIESTA) { foca.fase = "fin"; sucesos.push("gana"); } return sucesos; }

  const ronda = foca.rondas[foca.ronda], velocidad = ronda.cae * (foca.practica ? .85 : 1);
  if (ronda.hiela && !foca.helar) {
    foca.helar = true; sucesos.push("hiela");
    const cerca = AGUJEROS.reduce((a, x, i) => Math.abs(x - cx) < Math.abs(AGUJEROS[a] - cx) ? i : a, 0);
    // Nunca se queda fuera del agua: el suyo sigue abierto.
    mar.rotos = mar.rotos.map((desde, i) => i === cerca ? desde : -1);
  }
  for (const p of foca.pelotas) {
    const pasa = (fase: Pelota["fase"]) => { p.fase = fase; p.reloj = 0; p.de = { x: p.x, y: p.y }; };
    p.reloj += delta; p.dice = Math.max(0, p.dice - delta);
    const meta = AGUJEROS[p.agujero], k = (segundos: number) => Math.min(1, p.reloj / segundos);

    if (p.fase === "cae" || p.fase === "sopla") {
      const toca = Math.abs(cx - p.x) < radio(p) + 26 && Math.abs(cy - p.y) < radio(p) + 30;
      if (toca && noa.vy < -40) {
        if (foca.impulso > 0 && (!p.tiro.grande || foca.impulso >= FUERTE)) { foca.cabezazos += 1; noa.vy = Math.max(noa.vy, -120); pasa("vuelve"); sucesos.push("cabezazo"); continue; }
        p.porque = foca.impulso > 0 ? "hondo" : "agua"; p.dice = 1.8; noa.vy = 60; pasa("bota"); sucesos.push("boing"); continue;
      }
    }
    if (p.fase === "espera") { if (p.reloj >= 0) { p.agujero = p.tiro.agujero; p.soplada = false; pasa("apunta"); sucesos.push("apunta"); } }
    else if (p.fase === "apunta") { Object.assign(p, NARIZ); if (p.reloj >= APUNTA) { pasa("sube"); sucesos.push("lanza"); } }
    else if (p.fase === "sube") {
      const u = k(SUBE); p.x = p.de.x + (meta - p.de.x) * u; p.y = p.de.y + (ARRIBA - p.de.y) * u - Math.sin(u * Math.PI) * 60;
      if (u >= 1) pasa("cae");
    } else if (p.fase === "cae") {
      p.y += velocidad * delta; p.x = meta;
      if (p.tiro.cambia !== undefined && !p.soplada && p.y > SOPLO) { p.soplada = true; p.agujero = p.tiro.cambia; pasa("sopla"); sucesos.push("sopla"); }
      else if (p.y >= AGUA - 12) { foca.caidas += 1; foca.falla = true; foca.seguidas += 1; pasa("agua"); sucesos.push("cae"); }
    } else if (p.fase === "sopla") {
      const u = k(SOPLA); p.x = p.de.x + (meta - p.de.x) * u; p.y = p.de.y - Math.sin(u * Math.PI) * 30 - 30 * u;
      if (u >= 1) pasa("cae");
    } else if (p.fase === "bota") {
      const u = k(BOTE); p.y = Math.max(ARRIBA, p.de.y - 60 * Math.sin(u * Math.PI / 2)); if (u >= 1) pasa("cae");
    } else if (p.fase === "vuelve") {
      const u = k(VUELVE); p.x = p.de.x + (NARIZ.x - p.de.x) * u; p.y = p.de.y + (NARIZ.y - p.de.y) * u - Math.sin(u * Math.PI) * 90;
      if (u >= 1) pasa("hecha");
    } else if (p.fase === "agua" && p.reloj >= RECOGE) {
      // Ya no engaña: repite adonde se le cayó.
      p.tiro = { agujero: p.agujero, grande: p.tiro.grande }; Object.assign(p, NARIZ); pasa("apunta"); sucesos.push("apunta");
    }
  }
  if (foca.pelotas.every(({ fase }) => fase === "hecha")) {
    if (foca.ronda + 1 >= foca.rondas.length) { foca.fase = "fiesta"; foca.reloj = 0; sucesos.push("contenta"); }
    else { foca.ronda += 1; foca.falla = false; foca.seguidas = 0; foca.helar = false; foca.pelotas = sacar(foca.rondas[foca.ronda]); }
  }
  return sucesos;
}

/** La ha pinchado un erizo. */
export const pinchar = (foca: EstadoFoca) => { foca.mareada = MAREO; };

/** Si mantiene el salto desde donde está, ¿le da a la pelota? */
export function acertaria(foca: EstadoFoca, p: Pelota): boolean {
  let { y } = foca.noa, vy = Math.min(0, foca.noa.vy), bola = p.y, impulso = 0;
  const paso = 1 / 60, cae = foca.rondas[foca.ronda].cae * (foca.practica ? .85 : 1);
  for (let n = 0; n < 110; n += 1) {
    const dentro = y + 6 >= AGUA;
    if (!dentro && !impulso) impulso = -vy;
    vy = dentro ? Math.max(-TOPE_SUBIDA, vy - IMPULSO * paso) : vy + 1650 * paso;
    y += vy * paso; if (p.fase === "cae") bola += cae * paso;
    if (impulso && vy > -60) return false;
    if (impulso && Math.abs(y - bola) < radio(p) + 20) return !p.tiro.grande || impulso >= FUERTE;
  }
  return false;
}
export type Guia = { que: "agujero" | "baja" | "espera" | "sube"; x: number; y: number };
/** Lo que toca hacer ahora y dónde. Sale al practicar, en las dos primeras rondas y en la que se le ha caído. */
export function guia(foca: EstadoFoca): Guia | null {
  if (foca.fase !== "juega" || !(foca.practica || foca.ronda < 2 || foca.falla)) return null;
  const p = foca.pelotas.filter((una) => enElAire(una) || una.fase === "apunta").sort((a, b) => b.y - a.y)[0];
  if (!p) return null;
  const x = AGUJEROS[p.agujero], { noa } = foca, sobre = Math.abs(noa.x - x) < 52;
  if (!sobre) return { que: "agujero", x, y: AGUA - 34 };
  if (p.fase === "cae" && foca.dentro && acertaria(foca, p)) return { que: "sube", x, y: noa.y - 50 };
  if (foca.dentro && noa.y > FONDO - 70) return { que: "espera", x, y: noa.y - 42 };
  return foca.impulso > 0 ? null : { que: "baja", x, y: Math.min(FONDO - 50, Math.max(AGUA + 20, noa.y + 80)) };
}

/** `x` lo pone la ronda al sacarlo. */
const erizo = (n: number, centro: number, speed: number): Enemy => ({ id: `h3foca${n}`, kind: "urchin", x: 34, y: centro - 25, width: 50, height: 50, minX: 34, maxX: 876, speed });
const placa = (x: number, hasta: number): Rect => ({ x, y: AGUA - 20, width: hasta - x, height: 52 });
export const charcaDeLaFoca: Level = {
  id: "H-3", world: 12, screen: 3, title: "", subtitle: "", theme: "ice-mountain", width: 960, height: 540, start: { x: 450, y: AGUA - 80 }, goalX: 9000,
  beats: { development: 300, twist: 600, finale: 900, twistKind: "shape" },
  platforms: [], enemies: [erizo(1, FONDO - 25, 62), erizo(2, FONDO - 105, 48)], items: [], rewardBlocks: [], checkpoints: [],
  isla: {
    id: "pinguina", quesos: [], letreros: [],
    mar: {
      y: AGUA, fondo: [{ x: -40, y: FONDO, width: 1040, height: 80 }],
      hielos: [placa(-40, AGUJEROS[0] - MEDIO), placa(AGUJEROS[0] + MEDIO, AGUJEROS[1] - MEDIO), placa(AGUJEROS[1] + MEDIO, AGUJEROS[2] - MEDIO), placa(AGUJEROS[2] + MEDIO, AGUJEROS[3] - MEDIO), placa(AGUJEROS[3] + MEDIO, 1000)],
      finos: AGUJEROS.map((x) => ({ x: x - MEDIO - 2, y: AGUA - 14, width: MEDIO * 2 + 4, height: 26 })), abiertos: true,
    },
  },
};
