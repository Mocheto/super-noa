/**
 * Las pantallas de la isla de la ratoncita, en la despensa gigante. Se dibujan como planos de celdas de 48 px: el queso se roe
 * y la galleta no. Noa es ratoncita de principio a fin (`partida/roer.ts`).
 */
import { conTextos } from "../../textos/index.ts";
import type { Level, Platform, Rect } from "../comun/types";
const L = 48;
const suelo = (x: number, width: number): Platform => ({ x, y: 456, width, height: 120, kind: "castle-ground" });
const galleta = (x: number, y: number, width: number, height: number): Platform => ({ x, y, width, height, kind: "castle-wall" });
const cuchara = (x: number, y: number, width: number): Platform => ({ x, y, width, height: 20, kind: "castle-ledge" });

// Q queso, G galleta (no se roe), . hueco, o quesito. La última fila se apoya en `pie`.
const plano = (x: number, pie: number, filas: string[]) => {
  const quesos: Rect[] = [], galletas: Platform[] = [], objetos: Level["items"] = [];
  filas.forEach((fila, f) => [...fila].forEach((letra, c) => {
    const celda = { x: x + c * L, y: pie - (filas.length - f) * L, width: L, height: L };
    if (letra === "Q") quesos.push(celda);
    if (letra === "G") galletas.push(galleta(celda.x, celda.y, L, L));
    if (letra === "o") objetos.push({ id: `r1q${x}-${f}-${c}`, kind: "apple", x: celda.x + 4, y: celda.y + 6 });
  }));
  return { quesos, galletas, objetos };
};

const primero = plano(1976, 456, ["QQQ", "QoQ", "QQQ", "QQQ"]);
/** El queso grande: se entra por abajo, se sube, se pasa por arriba, se baja por el hueco y se sale por abajo. */
const grande = plano(3930, 456, [
  "QQQQQQ...GQQQQQ",
  "QQQoQQo..GQQooQ",
  "Q.QQGQ...GQQ..Q",
  "GGQQG..ooGQQQQQ",
  "Qo.QG....GQQQQQ",
  "Q.GGG.oo.GQoQQQ",
  "QQQQG....QQQQQQ",
  "QQ.oG....QQQQoQ",
]);
const tapon = plano(5298, 216, ["Q"]);
/** Suelo del segundo pasillo: Noa tiene que roerse su propio escondite. */
const roible = plano(2846, 504, ["GGGQQGGGQQQGGGQQGG"]);
const quesito = (n: number, x: number, y: number) => ({ id: `r1a${n}`, kind: "apple" as const, x, y });
const caja = (n: number, x: number) => ({ id: `r1r${n}`, x, y: 340, reward: "apple" as const });
/** El erizo gigante: no se le puede pisar y no cabe por los huecos (`esErizo`). */
const erizo = (n: number, x: number, minX: number, maxX: number) => ({ id: `erizo${n}`, kind: "ant" as const, x, y: 346, width: 120, height: 110, minX, maxX, speed: 165 });
const hormiga = (n: number, x: number, minX: number, maxX: number) => ({ id: `h${n}`, kind: "ant" as const, x, y: 424, width: 46, height: 32, minX, maxX, speed: 42 });

/** Dos pasillos con erizo (con rendijas, y con suelo que se roe), la pared de queso, la fondue, el queso grande y la ratonera. */
const alacena: Omit<Level, "title" | "subtitle"> = {
  id: "R-1", world: 6, screen: 1,
  theme: "haunted-castle", width: 6250, start: { x: 80, y: 380 }, goalX: 6000,
  beats: { development: 1832, twist: 3820, finale: 4680, twistKind: "shape" },
  platforms: [
    suelo(0, 776), galleta(680, -200, 96, 608),
    // Primer pasillo, con rendijas en el suelo. El techo es bajo: por encima del erizo no se pasa.
    { x: 776, y: 504, width: 960, height: 72, kind: "castle-ground" }, galleta(776, -200, 960, 536),
    galleta(776, 456, 230, 48), galleta(1066, 456, 200, 48), galleta(1326, 456, 200, 48), galleta(1586, 456, 150, 48),
    galleta(1736, -200, 96, 608),
    suelo(1736, 484), galleta(1976, -200, 144, 464),
    cuchara(2270, 400, 120), cuchara(2420, 345, 120), suelo(2570, 276),
    galleta(2750, -200, 96, 608),
    { x: 2846, y: 504, width: 864, height: 72, kind: "castle-ground" }, galleta(2846, -200, 864, 536), ...roible.galletas,
    galleta(3710, -200, 96, 608), suelo(3710, 2540),
    galleta(3930, -200, 720, 272), ...grande.galletas,
    { x: 5115, y: 430, width: 70, height: 26, kind: "spring" },
    galleta(5226, 216, 192, 240), galleta(5226, -200, 192, 368),
  ],
  deadlyWater: [{ x: 2220, y: 470, width: 350, height: 120 }],
  enemies: [erizo(1, 1500, 790, 1726), erizo(2, 3400, 2860, 3700), hormiga(2, 4940, 4850, 5060), hormiga(3, 5750, 5640, 5900)],
  items: [
    quesito(1, 220, 390), quesito(2, 560, 390), quesito(3, 706, 412), quesito(4, 1016, 458), quesito(5, 1276, 458), quesito(6, 1536, 458),
    quesito(7, 2310, 340), quesito(8, 2460, 285), quesito(9, 2776, 412), quesito(10, 3736, 412),
    quesito(11, 5130, 250), quesito(12, 5130, 170), quesito(13, 5720, 340), quesito(14, 5780, 340),
    ...primero.objetos, ...grande.objetos,
  ],
  rewardBlocks: [caja(1, 380), caja(2, 2640), caja(3, 4720), caja(4, 5560)],
  checkpoints: [1860, 2610, 3830, 4690, 5470],
  isla: {
    id: "ratoncita",
    quesos: [...primero.quesos, ...roible.quesos, ...grande.quesos, ...tapon.quesos],
    letreros: [{ x: 590, y: 250, letrero: "escondete" }, { x: 1900, y: 250, letrero: "roe" }, { x: 2660, y: 200, letrero: "roeYEscondete" }, { x: 3860, y: 250, letrero: "sube" }, { x: 5150, y: 100, letrero: "salta" }],
  },
};

/** Las pantallas de las islas, en orden. */
export const islaLevels: Level[] = [alacena].map((nivel) => conTextos(nivel, { title: `pantallas.${nivel.id}.titulo.rotulo`, subtitle: `pantallas.${nivel.id}.pista.rotulo` }) as unknown as Level);
