import type { Level, Platform, Rect } from "../comun/types";

/** BOCETO (#783): «La alacena», primera pantalla de la isla de la ratoncita. */
const L = 48;
const suelo = (x: number, width: number): Platform => ({ x, y: 456, width, height: 120, kind: "castle-ground" });
const galleta = (x: number, y: number, width: number, height: number): Platform => ({ x, y, width, height, kind: "castle-wall" });
const cuchara = (x: number, y: number, width: number): Platform => ({ x, y, width, height: 20, kind: "castle-ledge" });

// Q queso, G galleta (no se roe), . hueco, o quesito, s pegatina. La última fila se apoya en `pie`.
const plano = (x: number, pie: number, filas: string[]) => {
  const quesos: Rect[] = [], galletas: Platform[] = [], objetos: Level["items"] = [];
  filas.forEach((fila, f) => [...fila].forEach((letra, c) => {
    const celda = { x: x + c * L, y: pie - (filas.length - f) * L, width: L, height: L };
    if (letra === "Q") quesos.push(celda);
    if (letra === "G") galletas.push(galleta(celda.x, celda.y, L, L));
    if (letra === "o") objetos.push({ id: `r1q${x}-${f}-${c}`, kind: "apple", x: celda.x + 4, y: celda.y + 6 });
    if (letra === "s") objetos.push({ id: "sticker-R-1", kind: "sticker", x: celda.x + 4, y: celda.y + 4 });
  }));
  return { quesos, galletas, objetos };
};

const primero = plano(1200, 456, ["QQQ", "QoQ", "QQQ", "QQQ"]);
/** El queso grande: se entra por abajo, se sube, se pasa por arriba, se baja por el hueco y se sale por abajo. */
const grande = plano(2400, 456, [
  "QQQQQQ...GQQQQQ",
  "QQQoQQo..GQQsoQ",
  "Q.QQGQ...GQQ..Q",
  "GGQQG..ooGQQQQQ",
  "Qo.QG....GQQQQQ",
  "Q.GGG.oo.GQoQQQ",
  "QQQQG....QQQQQQ",
  "QQ.oG....QQQQoQ",
]);
const tapon = plano(3768, 216, ["Q"]);
const quesito = (n: number, x: number, y: number) => ({ id: `r1a${n}`, kind: "apple" as const, x, y });
const caja = (n: number, x: number, reward: "cat" | "apple" = "cat") => ({ id: `r1r${n}`, x, y: 300, reward });

export const alacena: Level = {
  id: "R-1", world: 6, screen: 1, title: "La alacena", subtitle: "",
  theme: "haunted-castle", width: 4700, start: { x: 80, y: 380 }, goalX: 4450,
  beats: { development: 1100, twist: 2300, finale: 3150, twistKind: "shape" },
  platforms: [
    suelo(0, 1660), suelo(2030, 2670),
    galleta(680, -200, 96, 608), galleta(1200, -200, 144, 464),
    cuchara(1700, 400, 130), cuchara(1860, 340, 130),
    galleta(2400, -200, 720, 272), ...grande.galletas,
    { x: 3585, y: 430, width: 70, height: 26, kind: "spring" },
    galleta(3696, 216, 192, 240), galleta(3696, -200, 192, 368),
  ],
  deadlyWater: [{ x: 1660, y: 470, width: 370, height: 120 }],
  enemies: [
    { id: "h1", kind: "ant", x: 980, y: 424, width: 46, height: 32, minX: 830, maxX: 1150, speed: 40 },
    { id: "h2", kind: "ant", x: 2200, y: 424, width: 46, height: 32, minX: 2150, maxX: 2370, speed: 45 },
    { id: "h3", kind: "ant", x: 4060, y: 424, width: 46, height: 32, minX: 3960, maxX: 4300, speed: 50 },
  ],
  items: [
    quesito(1, 200, 380), quesito(2, 560, 380), quesito(3, 706, 412), quesito(4, 1740, 340), quesito(5, 1900, 280),
    quesito(6, 3600, 250), quesito(7, 3600, 170), quesito(8, 4200, 330), quesito(9, 4260, 330),
    ...primero.objetos, ...grande.objetos,
  ],
  rewardBlocks: [caja(1, 360), caja(2, 860), caja(3, 1500), caja(4, 2110), caja(5, 3300), caja(6, 4060, "apple")],
  checkpoints: [800, 1420, 2050, 3180, 3940],
  isla: {
    quesos: [...primero.quesos, ...grande.quesos, ...tapon.quesos],
    letreros: [{ x: 590, y: 300, texto: "CABE" }, { x: 1120, y: 300, texto: "ROE" }, { x: 2330, y: 250, texto: "SUBE" }, { x: 3620, y: 120, texto: "SALTA" }],
  },
};
