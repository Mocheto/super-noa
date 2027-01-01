/**
 * «El dragón resfriado», el guardián de la isla de la dragoncita (issue 795). Se cura comiendo guindillas: Noa derrite el hielo de una, la coge y, en un globo, se pone
 * a la altura de la boca cuando la abre para estornudar. Si no llega a tiempo, baja o se aparta, que el estornudo sale a esa misma altura. No se pierde. Reglas puras.
 */
import type { Level, Platform, Rect } from "../comun/types";
import type { Player } from "../partida/gameState.ts";
import type { EstadoGlobos } from "../partida/globos.ts";
import { rectanglesOverlap } from "../partida/gameplay.ts";
import { cajaDeLlama } from "../partida/transformacion.ts";

/** `donde`, su sitio en `SITIOS`; `boca`, la altura de la boca; `vaiven`, cuánto se mueve al abrirla; `hielos`, los carámbanos de después. */
export type Bocado = { donde: number; boca: number; vaiven: number; hielos: number };
export const BOCADOS: readonly Bocado[] = [
  { donde: 0, boca: 270, vaiven: 0, hielos: 0 },
  { donde: 1, boca: 200, vaiven: 25, hielos: 2 },
  { donde: 2, boca: 300, vaiven: 45, hielos: 3 },
  { donde: 3, boca: 180, vaiven: 50, hielos: 4 },
  { donde: 4, boca: 250, vaiven: 80, hielos: 5 },
];
export const PRACTICA = BOCADOS.slice(0, 3).map((b) => ({ ...b, hielos: 0 }));
/** El reto: como mucho estas veces alcanzada. */
export const PILLADAS_RETO = 2;

const CALMA = 4.2, TRAGA = 2.4, FIESTA = 2.6, VUELA = .45, PRONTO = 1.1, CAE = 560;
/** Segundos con la boca abierta antes de estornudar, y los del estornudo. */
export const AVISO = 4, ACHIS = 1.2;
/** Lo ancho del estornudo y lo que vale como «a la altura de la boca». */
const RAFAGA = 58, ALCANCE = 60;
export const CENTRO = 720, MORRO = 200;

/** Los cinco sitios de la guindilla: dos en el suelo, tras las rocas, y tres en los salientes. */
export const SITIOS = [{ x: 120, y: 456 }, { x: 1320, y: 456 }, { x: 145, y: 212 }, { x: 1295, y: 212 }, { x: 720, y: 130 }] as const;

export type Fase = "calma" | "aviso" | "achis" | "traga" | "fiesta" | "fin";
export type Guindilla = { como: "hielo" | "suelta" | "lleva" | "vuela"; /** De 1 a 0 según se derrite. */ hielo: number; x: number; y: number; t: number };
export type EstadoDragon = {
  bocados: readonly Bocado[]; practica: boolean; comidos: number;
  fase: Fase; reloj: number; /** Hacia dónde mira. */ lado: 1 | -1; boca: number;
  guindilla: Guindilla; hielos: { x: number; y: number; espera: number }[]; /** Segundos sin que nada la alcance. */ libre: number;
};
export type SucesoDragon = "aviso" | "achis" | "pillada" | "derrite" | "derretida" | "coge" | "lanza" | "traga" | "contento" | "gana";

const enHielo = (donde: number): Guindilla => ({ como: "hielo", hielo: 1, ...SITIOS[donde], t: 0 });
export const crearDragon = (practica: boolean): EstadoDragon => {
  const bocados = practica ? PRACTICA : BOCADOS;
  return { bocados, practica, comidos: 0, fase: "calma", reloj: 0, lado: -1, boca: bocados[0].boca, guindilla: enHielo(bocados[0].donde), hielos: [], libre: 0 };
};
const bocadoDe = (dragon: EstadoDragon) => dragon.bocados[Math.min(dragon.comidos, dragon.bocados.length - 1)];
export const puntaDeBoca = (dragon: EstadoDragon) => ({ x: CENTRO + dragon.lado * MORRO, y: dragon.boca });
/** El bloque de hielo o la guindilla suelta, con los pies en su sitio. */
const cajaDeGuindilla = ({ x, y }: Guindilla): Rect => ({ x: x - 30, y: y - 62, width: 60, height: 62 });

const ROCA = 372, BORDES = [262, 1178] as const;
const trasLaRoca = (noa: Rect) => noa.y + noa.height > ROCA + 20 && (noa.x + noa.width / 2 < BORDES[0] || noa.x + noa.width / 2 > BORDES[1]);
/** Si el estornudo la alcanza: a la altura de la boca y por el lado al que mira. */
export function enLaRafaga(dragon: EstadoDragon, noa: Rect) {
  const boca = puntaDeBoca(dragon), x = noa.x + noa.width / 2;
  return (x - boca.x) * dragon.lado > -40 && noa.y < boca.y + RAFAGA && noa.y + noa.height > boca.y - RAFAGA && !trasLaRoca(noa);
}

/** Un paso, después de mover a Noa y las llamas. */
export function avanzarDragon(dragon: EstadoDragon, noa: Player, volcan: EstadoGlobos, delta: number): SucesoDragon[] {
  const sucesos: SucesoDragon[] = [], g = dragon.guindilla, cx = noa.x + noa.width / 2, cy = noa.y + noa.height / 2;
  const pasa = (fase: Fase) => { dragon.fase = fase; dragon.reloj = 0; };
  if (dragon.fase === "fin") return sucesos;
  dragon.reloj += delta;
  dragon.libre = Math.max(0, dragon.libre - delta);
  if (dragon.fase === "fiesta") { if (dragon.reloj >= FIESTA) { pasa("fin"); sucesos.push("gana"); } return sucesos; }

  const bocado = bocadoDe(dragon);
  // La cabeza va a su altura y se balancea más cuanto más guindillas ha comido.
  const meta = bocado.boca + Math.sin(dragon.reloj * 1.5) * (dragon.fase === "aviso" ? bocado.vaiven : 0);
  if (dragon.fase !== "achis") dragon.boca += Math.max(-130 * delta, Math.min(130 * delta, meta - dragon.boca));

  const pillar = (empuje: number) => {
    if (dragon.libre > 0) return;
    dragon.libre = 1.6;
    noa.vx = empuje * 380; noa.vy = Math.min(noa.vy, -240);
    // Se le cae la guindilla y se vuelve a helar en su sitio; practicando, no.
    if (g.como === "lleva" && !dragon.practica) Object.assign(g, enHielo(bocado.donde));
    sucesos.push("pillada");
  };

  if (g.como === "hielo") {
    for (const llama of volcan.llamas) if (llama.vida > 0 && g.hielo > 0 && rectanglesOverlap(cajaDeLlama(llama), cajaDeGuindilla(g))) {
      llama.vida = 0; g.hielo = Math.max(0, g.hielo - .34); sucesos.push("derrite");
    }
    if (g.hielo <= 0) { g.como = "suelta"; sucesos.push("derretida"); }
  } else if (g.como === "suelta") {
    if (rectanglesOverlap(noa, cajaDeGuindilla(g))) { g.como = "lleva"; sucesos.push("coge"); }
  } else if (g.como === "vuela") {
    const boca = puntaDeBoca(dragon), falta = Math.max(delta, VUELA - g.t);
    g.t += delta; g.x += (boca.x - g.x) * Math.min(1, delta / falta); g.y += (boca.y - g.y) * Math.min(1, delta / falta);
    if (g.t >= VUELA) { dragon.comidos += 1; pasa("traga"); sucesos.push("traga"); g.como = "suelta"; g.x = -999; }
    return sucesos;
  }

  // En la cabeza de Noa, para dibujarla.
  if (g.como === "lleva") { g.x = cx; g.y = noa.y - 4; }

  for (const hielo of dragon.hielos) {
    hielo.espera -= delta;
    if (hielo.espera > 0) continue;
    hielo.y += CAE * delta;
    if (rectanglesOverlap(noa, { x: hielo.x - 13, y: hielo.y - 56, width: 26, height: 56 })) { pillar(cx < hielo.x ? -.5 : .5); hielo.y = 999; }
  }
  dragon.hielos = dragon.hielos.filter(({ y }) => y < 456);

  if (dragon.fase === "traga") {
    if (dragon.reloj < TRAGA) return sucesos;
    if (dragon.comidos >= dragon.bocados.length) { pasa("fiesta"); dragon.hielos = []; sucesos.push("contento"); return sucesos; }
    dragon.guindilla = enHielo(bocadoDe(dragon).donde);
    pasa("calma");
  } else if (dragon.fase === "calma") {
    dragon.lado = cx < CENTRO ? -1 : 1;
    if (dragon.reloj >= CALMA + (dragon.practica ? 1 : 0)) { pasa("aviso"); sucesos.push("aviso"); }
  } else if (dragon.fase === "aviso") {
    const boca = puntaDeBoca(dragon), lejos = (cx - boca.x) * dragon.lado;
    if (g.como === "lleva" && lejos > -60 && lejos < 260 && Math.abs(cy - boca.y) < ALCANCE) { Object.assign(g, { como: "vuela", x: cx, y: noa.y - 12, t: 0 }); sucesos.push("lanza"); return sucesos; }
    if (dragon.reloj >= AVISO) { pasa("achis"); sucesos.push("achis"); }
  } else {
    if (enLaRafaga(dragon, noa)) pillar(dragon.lado);
    if (dragon.reloj < ACHIS) return sucesos;
    pasa("calma");
    // El estornudo despega carámbanos del techo: el primero, donde está Noa.
    dragon.hielos = Array.from({ length: bocado.hielos }, (_, i) => ({ x: Math.max(40, Math.min(1400, cx + [0, 190, -190, 380, -380][i])), y: -10, espera: PRONTO + i * .35 }));
  }
  return sucesos;
}

const roca = (x: number): Platform => ({ x, y: ROCA, width: 62, height: 84, kind: "volcano-wall" });
const saliente = (x: number, y: number, width: number): Platform => ({ x, y, width, height: 24, kind: "volcano-ledge" });
export const cuevaDelDragon: Level = {
  id: "D-3", world: 10, screen: 3, title: "", subtitle: "", theme: "dragon-volcano", width: 1440, start: { x: 460, y: 380 }, goalX: 9000,
  beats: { development: 300, twist: 600, finale: 900, twistKind: "shape" },
  platforms: [{ x: 0, y: 456, width: 1440, height: 120, kind: "volcano-ground" }, roca(200), roca(1178), saliente(90, 212, 110), saliente(1240, 212, 110), saliente(600, 130, 240)],
  enemies: [], items: [], rewardBlocks: [], checkpoints: [],
  isla: {
    id: "dragoncita", quesos: [], letreros: [], braseros: [],
    globos: [{ x: 350, y: 448, hasta: { x: 350, y: 140 } }, { x: 994, y: 448, hasta: { x: 994, y: 140 } }],
  },
};
