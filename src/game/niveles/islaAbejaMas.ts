/** Las pantallas B-4 a B-6 de la isla de la abeja, tras el Oso Goloso: la miel que pega, mezclar colores y el jardín de noche (`partida/extra/` y `partida/polen.ts`). */
import type { ColorMezcla, ColorPolen, Enemy, FlorIsla, Level, Platform, Rect } from "../comun/types";

type Base = Omit<Level, "title" | "subtitle">;
type Color = ColorPolen | ColorMezcla;
const suelo = (x: number, width: number, y: number): Platform => ({ x, y, width, height: 160, kind: "garden-ground" });
const repisa = (x: number, y: number, width: number): Platform => ({ x, y, width, height: 24, kind: "garden-ledge" });
const gota = (id: string, x: number, y: number) => ({ id, kind: "apple" as const, x: x - 20, y });
const pegatina = (n: number, x: number, y: number) => ({ id: `sticker-b-${n}`, kind: "sticker" as const, x: x - 22, y });
const fila = (id: string, x: number, y: number, cuantas: number, paso: number, sube = 0) => Array.from({ length: cuantas }, (_, n) => gota(`${id}${n}`, x + n * paso, y - n * sube));
const bicho = (id: string, kind: "ant" | "snail", x: number, minX: number, maxX: number, y: number): Enemy => ({ id, kind, x, y: y - 36, width: kind === "ant" ? 54 : 58, height: 36, minX, maxX, speed: kind === "ant" ? 46 : 28 });

// ——— B-4: la miel que pega ———
/** Una pared para aprender, un techo sobre el lago, una chimenea de pared en pared y un vuelo que acaba pegándose. */
const F4 = 1040;
const panal = (x: number, y: number, width: number, abajo = F4 + 160): Rect => ({ x, y, width, height: abajo - y });
export const laMiel: Base = {
  id: "B-4", world: 11, screen: 4, theme: "giant-valley", width: 5300, height: F4 + 150, start: { x: 90, y: F4 - 60 }, goalX: 4900, goalY: F4,
  beats: { development: 1300, twist: 2700, finale: 3250, twistKind: "combine" },
  platforms: [suelo(0, 1560, F4), suelo(2460, 810, F4), suelo(4300, 1000, F4)],
  deadlyWater: [{ x: 1560, y: F4 - 8, width: 900, height: 168 }, { x: 3270, y: F4 - 8, width: 1030, height: 168 }],
  enemies: [bicho("b4e1", "ant", 1100, 1020, 1160, F4), bicho("b4e2", "snail", 4700, 4640, 4820, F4)],
  items: [
    ...fila("b4a", 300, F4 - 70, 3, 90), ...fila("b4b", 590, F4 - 120, 3, 0, 80), gota("b4c", 760, 690), gota("b4d", 860, 690),
    ...fila("b4e", 1310, F4 - 110, 2, 0, 80), ...fila("b4f", 1600, 905, 7, 130), ...fila("b4g", 2540, F4 - 70, 2, 90),
    gota("b4h", 2960, 900), gota("b4i", 2990, 740), gota("b4j", 2940, 560), gota("b4k", 2990, 400), gota("b4l", 3160, 190), pegatina(4, 2815, 185),
    ...fila("b4m", 3400, 210, 6, 120, -50), gota("b4n", 4160, 560), gota("b4o", 4270, 330), ...fila("b4p", 4520, F4 - 70, 2, 90),
  ],
  rewardBlocks: [], checkpoints: [],
  isla: {
    id: "abeja", libre: true, quesos: [],
    jardin: {
      polenes: [], flores: [],
      panales: [
        panal(660, 760, 280),
        // El techo del lago, a un salto.
        panal(1400, 740, 1160, 870),
        // La chimenea: la pared de la izquierda deja pasar por debajo.
        panal(2760, 250, 120, 860), panal(3050, 250, 220),
        panal(4200, 400, 140),
      ],
    },
    extra: {
      tipo: "miel",
      tiras: [
        { x: 660, y: 760, largo: 272, cara: "izquierda", cima: true },
        { x: 1420, y: 870, largo: 1120, cara: "techo" },
        { x: 3050, y: 800, largo: 232, cara: "izquierda" }, { x: 2880, y: 640, largo: 210, cara: "derecha" }, { x: 3050, y: 470, largo: 210, cara: "izquierda" }, { x: 2880, y: 330, largo: 180, cara: "derecha" }, { x: 3050, y: 250, largo: 130, cara: "izquierda", cima: true },
        { x: 4200, y: 400, largo: 620, cara: "izquierda", cima: true },
      ],
    },
    letreros: [{ x: 440, y: 810, letrero: "trepa" }, { x: 1260, y: 810, letrero: "techo" }, { x: 2545, y: 790, letrero: "pared" }, { x: 3160, y: 60, letrero: "vuelaMiel" }],
  },
};

// ——— B-5: mezclar colores ———
const F5 = 456;
const caja = (x: number, y: number, width: number, height: number): Rect => ({ x, y, width, height });
const escalon = (x: number, color: Color): FlorIsla => ({ x, y: F5, color, da: "escalon", caja: caja(x - 70, F5 - 150, 140, 24) });
const muelle = (x: number, color: Color): FlorIsla => ({ x, y: F5, color, da: "muelle", caja: caja(x - 52, F5 - 40, 104, 40) });
const seto = (x: number, color: Color): FlorIsla => ({ x, y: F5, color, da: "seto", caja: caja(x + 80, -300, 56, F5 + 300) });
const puente = (x: number, hasta: number, color: Color): FlorIsla => ({ x, y: F5, color, da: "puente", caja: caja(x + 50, 450, hasta - x - 40, 24) });
/** Cada flor de mezcla lleva encima su receta. La primera tiene los dos pólenes a mano; la segunda, uno en alto; la tercera pide hacer dos mezclas, y la primera abre el camino al polen de la segunda. */
export const mezclarColores: Base = {
  id: "B-5", world: 11, screen: 5, theme: "giant-valley", width: 6100, start: { x: 80, y: 380 }, goalX: 5780,
  beats: { development: 1500, twist: 2900, finale: 3900, twistKind: "combine" },
  platforms: [suelo(0, 2960, F5), repisa(2080, 190, 180), suelo(3860, 2240, F5), repisa(3960, 130, 200)],
  deadlyWater: [{ x: 2960, y: 448, width: 900, height: 128 }],
  enemies: [bicho("b5e1", "snail", 1550, 1480, 1640, F5), bicho("b5e2", "ant", 5500, 5420, 5620, F5)],
  items: [
    gota("b5a", 220, 390), gota("b5b", 430, 390), gota("b5c", 560, 390), gota("b5d", 1040, 390), ...fila("b5e", 1420, 390, 3, 90), gota("b5f", 1940, 250), gota("b5g", 2240, 130), gota("b5h", 2540, 390),
    ...fila("b5i", 3080, 390, 6, 130), gota("b5j", 4240, 250), gota("b5k", 4240, 150), pegatina(5, 4000, 65), gota("b5m", 4620, 390), ...fila("b5n", 5260, 390, 4, 90),
  ],
  rewardBlocks: [{ id: "b5r1", x: 1420, y: 330, reward: "apple" }, { id: "b5r2", x: 5320, y: 330, reward: "apple" }],
  checkpoints: [1380, 2760, 3900, 5240],
  isla: {
    id: "abeja", quesos: [],
    jardin: {
      panales: [],
      cuencos: [{ x: 700, y: F5 }, { x: 2420, y: F5 }, { x: 4480, y: F5 }],
      polenes: [
        { x: 400, y: F5, color: "azul" }, { x: 940, y: F5, color: "amarillo" },
        { x: 1700, y: F5, color: "azul" }, { x: 2170, y: 190, color: "amarillo" }, { x: 2640, y: F5, color: "rosa" },
        { x: 3990, y: F5, color: "rosa" }, { x: 4740, y: F5, color: "azul" }, { x: 4060, y: 130, color: "amarillo" },
      ],
      flores: [seto(1160, "verde"), escalon(1940, "azul"), puente(2880, 3860, "naranja"), muelle(4240, "morado"), seto(5040, "verde")],
    },
    letreros: [{ x: 330, y: 150, letrero: "dosColores" }, { x: 700, y: 200, letrero: "mezcla" }],
  },
};

// ——— B-6: el jardín de noche ———
const F6 = 1160;
const luz = (x: number, y: number, width = 150): Rect => ({ x, y, width, height: 24 });
/** Empieza en el centro: la flor de la izquierda pide dos luciérnagas, la de la derecha cuatro y la del centro, las seis. Sin bichos: está oscuro, pero no asusta. */
export const jardinDeNoche: Base = {
  id: "B-6", world: 11, screen: 6, theme: "giant-valley", width: 4300, height: F6 + 150, start: { x: 2060, y: F6 - 60 }, goalX: 2330, goalY: 400,
  beats: { development: 1300, twist: 2100, finale: 3000, twistKind: "shape" },
  platforms: [suelo(0, 4300, F6), repisa(480, 790, 260), repisa(1240, 660, 280), repisa(3720, 690, 260), repisa(2940, 560, 240), repisa(2050, 400, 480)],
  enemies: [],
  items: [
    pegatina(6, 110, F6 - 75), ...fila("b6a", 1700, F6 - 70, 2, 100), ...fila("b6b", 2450, F6 - 70, 2, 100), ...fila("b6c", 300, F6 - 70, 3, 100), gota("b6d", 1130, 960), gota("b6e", 930, 840), gota("b6f", 1120, 720), gota("b6g", 580, 720), gota("b6h", 1460, 590),
    gota("b6i", 3170, 960), gota("b6j", 3370, 840), gota("b6k", 3570, 720), gota("b6l", 3890, 620), gota("b6m", 3350, 590), gota("b6n", 3000, 490), ...fila("b6o", 3800, F6 - 70, 3, 100), gota("b6p", 1900, 950), gota("b6q", 2120, 820), gota("b6r", 1900, 690), gota("b6s", 2120, 560),
  ],
  rewardBlocks: [], checkpoints: [],
  isla: {
    id: "abeja", libre: true, quesos: [], jardin: { polenes: [], flores: [], panales: [] },
    extra: {
      tipo: "noche",
      luciernagas: [{ x: 1760, y: F6 - 80 }, { x: 2560, y: F6 - 80 }, { x: 540, y: 710 }, { x: 1340, y: 580 }, { x: 3850, y: 610 }, { x: 3060, y: 480 }],
      flores: [
        { x: 1400, y: F6, pide: 2, escalones: [luz(1060, 1030), luz(860, 910), luz(1050, 790)] },
        { x: 2860, y: F6, pide: 4, escalones: [luz(3090, 1030), luz(3290, 910), luz(3490, 800), luz(3270, 660)] },
        { x: 2240, y: F6, pide: 6, escalones: [luz(1830, 1030), luz(2050, 900), luz(1830, 770), luz(2050, 640), luz(1830, 510)] },
      ],
    },
    letreros: [{ x: 1900, y: 890, letrero: "luces" }, { x: 1400, y: 900, letrero: "flores" }],
  },
};
