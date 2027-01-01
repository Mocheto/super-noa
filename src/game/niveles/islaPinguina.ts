/** Las pantallas de la isla de la pingüina, en el mar helado: Noa es pingüina de principio a fin y sale disparada de los agujeros (`partida/bucear.ts`). */
import type { Enemy, Level, Rect } from "../comun/types";
import { conTextos } from "../../textos/index.ts";
import { elTobogan, laBallena, pinguinitos } from "./islaPinguinaMas.ts";

// Van con la H de hielo.
/** El agua y lo alto del hielo por el que se anda. */
const MAR = 560, HIELO = 540, ALTO = 1100;
const de = (x: number, hasta: number, y: number, abajo: number): Rect => ({ x, y, width: hasta - x, height: abajo - y });
const placa = (x: number, hasta: number) => de(x, hasta, HIELO, 622);
const fondo = (x: number, hasta: number, y: number) => de(x, hasta, y, ALTO + 40);
const pez = (n: number, x: number, y: number, pantalla = 1) => ({ id: `h${pantalla}a${n}`, kind: "apple" as const, x: x - 20, y });
const pegatina = (n: number, x: number, y: number) => ({ id: `sticker-h-${n}`, kind: "sticker" as const, x: x - 22, y });
const pinchon = (id: string, x: number, y: number, hasta = x, speed = 0): Enemy => ({ id, kind: "urchin", x: x - 27, y: y - 27, width: 54, height: 54, minX: x - 27, maxX: hasta - 27, speed });

/**
 * Agujeros: 1) la pared de hielo se pasa por debajo; 2) al acantilado solo se sube desde la poza honda; 3) un hielo fino se rompe desde abajo
 * y el otro, cayendo desde la repisa; 4) mar abierto con columnas que se saltan con impulso.
 */
const losAgujeros: Omit<Level, "title" | "subtitle"> = {
  id: "H-1", world: 12, screen: 1, theme: "ice-mountain", width: 6240, height: ALTO, start: { x: 90, y: HIELO - 60 }, goalX: 5960,
  beats: { development: 1440, twist: 2700, finale: 4700, twistKind: "combine" },
  platforms: [], rewardBlocks: [],
  enemies: [pinchon("h1e1", 3100, 1000), pinchon("h1e2", 5170, 800)],
  items: [
    pez(1, 420, 470), pez(2, 780, 640), pez(3, 900, 730), pez(4, 1060, 730), pez(5, 1220, 730), pez(6, 1360, 640), pez(7, 1360, 440), pez(8, 1360, 370),
    pegatina(1, 1580, 725), pez(9, 1840, 640), pez(10, 2020, 940), pez(11, 2020, 760), pez(12, 2020, 380), pez(13, 2020, 240), pez(14, 2300, 170),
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

/** Los pisos de la torre, de abajo arriba. */
const PISOS = [2070, 1645, 1220, 795, 300] as const;
const IZQ = 60, DER = 690, TANQUE = 210;
/** Un tanque colgado del piso `y`, con su agua; el suelo del tanque va en `fondo`. */
const agua = (x: number, y: number, hondo: number): Rect => ({ x, y: y + 20, width: TANQUE, height: hondo });
const paredes = (x: number, y: number, hondo: number): Rect[] => [de(x - 26, x, y, y + hondo + 50), de(x + TANQUE, x + TANQUE + 26, y, y + hondo + 50)];
const suelo = (x: number, y: number, hondo: number) => de(x - 2, x + TANQUE + 2, y + hondo + 20, y + hondo + 50);
const repisa = (x: number, y: number) => de(x, x + 130, y, y + 30);

/**
 * La torre: cada piso tiene un tanque, y desde su fondo se sale disparada hasta la repisa de al lado. 1) tanque solo; 2) con un erizo dentro;
 * 3) un hielo fino encima, que se rompe saliendo con impulso; 4) un tanque tapado, que se rompe dejándose caer desde el escalón.
 */
const laTorre: Omit<Level, "title" | "subtitle"> = {
  id: "H-2", world: 12, screen: 2, orientation: "vertical", height: 2600, theme: "ice-mountain", width: 960, start: { x: 360, y: PISOS[0] - 60 }, goalX: 800, goalY: PISOS[4],
  beats: { development: PISOS[1], twist: PISOS[2], finale: PISOS[3], twistKind: "combine" },
  platforms: [], rewardBlocks: [], enemies: [pinchon("h2e1", 92, 1810), pinchon("h2e2", 720, 1510, 870, 50)],
  items: [
    pez(1, 630, 2030, 2), pez(2, 795, 2180, 2), pez(3, 795, 2430, 2), pez(4, 795, 1930, 2), pez(5, 595, 1750, 2), pez(6, 420, 1575, 2), pez(7, 210, 1775, 2), pez(8, 165, 2000, 2), pez(9, 165, 1490, 2), pez(10, 365, 1325, 2),
    pez(11, 560, 1150, 2), pez(12, 795, 1470, 2), pez(13, 795, 1010, 2), pez(14, 595, 900, 2), pez(15, 400, 725, 2), pez(16, 24, 640, 2), pez(17, 165, 900, 2), pez(18, 165, 1150, 2), pegatina(2, 165, 600), pez(20, 365, 405, 2),
  ],
  checkpoints: [], verticalCheckpoints: [{ x: 420, y: PISOS[1] }, { x: 540, y: PISOS[2] }, { x: 420, y: PISOS[3] }],
  isla: {
    id: "pinguina", quesos: [],
    mar: {
      y: 5000, corrientes: [],
      lagos: [agua(DER, PISOS[0], 430), agua(IZQ, PISOS[1], 430), agua(DER, PISOS[2], 430), agua(IZQ, PISOS[3], 470)],
      hielos: [
        ...paredes(DER, PISOS[0], 430), repisa(530, PISOS[0] - 250),
        ...paredes(IZQ, PISOS[1], 430), de(-40, 36, PISOS[1], PISOS[1] + 30), de(294, 500, PISOS[1], PISOS[1] + 30), repisa(300, PISOS[1] - 250),
        ...paredes(DER, PISOS[2], 430), de(460, 666, PISOS[2], PISOS[2] + 30), de(924, 1000, PISOS[2] - 100, PISOS[2] + 30), repisa(530, PISOS[2] - 250),
        ...paredes(IZQ, PISOS[3], 470), de(-40, 36, PISOS[3] - 90, PISOS[3] + 30), de(294, 500, PISOS[3], PISOS[3] + 30), repisa(300, PISOS[3] - 320),
        de(460, 1000, PISOS[4], PISOS[4] + 40),
      ],
      finos: [de(664, 926, PISOS[2] - 100, PISOS[2] - 74), de(58, 272, PISOS[3] + 2, PISOS[3] + 28)],
      fondo: [de(-40, 666, PISOS[0], 2640), de(924, 1000, PISOS[0], 2640), de(660, 930, PISOS[0] + 450, 2640), suelo(IZQ, PISOS[1], 430), suelo(DER, PISOS[2], 430), suelo(IZQ, PISOS[3], 470)],
    },
    letreros: [{ x: 560, y: 1960, letrero: "pulsa" }, { x: 560, y: 1040, letrero: "rompe" }, { x: 330, y: 600, letrero: "cae" }],
  },
};

/** El remate: corrientes que llevan, corrientes que no dejan pasar, hielos finos que se rompen de arriba abajo y de abajo arriba, y columnas. Al final, la foca. */
const lasCorrientes: Omit<Level, "title" | "subtitle"> = {
  id: "H-3", world: 12, screen: 3, boss: "ball-seal", theme: "ice-mountain", width: 6240, height: ALTO, start: { x: 90, y: HIELO - 60 }, goalX: 5980,
  beats: { development: 1800, twist: 3000, finale: 4200, twistKind: "combine" },
  platforms: [], rewardBlocks: [],
  enemies: [pinchon("h3e1", 1180, 690), pinchon("h3e2", 1480, 850), pinchon("h3e3", 2260, 1000), pinchon("h3e4", 2500, 1000, 2640, 50), pinchon("h3e5", 4560, 820, 4700, 60), pinchon("h3e6", 5060, 800)],
  items: [
    pez(1, 420, 470, 3), pez(2, 800, 640, 3), pez(3, 1000, 770, 3), pez(4, 1180, 800, 3), pez(5, 1330, 770, 3), pez(6, 1480, 720, 3), pez(7, 1650, 770, 3), pez(8, 1820, 420, 3),
    pez(9, 2040, 920, 3), pez(10, 2260, 910, 3), pez(11, 2420, 960, 3), pez(12, 2700, 900, 3), pez(13, 2810, 420, 3), pez(14, 3200, 900, 3), pez(15, 3200, 300, 3), pez(16, 3390, 170, 3),
    pez(17, 3540, 420, 3), pez(18, 3540, 720, 3), pez(19, 3690, 850, 3), pez(20, 3830, 700, 3), pez(21, 3830, 400, 3), pez(22, 4380, 400, 3), pez(23, 4500, 200, 3), pez(24, 4630, 940, 3), pez(25, 4780, 380, 3), pegatina(3, 4900, 160), pez(27, 5240, 700, 3), pez(28, 5330, 380, 3),
  ],
  checkpoints: [1940, 2960, 4020, 5520],
  isla: {
    id: "pinguina", quesos: [],
    mar: {
      y: MAR,
      hielos: [
        de(900, 1720, HIELO, 660), placa(1880, 2000), de(1998, 2700, HIELO, 640), placa(2900, 3120), de(3320, 3460, 250, 660), de(3640, 3740, 60, 740), placa(3900, 4260), de(5150, 5200, 400, 700),
      ],
      finos: [de(3458, 3642, 546, 576), de(3738, 3902, 546, 576)],
      corrientes: [
        { ...de(900, 1720, 660, 900), empuja: 230 }, { ...de(2080, 2640, 640, 860), empuja: -430 }, { ...de(4530, 4870, 880, 1040), empuja: 200 },
      ],
      fondo: [
        fondo(-40, 700, HIELO), fondo(700, 1800, 900), fondo(1798, 3000, 1040), fondo(2998, 3900, 1040), fondo(3898, 4260, 1040), fondo(4258, 5500, 1040),
        de(4470, 4530, 300, 800), de(4870, 4930, 260, 1060), fondo(5420, 6280, HIELO),
      ],
    },
    letreros: [{ x: 1850, y: 380, letrero: "debajo" }, { x: 3060, y: 380, letrero: "hondo" }, { x: 3390, y: 90, letrero: "cae" }, { x: 4200, y: 380, letrero: "hondo" }],
  },
};

export const pinguinaLevels: Level[] = [losAgujeros, laTorre, lasCorrientes, elTobogan, pinguinitos, laBallena].map((nivel) => conTextos(nivel, { title: `pantallas.${nivel.id}.titulo.rotulo`, subtitle: `pantallas.${nivel.id}.pista.rotulo` }) as unknown as Level);
