/** Las pantallas de la isla de la pingüina, en el mar helado: Noa es pingüina de principio a fin y sale disparada de los agujeros (`partida/bucear.ts`). */
import type { Enemy, Level, Rect } from "../comun/types";

/** El agua y lo alto del hielo por el que se anda. */
const MAR = 560, HIELO = 540, ALTO = 1100;
const de = (x: number, hasta: number, y: number, abajo: number): Rect => ({ x, y, width: hasta - x, height: abajo - y });
const placa = (x: number, hasta: number) => de(x, hasta, HIELO, 622);
const fondo = (x: number, hasta: number, y: number) => de(x, hasta, y, ALTO + 40);
const pez = (n: number, x: number, y: number, pantalla = 1) => ({ id: `p${pantalla}a${n}`, kind: "apple" as const, x: x - 20, y });
const pinchon = (id: string, x: number, y: number): Enemy => ({ id, kind: "urchin", x: x - 27, y: y - 27, width: 54, height: 54, minX: x - 27, maxX: x - 27, speed: 0 });

/**
 * Agujeros: 1) la pared de hielo se pasa por debajo; 2) al acantilado solo se sube desde la poza honda; 3) un hielo fino se rompe desde abajo
 * y el otro, cayendo desde la repisa; 4) mar abierto con columnas que se saltan con impulso.
 */
export const losAgujeros: Omit<Level, "title" | "subtitle"> = {
  id: "P-1", world: 12, screen: 1, theme: "ice-mountain", width: 6240, height: ALTO, start: { x: 90, y: HIELO - 60 }, goalX: 5960,
  beats: { development: 1440, twist: 2700, finale: 4700, twistKind: "combine" },
  platforms: [], rewardBlocks: [],
  enemies: [pinchon("p1e1", 3100, 1000), pinchon("p1e2", 5170, 800)],
  items: [
    pez(1, 420, 470), pez(2, 780, 640), pez(3, 900, 730), pez(4, 1060, 730), pez(5, 1220, 730), pez(6, 1360, 640), pez(7, 1360, 440), pez(8, 1360, 370),
    { id: "sticker-p-1", kind: "sticker", x: 1580, y: 730 },
    pez(9, 1840, 640), pez(10, 2020, 940), pez(11, 2020, 760), pez(12, 2020, 380), pez(13, 2020, 240), pez(14, 2300, 170),
    pez(15, 3070, 700), pez(16, 3290, 850), pez(17, 3640, 900), pez(18, 3640, 420), pez(19, 3840, 190), pez(20, 4030, 380), pez(21, 4230, 850), pez(22, 4420, 640),
    pez(23, 4860, 420), pez(24, 4980, 220), pez(25, 5100, 420), pez(26, 5330, 160), pez(27, 5480, 400),
  ],
  checkpoints: [1500, 2760, 3390, 4560],
  isla: {
    id: "pinguina", quesos: [],
    mar: {
      y: MAR,
      hielos: [
        placa(860, 1002), de(1000, 1120, 130, 650), placa(1118, 1280), placa(1440, 1760), placa(1920, 1962), de(2080, 2500, 250, 650), placa(2700, 3000),
        placa(3140, 3242), de(3240, 3340, 60, 760), placa(3338, 3560), placa(3720, 3960), de(3780, 3900, 262, 302), placa(4100, 4182), de(4180, 4280, 60, 760), placa(4278, 4340), placa(4500, 4700),
      ],
      finos: [de(3558, 3722, 546, 576), de(3958, 4102, 546, 576)],
      fondo: [
        fondo(-40, 700, HIELO), fondo(700, 1500, 830), fondo(1500, 1660, 800), fondo(1660, 1900, 740), fondo(1900, 2500, 1040), fondo(2498, 2702, 760), fondo(2700, 2902, HIELO + 40),
        fondo(2900, 3880, 1040), fondo(3878, 3960, 620), fondo(3958, 4700, 1040), fondo(4698, 5700, 1040), de(4950, 5010, 310, 1060), de(5300, 5360, 250, 1060), fondo(5600, 6280, HIELO),
      ],
    },
    letreros: [{ x: 560, y: 380, letrero: "tirate" }, { x: 1200, y: 400, letrero: "pulsa" }, { x: 1830, y: 330, letrero: "hondo" }, { x: 3480, y: 400, letrero: "rompe" }, { x: 4740, y: 380, letrero: "hondo" }],
  },
};
