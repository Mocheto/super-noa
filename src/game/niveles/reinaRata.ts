import type { Level, Platform, Rect } from "../comun/types";

/** BOCETO (#785): el guardián de la isla de la ratoncita. Una sola pantalla: dos escaleras de cucharas, el queso gigante y el pasillo del erizo. */
const L = 48;
const quesos: Rect[] = [], galletas: Platform[] = [], escondites: number[] = [];
// Q queso, E escondite, G galleta. Cada fila empieza en x 144; la última es el suelo del pasillo.
const filas: [number, string][] = [
  [72, "QQQQQQQEQQQQQQ"],
  [120, "QQEQQQQQQQEQQQ"],
  [168, "QQQQQGGQQQQQQQ"],
  [216, "QQQQQQQQQQQEQQ"],
  [264, "QEQQQQQEQQQQQQ"],
  [456, "GQEGGGQEGGGEQG"],
];
for (const [y, fila] of filas) [...fila].forEach((letra, c) => {
  const celda = { x: 144 + c * L, y, width: L, height: L };
  if (letra === "G") { galletas.push({ ...celda, kind: "castle-wall" }); return; }
  if (letra === "E") escondites.push(quesos.length);
  quesos.push(celda);
});
const cuchara = (x: number, y: number): Platform => ({ x, y, width: 92, height: 20, kind: "castle-ledge" });
const escalera = (a: number, b: number) => [cuchara(a, 360), cuchara(b, 264), cuchara(a, 168), cuchara(b, 72)];

export const reinaRata: Level = {
  id: "R-4", world: 6, screen: 4, title: "La Rata Reina", subtitle: "", theme: "haunted-castle", width: 960, start: { x: 60, y: 400 }, goalX: 9000,
  beats: { development: 300, twist: 500, finale: 700, twistKind: "shape" },
  platforms: [
    { x: 0, y: 504, width: 960, height: 72, kind: "castle-ground" }, { x: 0, y: 456, width: 144, height: 48, kind: "castle-wall" }, { x: 816, y: 456, width: 144, height: 48, kind: "castle-wall" },
    ...galletas, ...escalera(0, 52), ...escalera(868, 816),
  ],
  enemies: [{ id: "erizo", kind: "ant", x: 690, y: 356, width: 110, height: 100, minX: 150, maxX: 810, speed: 125 }],
  items: [], rewardBlocks: [], checkpoints: [],
  isla: { quesos, letreros: [], escondites },
};
