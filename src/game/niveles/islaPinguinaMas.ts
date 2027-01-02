/** Las pantallas H-4 a H-6 de la isla de la pingüina, tras la foca: el tobogán, los pingüinitos perdidos y la ballena amiga (`partida/extra/`). */
import type { Enemy, Level, Rect } from "../comun/types";

type Base = Omit<Level, "title" | "subtitle">;
const MAR = 560, HIELO = 540, ALTO = 1100;
const de = (x: number, hasta: number, y: number, abajo: number): Rect => ({ x, y, width: hasta - x, height: abajo - y });
const placa = (x: number, hasta: number) => de(x, hasta, HIELO, 622);
const pegatina = (n: number, x: number, y: number) => ({ id: `sticker-h-${n}`, kind: "sticker" as const, x: x - 22, y });
const pez = (id: string, x: number, y: number) => ({ id, kind: "apple" as const, x: x - 20, y });
const pinchon = (id: string, x: number, y: number, hasta = x, speed = 0): Enemy => ({ id, kind: "urchin", x: x - 27, y: y - 27, width: 54, height: 54, minX: x - 27, maxX: hasta - 27, speed });
const fila = (id: string, x: number, y: number, cuantos: number, paso: number, sube = 0) => Array.from({ length: cuantos }, (_, n) => pez(`${id}${n}`, x + n * paso, y - Math.sin((n + .5) / cuantos * Math.PI) * sube));

// ——— H-4: el tobogán ———
/** La montaña baja en zigzag: a la derecha, a la izquierda y otra vez a la derecha, hasta el mar. En cada punta hay un hueco para caer a la siguiente. */
const MAR4 = 2500;
export const elTobogan: Base = {
  id: "H-4", world: 12, screen: 4, theme: "ice-mountain", width: 5440, height: 3000, start: { x: 90, y: 240 }, goalX: 4700,
  beats: { development: 1400, twist: 2700, finale: 3900, twistKind: "shape" },
  platforms: [], rewardBlocks: [], enemies: [],
  items: [
    pez("h4a1", 300, 230), ...fila("h4b", 720, 320, 4, 90), ...fila("h4c", 1560, 380, 5, 90, 60), ...fila("h4d", 2620, 560, 5, 90, 70), ...fila("h4e", 3600, 880, 5, 100, 40), pegatina(4, 5200, 1180),
    ...fila("h4g", 4300, 1370, 4, 100), ...fila("h4h", 3050, 1270, 5, 90, 80), ...fila("h4i", 2000, 1610, 5, 90, 50), pez("h4j", 200, 2000), ...fila("h4k", 900, 2090, 4, 100), ...fila("h4l", 1800, 2130, 5, 90, 60), ...fila("h4m", 3000, 2120, 6, 90, 90), pez("h4n", 3900, 2650), pez("h4o", 4060, 2560),
  ],
  checkpoints: [],
  isla: {
    id: "pinguina", quesos: [],
    mar: {
      y: MAR4, finos: [], corrientes: [],
      hielos: [de(-40, 424, 300, 380), de(4696, 5060, 1080, 1140), de(4696, 5340, 1330, 1400), de(340, 704, 1900, 1960), de(60, 704, 2140, 2210)],
      fondo: [de(5330, 5480, 700, 2000), de(-40, 70, 1500, 3040), de(60, 3600, 2900, 3040), de(3590, 4200, 2800, 3040), de(4190, 5480, 2480, 3040)],
    },
    extra: {
      tipo: "tobogan",
      toboganes: [
        { puntos: [[420, 300], [1100, 520], [1500, 470], [2250, 760], [2600, 690], [3500, 980], [4700, 1080]] },
        { puntos: [[4700, 1330], [3950, 1560], [3620, 1590], [3400, 1490]], rampa: 620 }, { puntos: [[3440, 1680], [2400, 1770], [2000, 1700], [1200, 1880], [700, 1900]] },
        { puntos: [[700, 2140], [1500, 2290], [1880, 2230], [2600, 2420], [2900, 2300]], rampa: 700 },
      ],
      munecos: [{ x: 1300, y: 494 }, { x: 2440, y: 720 }, { x: 3900, y: 1016 }, { x: 4200, y: 1478 }, { x: 2800, y: 1740 }, { x: 1600, y: 1790 }, { x: 1250, y: 2246 }, { x: 2250, y: 2330 }],
    },
    letreros: [{ x: 330, y: 120, letrero: "tripa" }, { x: 1960, y: 360, letrero: "salta" }],
  },
};

// ——— H-5: los pingüinitos perdidos ———
/** El nido está en el centro y hay tres crías a cada lado, sin orden: una a la vista, otra honda, otra en lo alto. */
export const pinguinitos: Base = {
  id: "H-5", world: 12, screen: 5, theme: "ice-mountain", width: 5240, height: ALTO, start: { x: 2600, y: HIELO - 60 }, goalX: 2740,
  beats: { development: 1700, twist: 3100, finale: 4300, twistKind: "shape" },
  platforms: [], rewardBlocks: [],
  enemies: [pinchon("h5e1", 1500, 900, 1680, 45), pinchon("h5e2", 4560, 1012, 4700, 45)],
  items: [
    pez("h5a1", 2300, 460), pez("h5a2", 2040, 420), pez("h5a3", 1900, 760), pez("h5a4", 1740, 900), pez("h5a5", 1360, 820), pez("h5a6", 1100, 900), pez("h5a7", 1060, 420), pez("h5a8", 700, 190), pez("h5a9", 380, 190),
    pez("h5b1", 3000, 700), pez("h5b2", 3060, 460), pez("h5b3", 3310, 200), pez("h5b4", 3800, 860), pez("h5b5", 3820, 420), pez("h5b6", 3960, 760), pez("h5b7", 4140, 160), pez("h5b8", 4400, 860), pegatina(5, 5000, 940), pez("h5b10", 4700, 480),
  ],
  checkpoints: [],
  isla: {
    id: "pinguina", quesos: [],
    mar: {
      y: MAR,
      hielos: [
        placa(2380, 2960), placa(1960, 2120), de(300, 900, 240, 660), de(1290, 1800, 690, 750), de(1290, 1340, 740, 1050),
        // La poza cerrada: solo se entra rompiendo el hielo desde la repisa de al lado.
        de(3170, 3222, HIELO, 900), de(3400, 3452, HIELO, 900), de(3170, 3452, 890, 950), de(3560, 3720, 240, 290),
        de(4070, 4210, 250, 720), placa(4600, 4760),
      ],
      finos: [de(3220, 3402, 546, 576)],
      corrientes: [{ ...de(4300, 4900, 620, 760), empuja: -430 }],
      fondo: [de(-40, 304, 180, ALTO + 40), de(296, 5240, 1040, ALTO + 40), de(5100, 5280, 240, ALTO + 40)],
    },
    extra: {
      tipo: "crias", nido: { x: 2500, y: HIELO },
      crias: [{ x: 2040, y: HIELO }, { x: 1400, y: 1036 }, { x: 440, y: 240 }, { x: 3311, y: 888 }, { x: 4140, y: 250 }, { x: 5050, y: 1036 }],
    },
    letreros: [{ x: 2500, y: 330, letrero: "nido" }, { x: 1180, y: 380, letrero: "hondo" }, { x: 3640, y: 90, letrero: "cae" }, { x: 4420, y: 380, letrero: "debajo" }],
  },
};

// ——— H-6: la ballena amiga ———
const muro = (x: number, hasta: number, y: number) => de(x, hasta, y, 820);
export const laBallena: Base = {
  id: "H-6", world: 12, screen: 6, theme: "ice-mountain", width: 6700, height: 860, start: { x: 90, y: HIELO - 60 }, goalX: 6350,
  beats: { development: 1960, twist: 3400, finale: 4700, twistKind: "combine" },
  platforms: [], rewardBlocks: [],
  enemies: [pinchon("h6e1", 2480, 500), pinchon("h6e2", 2960, 500), pinchon("h6e3", 4200, 330, 4420, 50)],
  items: [
    pez("h6a1", 420, 470), pez("h6a2", 900, 420), ...fila("h6b", 1180, 250, 3, 70, 40), pez("h6c", 1620, 210), pez("h6d", 1700, 210), pez("h6e", 2010, 180), ...fila("h6f", 2360, 260, 4, 80, 90), ...fila("h6g", 2840, 260, 4, 80, 90), pegatina(6, 3400, 140),
    pez("h6i", 3800, 660), ...fila("h6j", 3840, 300, 3, 70, 60), ...fila("h6k", 4620, 240, 3, 60, 40), pez("h6l", 4990, 180), pez("h6m", 5300, 40), pez("h6n", 5500, 40), pez("h6o", 5900, 470),
  ],
  checkpoints: [2260, 3620, 5760],
  isla: {
    id: "pinguina", quesos: [],
    mar: {
      y: MAR, finos: [], corrientes: [],
      hielos: [de(1560, 1760, 260, 300), muro(1960, 2060, 240), muro(3330, 3470, 200), de(4860, 5090, 230, 820), de(5088, 5600, 90, 820), de(5598, 5760, 320, 820)],
      fondo: [de(-40, 700, HIELO, 900), de(690, 5780, 760, 900), de(5740, 6740, HIELO, 900)],
    },
    extra: { tipo: "ballena", x: 860, tramos: [[830, 1830], [2200, 3200], [3610, 4730]] },
    letreros: [{ x: 560, y: 340, letrero: "ballena" }, { x: 1180, y: 60, letrero: "chorro" }, { x: 2300, y: 60, letrero: "chorro" }],
  },
};
