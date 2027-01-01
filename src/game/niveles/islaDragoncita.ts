/** Las pantallas de la isla de la dragoncita, en el volcán: Noa es dragoncita de principio a fin y calienta globos (`partida/globos.ts`). */
import type { BraseroIsla, Enemy, GloboIsla, Level, Platform } from "../comun/types";

const suelo = (x: number, width: number): Platform => ({ x, y: 456, width, height: 120, kind: "volcano-ground" });
const pared = (x: number, y: number, width: number, height: number): Platform => ({ x, y, width, height, kind: "volcano-wall" });
const repisa = (x: number, y: number, width: number): Platform => ({ x, y, width, height: 24, kind: "volcano-ledge" });
const guindilla = (n: number, x: number, y: number) => ({ id: `d1a${n}`, kind: "apple" as const, x, y });
const salamandra = (n: number, x: number, minX: number, maxX: number): Enemy => ({ id: `d1s${n}`, kind: "fire-salamander", x, y: 416, width: 52, height: 40, minX, maxX, speed: 44 });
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

export const losGlobos: Omit<Level, "title" | "subtitle"> = {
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
    guindilla(7, 1850, 340), guindilla(8, 2050, 300), guindilla(9, 2250, 260), guindilla(10, 2890, 260), { id: "sticker-d-1", kind: "sticker", x: 2605, y: 150 },
    guindilla(11, 3340, 390), guindilla(12, 3700, 350), guindilla(13, 3920, 350), guindilla(14, 4420, 390), guindilla(15, 4880, 160), guindilla(16, 5110, 270), guindilla(17, 5300, 130), guindilla(18, 5460, 130), guindilla(19, 5860, 390),
  ],
  rewardBlocks: [{ id: "d1r1", x: 360, y: 330, reward: "apple" }, { id: "d1r2", x: 4380, y: 330, reward: "apple" }],
  checkpoints: [1340, 2460, 3300, 4200, 5660],
  isla: { id: "dragoncita", quesos: [], globos, braseros, letreros: [{ x: 620, y: 200, letrero: "sopla" }, { x: 1560, y: 200, letrero: "sopla" }, { x: 2660, y: 270, letrero: "enciende" }, { x: 3380, y: 200, letrero: "sopla" }, { x: 4560, y: 200, letrero: "salta" }] },
};
