/**
 * «El Oso Goloso», el guardián de la isla de la abeja (issue 804). Mete la zarpa en un tarro para robar miel: la almohadilla es de un color, y Noa coge polen
 * de ese color y le hace cosquillas antes de que llegue. Si roba, se relame y vuelve. No se pierde. Reglas puras.
 */
import type { ColorPolen, Level, Platform } from "../comun/types";
import type { Player } from "../partida/gameState.ts";
import type { EstadoPolen } from "../partida/polen.ts";

/** Los cinco tarros, con el pie en `x`, `y`: dos en el suelo, dos en los salientes y uno arriba del todo. */
export const TARROS = [{ x: 240, y: 456 }, { x: 1200, y: 456 }, { x: 190, y: 210 }, { x: 1250, y: 210 }, { x: 720, y: 130 }] as const;
/** `engano`: a medio camino cambia a este tarro. */
export type Intento = { tarro: number; color: ColorPolen; engano?: number };
/** Cada ronda, una zarpa o dos a la vez; `gotas`, si además gotea miel. */
export type Ronda = { zarpas: readonly Intento[]; gotas: boolean };
export const RONDAS: readonly Ronda[] = [
  { zarpas: [{ tarro: 0, color: "rosa" }], gotas: false },
  { zarpas: [{ tarro: 3, color: "azul" }], gotas: false },
  { zarpas: [{ tarro: 1, color: "amarillo", engano: 2 }], gotas: false },
  { zarpas: [{ tarro: 2, color: "rosa", engano: 4 }], gotas: true },
  { zarpas: [{ tarro: 0, color: "azul" }, { tarro: 3, color: "rosa" }], gotas: true },
  { zarpas: [{ tarro: 2, color: "amarillo", engano: 0 }, { tarro: 1, color: "azul", engano: 4 }], gotas: true },
];
export const PRACTICA: readonly Ronda[] = RONDAS.slice(0, 3);
export const cosquillasDe = (rondas: readonly Ronda[]) => rondas.reduce((n, { zarpas }) => n + zarpas.length, 0);
/** El reto: que robe, como mucho, estas veces. */
export const ROBOS_RETO = 2;

/** Segundos que mira el tarro, que tarda la zarpa, que duda al engañar, que tantea antes de robar, que se relame y que se ríe. */
export const MIRA = 1.5, VIAJE = 7, DUDA = 1, TANTEA = 2, RELAME = 2.2, RISA = 1.6;
const FIESTA = 2.8, VUELTA = 620, CERCA = 66, CADA_GOTA = 5, CUELGA = 1.2, CAE = 420, PEGADA = .9;
export const OSO = { x: 720, y: 300 };
export const hombro = (lado: 1 | -1) => ({ x: OSO.x + lado * 105, y: 330 });

export type Zarpa = {
  lado: 1 | -1; intento: Intento; tarro: number; fase: "mira" | "va" | "duda" | "tantea" | "roba" | "relame" | "risa" | "fuera";
  reloj: number; x: number; y: number; v: number; /** Ya ha cambiado de tarro en este viaje. */ enganado: boolean; /** Segundos diciendo que no, y por qué: ese color no es, o aún tiene el puño cerrado. */ no: number; porque: "color" | "puno";
};
export type Gota = { x: number; y: number; espera: number };
export type EstadoOso = {
  rondas: readonly Ronda[]; practica: boolean; ronda: number; cosquillas: number; robos: number; zarpas: Zarpa[]; gotas: Gota[]; proxima: number;
  /** Segundos que a Noa le quedan pegada a la miel. */ pegada: number; /** Dónde está Noa, para dibujar la miel que la pega. */ noa: { x: number; y: number }; /** El polen que lleva, para la guía. */ lleva: ColorPolen | null; /** Ha robado en esta ronda. */ roba: boolean; fase: "juega" | "fiesta" | "fin"; reloj: number;
};
export type SucesoOso = "mira" | "duda" | "tantea" | "roba" | "cosquillas" | "no" | "gota" | "contento" | "gana";

const meta = (tarro: number) => ({ x: TARROS[tarro].x, y: TARROS[tarro].y - 62 });
const sacar = ({ zarpas }: Ronda): Zarpa[] => zarpas.map((intento, i) => {
  const x = TARROS[intento.tarro].x, lado = (zarpas.length > 1 ? i ? 1 : -1 : x < OSO.x ? -1 : 1) as 1 | -1;
  return { lado, intento, tarro: intento.tarro, fase: "mira", reloj: i * -1.6, ...hombro(lado), v: 0, enganado: false, no: 0, porque: "color" };
});
export const crearOso = (practica: boolean): EstadoOso => {
  const rondas = practica ? PRACTICA : RONDAS;
  return { rondas, practica, ronda: 0, cosquillas: 0, robos: 0, zarpas: sacar(rondas[0]), gotas: [], proxima: 2, pegada: 0, noa: { x: 0, y: 0 }, lleva: null, roba: false, fase: "juega", reloj: 0 };
};
/** Camino de un tarro o en él. */
export const aLaVista = ({ fase }: Zarpa) => fase === "va" || fase === "duda" || fase === "tantea";
/** Con la mano abierta tiene cosquillas: cerca del tarro. Sale del oso con el puño cerrado, así que hay que ver a cuál va. */
export const abierta = ({ fase, reloj, intento, enganado }: Zarpa) => fase === "tantea" || fase === "va" && reloj > VIAJE * .3 && (intento.engano === undefined || enganado);

/** Un paso, después de mover a Noa y de que coja polen. */
export function avanzarOso(oso: EstadoOso, noa: Player, polen: EstadoPolen, delta: number): SucesoOso[] {
  const sucesos: SucesoOso[] = [], cx = noa.x + noa.width / 2, cy = noa.y + noa.height / 2;
  if (oso.fase === "fin") return sucesos;
  oso.reloj += delta;
  oso.lleva = polen.lleva as EstadoOso["lleva"]; // en su duelo no hay mezclas
  oso.noa = { x: cx, y: noa.y + noa.height };
  if (oso.fase === "fiesta") { if (oso.reloj >= FIESTA) { oso.fase = "fin"; sucesos.push("gana"); } return sucesos; }

  // Con el polen bueno puede cruzar corriendo entre las flores sin perderlo.
  polen.guarda = oso.zarpas.filter(({ fase }) => fase !== "risa" && fase !== "fuera").map(({ intento }) => intento.color);
  for (const zarpa of oso.zarpas) {
    const pasa = (fase: Zarpa["fase"]) => { zarpa.fase = fase; zarpa.reloj = 0; };
    /** Avanza hacia `a`; dice si ha llegado. */
    const mueve = (a: { x: number; y: number }, v: number) => {
      const dx = a.x - zarpa.x, dy = a.y - zarpa.y, queda = Math.hypot(dx, dy), paso = Math.min(queda, v * delta);
      if (queda > 0) { zarpa.x += dx / queda * paso; zarpa.y += dy / queda * paso; }
      return queda <= paso;
    };
    const apunta = (segundos: number) => { const m = meta(zarpa.tarro); zarpa.v = Math.hypot(m.x - zarpa.x, m.y - zarpa.y) / segundos; };
    zarpa.reloj += delta; zarpa.no = Math.max(0, zarpa.no - delta);

    if (aLaVista(zarpa) && polen.lleva && Math.abs(cx - zarpa.x) < CERCA && Math.abs(cy - zarpa.y) < CERCA + 14) {
      const suyo = polen.lleva === zarpa.intento.color;
      if (suyo && abierta(zarpa)) { polen.lleva = null; oso.cosquillas += 1; pasa("risa"); sucesos.push("cosquillas"); continue; }
      if (zarpa.no <= 0) { zarpa.no = 1.2; zarpa.porque = suyo ? "puno" : "color"; sucesos.push("no"); }
    }
    if (zarpa.fase === "mira") {
      if (zarpa.reloj < MIRA) continue;
      zarpa.tarro = zarpa.intento.tarro; zarpa.enganado = false;
      pasa("va"); apunta(VIAJE + (oso.practica ? 2 : 0)); sucesos.push("mira");
    } else if (zarpa.fase === "va") {
      const llega = mueve(meta(zarpa.tarro), zarpa.v), { engano } = zarpa.intento;
      if (engano !== undefined && !zarpa.enganado && zarpa.reloj > VIAJE * .5) { zarpa.enganado = true; pasa("duda"); sucesos.push("duda"); }
      else if (llega) { pasa("tantea"); sucesos.push("tantea"); }
    } else if (zarpa.fase === "duda") {
      if (zarpa.reloj >= DUDA) { zarpa.tarro = zarpa.intento.engano!; pasa("va"); apunta(VIAJE); }
    } else if (zarpa.fase === "tantea") {
      if (zarpa.reloj >= TANTEA) { pasa("roba"); oso.robos += 1; oso.roba = true; zarpa.intento = { tarro: zarpa.tarro, color: zarpa.intento.color }; // Ya no engaña: vuelve adonde le ha salido bien.
        sucesos.push("roba"); }
    } else if (zarpa.fase === "roba") {
      if (mueve(hombro(zarpa.lado), VUELTA)) pasa("relame");
    } else if (zarpa.fase === "relame") {
      if (zarpa.reloj >= RELAME) pasa("mira");
    } else if (zarpa.fase === "risa") {
      if (mueve(hombro(zarpa.lado), VUELTA * .6) && zarpa.reloj >= RISA) pasa("fuera");
    }
  }

  // La miel que gotea: la sombra avisa dónde.
  if (oso.rondas[oso.ronda].gotas) {
    oso.proxima -= delta;
    if (oso.proxima <= 0) { oso.proxima = CADA_GOTA; oso.gotas.push({ x: Math.max(50, Math.min(1390, cx + [0, 150, -150][oso.gotas.length % 3])), y: 0, espera: CUELGA }); }
  }
  oso.pegada = Math.max(0, oso.pegada - delta);
  for (const gota of oso.gotas) {
    gota.espera -= delta;
    if (gota.espera > 0) continue;
    gota.y += CAE * delta;
    if (oso.pegada <= 0 && Math.abs(cx - gota.x) < 32 && Math.abs(cy - gota.y) < 42) { gota.y = 999; oso.pegada = PEGADA; polen.lleva = null; sucesos.push("gota"); }
  }
  oso.gotas = oso.gotas.filter(({ y }) => y < 440);
  if (oso.pegada > 0) noa.vx *= Math.pow(.0005, delta);

  if (oso.zarpas.every(({ fase }) => fase === "fuera")) {
    oso.gotas = [];
    if (oso.ronda + 1 >= oso.rondas.length) { oso.fase = "fiesta"; oso.reloj = 0; sucesos.push("contento"); }
    else { oso.ronda += 1; oso.roba = false; oso.zarpas = sacar(oso.rondas[oso.ronda]); oso.proxima = 2; }
  }
  return sucesos;
}

const saliente = (x: number, y: number, width: number): Platform => ({ x, y, width, height: 24, kind: "garden-ledge" });
const muelle = (x: number): Platform => ({ x, y: 416, width: 104, height: 40, kind: "dew" });
export const colmenaDelOso: Level = {
  id: "B-3", world: 11, screen: 3, title: "", subtitle: "", theme: "giant-valley", width: 1440, start: { x: 620, y: 380 }, goalX: 9000,
  beats: { development: 300, twist: 600, finale: 900, twistKind: "shape" },
  platforms: [{ x: 0, y: 456, width: 1440, height: 120, kind: "garden-ground" }, saliente(100, 210, 180), saliente(1160, 210, 180), saliente(610, 130, 220), muelle(350), muelle(986)],
  enemies: [], items: [], rewardBlocks: [], checkpoints: [],
  isla: {
    id: "abeja", quesos: [], letreros: [],
    jardin: { panales: [], flores: [], polenes: [{ x: 80, y: 456, color: "rosa" }, { x: 540, y: 456, color: "azul" }, { x: 720, y: 456, color: "amarillo" }, { x: 900, y: 456, color: "rosa" }, { x: 1360, y: 456, color: "azul" }] },
  },
};

export type Guia = { que: "polen" | "gota" | "tarro" | "zarpa"; x: number; y: number };
/** Lo que toca hacer ahora y dónde. Sale al practicar, en la primera ronda y en la que el oso ya ha robado. */
export function guia(oso: EstadoOso, siempre = false): Guia | null {
  if (oso.fase !== "juega" || !(siempre || oso.practica || oso.ronda === 0 || oso.roba)) return null;
  const pendientes = oso.zarpas.filter(({ fase }) => fase !== "risa" && fase !== "fuera"), zarpa = pendientes.find(({ intento }) => intento.color === oso.lleva) ?? pendientes[0];
  if (!zarpa) return null;
  const cerca = (sitios: readonly { x: number }[]) => sitios.reduce((a, b) => Math.abs(b.x - oso.noa.x) < Math.abs(a.x - oso.noa.x) ? b : a).x;
  if (oso.lleva !== zarpa.intento.color) return { que: "polen", x: cerca(colmenaDelOso.isla!.jardin!.polenes.filter(({ color }) => color === zarpa.intento.color)), y: 350 };
  const tarro = TARROS[zarpa.tarro], ya = abierta(zarpa);
  // A los tarros de arriba se sube rebotando en la gota de ese lado.
  if (tarro.y < 400 && oso.noa.y > tarro.y + 20 && !(ya && zarpa.y > 300)) return { que: "gota", x: tarro.x === OSO.x ? cerca([{ x: 402 }, { x: 1038 }]) : tarro.x < OSO.x ? 402 : 1038, y: 400 };
  return ya ? { que: "zarpa", x: zarpa.x, y: zarpa.y - 62 } : { que: "tarro", x: tarro.x, y: tarro.y - 72 };
}
