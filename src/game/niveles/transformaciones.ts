/**
 * Pantallas de la campaña con un tramo de transformación (mapa «Transformaciones en los mundos actuales»). Cada una
 * cambia solo su giro: lo de fuera del tramo, los objetos y el número de banderas quedan como en `levels.ts`, para que
 * el progreso y el índice de pantallas valgan igual. Las pone `nivelCompleto` con `funciones.transformaciones`.
 */
import type { Level, Platform, Rect, TramoTransformacion } from "../comun/types";

type Cambio = {
  /** De dónde a dónde se quita lo que había: repisas, enemigos, chorros y viento. El suelo y el agua, solo si traen otros. */
  tramo: readonly [desde: number, hasta: number];
  platforms: Platform[];
  /** Suelo y agua (o lava) que sustituyen a los que tocan el tramo. */
  suelo?: Platform[];
  agua?: Rect[];
  /** Objetos y cajas del tramo que cambian de sitio, por identificador. */
  objetos?: Record<string, { x: number; y: number }>;
  checkpoints: number[];
  transformacion: TramoTransformacion;
};

const paredCastillo = (x: number, y: number, width: number, height: number): Platform => ({ x, y, width, height, kind: "castle-wall" });

const suelo = (x: number, width: number, kind: Platform["kind"]): Platform => ({ x, y: 456, width, height: 120, kind });
const repisa = (x: number, y: number, width: number, kind: Platform["kind"]): Platform => ({ x, y, width, height: 24, kind });
const agua = (x: number, width: number): Rect => ({ x, y: 448, width, height: 128 });

const CAMBIOS: Record<string, Cambio> = {
  // Muro con dos agujeros: el de abajo lo cruza; al de arriba se entra volviendo atrás y esconde el botón de la puerta.
  // Sin perrito en el tramo, para pensar sin prisa, y con una bandera tras el arco, antes de los pinchos.
  "6-1": {
    tramo: [3040, 4075],
    platforms: [
      paredCastillo(3290, -200, 200, 384), paredCastillo(3290, 184, 34, 46), paredCastillo(3290, 230, 200, 180),
      { x: 3555, y: 345, width: 95, height: 24, kind: "castle-ledge" },
      paredCastillo(3710, -200, 60, 520),
      // La repisa en la que puede estar la maraca del encargo.
      { x: 3910, y: 350, width: 130, height: 24, kind: "castle-ledge" },
    ],
    objetos: { c1a5: { x: 3420, y: 188 } },
    checkpoints: [950, 2100, 3090, 3930],
    transformacion: {
      forma: "raton", desde: 3034,
      caldero: { x: 3205, y: 456 }, boton: { x: 3352, y: 230 },
      puerta: { x: 3722, y: 320, width: 36, height: 136 }, arco: { x: 3855, y: 456 },
      carteles: [{ x: 3390, y: 380 }, { x: 3455, y: 260 }],
    },
  },
  // Lago de lava demasiado ancho: desde lo alto, y desde la orilla, se encienden dos antorchas y cada una saca una piedra.
  "10-1": {
    tramo: [2960, 4160],
    suelo: [suelo(2640, 660, "volcano-ground"), suelo(3760, 400, "volcano-ground")],
    agua: [agua(3300, 460)],
    platforms: [repisa(3025, 350, 75, "volcano-ledge"), repisa(3120, 250, 120, "volcano-ledge"), repisa(3750, 250, 75, "volcano-ledge")],
    objetos: { v1a4: { x: 3530, y: 270 }, v1r2: { x: 2890, y: 300 } },
    checkpoints: [1000, 2000, 2985, 4085],
    transformacion: {
      forma: "dragona", desde: 2945,
      caldero: { x: 3180, y: 250 },
      antorchas: [
        { x: 3800, y: 415, pie: 456, piedra: repisa(3385, 430, 90, "volcano-ledge") },
        { x: 3785, y: 210, pie: 250, piedra: repisa(3585, 430, 90, "volcano-ledge") },
      ],
      arco: { x: 3960, y: 456 },
      carteles: [],
    },
  },
  // Estanque que solo se cruza planeando. El polen queda atrás y en alto; la flor, al otro lado, aparta las zarzas.
  "11-1": {
    tramo: [2745, 4160],
    suelo: [suelo(2740, 510, "garden-ground"), suelo(3870, 290, "garden-ground")],
    agua: [agua(3250, 620)],
    platforms: [repisa(2835, 245, 125, "garden-ledge"), repisa(2985, 350, 80, "garden-ledge")],
    objetos: { g1a5: { x: 3540, y: 250 }, g1r2: { x: 3890, y: 300 } },
    checkpoints: [1100, 2000, 2960, 4095],
    transformacion: {
      forma: "abeja", desde: 2742,
      caldero: { x: 3130, y: 456 },
      polen: { x: 2895, y: 190 }, flor: { x: 3925, y: 456 },
      puerta: { x: 3985, y: -200, width: 36, height: 656 }, arco: { x: 4065, y: 456 },
      carteles: [],
    },
  },
  // Túnel bajo y, detrás, un bloque de hielo: empujado, cae al agua y hace de escalón.
  "12-1": {
    tramo: [3271, 4270],
    suelo: [suelo(3270, 590, "ice-ground"), suelo(4280, 290, "ice-ground")],
    agua: [agua(3860, 420)],
    platforms: [
      ...[-206, 0, 206].map((y): Platform => ({ x: 3440, y, width: 200, height: 206, kind: "ice-wall" })),
      // La repisa en la que puede estar el gorro del encargo.
      repisa(3745, 330, 85, "ice-ledge"),
    ],
    objetos: { i1a4: { x: 3770, y: 270 }, i1a5: { x: 4040, y: 300 }, i1r2: { x: 2960, y: 300 } },
    checkpoints: [1150, 2700, 3285, 4405],
    transformacion: {
      forma: "pinguina", desde: 3262,
      caldero: { x: 3385, y: 456 },
      bloque: { x: 3715, y: 408, width: 80, height: 48, orilla: 3862, flota: { x: 4030, y: 436 } },
      arco: { x: 4355, y: 456 },
      carteles: [{ x: 3540, y: 382 }],
    },
  },
};

export const PANTALLAS_CON_TRANSFORMACION: readonly string[] = Object.keys(CAMBIOS);

/** La pantalla con su tramo cambiado, o la misma si no tiene. */
export function conTransformacion(level: Level): Level {
  const cambio = CAMBIOS[level.id];
  if (!cambio) return level;
  const [desde, hasta] = cambio.tramo;
  const fuera = ({ x }: { x: number }) => x < desde || x > hasta;
  const noToca = ({ x, width }: { x: number; width: number }) => x + width <= desde || x >= hasta;
  const esSuelo = (platform: Platform) => Boolean(platform.kind?.endsWith("ground"));
  const colocar = <T extends { id: string; x: number; y: number }>(cosas: T[]): T[] => cosas.map((cosa) => ({ ...cosa, ...cambio.objetos?.[cosa.id] }));
  return {
    ...level,
    platforms: [...level.platforms.filter((platform) => esSuelo(platform) ? !cambio.suelo || noToca(platform) : fuera(platform)), ...cambio.suelo ?? [], ...cambio.platforms],
    enemies: level.enemies.filter(fuera),
    ...(level.chainGuardians ? { chainGuardians: level.chainGuardians.filter(({ anchorX }) => fuera({ x: anchorX })) } : {}),
    ...(level.lavaJets ? { lavaJets: level.lavaJets.filter(fuera) } : {}),
    // Una ráfaga que entra en el tramo se corta donde empieza.
    ...(level.windZones ? { windZones: level.windZones.filter(fuera).map((zona) => zona.x < desde ? { ...zona, width: Math.min(zona.width, desde - zona.x) } : zona) } : {}),
    ...(cambio.agua ? { deadlyWater: [...(level.deadlyWater ?? []).filter(noToca), ...cambio.agua] } : {}),
    items: colocar(level.items),
    rewardBlocks: colocar(level.rewardBlocks),
    checkpoints: cambio.checkpoints,
    transformacion: cambio.transformacion,
  };
}
