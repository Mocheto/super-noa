/** Las pantallas de la isla de la abeja, en el jardín gigante: Noa es abeja de principio a fin y abre flores con polen de su color (`partida/polen.ts`). */
import { conTextos } from "../../textos/index.ts";
import { jardinDeNoche, laMiel, mezclarColores } from "./islaAbejaMas.ts";
import type { ColorPolen, Enemy, FlorIsla, Level, Platform } from "../comun/types";

const SUELO = 456;
const suelo = (x: number, width: number): Platform => ({ x, y: SUELO, width, height: 120, kind: "garden-ground" });
const repisa = (x: number, y: number, width: number): Platform => ({ x, y, width, height: 24, kind: "garden-ledge" });
const miel = (n: number, x: number, y: number, pantalla = 1) => ({ id: `b${pantalla}a${n}`, kind: "apple" as const, x, y });
const pegatina = (n: number, x: number, y: number) => ({ id: `sticker-b-${n}`, kind: "sticker" as const, x, y });
const bicho = (id: string, kind: "ant" | "snail" | "bee", x: number, minX: number, maxX: number, y = SUELO): Enemy => {
  const [width, height, speed] = kind === "ant" ? [54, 36, 46] : kind === "snail" ? [58, 36, 28] : [62, 56, 60];
  return { id, kind, x, y: y - height, width, height, minX, maxX, speed };
};
const agua = (x: number, hasta: number) => ({ x, y: 448, width: hasta - x, height: 128 });
/** Sale por encima del capullo: un pétalo ancho, a un salto del suelo. */
const escalon = (x: number, y: number, color: ColorPolen): FlorIsla => ({ x, y, color, da: "escalon", caja: { x: x - 70, y: y - 150, width: 140, height: 24 } });
const muelle = (x: number, y: number, color: ColorPolen): FlorIsla => ({ x, y, color, da: "muelle", caja: { x: x - 52, y: y - 40, width: 104, height: 40 } });

const elPolen: Omit<Level, "title" | "subtitle"> = {
  id: "B-1", world: 11, screen: 1, theme: "giant-valley", width: 6200, start: { x: 80, y: 380 }, goalX: 5960,
  beats: { development: 1400, twist: 3000, finale: 4400, twistKind: "combine" },
  platforms: [suelo(0, 2100), repisa(1440, 130, 170), suelo(3000, 1700), repisa(3720, 190, 180), repisa(3020, 120, 180), suelo(5500, 700)],
  deadlyWater: [agua(2100, 3000), agua(4700, 5500)],
  enemies: [bicho("b1e1", "ant", 1160, 1340, 1500), bicho("b1e2", "snail", 3450, 3380, 3540), bicho("b1e3", "ant", 5700, 5600, 5860)],
  items: [
    miel(1, 260, 390), miel(2, 590, 390), miel(3, 780, 250), miel(4, 980, 130), miel(5, 1180, 130),
    miel(6, 1800, 250), miel(7, 1800, 140), miel(8, 1620, 90), pegatina(1, 1446, 82), miel(9, 2280, 390), miel(10, 2540, 390), miel(11, 2800, 390),
    miel(12, 3600, 250), miel(13, 3280, 230), miel(14, 3280, 130), miel(15, 4340, 390), miel(16, 4640, 200), miel(17, 4860, 120), miel(18, 5080, 200), miel(19, 5330, 290), miel(20, 5800, 390),
  ],
  rewardBlocks: [{ id: "b1r1", x: 340, y: 330, reward: "apple" }, { id: "b1r2", x: 3500, y: 330, reward: "apple" }],
  checkpoints: [1380, 3060, 4300, 5560],
  isla: {
    id: "abeja", quesos: [],
    jardin: {
      panales: [{ x: 900, y: 190, width: 420, height: 266 }, { x: 5030, y: 340, width: 120, height: 236 }],
      polenes: [
        { x: 460, y: SUELO, color: "rosa" },
        // El lago: la azul está arriba, y para llegar hace falta el muelle rosa.
        { x: 1960, y: SUELO, color: "rosa" }, { x: 1525, y: 130, color: "azul" },
        // Tres en cadena: la azul lleva a la rosa, la rosa a la amarilla y la amarilla abre el seto.
        { x: 3180, y: SUELO, color: "azul" }, { x: 3830, y: 190, color: "rosa" }, { x: 3090, y: 120, color: "amarillo" },
        { x: 4420, y: SUELO, color: "amarillo" },
      ],
      flores: [
        escalon(800, SUELO, "rosa"),
        muelle(1750, SUELO, "rosa"), { x: 2050, y: SUELO, color: "azul", da: "puente", caja: { x: 2090, y: 450, width: 920, height: 24 } },
        escalon(3640, SUELO, "azul"), muelle(3330, SUELO, "rosa"), { x: 4130, y: SUELO, color: "amarillo", da: "seto", caja: { x: 4200, y: -300, width: 56, height: 756 } },
        muelle(4610, SUELO, "amarillo"),
      ],
    },
    letreros: [{ x: 400, y: 190, letrero: "polen" }, { x: 720, y: 130, letrero: "lleva" }, { x: 4440, y: 200, letrero: "vuela" }],
  },
};

/** La colmena: cinco pisos de panal con un hueco cada uno. Se sube rebotando en la flor de debajo del hueco; para abrir el seto del tercero hay que volver a bajar por polen. */
const PISOS = [1860, 1520, 1180, 840, 500] as const;
const planta = (n: number, hueco: number) => [{ x: 0, y: PISOS[n], width: hueco, height: 40 }, { x: hueco + 136, y: PISOS[n], width: 824 - hueco, height: 40 }];
const laColmena: Omit<Level, "title" | "subtitle"> = {
  id: "B-2", world: 11, screen: 2, orientation: "vertical", height: PISOS[0] + 72, theme: "giant-valley", width: 960, start: { x: 80, y: PISOS[0] - 60 }, goalX: 740, goalY: PISOS[4],
  beats: { development: PISOS[1], twist: PISOS[2], finale: PISOS[3], twistKind: "combine" },
  platforms: [{ x: 0, y: PISOS[0], width: 960, height: 72, kind: "garden-ground" }, repisa(360, 1340, 180), repisa(590, 1000, 130), { x: 196, y: PISOS[4], width: 764, height: 40, kind: "puzzle-block" }],
  enemies: [bicho("b2e1", "snail", 560, 500, 680, PISOS[0]), bicho("b2e2", "ant", 300, 260, 420, PISOS[1]), bicho("b2e3", "bee", 640, 470, 760, 760), bicho("b2e4", "ant", 360, 300, 560, PISOS[4])],
  items: [
    miel(1, 240, 1794, 2), miel(2, 640, 1740, 2), miel(3, 820, 1650, 2), miel(4, 820, 1590, 2), miel(5, 560, 1454, 2), miel(6, 490, 1280, 2), miel(7, 108, 1310, 2), miel(8, 108, 1230, 2),
    miel(9, 240, 1114, 2), pegatina(2, 635, 940), miel(11, 830, 970, 2), miel(12, 830, 890, 2), miel(13, 560, 774, 2), miel(14, 400, 640, 2), miel(15, 108, 630, 2), miel(16, 108, 550, 2), miel(17, 440, 430, 2), miel(18, 600, 430, 2),
  ],
  rewardBlocks: [{ id: "b2r1", x: 380, y: PISOS[0] - 126, reward: "apple" }, { id: "b2r2", x: 700, y: PISOS[3] - 126, reward: "apple" }],
  checkpoints: [], verticalCheckpoints: [{ x: 740, y: PISOS[1] }, { x: 250, y: PISOS[2] }, { x: 730, y: PISOS[3] }],
  isla: {
    id: "abeja", quesos: [],
    jardin: {
      panales: [...planta(1, 770), ...planta(2, 60), ...planta(3, 780), ...planta(4, 60), { x: 210, y: 610, width: 120, height: 230 }],
      polenes: [
        { x: 460, y: PISOS[0], color: "rosa" },
        { x: 650, y: PISOS[1], color: "rosa" }, { x: 430, y: 1340, color: "azul" },
        { x: 560, y: PISOS[2], color: "amarillo" },
        { x: 620, y: PISOS[3], color: "azul" }, { x: 270, y: 610, color: "rosa" },
      ],
      flores: [
        muelle(838, PISOS[0], "rosa"), muelle(128, PISOS[1], "azul"),
        { x: 340, y: PISOS[2], color: "rosa", da: "seto", caja: { x: 420, y: PISOS[3] + 40, width: 52, height: PISOS[2] - PISOS[3] - 40 } }, muelle(848, PISOS[2], "amarillo"),
        escalon(420, PISOS[3], "azul"), muelle(128, PISOS[3], "rosa"),
      ],
    },
    letreros: [{ x: 640, y: 1640, letrero: "lleva" }, { x: 300, y: 940, letrero: "vuelve" }],
  },
};

/** El remate: polen en lo alto, un seto, un islote desde el que se abre el puente y una pared de panal. Al final, el Oso Goloso. */
const laPradera: Omit<Level, "title" | "subtitle"> = {
  id: "B-3", world: 11, screen: 3, boss: "honey-bear", theme: "giant-valley", width: 6300, start: { x: 80, y: 380 }, goalX: 6020,
  beats: { development: 800, twist: 1700, finale: 4000, twistKind: "combine" },
  platforms: [
    suelo(0, 800), repisa(480, 190, 170), suelo(1700, 1300), repisa(2330, 290, 150), repisa(1980, 110, 180), suelo(3260, 160), suelo(4000, 1070), repisa(4060, 290, 130), repisa(4220, 110, 130), suelo(5490, 810),
  ],
  deadlyWater: [agua(800, 1700), agua(3000, 3260), agua(3420, 4000), agua(5070, 5490)],
  enemies: [bicho("b3e1", "ant", 1240, 1000, 1500, 450), bicho("b3e2", "snail", 2200, 2050, 2300), bicho("b3e3", "bee", 2860, 2820, 2960, 250), bicho("b3e4", "bee", 3650, 3520, 3860, 330), bicho("b3e5", "ant", 5780, 5700, 5900)],
  items: [
    miel(1, 120, 390, 3), miel(2, 385, 250, 3), miel(3, 900, 390, 3), miel(4, 1120, 390, 3), miel(5, 1360, 390, 3), miel(6, 1600, 390, 3), miel(7, 1880, 250, 3), miel(8, 1880, 130, 3), pegatina(3, 1988, 62), miel(9, 2240, 190, 3), miel(10, 2700, 390, 3),
    miel(11, 3130, 250, 3), miel(12, 3560, 390, 3), miel(13, 3860, 390, 3), miel(14, 4400, 240, 3), miel(15, 4400, 130, 3), miel(16, 4680, 250, 3), miel(17, 4900, 130, 3), miel(18, 5200, 170, 3), miel(19, 5390, 270, 3), miel(20, 5620, 390, 3),
  ],
  rewardBlocks: [{ id: "b3r1", x: 2150, y: 330, reward: "apple" }, { id: "b3r2", x: 5600, y: 330, reward: "apple" }],
  checkpoints: [1760, 2760, 4030, 5540],
  isla: {
    id: "abeja", quesos: [],
    jardin: {
      panales: [{ x: 4790, y: 190, width: 280, height: 266 }],
      polenes: [
        { x: 200, y: SUELO, color: "rosa" }, { x: 565, y: 190, color: "amarillo" },
        { x: 2405, y: 290, color: "rosa" }, { x: 2070, y: 110, color: "azul" }, { x: 2860, y: SUELO, color: "amarillo" },
        { x: 4125, y: 290, color: "rosa" }, { x: 4285, y: 110, color: "azul" },
      ],
      flores: [
        escalon(400, SUELO, "rosa"), { x: 745, y: SUELO, color: "amarillo", da: "puente", caja: { x: 790, y: 450, width: 920, height: 24 } },
        muelle(1890, SUELO, "rosa"), { x: 2570, y: SUELO, color: "azul", da: "seto", caja: { x: 2640, y: -300, width: 56, height: 756 } },
        { x: 3330, y: SUELO, color: "amarillo", da: "puente", caja: { x: 3410, y: 450, width: 600, height: 24 } },
        muelle(4420, SUELO, "rosa"), escalon(4690, SUELO, "azul"),
      ],
    },
    letreros: [{ x: 2480, y: 190, letrero: "vuelve" }, { x: 2960, y: 200, letrero: "vuela" }],
  },
};

export const abejaLevels: Level[] = [elPolen, laColmena, laPradera, laMiel, mezclarColores, jardinDeNoche].map((nivel) => conTextos(nivel, { title: `pantallas.${nivel.id}.titulo.rotulo`, subtitle: `pantallas.${nivel.id}.pista.rotulo` }) as unknown as Level);
