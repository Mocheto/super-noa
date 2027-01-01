/** BOCETO (#825), sin publicar: una pantalla de la isla final, con los cuatro animales a la vez. Un reto para cada uno y, al final, dos que piden cambiar por el camino. */
import type { Enemy, Level, Rect } from "../comun/types";

const MAR = 560, S = 540, ABAJO = 1140;
const de = (x: number, hasta: number, y: number, abajo = ABAJO): Rect => ({ x, y, width: hasta - x, height: abajo - y });
const queso = (x: number, y: number, columnas: number, filas: number): Rect[] => Array.from({ length: columnas * filas }, (_, i) => ({ x: x + i % columnas * 48, y: y + Math.floor(i / columnas) * 48, width: 48, height: 48 }));
const hormiga = (n: number, x: number, hasta: number): Enemy => ({ id: `z1e${n}`, kind: "ant", x, y: S - 36, width: 54, height: 36, minX: x, maxX: hasta, speed: 46 });
const SITIOS = [[240, 470], [430, 470], [775, 490], [1000, 470], [1528, 380], [1528, 270], [1760, 190], [1960, 190], [2160, 420], [2460, 700], [2620, 900], [2790, 700], [3180, 470], [3420, 470], [4000, 470], [4208, 380], [4208, 240], [4480, 90], [4680, 150], [4980, 220], [5148, 480], [5148, 900], [5290, 960], [5450, 760], [5450, 330], [5700, 210], [6060, 470]];

export const islaFinal: Level = {
  id: "Z-1", title: "", subtitle: "", world: 11, screen: 1, theme: "giant-valley", width: 6600, height: 1100, start: { x: 90, y: S - 60 }, goalX: 6340,
  beats: { development: 1300, twist: 3850, finale: 4900, twistKind: "combine" },
  platforms: [], rewardBlocks: [], enemies: [hormiga(1, 2110, 2240), hormiga(2, 3760, 3920)],
  items: SITIOS.map(([x, y], i) => ({ id: `z1a${i + 1}`, kind: "apple", x: x - 20, y })),
  checkpoints: [1150, 2100, 3030, 3960, 5960],
  isla: {
    id: "abeja", letreros: [],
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
