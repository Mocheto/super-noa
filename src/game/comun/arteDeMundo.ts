import type { Level } from "./types";

/**
 * El arte propio de cada mundo, en una tabla: un mundo nuevo se añade aquí y no con más condiciones en `assets.ts`.
 * Lo que una pantalla usa por lo que tiene dentro (un cañón, un muelle, un perro con cadena…) sigue en `assets.ts`.
 */
type RecursoPropio = "waterTerrain" | "seaWall" | "waterEnemies" | "waterCat" | "castleEnemies" | "castle" | "dinosaurEnemies"
  | "dinosaurTerrain" | "dewTrampoline" | "boar" | "secret" | "adventurePrecipices";
/** Con qué nombre buscan los pintores el fondo: cada familia de mundos lo dibuja a su manera. */
type PapelDelFondo = "worldBackground" | "waterBackground" | "holidayBackground" | "adventureBackground";
type Laminas = { fondo: string; personajes?: string; terreno?: string };
export type ArteDeMundo = Laminas & { papelDelFondo: PapelDelFondo; losetas?: string; propios?: Partial<Record<RecursoPropio, string>> };

const atlas = (nombre: string) => `./assets/atlases/${nombre}.webp`;
const lamina = (nombre: string) => `./assets/sprites/${nombre}.webp`;
const fondo = (nombre: string) => `./assets/worlds/${nombre}.webp`;
const LOSETAS_COMUNES = atlas("platform-tiles-v1");
const PRECIPICIOS = { adventurePrecipices: atlas("adventure-precipices-v1") };

const ARTE: Record<Level["world"], ArteDeMundo> = {
  1: { papelDelFondo: "worldBackground", fondo: fondo("world-1-hd-v1"), losetas: atlas("world-1-tiles-v1") },
  2: { papelDelFondo: "worldBackground", fondo: fondo("world-2-hd-v1"), losetas: atlas("world-2-tiles-v1") },
  3: { papelDelFondo: "worldBackground", fondo: fondo("world-3-hd-v1"), losetas: atlas("world-3-tiles-v1") },
  4: { papelDelFondo: "worldBackground", fondo: fondo("world-4-hd-v1"), losetas: atlas("world-4-tiles-v1"), propios: { boar: lamina("enemy-boar-v2") } },
  5: { papelDelFondo: "worldBackground", fondo: fondo("world-5-hd-v1"), losetas: atlas("world-5-tiles-v1") },
  6: { papelDelFondo: "worldBackground", fondo: fondo("world-6"), losetas: atlas("castle-v1"), propios: { castle: atlas("castle-v1"), castleEnemies: atlas("castle-enemies-v1") } },
  7: { papelDelFondo: "worldBackground", fondo: fondo("world-7"), losetas: atlas("secret-sky-v1"), propios: { secret: atlas("secret-sky-v1") } },
  8: {
    papelDelFondo: "waterBackground", fondo: fondo("world-8"), losetas: atlas("water-terrain-v1"),
    propios: { waterTerrain: atlas("water-terrain-v1"), seaWall: lamina("sea-reef-wall-v2"), waterEnemies: atlas("water-enemies-v1"), waterCat: lamina("world-cat-8-v1") },
  },
  9: { papelDelFondo: "worldBackground", fondo: fondo("world-9"), losetas: atlas("dinosaur-island-v1"), propios: { dinosaurEnemies: atlas("dinosaur-enemies-v1"), dinosaurTerrain: atlas("dinosaur-island-v1") } },
  10: { papelDelFondo: "worldBackground", fondo: fondo("world-10"), losetas: LOSETAS_COMUNES, personajes: atlas("volcano-characters-v1"), terreno: atlas("volcano-terrain-v1") },
  11: {
    papelDelFondo: "worldBackground", fondo: fondo("world-11"), losetas: LOSETAS_COMUNES, personajes: atlas("giant-valley-characters-v1"), terreno: atlas("giant-valley-terrain-v1"),
    propios: { dewTrampoline: lamina("dew-trampoline-v1") },
  },
  12: { papelDelFondo: "worldBackground", fondo: fondo("world-12"), losetas: LOSETAS_COMUNES, personajes: atlas("ice-mountain-characters-v1"), terreno: atlas("ice-mountain-terrain-v1") },
  // Navidad cambia de láminas en cada pantalla (`ARTE_DE_TEMA`); las de la tabla son las del almacén de regalos.
  13: { papelDelFondo: "holidayBackground", fondo: fondo("gift-warehouse-background-v2"), losetas: LOSETAS_COMUNES, personajes: atlas("gift-warehouse-enemies-v2"), terreno: atlas("gift-warehouse-terrain-v1") },
  14: { papelDelFondo: "adventureBackground", fondo: fondo("desert-background-v1"), losetas: LOSETAS_COMUNES, personajes: atlas("desert-enemies-v2"), terreno: atlas("desert-terrain-v1"), propios: PRECIPICIOS },
  15: { papelDelFondo: "adventureBackground", fondo: fondo("train-background-v1"), losetas: LOSETAS_COMUNES, personajes: atlas("train-enemies-v2"), terreno: atlas("train-terrain-v1"), propios: PRECIPICIOS },
  16: { papelDelFondo: "adventureBackground", fondo: fondo("music-background-v1"), losetas: LOSETAS_COMUNES, personajes: atlas("music-characters-v1"), terreno: atlas("music-terrain-v1"), propios: PRECIPICIOS },
  17: { papelDelFondo: "adventureBackground", fondo: fondo("sky-kingdom-background-v1"), losetas: atlas("sky-kingdom-terrain-v1"), personajes: atlas("sky-kingdom-characters-v1"), terreno: atlas("sky-kingdom-terrain-v1") },
  // El Taller tiene su propio lienzo: de aquí solo sale el fondo que rellena los lados.
  18: { papelDelFondo: "adventureBackground", fondo: fondo("taller-fondo-apaisado-v1") },
};

/** Pantallas con láminas distintas de las de su mundo, por su decorado. */
const ARTE_DE_TEMA: Partial<Record<Level["theme"], Partial<Laminas>>> = {
  "crystal-cave": { fondo: fondo("crystal-cave-background-v1") },
  "haunted-castle": { fondo: fondo("castle-interior-background-v1") },
  "winter-snow": { fondo: fondo("winter-village-background-v1"), personajes: atlas("winter-village-enemies-v2"), terreno: atlas("winter-village-terrain-v1") },
  "toy-factory": { fondo: fondo("toy-factory-background-v2"), personajes: atlas("toy-factory-enemies-v2"), terreno: atlas("toy-factory-terrain-v1") },
};

/** Fondo propio de una isla; las demás usan el del mundo del que vienen. */
const FONDO_DE_ISLA: Partial<Record<NonNullable<Level["isla"]>["id"], string>> = { ratoncita: fondo("isla-despensa-fondo-v1") };

/** Mundos con losetas y pegatinas de la partida (todos menos el Taller). */
export const MUNDOS_CON_LOSETAS = (Object.keys(ARTE).map(Number) as Level["world"][]).filter((mundo) => ARTE[mundo].losetas);

export const arteDeMundo = (mundo: Level["world"]): ArteDeMundo => ARTE[mundo];

/** El arte de una pantalla: el de su mundo, con lo que cambien su decorado y su isla. */
export function arteDeNivel(level: Pick<Level, "world" | "theme" | "isla">): ArteDeMundo {
  const islaFondo = level.isla && FONDO_DE_ISLA[level.isla.id];
  return { ...ARTE[level.world], ...ARTE_DE_TEMA[level.theme], ...(islaFondo ? { fondo: islaFondo } : {}) };
}
