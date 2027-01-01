/** Las pantallas de la isla de la abeja, en el jardín gigante: Noa es abeja de principio a fin y abre flores con polen de su color (`partida/polen.ts`). */
import type { ColorPolen, Enemy, FlorIsla, Level, Platform } from "../comun/types";

const SUELO = 456;
const suelo = (x: number, width: number): Platform => ({ x, y: SUELO, width, height: 120, kind: "garden-ground" });
const repisa = (x: number, y: number, width: number): Platform => ({ x, y, width, height: 24, kind: "garden-ledge" });
const miel = (n: number, x: number, y: number, pantalla = 1) => ({ id: `b${pantalla}a${n}`, kind: "apple" as const, x, y });
const bicho = (n: number, kind: "ant" | "snail", x: number, minX: number, maxX: number): Enemy => ({ id: `b1e${n}`, kind, x, y: SUELO - 36, width: kind === "ant" ? 54 : 58, height: 36, minX, maxX, speed: kind === "ant" ? 46 : 28 });
const agua = (x: number, hasta: number) => ({ x, y: 448, width: hasta - x, height: 128 });
/** Sale por encima del capullo: un pétalo ancho, a un salto del suelo. */
const escalon = (x: number, y: number, color: ColorPolen): FlorIsla => ({ x, y, color, da: "escalon", caja: { x: x - 70, y: y - 150, width: 140, height: 24 } });
const muelle = (x: number, y: number, color: ColorPolen): FlorIsla => ({ x, y, color, da: "muelle", caja: { x: x - 52, y: y - 40, width: 104, height: 40 } });

export const elPolen: Omit<Level, "title" | "subtitle"> = {
  id: "B-1", world: 11, screen: 1, theme: "giant-valley", width: 6200, start: { x: 80, y: 380 }, goalX: 5960,
  beats: { development: 1400, twist: 3000, finale: 4400, twistKind: "combine" },
  platforms: [suelo(0, 2100), repisa(1440, 130, 170), suelo(3000, 1700), repisa(3720, 190, 180), repisa(3020, 120, 180), suelo(5500, 700)],
  deadlyWater: [agua(2100, 3000), agua(4700, 5500)],
  enemies: [bicho(1, "ant", 1160, 1340, 1500), bicho(2, "snail", 3450, 3380, 3540), bicho(3, "ant", 5700, 5600, 5860)],
  items: [
    miel(1, 260, 390), miel(2, 590, 390), miel(3, 780, 250), miel(4, 980, 130), miel(5, 1180, 130),
    miel(6, 1800, 250), miel(7, 1800, 140), miel(8, 1620, 90), miel(9, 2280, 390), miel(10, 2540, 390), miel(11, 2800, 390),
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
