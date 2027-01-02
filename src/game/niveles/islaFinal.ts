/** Las cinco pantallas de la isla final, con los cuatro animales a la vez (`partida/islas/final.ts`), cada una más larga y difícil: uno por reto, una torre, un animal ayuda a otro, cambiar en el aire y cadenas de tres. */
import { conTextos } from "../../textos/index.ts";
import type { ColorPolen, Enemy, FlorIsla, Level, Rect } from "../comun/types";

const MAR = 560, S = 540, ABAJO = 1140;
const de = (x: number, hasta: number, y: number, abajo = ABAJO): Rect => ({ x, y, width: hasta - x, height: abajo - y });
const queso = (x: number, y: number, columnas: number, filas: number): Rect[] => Array.from({ length: columnas * filas }, (_, i) => ({ x: x + i % columnas * 48, y: y + Math.floor(i / columnas) * 48, width: 48, height: 48 }));
const hormiga = (n: number, x: number, hasta: number, pantalla = 1, pie = S): Enemy => ({ id: `z${pantalla}e${n}`, kind: "ant", x, y: pie - 36, width: 54, height: 36, minX: x, maxX: hasta, speed: 46 });
const pinchon = (n: number, pantalla: number, x: number, y: number, hasta = x, speed = 0): Enemy => ({ id: `z${pantalla}u${n}`, kind: "urchin", x: x - 27, y: y - 27, width: 54, height: 54, minX: x - 27, maxX: hasta - 27, speed });
const manzanas = (pantalla: number, sitios: number[][]) => sitios.map(([x, y], i) => ({ id: `z${pantalla}a${i + 1}`, kind: "apple" as const, x: x - 20, y }));
const pegatina = (n: number, x: number, y: number) => ({ id: `sticker-z-${n}`, kind: "sticker" as const, x: x - 22, y });
const seto = (x: number, color: ColorPolen, y = S): FlorIsla => ({ x, y, color, da: "seto", caja: { x: x + 80, y: -300, width: 56, height: 300 + y } });
/** Un foso de pinchos entre dos orillas; el suelo de debajo va en `fondo` con `piso`. */
const foso = (x: number, hasta: number): Rect => ({ x, y: S, width: hasta - x, height: 100 });
const piso = (x: number, hasta: number) => de(x - 2, hasta + 2, S + 100);
const SITIOS = [[240, 470], [430, 470], [775, 490], [1000, 470], [1528, 380], [1528, 270], [1760, 190], [1960, 190], [2160, 420], [2460, 700], [2620, 900], [2790, 700], [3180, 470], [3420, 470], [4000, 470], [4208, 380], [4208, 240], [4480, 90], [4680, 150], [4980, 220], [5148, 480], [5148, 900], [5290, 960], [5450, 760], [5450, 330], [5700, 210], [6060, 470]];

const losCuatro: Omit<Level, "title" | "subtitle"> = {
  id: "Z-1", world: 11, screen: 1, theme: "giant-valley", width: 6600, height: 1100, start: { x: 90, y: S - 60 }, goalX: 6340,
  beats: { development: 1300, twist: 3850, finale: 4900, twistKind: "combine" },
  platforms: [], rewardBlocks: [], enemies: [hormiga(1, 2110, 2240), hormiga(2, 3760, 3920)],
  items: [...SITIOS.map(([x, y], i) => ({ id: `z1a${i + 1}`, kind: "apple" as const, x: x - 20, y })), pegatina(1, 2340, 970)],
  checkpoints: [1150, 2100, 3030, 3960, 5960],
  isla: {
    id: "final", letreros: [],
    // El tapón de la pared y, arriba de la torre, el del pozo.
    quesos: [...queso(700, 396, 3, 3), ...queso(5100, 290, 2, 2)],
    globos: [{ x: 1480, y: 532, hasta: { x: 1480, y: 262 } }, { x: 4160, y: 532, hasta: { x: 4160, y: 130 } }],
    braseros: [],
    jardin: {
      panales: [], polenes: [{ x: 3260, y: S, color: "rosa" }],
      flores: [{ x: 3560, y: S, color: "rosa", da: "seto", caja: { x: 3640, y: -300, width: 56, height: 300 + S } }],
    },
    mar: {
      y: MAR, finos: [],
      hielos: [de(700, 844, -300, 396), de(2560, 2680, -300, 820)],
      fondo: [
        de(-40, 1600, S), de(1598, 2040, 270), de(2038, 2300, S), de(2298, 2922, 1040), de(2920, 4842, S),
        // La torre con el pozo: se entra roendo y se sale por debajo.
        de(4840, 5102, 290), de(5194, 5320, 290, 840), de(5100, 5602, 1040), de(5600, 5860, 290), de(5858, 6640, S),
      ],
    },
    formas: {
      primera: "dragona",
      pistas: [
        { x: 620, y: 300, desde: 440, hasta: 860, forma: "raton" },
        { x: 1390, y: 300, desde: 1180, hasta: 1600, abajo: 545, forma: "dragona" },
        { x: 2380, y: 380, desde: 2180, hasta: 2900, arriba: 500, forma: "pinguina" },
        { x: 3260, y: 300, desde: 3060, hasta: 3640, forma: "abeja" },
        // Estas dos piden dos animales: la cara solo sale si se atasca.
        { x: 4080, y: 320, desde: 3980, hasta: 4840, arriba: 500, forma: "dragona", tarda: true },
        { x: 4330, y: 0, desde: 4150, hasta: 4840, abajo: 300, forma: "abeja", tarda: true },
        { x: 5148, y: 170, desde: 4840, hasta: 5320, abajo: 380, forma: "raton", tarda: true },
        { x: 5148, y: 480, desde: 5100, hasta: 5600, arriba: 420, forma: "pinguina", tarda: true },
      ],
    },
  },
};

/** Los pisos de la torre, de abajo arriba. */
const P = [2200, 1770, 1340, 910, 480] as const;
/** La torre: globo; tanque y repisa; polen encerrado tras el queso; y una antorcha al otro lado de una rendija, que abre la trampilla. */
const laTorre: Omit<Level, "title" | "subtitle"> = {
  id: "Z-2", world: 11, screen: 2, theme: "giant-valley", orientation: "vertical", width: 960, height: 2340, start: { x: 310, y: P[0] - 60 }, goalX: 300, goalY: P[4],
  beats: { development: P[1], twist: P[2], finale: P[3], twistKind: "combine" },
  platforms: [], rewardBlocks: [], enemies: [hormiga(1, 540, 660, 2, P[0]), hormiga(3, 270, 360, 2, P[3])],
  items: [pegatina(2, 926, P[4] - 70), ...manzanas(2, [[330, 2130], [700, 2130], [838, 1980], [838, 1830], [600, 1700], [420, 1700], [165, 1900], [165, 2060], [165, 1620], [365, 1450], [500, 1270], [700, 1270], [880, 1270], [120, 1150], [120, 1000], [330, 840], [640, 840], [838, 700], [838, 560], [560, 410]])],
  checkpoints: [], verticalCheckpoints: [{ x: 640, y: P[1] }, { x: 840, y: P[2] }, { x: 260, y: P[3] }],
  isla: {
    id: "final", letreros: [],
    quesos: [...queso(700, P[2] - 144, 2, 3)],
    globos: [{ x: 790, y: P[0] - 8, hasta: { x: 790, y: P[1] - 8 } }, { x: 790, y: P[3] - 8, hasta: { x: 790, y: P[4] - 8 } }],
    braseros: [{ x: 660, y: P[3] - 36, pie: P[3], reja: { x: 770, y: P[4], width: 136, height: 30 } }],
    jardin: { panales: [], polenes: [{ x: 880, y: P[2], color: "azul" }], flores: [{ x: 120, y: P[2] - 110, color: "azul", da: "muelle", caja: { x: 68, y: P[2] - 150, width: 104, height: 40 } }] },
    mar: {
      y: 5000, finos: [], lagos: [{ x: 60, y: P[1] + 20, width: 210, height: 360 }],
      hielos: [
        de(-40, 60, P[1], P[1] + 410), de(270, 770, P[1], P[1] + 40), de(906, 1000, P[1], P[1] + 40), de(270, 300, P[1], P[1] + 410), de(300, 430, P[1] - 250, P[1] - 220),
        de(-40, 330, P[2], P[2] + 40), de(560, 1000, P[2], P[2] + 40), de(700, 796, P[3] + 38, P[2] - 144), de(-40, 200, P[2] - 110, P[2] + 2),
        de(-40, 52, P[3], P[3] + 40), de(188, 1000, P[3], P[3] + 40), de(430, 490, P[4] + 38, P[3] - 46),
        de(-40, 770, P[4], P[4] + 40), de(906, 1000, P[4], P[4] + 40),
      ],
      fondo: [de(-40, 1000, P[0], 2400), de(58, 272, P[1] + 380, P[1] + 412)],
    },
    formas: {
      primera: "abeja",
      pistas: [
        { x: 700, y: P[0] - 240, desde: 0, hasta: 960, arriba: P[1] + 60, forma: "dragona" },
        { x: 440, y: P[1] - 130, desde: 0, hasta: 760, arriba: P[2] + 60, abajo: P[1] + 400, forma: "pinguina" },
        { x: 640, y: P[2] - 220, desde: 580, hasta: 800, arriba: P[3] + 60, abajo: P[2] + 5, forma: "raton", tarda: true },
        { x: 340, y: P[2] - 220, desde: 800, hasta: 960, arriba: P[3] + 60, abajo: P[2] + 5, forma: "abeja", tarda: true },
        { x: 340, y: P[3] - 190, desde: 190, hasta: 500, arriba: P[4] + 60, abajo: P[3] + 5, forma: "raton", tarda: true },
        { x: 600, y: P[3] - 190, desde: 500, hasta: 960, arriba: P[4] + 60, abajo: P[3] + 5, forma: "dragona", tarda: true },
      ],
    },
  },
};

/** Un animal ayuda a otro: el polen cruza una rendija y una poza; el queso da a un foso que se planea, y detrás espera una antorcha. */
const elRelevo: Omit<Level, "title" | "subtitle"> = {
  id: "Z-3", world: 11, screen: 3, theme: "giant-valley", width: 6500, height: 1100, start: { x: 90, y: S - 60 }, goalX: 6240,
  beats: { development: 1500, twist: 3000, finale: 4700, twistKind: "combine" },
  platforms: [], rewardBlocks: [], spikePits: [foso(3340, 3860)],
  enemies: [hormiga(1, 1040, 1180, 3), pinchon(1, 3, 2080, 900, 2440, 60), hormiga(2, 2660, 2700, 3), hormiga(3, 4400, 4560, 3), pinchon(2, 3, 4940, 780)],
  items: [pegatina(3, 5040, 970), ...manzanas(3, [[240, 470], [450, 400], [680, 470], [900, 505], [1160, 470], [1600, 470], [1780, 400], [2020, 700], [2180, 940], [2360, 940], [2500, 700], [2720, 470], [3050, 470], [3216, 505], [3440, 300], [3600, 250], [3760, 320], [3980, 470], [4480, 470], [4860, 900], [5020, 900], [4940, 400], [4940, 250], [5250, 210], [5420, 210], [5800, 470], [6020, 470]])],
  checkpoints: [1480, 2920, 3900, 4260, 5640],
  isla: {
    id: "final", letreros: [], quesos: queso(3130, 396, 3, 3),
    globos: [], braseros: [{ x: 4080, y: 500, pie: S, reja: { x: 4180, y: -300, width: 44, height: 300 + S } }],
    jardin: { panales: [], polenes: [{ x: 460, y: S, color: "amarillo" }, { x: 1740, y: S, color: "rosa" }], flores: [seto(1290, "amarillo"), seto(2760, "rosa")] },
    mar: {
      y: MAR, finos: [], hielos: [de(800, 1000, -300, 492), de(2200, 2310, -300, 800), de(3130, 3274, -300, 396)],
      fondo: [de(-40, 1900, S), de(1898, 2602, 1040), de(2600, 3342, S), piso(3340, 3860), de(3858, 4802, S), de(4800, 5102, 1040), de(5100, 5500, 290), de(5498, 6540, S)],
    },
    formas: {
      primera: "pinguina",
      pistas: [
        { x: 460, y: 300, desde: 300, hasta: 640, forma: "abeja" },
        { x: 740, y: 300, desde: 640, hasta: 1020, forma: "raton" },
        { x: 1290, y: 260, desde: 1100, hasta: 1380, forma: "abeja", tarda: true },
        { x: 1740, y: 300, desde: 1560, hasta: 1860, forma: "abeja", tarda: true },
        { x: 2000, y: 400, desde: 1900, hasta: 2600, arriba: 541, forma: "pinguina", tarda: true },
        { x: 2760, y: 260, desde: 2620, hasta: 2850, forma: "abeja", tarda: true },
        { x: 3050, y: 300, desde: 2960, hasta: 3280, forma: "raton", tarda: true },
        { x: 3330, y: 300, desde: 3280, hasta: 3860, forma: "abeja", tarda: true },
        { x: 3980, y: 300, desde: 3880, hasta: 4180, forma: "dragona", tarda: true },
        { x: 4740, y: 300, desde: 4620, hasta: 5100, arriba: 300, forma: "pinguina", tarda: true },
      ],
    },
  },
};

/** Cambiar en el aire o en el agua: del chapuzón al planeo, de la cesta al queso y del fondo al tapón. */
const enElAire: Omit<Level, "title" | "subtitle"> = {
  id: "Z-4", world: 11, screen: 4, theme: "giant-valley", width: 7000, height: 1100, start: { x: 90, y: S - 60 }, goalX: 6740,
  beats: { development: 2100, twist: 3200, finale: 4700, twistKind: "combine" },
  platforms: [], rewardBlocks: [], spikePits: [foso(1180, 1520), foso(5220, 5560)],
  enemies: [hormiga(1, 2200, 2340, 4), hormiga(2, 2960, 3100, 4), pinchon(1, 4, 3560, 800, 3760, 70), hormiga(3, 4380, 4540, 4), pinchon(2, 4, 5060, 760)],
  items: [pegatina(4, 1240, 104), ...manzanas(4, [[300, 470], [560, 470], [1020, 700], [1020, 950], [1020, 380], [1090, 240], [1230, 170], [1350, 210], [1460, 260], [1700, 350], [1900, 350], [2260, 470], [2538, 420], [2538, 300], [2680, 260], [3000, 470], [3460, 700], [3600, 960], [3800, 960], [3948, 800], [3948, 480], [4300, 470], [5060, 940], [5060, 380], [5130, 240], [5270, 170], [5390, 210], [5500, 260], [5900, 350], [6480, 470]])],
  checkpoints: [720, 2080, 2860, 4140, 4700, 6300],
  isla: {
    id: "final", letreros: [],
    quesos: [...queso(2600, 152, 3, 3), ...queso(3900, S, 2, 2)],
    globos: [{ x: 2490, y: 532, hasta: { x: 2490, y: 290 }, baja: 36 }], braseros: [],
    jardin: { panales: [], polenes: [], flores: [] },
    mar: {
      y: MAR, finos: [], hielos: [de(2600, 2744, -300, 152), de(2600, 2744, 296, S + 4), de(3640, 3740, -300, 800), de(3738, 3900, S, 860)],
      fondo: [
        de(-40, 902, S), de(900, 1182, 1040), piso(1180, 1520), de(1518, 2040, 420), de(2038, 3402, S), de(3400, 3998, 1040), de(3996, 4922, S),
        de(4920, 5222, 1040), piso(5220, 5560), de(5558, 6200, 420), de(6198, 7040, S),
      ],
    },
    formas: {
      primera: "raton",
      pistas: [
        { x: 800, y: 300, desde: 660, hasta: 1180, arriba: 500, forma: "pinguina" },
        { x: 1200, y: 60, desde: 880, hasta: 1520, abajo: 500, forma: "abeja" },
        { x: 2420, y: 300, desde: 2300, hasta: 2600, arriba: 400, forma: "dragona", tarda: true },
        { x: 2440, y: 130, desde: 2440, hasta: 2760, abajo: 380, forma: "raton" },
        { x: 3340, y: 300, desde: 3240, hasta: 3880, arriba: 500, forma: "pinguina", tarda: true },
        { x: 3820, y: 440, desde: 3890, hasta: 4000, arriba: 550, forma: "raton" },
        { x: 4840, y: 300, desde: 4760, hasta: 5220, arriba: 500, forma: "pinguina", tarda: true },
        { x: 5220, y: 60, desde: 4920, hasta: 5560, abajo: 500, forma: "abeja", tarda: true },
      ],
    },
  },
};

/** Cadenas: globo, planeo, pozo de queso y buceo de un tirón; el polen viaja por el agua y la rendija; sube en globo hasta su flor; y la cima. */
const laGranVuelta: Omit<Level, "title" | "subtitle"> = {
  id: "Z-5", world: 11, screen: 5, boss: "island-turtle", theme: "giant-valley", width: 9700, height: 1100, start: { x: 90, y: S - 60 }, goalX: 9440,
  beats: { development: 3300, twist: 5400, finale: 7700, twistKind: "combine" },
  platforms: [], rewardBlocks: [], spikePits: [foso(700, 1240), foso(2160, 2480), foso(8500, 9000)],
  enemies: [hormiga(1, 300, 440, 5), pinchon(1, 5, 1820, 760), hormiga(2, 3060, 3240, 5), pinchon(2, 5, 3820, 900, 4160, 80), pinchon(3, 5, 4240, 680), hormiga(3, 4480, 4560, 5), hormiga(4, 5900, 6080, 5), hormiga(5, 7560, 7740, 5), hormiga(6, 9180, 9300, 5)],
  items: [pegatina(5, 1950, 960), ...manzanas(5, [[260, 470], [528, 380], [528, 200], [700, 60], [880, 110], [1060, 170], [1300, 220], [1448, 480], [1448, 900], [1600, 970], [1760, 900], [1880, 380], [2080, 470], [2200, 330], [2320, 290], [2430, 330], [2700, 350], [3150, 470], [3460, 400], [3760, 700], [3930, 950], [4090, 950], [4330, 700], [4760, 505], [4980, 470], [5500, 470], [5760, 470], [6060, 470], [6500, 400], [6698, 380], [6698, 240], [6900, 190], [7300, 470], [7650, 470], [8168, 380], [8168, 250], [8320, 180], [8560, 90], [8780, 140], [9000, 210], [9280, 470]])],
  checkpoints: [2030, 3040, 4420, 5400, 6180, 7460, 7900, 9140],
  isla: {
    id: "final", letreros: [],
    quesos: [...queso(1400, 290, 2, 2), ...queso(8230, 128, 3, 3)],
    globos: [
      { x: 480, y: 532, hasta: { x: 480, y: 130 } }, { x: 6650, y: 532, hasta: { x: 6650, y: 250 } }, { x: 8120, y: 532, hasta: { x: 8120, y: 266 }, baja: 36 },
    ],
    braseros: [{ x: 6020, y: 500, pie: S, reja: { x: 6120, y: -300, width: 44, height: 300 + S } }],
    jardin: {
      panales: [], polenes: [{ x: 3440, y: S, color: "rosa" }, { x: 6320, y: S, color: "azul" }],
      flores: [seto(5120, "rosa"), { x: 6900, y: 270, color: "azul", da: "seto", caja: { x: 7000, y: -300, width: 56, height: 570 } }],
    },
    mar: {
      y: MAR, finos: [],
      hielos: [de(4000, 4100, -300, 820), de(4640, 4880, -300, 492), de(8230, 8374, -300, 128), de(8230, 8374, 272, S + 4)],
      fondo: [
        de(-40, 702, S), piso(700, 1240), de(1238, 1402, 290), de(1494, 1620, 290, 840), de(1400, 2002, 1040), de(2000, 2162, S), piso(2160, 2480), de(2478, 2960, 420), de(2958, 3702, S),
        de(3700, 4402, 1040), de(4400, 6762, S), de(6760, 7100, 270), de(7098, 8502, S), piso(8500, 9000), de(8998, 9740, S),
      ],
    },
    formas: {
      primera: "raton",
      pistas: [
        { x: 440, y: 300, desde: 380, hasta: 640, arriba: 480, forma: "dragona", tarda: true },
        { x: 640, y: -20, desde: 450, hasta: 1240, abajo: 260, forma: "abeja", tarda: true },
        { x: 1448, y: 130, desde: 1240, hasta: 1620, abajo: 385, forma: "raton", tarda: true },
        { x: 1448, y: 470, desde: 1400, hasta: 2000, arriba: 500, forma: "pinguina", tarda: true },
        { x: 2090, y: 300, desde: 2000, hasta: 2480, abajo: 545, forma: "abeja", tarda: true },
        { x: 3440, y: 300, desde: 3300, hasta: 3640, forma: "abeja", tarda: true },
        { x: 3820, y: 400, desde: 3700, hasta: 4400, arriba: 541, forma: "pinguina", tarda: true },
        { x: 4580, y: 300, desde: 4480, hasta: 4900, forma: "raton", tarda: true },
        { x: 5120, y: 260, desde: 4960, hasta: 5200, forma: "abeja", tarda: true },
        { x: 5900, y: 300, desde: 5600, hasta: 6120, forma: "dragona", tarda: true },
        { x: 6320, y: 300, desde: 6200, hasta: 6460, forma: "abeja", tarda: true },
        { x: 6600, y: 300, desde: 6500, hasta: 6760, arriba: 400, forma: "dragona", tarda: true },
        { x: 6900, y: -20, desde: 6760, hasta: 7000, abajo: 275, forma: "abeja", tarda: true },
        { x: 8000, y: 300, desde: 7940, hasta: 8220, arriba: 400, forma: "dragona", tarda: true },
        { x: 8040, y: 90, desde: 8020, hasta: 8380, abajo: 360, forma: "raton", tarda: true },
        { x: 8480, y: 60, desde: 8380, hasta: 9000, forma: "abeja", tarda: true },
      ],
    },
  },
};

export const islaFinalLevels: Level[] = [losCuatro, laTorre, elRelevo, enElAire, laGranVuelta].map((nivel) => conTextos(nivel, { title: `pantallas.${nivel.id}.titulo.rotulo`, subtitle: `pantallas.${nivel.id}.pista.rotulo` }) as unknown as Level);
