/** Las pantallas R-4 a R-6 de la isla de la ratoncita, tras la Rata Reina: los quesos que caen, el gato dormilón y las ratoneras (`partida/extra/`). */
import type { Enemy, Level, Platform, Rect } from "../comun/types";

const L = 48, SUELO = 456;
type Base = Omit<Level, "title" | "subtitle">;
const suelo = (x: number, hasta: number, y = SUELO): Platform => ({ x, y, width: hasta - x, height: 576 - y, kind: "castle-ground" });
const galleta = (x: number, y: number, width: number, height: number): Platform => ({ x, y, width, height, kind: "castle-wall" });
const cuchara = (x: number, y: number, width: number): Platform => ({ x, y, width, height: 20, kind: "castle-ledge" });
const quesito = (id: string, x: number, y: number) => ({ id, kind: "apple" as const, x: x - 20, y });
const erizo = (id: string, x: number, minX: number, maxX: number, pie = SUELO, speed = 150): Enemy => ({ id, kind: "ant", x, y: pie - 110, width: 120, height: 110, minX, maxX, speed });
const pegatina = (n: number, x: number, y: number) => ({ id: `sticker-r-${n}`, kind: "sticker" as const, x: x - 22, y });
const hormiga = (id: string, x: number, minX: number, maxX: number, pie = SUELO): Enemy => ({ id, kind: "ant", x, y: pie - 32, width: 46, height: 32, minX, maxX, speed: 42 });

/** Q queso, G galleta, o quesito, s pegatina, . hueco. Las filas se apoyan en `pie`. */
function plano(x: number, pie: number, filas: string[], id: string, pantalla = 0) {
  const quesos: Rect[] = [], galletas: Platform[] = [], objetos: Level["items"] = [];
  filas.forEach((fila, f) => [...fila].forEach((letra, c) => {
    const celda = { x: x + c * L, y: pie - (filas.length - f) * L, width: L, height: L };
    if (letra === "Q") quesos.push(celda);
    if (letra === "G") galletas.push(galleta(celda.x, celda.y, L, L));
    if (letra === "s") objetos.push(pegatina(pantalla, celda.x + 24, celda.y + 4));
    if (letra === "o") objetos.push({ id: `${id}-${f}-${c}`, kind: "apple", x: celda.x + 4, y: celda.y + 6 });
  }));
  return { quesos, galletas, objetos };
}

// ——— R-4: los quesos que caen ———
/** El montón delante del muro: no se sube de un salto, y al roer los de abajo baja hasta que se llega. */
const torre = plano(856, SUELO, ["QQQ", "QQQ", "QQQ", "QQQ", "QQQ", "QQQ"], "r4t");
/** La cuerda del puente (0), sus dos quesos (1 y 2), la del erizo (3) y los suyos (4 y 5). */
const nudoPuente = { x: 1344, y: SUELO - L, width: L, height: L }, puente = [0, 1].map((n) => ({ x: 1632 + n * L, y: 120, width: L, height: L }));
const nudoErizo = { x: 2352, y: SUELO - L, width: L, height: L }, cena = [0, 1].map((n) => ({ x: 2688 + n * L, y: 240, width: L, height: L }));
const montana = plano(3744, SUELO, [
  "..QQQQQQQQ..",
  ".QQoQQQQsQQ.",
  ".QQQQGGQQQQ.",
  "QQQoQQQQoQQQ",
  "QQGQQQQQQGQQ",
  "QQQQQooQQQQQ",
], "r4m", 4);
const colgados = [nudoPuente, ...puente, nudoErizo, ...cena];
export const quesosQueCaen: Base = {
  id: "R-4", world: 6, screen: 4, theme: "haunted-castle", width: 5400, start: { x: 80, y: 380 }, goalX: 5050,
  beats: { development: 1240, twist: 2240, finale: 3560, twistKind: "shape" },
  platforms: [
    suelo(0, 1488), galleta(1000, 216, 96, 240),
    // La fondue: sin los quesos del puente no se cruza.
    { x: 1488, y: 504, width: 384, height: 72, kind: "castle-ground" }, suelo(1872, 5400),
    // El pasillo del erizo, con un hueco en el techo por el que cae la cena.
    galleta(2448, -200, 240, 530), galleta(2688, -200, 96, 430), galleta(2784, -200, 560, 530),
    ...montana.galletas, galleta(3744, -200, 576, 368), galleta(4368, 216, 96, 240),
  ],
  deadlyWater: [{ x: 1488, y: 470, width: 384, height: 120 }],
  enemies: [erizo("r4e1", 2900, 2460, 3220), hormiga("r4h1", 4700, 4560, 4900)],
  items: [
    quesito("r4a1", 300, 390), quesito("r4a2", 420, 390), quesito("r4a3", 1048, 150), quesito("r4a4", 1180, 390), quesito("r4a5", 1680, 300), quesito("r4a6", 1980, 390), quesito("r4a7", 2100, 390),
    quesito("r4a8", 2600, 400), quesito("r4a9", 2900, 400), quesito("r4a10", 3200, 400), quesito("r4a11", 4416, 150), quesito("r4a12", 4640, 390), quesito("r4a13", 4860, 390), ...montana.objetos,
  ],
  rewardBlocks: [{ id: "r4c1", x: 520, y: 330, reward: "apple" }, { id: "r4c2", x: 3480, y: 330, reward: "apple" }], checkpoints: [1200, 2000, 3420],
  isla: {
    id: "ratoncita", quesos: [...colgados, ...torre.quesos, ...montana.quesos],
    extra: { tipo: "caen", cuerdas: [{ nudo: 0, sujeta: [1, 2] }, { nudo: 3, sujeta: [4, 5] }], campanas: [{ x: 720, y: SUELO }, { x: 1260, y: SUELO }, { x: 2180, y: SUELO }, { x: 3620, y: SUELO }] },
    letreros: [{ x: 640, y: 210, letrero: "campana" }, { x: 928, y: 70, letrero: "roe" }, { x: 1290, y: 200, letrero: "cuerda" }, { x: 2290, y: 200, letrero: "cuerda" }, { x: 3560, y: 120, letrero: "campana" }],
  },
};

// ——— R-5: el gato dormilón ———
/** Una mesita baja: debajo cabe la ratoncita. */
const mesa = (x: number, pie = SUELO, ancho = 132): Platform => galleta(x, pie - 62, ancho, 20);
const tunel = plano(3260, SUELO, ["QQQQQQQQQQQQQQ", "QQQQoQQQQsQQQQ", "QQQQQQQQQQQQQQ"], "r5t", 5);
export const gatoDormilon: Base = {
  id: "R-5", world: 6, screen: 5, theme: "haunted-castle", width: 5600, start: { x: 80, y: 380 }, goalX: 5300,
  beats: { development: 1800, twist: 3180, finale: 4100, twistKind: "shape" },
  platforms: [
    suelo(0, 5600),
    mesa(760), mesa(1120), mesa(1480), mesa(1840),
    // Por las cucharas: las mesitas están arriba.
    cuchara(2080, 380, 130), suelo(2250, 3080, 300), mesa(2330, 300), mesa(2680, 300),
    mesa(3120), mesa(4060), mesa(4420), mesa(4780),
  ],
  enemies: [],
  items: [
    quesito("r5a1", 300, 390), quesito("r5a2", 430, 390), quesito("r5a3", 826, 412), quesito("r5a4", 1000, 390), quesito("r5a5", 1186, 412), quesito("r5a6", 1546, 412), quesito("r5a7", 1700, 330), quesito("r5a8", 1906, 412), quesito("r5a9", 2145, 320),
    quesito("r5a10", 2396, 256), quesito("r5a11", 2560, 230), quesito("r5a12", 2746, 256), quesito("r5a13", 2920, 230), quesito("r5a14", 4126, 412), quesito("r5a15", 4310, 330), quesito("r5a16", 4486, 412), quesito("r5a17", 4680, 330), quesito("r5a18", 4846, 412), ...tunel.objetos,
  ],
  rewardBlocks: [{ id: "r5c1", x: 540, y: 330, reward: "apple" }], checkpoints: [1960, 3100, 4020],
  isla: {
    id: "ratoncita", quesos: tunel.quesos,
    extra: { tipo: "gato", desde: 620, hasta: 5080, cascabeles: [{ x: 1700, y: SUELO }, { x: 2590, y: 300 }, { x: 4310, y: SUELO }, { x: 4680, y: SUELO }] },
    letreros: [{ x: 560, y: 110, letrero: "duerme" }, { x: 900, y: 110, letrero: "escondete" }, { x: 1640, y: 110, letrero: "salta" }, { x: 3300, y: 110, letrero: "roe" }],
  },
};

// ——— R-6: las ratoneras ———
/** Nueve salas de galleta, tres por piso; `c` y `f` cuentan desde arriba a la izquierda. */
const ANCHO = 640, ALTO = 290, MURO = 48;
const sx = (c: number, dx = 0) => MURO + c * (ANCHO + MURO) + dx, pie = (f: number) => (f + 1) * (ALTO + MURO);
/** Suelo de más bajo el último piso: la cámara sube a Noa por encima del botón de entrar y de los mandos. */
const BAJOS = 150;
const muros: Platform[] = [
  ...[0, 1, 2, 3].map((c) => galleta(c * (ANCHO + MURO), 0, MURO, 3 * (ALTO + MURO) + MURO + BAJOS)),
  ...[0, 1, 2, 3].map((f) => galleta(0, f * (ALTO + MURO), 3 * (ANCHO + MURO) + MURO, f === 3 ? MURO + BAJOS : MURO)),
];
const puerta = (par: number, c: number, f: number, dx: number, alza = 0) => ({ par, x: sx(c, dx), y: pie(f) - alza });
const escondite = plano(sx(0, 400), pie(1), ["QQQ", "QsQ", "QQQ", "QQQ", "QQQ"], "r6q", 6);
export const ratoneras: Base = {
  id: "R-6", world: 6, screen: 6, theme: "haunted-castle", width: 3 * (ANCHO + MURO) + MURO, height: 3 * (ALTO + MURO) + MURO + BAJOS, start: { x: sx(0, 50), y: pie(2) - 60 }, goalX: sx(2, 420), goalY: pie(0),
  beats: { development: 700, twist: 1400, finale: 1800, twistKind: "shape" },
  platforms: [
    ...muros,
    cuchara(sx(1, 250), pie(2) - 110, 150), cuchara(sx(1, 460), pie(2) - 150, 160),
    cuchara(sx(2, 60), pie(2) - 100, 160), cuchara(sx(2, 290), pie(2) - 150, 160),
    cuchara(sx(1, 60), pie(1) - 110, 140), cuchara(sx(1, 260), pie(1) - 150, 180),
    cuchara(sx(0, 230), pie(0) - 110, 180), cuchara(sx(1, 420), pie(0) - 130, 200),
    cuchara(sx(2, 200), pie(1) - 120, 200),
  ],
  enemies: [hormiga("r6h1", sx(1, 300), sx(1, 210), sx(1, 420), pie(2)), erizo("r6e1", sx(2, 300), sx(2, 170), sx(2, 370), pie(1), 100), hormiga("r6h2", sx(1, 300), sx(1, 160), sx(1, 480), pie(0))],
  items: [
    quesito("r6a1", sx(0, 250), pie(2) - 60), quesito("r6a2", sx(1, 325), pie(2) - 170), quesito("r6a3", sx(1, 540), pie(2) - 60), quesito("r6a4", sx(2, 140), pie(2) - 160), quesito("r6a5", sx(2, 370), pie(2) - 210),
    quesito("r6a6", sx(0, 200), pie(1) - 60), quesito("r6a7", sx(1, 130), pie(1) - 170), quesito("r6a8", sx(1, 560), pie(1) - 60), quesito("r6a9", sx(2, 300), pie(1) - 180), quesito("r6a10", sx(0, 320), pie(0) - 170), quesito("r6a11", sx(1, 120), pie(0) - 60),
    quesito("r6a12", sx(2, 200), pie(0) - 60), quesito("r6a13", sx(2, 300), pie(0) - 60), ...escondite.objetos,
  ],
  rewardBlocks: [], checkpoints: [], verticalCheckpoints: [],
  isla: {
    id: "ratoncita", libre: true, quesos: escondite.quesos,
    extra: {
      tipo: "ratoneras",
      puertas: [
        // Abajo a la izquierda empieza todo: el corazón va a la sala de al lado y la luna, a la de arriba.
        puerta(0, 0, 2, 360), puerta(0, 1, 2, 90), puerta(1, 0, 2, 540), puerta(1, 0, 1, 90),
        // Por la cuchara alta, el triángulo; y detrás del queso, la estrella.
        puerta(2, 1, 2, 540, 150), puerta(2, 2, 2, 560), puerta(3, 0, 1, 590), puerta(3, 1, 1, 560),
        puerta(4, 2, 2, 370, 150), puerta(4, 1, 0, 80), puerta(5, 1, 1, 350, 150), puerta(5, 2, 1, 70),
        puerta(6, 2, 1, 580), puerta(6, 0, 0, 560), puerta(7, 1, 0, 520, 130), puerta(7, 2, 0, 90),
      ],
      llaves: [{ x: sx(2, 300), y: pie(1) - 160 }, { x: sx(0, 80), y: pie(0) - 50 }, { x: sx(1, 300), y: pie(0) - 190 }],
    },
    letreros: [{ x: sx(0, 180), y: pie(2) - 215, letrero: "llaves" }, { x: sx(0, 450), y: pie(2) - 215, letrero: "entra" }, { x: sx(0, 290), y: pie(1) - 215, letrero: "roe" }],
  },
};
