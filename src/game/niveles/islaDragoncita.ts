/** Las pantallas de la isla de la dragoncita, en el volcán: Noa es dragoncita de principio a fin y calienta globos (`partida/globos.ts`). */
import { conTextos } from "../../textos/index.ts";
import type { BraseroIsla, Enemy, GloboIsla, Level, Platform } from "../comun/types";

const suelo = (x: number, width: number): Platform => ({ x, y: 456, width, height: 120, kind: "volcano-ground" });
const pared = (x: number, y: number, width: number, height: number): Platform => ({ x, y, width, height, kind: "volcano-wall" });
const repisa = (x: number, y: number, width: number): Platform => ({ x, y, width, height: 24, kind: "volcano-ledge" });
const guindilla = (n: number, x: number, y: number, pantalla = 1) => ({ id: `d${pantalla}a${n}`, kind: "apple" as const, x, y });
const pegatina = (n: number, x: number, y: number) => ({ id: `sticker-d-${n}`, kind: "sticker" as const, x, y });
const salamandra = (n: number, x: number, minX: number, maxX: number, pie = 456): Enemy => ({ id: `d1s${n}`, kind: "fire-salamander", x, y: pie - 40, width: 52, height: 40, minX, maxX, speed: 44 });
/** Cruza el camino de un globo: se le espera soplando o soltando. */
const volador = (n: number, y: number, minX: number, maxX: number, speed = 62): Enemy => ({ id: `dv${n}`, kind: "flying-dragon", x: minX, y, width: 64, height: 46, minX, maxX, speed });
const lava = (x: number, hasta: number) => ({ x, y: 448, width: hasta - x, height: 128 });
/** Lo que alcanza el doble salto: un risco más alto pide globo. */
const RISCO = 186;

const globos: GloboIsla[] = [
  // Subir al primer risco.
  { x: 728, y: 448, hasta: { x: 728, y: 178 } },
  // Cruzar el lago: si suelta el botón, el globo la devuelve a la orilla.
  { x: 1630, y: 446, hasta: { x: 2330, y: 236 } },
  // Subir a la repisa, desde donde se enciende el brasero.
  { x: 2860, y: 448, hasta: { x: 2860, y: 176 } },
  // Está al otro lado: se llama con la llama y, al enfriarse, vuelve con Noa encima.
  { x: 4010, y: 420, hasta: { x: 3462, y: 456 }, lejos: true },
  // El relevo: de un globo a otro sobre la lava.
  { x: 4640, y: 446, hasta: { x: 4850, y: 250 } },
  { x: 5080, y: 380, hasta: { x: 5080, y: 178 } },
];
const braseros: BraseroIsla[] = [{ x: 3130, y: 120, pie: 456, reja: { x: 3220, y: -300, width: 44, height: 756 } }];

const losGlobos: Omit<Level, "title" | "subtitle"> = {
  id: "D-1", world: 10, screen: 1, theme: "dragon-volcano", width: 6300, start: { x: 80, y: 380 }, goalX: 6080,
  beats: { development: 1300, twist: 3250, finale: 4600, twistKind: "shape" },
  platforms: [
    suelo(0, 1700), pared(840, RISCO, 440, 270),
    suelo(2400, 1060), repisa(2540, 200, 170), repisa(2990, 176, 90),
    suelo(4100, 580),
    suelo(5190, 1110), pared(5190, RISCO, 420, 270),
  ],
  deadlyWater: [lava(1700, 2400), lava(3460, 4100), lava(4680, 5190)],
  enemies: [salamandra(1, 1460, 1400, 1580), salamandra(2, 2560, 2480, 2740), salamandra(3, 5800, 5700, 5960)],
  items: [
    guindilla(1, 260, 390), guindilla(2, 460, 390), guindilla(3, 756, 330), guindilla(4, 756, 230), guindilla(5, 940, 130), guindilla(6, 1120, 130),
    guindilla(7, 1850, 340), guindilla(8, 2050, 300), guindilla(9, 2250, 260), guindilla(10, 2890, 260), pegatina(1, 2605, 150),
    guindilla(11, 3340, 390), guindilla(12, 3700, 350), guindilla(13, 3920, 350), guindilla(14, 4420, 390), guindilla(15, 4880, 160), guindilla(16, 5110, 270), guindilla(17, 5300, 130), guindilla(18, 5460, 130), guindilla(19, 5860, 390),
  ],
  rewardBlocks: [{ id: "d1r1", x: 360, y: 330, reward: "apple" }, { id: "d1r2", x: 4380, y: 330, reward: "apple" }],
  checkpoints: [1340, 2460, 3300, 4200, 5660],
  isla: { id: "dragoncita", quesos: [], globos, braseros, letreros: [{ x: 620, y: 200, letrero: "sopla" }, { x: 1560, y: 200, letrero: "sopla" }, { x: 2660, y: 270, letrero: "enciende" }, { x: 3380, y: 200, letrero: "sopla" }, { x: 4560, y: 200, letrero: "salta" }] },
};

/** La torre: cuatro pisos macizos y con su hueco: una caída solo baja uno y no hay atajos. Arriba se sube en globo; un piso pide abrir la trampilla y otro, esperar a los dragones. */
const PISOS = [1860, 1500, 980, 500, 100] as const;
const planta = (n: number, hueco: number): Platform[] => [
  { x: 0, y: PISOS[n], width: hueco, height: 40, kind: "volcano-wall" }, { x: hueco + 136, y: PISOS[n], width: 960 - hueco - 136, height: 40, kind: "volcano-wall" },
];
const laTorre: Omit<Level, "title" | "subtitle"> = {
  id: "D-2", world: 10, screen: 2, orientation: "vertical", height: PISOS[0] + 72, theme: "dragon-volcano", width: 960, start: { x: 80, y: PISOS[0] - 60 }, goalX: 740, goalY: PISOS[4],
  beats: { development: PISOS[1], twist: PISOS[2], finale: PISOS[3], twistKind: "shape" },
  platforms: [
    { x: 0, y: PISOS[0], width: 960, height: 72, kind: "volcano-ground" }, ...planta(1, 770), ...planta(2, 60), ...planta(3, 780),
    repisa(560, 1240, 140), repisa(540, 770, 130), pared(420, PISOS[4], 540, 40),
  ],
  enemies: [salamandra(4, 560, 300, 700, PISOS[1]), volador(1, 800, 470, 890), volador(2, 630, 430, 890, 78), salamandra(5, 300, 240, 470, PISOS[3])],
  items: [
    guindilla(1, 300, 1790, 2), guindilla(2, 480, 1790, 2), guindilla(3, 816, 1720, 2), guindilla(4, 816, 1600, 2), guindilla(5, 448, 1330, 2), guindilla(6, 610, 1180, 2),
    guindilla(7, 106, 1380, 2), guindilla(8, 106, 1200, 2), guindilla(9, 420, 910, 2), guindilla(10, 826, 870, 2), guindilla(11, 826, 700, 2), pegatina(2, 585, 712),
    guindilla(12, 460, 360, 2), guindilla(13, 240, 260, 2), guindilla(14, 560, 40, 2),
  ],
  rewardBlocks: [{ id: "d2r1", x: 620, y: PISOS[0] - 126, reward: "apple" }, { id: "d2r2", x: 440, y: PISOS[2] - 126, reward: "apple" }],
  checkpoints: [], verticalCheckpoints: [{ x: 680, y: PISOS[1] }, { x: 290, y: PISOS[2] }, { x: 690, y: PISOS[3] }],
  isla: {
    id: "dragoncita", quesos: [],
    globos: [
      { x: 790, y: 1852, hasta: { x: 790, y: 1492 } },
      { x: 420, y: 1492, hasta: { x: 420, y: 1232 } },
      { x: 80, y: 1492, hasta: { x: 80, y: 972 } },
      { x: 800, y: 972, hasta: { x: 800, y: 492 } },
      { x: 560, y: 492, hasta: { x: 300, y: 350 } },
      { x: 110, y: 420, hasta: { x: 300, y: 92 } },
    ],
    // Abre la trampilla del segundo piso.
    braseros: [{ x: 934, y: 1200, pie: PISOS[1], reja: { x: 60, y: PISOS[2], width: 136, height: 30 } }],
    letreros: [{ x: 600, y: 1640, letrero: "sopla" }, { x: 250, y: 1230, letrero: "enciende" }, { x: 380, y: 620, letrero: "espera" }],
  },
};

/** El remate: globos con dragones por medio, una hoguera que se enciende volviendo atrás, el globo lejano y dos relevos. Al final, el dragón resfriado. */
const laCaldera: Omit<Level, "title" | "subtitle"> = {
  id: "D-3", world: 10, screen: 3, boss: "cold-dragon", theme: "dragon-volcano", width: 6200, start: { x: 80, y: 380 }, goalX: 5940,
  beats: { development: 800, twist: 1900, finale: 4300, twistKind: "combine" },
  platforms: [
    suelo(0, 800), suelo(1900, 1100), repisa(2120, 190, 130), suelo(3690, 1110), pared(4300, RISCO, 440, 270), suelo(5500, 700),
  ],
  deadlyWater: [lava(800, 1900), lava(3000, 3690), lava(4800, 5500)],
  enemies: [volador(3, 250, 900, 1160), volador(4, 250, 1500, 1760, 74), salamandra(6, 2460, 2400, 2600), volador(5, 360, 3180, 3460, 50), salamandra(7, 4480, 4420, 4680, RISCO), volador(6, 230, 5080, 5330, 70), salamandra(8, 5700, 5620, 5860)],
  items: [
    guindilla(1, 260, 390, 3), guindilla(2, 500, 390, 3), guindilla(3, 1000, 270, 3), guindilla(4, 1260, 160, 3), guindilla(5, 1640, 270, 3), guindilla(6, 2320, 320, 3), guindilla(7, 2320, 220, 3), pegatina(3, 2165, 132),
    guindilla(8, 2860, 390, 3), guindilla(9, 3230, 370, 3), guindilla(10, 3480, 370, 3), guindilla(11, 3960, 390, 3), guindilla(12, 4206, 260, 3), guindilla(13, 4400, 130, 3), guindilla(14, 4620, 130, 3),
    guindilla(15, 5010, 240, 3), guindilla(16, 5300, 200, 3), guindilla(17, 5580, 390, 3),
  ],
  rewardBlocks: [{ id: "d3r1", x: 380, y: 330, reward: "apple" }, { id: "d3r2", x: 2800, y: 330, reward: "apple" }, { id: "d3r3", x: 3860, y: 330, reward: "apple" }],
  checkpoints: [1960, 2740, 3800, 5560],
  isla: {
    id: "dragoncita", quesos: [],
    globos: [
      { x: 720, y: 448, hasta: { x: 1230, y: 250 } }, { x: 1410, y: 420, hasta: { x: 1840, y: 320 } },
      { x: 2310, y: 448, hasta: { x: 2310, y: 180 } },
      { x: 3600, y: 440, hasta: { x: 3002, y: 456 }, baja: 120, lejos: true },
      { x: 4190, y: 448, hasta: { x: 4190, y: 178 } },
      { x: 4740, y: 300, hasta: { x: 5000, y: 300 } }, { x: 5170, y: 400, hasta: { x: 5430, y: 260 } },
    ],
    braseros: [{ x: 1990, y: 140, pie: 456, reja: { x: 2640, y: -300, width: 44, height: 756 } }],
    letreros: [{ x: 600, y: 200, letrero: "sopla" }, { x: 2480, y: 200, letrero: "enciende" }, { x: 2900, y: 200, letrero: "llama" }, { x: 4640, y: 60, letrero: "salta" }],
  },
};

export const dragoncitaLevels: Level[] = [losGlobos, laTorre, laCaldera].map((nivel) => conTextos(nivel, { title: `pantallas.${nivel.id}.titulo.rotulo`, subtitle: `pantallas.${nivel.id}.pista.rotulo` }) as unknown as Level);
