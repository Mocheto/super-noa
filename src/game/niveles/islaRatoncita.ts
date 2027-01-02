/**
 * Las pantallas de la isla de la ratoncita, en la despensa gigante. Se dibujan como planos de celdas de 48 px: el queso se roe
 * y la galleta no. Noa es ratoncita de principio a fin (`partida/roer.ts`).
 */
import { conTextos } from "../../textos/index.ts";
import type { Level, Platform, Rect } from "../comun/types";
import { abejaLevels } from "./islaAbeja.ts";
import { islaFinalLevels } from "./islaFinal.ts";
import { pinguinaLevels } from "./islaPinguina.ts";
import { dragoncitaLevels } from "./islaDragoncita.ts";
import { gatoDormilon, quesosQueCaen, ratoneras } from "./islaRatoncitaMas.ts";
import { sueloLevels } from "../suelo/sueloNiveles.ts";
const L = 48;
const suelo = (x: number, width: number): Platform => ({ x, y: 456, width, height: 120, kind: "castle-ground" });
const galleta = (x: number, y: number, width: number, height: number): Platform => ({ x, y, width, height, kind: "castle-wall" });
const cuchara = (x: number, y: number, width: number): Platform => ({ x, y, width, height: 20, kind: "castle-ledge" });

// Q queso, G galleta (no se roe), . hueco, o quesito, s la pegatina. La última fila se apoya en `pie`.
const plano = (x: number, pie: number, filas: string[], pegatina = "") => {
  const quesos: Rect[] = [], galletas: Platform[] = [], objetos: Level["items"] = [];
  filas.forEach((fila, f) => [...fila].forEach((letra, c) => {
    const celda = { x: x + c * L, y: pie - (filas.length - f) * L, width: L, height: L };
    if (letra === "Q") quesos.push(celda);
    if (letra === "G") galletas.push(galleta(celda.x, celda.y, L, L));
    if (letra === "o") objetos.push({ id: `r1q${x}-${f}-${c}`, kind: "apple", x: celda.x + 4, y: celda.y + 6 });
    if (letra === "s") objetos.push({ id: pegatina, kind: "sticker", x: celda.x + 2, y: celda.y + 4 });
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
  "Q.GGG.oo.GQsQQQ",
  "QQQQG....QQQQQQ",
  "QQ.oG....QQQQoQ",
], "sticker-r-1");
const tapon = plano(5298, 216, ["Q"]);
/** Suelo del segundo pasillo: Noa tiene que roerse su propio escondite. */
const roible = plano(2846, 504, ["GGGQQGGGQQQGGGQQGG"]);
const quesito = (n: number, x: number, y: number) => ({ id: `r1a${n}`, kind: "apple" as const, x, y });
const caja = (n: number, x: number) => ({ id: `r1r${n}`, x, y: 340, reward: "apple" as const });
/** El erizo gigante: no se le puede pisar y no cabe por los huecos (`esErizo`). */
const erizo = (n: number, x: number, minX: number, maxX: number) => ({ id: `erizo${n}`, kind: "ant" as const, x, y: 346, width: 120, height: 110, minX, maxX, speed: 165 });
const hormiga = (n: number, x: number, minX: number, maxX: number) => ({ id: `h${n}`, kind: "ant" as const, x, y: 424, width: 46, height: 32, minX, maxX, speed: 42 });
const hormigaEn = (n: number, x: number, minX: number, maxX: number, pie: number) => ({ ...hormiga(n, x, minX, maxX), id: `h-torre${n}`, y: pie - 32 });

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

/** La torre: cada piso es un pasillo de tres celdas de alto sobre un suelo de dos, con la fila de arriba hueca o de queso para esconderse. Se cruza y se roe el tapón del techo. */
const BASE = 1500, PISO = 5 * L;
const torre = plano(0, BASE, [
  // Arriba del todo, la bandera; y el tapón por el que se llega.
  "....................", ".......o...o........", "....................", "GGGGGGGGGGGGGGGGGQQG", "GGGGGGGGGGGGGGGGGQQG",
  // Piso 4: erizo, y el escondite se roe.
  "....................", "................GGGG", "...............GGGGG", "GQQGGGQQGGQQGGGGGGGG", "GQQGGGGGGGGGGGGGGGGG",
  // Piso 3: una sala llena de queso.
  ".....QoQGQQQoQQQ....", "GGGG.QQQGQQGQQQQ....", "GGGGGQQQQQQGQsQQ....", "GGGGGGGGGGGGGGGGGQQG", "GGGGGGGGGGGGGGGGGQQG",
  // Piso 2: erizo, con rendijas.
  "....................", "................GGGG", "...............GGGGG", "GQQGGGoGGG.GGoGGGGGG", "GQQGGGGGGGGGGGGGGGGG",
  // Piso 1: paredes de queso.
  ".......Q...QQ.......", "GGGG...Q...QQ.......", "GGGGG..Q.o.QQ.......", "GGGGGGGGGGGGGGGGGQQG", "GGGGGGGGGGGGGGGGGQQG",
  // Abajo: la primera escalera.
  "....................", "......o...o.....GGGG", "...............GGGGG",
], "sticker-r-2");
const piso = (n: number) => BASE - n * PISO;
const torreDeGalletas: Omit<Level, "title" | "subtitle"> = {
  id: "R-2", world: 6, screen: 2, orientation: "vertical", height: BASE + 72,
  theme: "haunted-castle", width: 960, start: { x: 60, y: BASE - 60 }, goalX: 180, goalY: piso(5),
  beats: { development: piso(1), twist: piso(3), finale: piso(4), twistKind: "shape" },
  platforms: [{ x: 0, y: BASE, width: 960, height: 72, kind: "castle-ground" }, ...torre.galletas],
  enemies: [
    hormigaEn(1, 430, 388, 472, piso(1)),
    { ...erizo(3, 540, 230, 595), y: piso(2) - 110 }, { ...erizo(4, 540, 230, 595), y: piso(4) - 110 },
  ],
  items: torre.objetos, rewardBlocks: [{ id: "r2c1", x: 300, y: BASE - 116, reward: "apple" }],
  checkpoints: [], verticalCheckpoints: [{ x: 120, y: piso(2) }, { x: 860, y: piso(3) }, { x: 120, y: piso(4) }],
  isla: {
    id: "ratoncita", quesos: torre.quesos,
    letreros: [{ x: 600, y: piso(1) + 110, letrero: "roe" }, { x: 420, y: piso(3) + 110, letrero: "escondete" }, { x: 430, y: piso(5) + 110, letrero: "roeYEscondete" }],
  },
};

const laberinto = plano(4050, 456, [
  "QQQGQQQoQQQGQQQQ",
  "QoQGQGGGGGQGQoQQ",
  "QQQQQGo.oGQQQGQQ",
  "QGGGQGQQQGQGQGQQ",
  "QQQQQGQGQGQGQQQQ",
  "GQoQQQQGQQQGGGsQ",
], "sticker-r-3");
const balsas = [...plano(1130, 456, ["QQ"]).quesos, ...plano(1470, 456, ["QQ"]).quesos];
const pasilloDoble = plano(2086, 504, ["GGGG.GGGGQQGGG.GGGGGQQGGGG.GGG"]);
/** El remate: balsas de queso sobre la fondue (si se las come, se cae), un pasillo con dos erizos y el queso laberinto. */
const laMesa: Omit<Level, "title" | "subtitle"> = {
  id: "R-3", world: 6, screen: 3, boss: "rat-queen", theme: "haunted-castle", width: 5900, start: { x: 80, y: 380 }, goalX: 5650,
  beats: { development: 900, twist: 2086, finale: 4050, twistKind: "combine" },
  platforms: [
    suelo(0, 900), cuchara(960, 400, 110), cuchara(1290, 360, 120), suelo(1630, 360), galleta(1990, -200, 96, 608),
    suelo(1990, 96), { x: 2086, y: 504, width: 1440, height: 72, kind: "castle-ground" }, galleta(2086, -200, 1440, 536), ...pasilloDoble.galletas,
    galleta(3526, -200, 96, 608), suelo(3526, 2374), galleta(4050, -200, 768, 368), ...laberinto.galletas,
  ],
  deadlyWater: [{ x: 900, y: 470, width: 730, height: 120 }],
  enemies: [hormiga(4, 560, 460, 760), erizo(5, 2500, 2100, 2680), erizo(6, 3100, 2810, 3400), hormiga(5, 5200, 5080, 5400)],
  items: [
    quesito(21, 300, 390), quesito(22, 1000, 340), quesito(23, 1335, 300), quesito(24, 1790, 390), quesito(25, 2016, 412), quesito(26, 2282, 458),
    quesito(27, 2762, 458), quesito(28, 3338, 458), quesito(29, 3700, 390), quesito(30, 5000, 390), quesito(31, 5450, 340), ...laberinto.objetos,
  ],
  rewardBlocks: [caja(5, 380), caja(6, 3800), caja(7, 4960)],
  checkpoints: [1740, 3680, 4900],
  isla: {
    id: "ratoncita", quesos: [...balsas, ...pasilloDoble.quesos, ...laberinto.quesos],
    letreros: [{ x: 820, y: 250, letrero: "salta" }, { x: 1860, y: 200, letrero: "escondete" }, { x: 3930, y: 200, letrero: "roe" }],
  },
};

/** Las pantallas de las islas, en orden. */
export const islaLevels: Level[] = [...[alacena, torreDeGalletas, laMesa, quesosQueCaen, gatoDormilon, ratoneras].map((nivel) => conTextos(nivel, { title: `pantallas.${nivel.id}.titulo.rotulo`, subtitle: `pantallas.${nivel.id}.pista.rotulo` }) as unknown as Level), ...dragoncitaLevels, ...sueloLevels, ...abejaLevels, ...pinguinaLevels, ...islaFinalLevels];
