import type { Progress } from "../progreso/progress.ts";
import type { Level } from "../comun/types.ts";
import { campaignLevels } from "../niveles/routes.ts";
import { detourCatalog } from "../niveles/detours.ts";
import type { DetourId } from "../comun/types.ts";
import { funciones } from "../comun/funciones.ts";
import { conTextos } from "../../textos/index.ts";
import type { Pictograma } from "../../textos/pictogramas.ts";

export const MAP_WIDTH = 3000;
export const MAP_HEIGHT = 2000;
export const mapLandscape = "./assets/worlds/noa-adventure-map-v2.webp";

export type WorldId = Level["world"];
export const worldArtwork = (world: WorldId) => world === 14
  ? "./assets/worlds/desert-background-v1.webp"
  : world === 15 ? "./assets/worlds/train-background-v1.webp"
    : world === 16 ? "./assets/worlds/music-background-v1.webp"
      : world === 17 ? "./assets/worlds/sky-kingdom-background-v1.webp" : world === 18 ? "./assets/worlds/taller-fondo-apaisado-v1.webp" : `./assets/worlds/world-${world}${world <= 5 ? "-hd-v1" : ""}.webp`;

/** Tres colores de acento del marco de la partida: base, oscuro (sombra) y claro (luz). */
export type AcentoMundo = { base: string; oscuro: string; claro: string };
type MundoDatos = { id: WorldId; catAsset: string; acento: AcentoMundo; x: number; y: number };
export type Mundo = MundoDatos & { name: string; shortName: string; description: string; cat: string };

/** Mundos tal como se declaran: sin textos. Nombre, descripción y gatito salen del catálogo (`mundos.<id>.nombre.rotulo`). */
const datosMundos: MundoDatos[] = [
  { id: 1, catAsset: "./assets/sprites/world-cat-1-v1.webp", acento: { base: "#68aa5c", oscuro: "#3f7a3a", claro: "#a6dc8f" }, x: 10, y: 76 },
  { id: 2, catAsset: "./assets/sprites/world-cat-2-v1.webp", acento: { base: "#7a6bd0", oscuro: "#4a3f8f", claro: "#c5bdf5" }, x: 30, y: 78 },
  { id: 3, catAsset: "./assets/sprites/world-cat-3-v1.webp", acento: { base: "#4f7fb8", oscuro: "#2d4f7c", claro: "#a9c8ea" }, x: 50, y: 81 },
  { id: 8, catAsset: "./assets/sprites/world-cat-8-v1.webp", acento: { base: "#3fb3c4", oscuro: "#1f7486", claro: "#a3e6ee" }, x: 60, y: 58 },
  { id: 4, catAsset: "./assets/sprites/world-cat-4-v1.webp", acento: { base: "#b9824a", oscuro: "#7a5028", claro: "#e6c08e" }, x: 70, y: 79 },
  { id: 5, catAsset: "./assets/sprites/world-cat-5-v1.webp", acento: { base: "#5aa6e0", oscuro: "#2f6fa3", claro: "#b8dcf5" }, x: 90, y: 79 },
  { id: 6, catAsset: "./assets/sprites/world-cat-6-v1.webp", acento: { base: "#8a6fa8", oscuro: "#57406f", claro: "#cdb9e2" }, x: 90, y: 52 },
  { id: 9, catAsset: "./assets/sprites/world-cat-9-v1.webp", acento: { base: "#8cbf3f", oscuro: "#577a22", claro: "#cfe69a" }, x: 71, y: 48 },
  { id: 10, catAsset: "./assets/sprites/world-cat-10-v1.webp", acento: { base: "#e8743b", oscuro: "#a23d22", claro: "#ffc27a" }, x: 50, y: 47 },
  { id: 11, catAsset: "./assets/sprites/world-cat-11-v1.webp", acento: { base: "#e07fae", oscuro: "#a3477a", claro: "#f8c6de" }, x: 29, y: 49 },
  { id: 12, catAsset: "./assets/sprites/world-cat-12-v1.webp", acento: { base: "#7cc7e8", oscuro: "#3f86b3", claro: "#d5f1fb" }, x: 10, y: 49 },
  { id: 13, catAsset: "./assets/sprites/world-cat-13-v1.webp", acento: { base: "#d94a4a", oscuro: "#8f2626", claro: "#f5a9a9" }, x: 11, y: 20 },
  { id: 14, catAsset: "./assets/sprites/world-cat-14-v1.webp", acento: { base: "#d9a64a", oscuro: "#96692a", claro: "#f3d9a0" }, x: 30, y: 20 },
  { id: 15, catAsset: "./assets/sprites/world-cat-15-v1.webp", acento: { base: "#c0603f", oscuro: "#7d3524", claro: "#eeb39a" }, x: 51, y: 20 },
  { id: 16, catAsset: "./assets/sprites/world-cat-16-v1.webp", acento: { base: "#c262c9", oscuro: "#80358a", claro: "#ecb8f0" }, x: 70, y: 21 },
  { id: 17, catAsset: "./assets/sprites/world-cat-17-v1.webp", acento: { base: "#6fa8f0", oscuro: "#3d6bb8", claro: "#c9e0ff" }, x: 89, y: 20 },
  { id: 18, catAsset: "./assets/sprites/world-cat-18-v1.webp", acento: { base: "#8a5cc0", oscuro: "#553386", claro: "#d3b8f2" }, x: 93, y: 37 },
  { id: 7, catAsset: "./assets/sprites/world-cat-7-v1.webp", acento: { base: "#b979dc", oscuro: "#7a4aa8", claro: "#efd6fb" }, x: 78, y: 93 },
];

/** Acento del marco de un mundo; las pantallas sin mundo propio usan el del prado. */
export const acentoMundo = (world: WorldId): AcentoMundo => (datosMundos.find((mundo) => mundo.id === world) ?? datosMundos[0]).acento;

/** Emblema del marco: el mismo distintivo que el mapa pone en el marcador del mundo. */
/** Distintivo del mundo en el marco caramelo y en el marcador del mapa: su número, o un pictograma para el reino de las
 * nubes (7) y la laguna (8), que no tienen número de campaña. */
export const emblemaMundo = (world: WorldId): string | { pictograma: Pictograma } => world === 7 ? { pictograma: "nube" } : world === 8 ? { pictograma: "agua" } : String(world);

/** Todos los mundos, también los apagados. */
export const todosLosMundos: Mundo[] = datosMundos.map((mundo) => conTextos(mundo, {
  name: `mundos.${mundo.id}.nombre.rotulo`, shortName: `mundos.${mundo.id}.nombre.rotulo`,
  description: `mundos.${mundo.id}.nombre.juntos`, cat: `mundos.${mundo.id}.gato.rotulo`,
}) as Mundo);
/** La torre del Taller va encima de la ilustración del mapa. `x` e `y`, el centro de abajo; `ancho`, en % del mapa. */
export const TORRE_DEL_MAPA = { src: "./assets/sprites/mapa-taller-v1.webp", x: 94, y: 36, ancho: 11 };
const encendido = (world: WorldId) => world !== 18 || funciones.taller;
export const worldCatalog = todosLosMundos.filter(({ id }) => encendido(id));

export type MapRoute = { from: WorldId; to: WorldId; path: string; branch?: "water" | "secret"; requiresCompletion?: string; detour?: DetourId };

// Geometría del lienzo 3000 × 2000. Los caminos se superponen al paisaje.
const todosLosCaminos: MapRoute[] = [
  { from: 1, to: 2, path: "M 300 1520 C 600 1520 600 1560 900 1560" },
  { from: 2, to: 3, path: "M 900 1560 C 1200 1560 1200 1620 1500 1620" },
  { from: 3, to: 4, path: "M 1500 1620 C 1800 1620 1800 1580 2100 1580" },
  { from: 4, to: 5, path: "M 2100 1580 C 2400 1580 2400 1580 2700 1580" },
  { from: 5, to: 6, path: "M 2700 1580 C 2560 1580 2560 1040 2700 1040" },
  { from: 6, to: 9, path: "M 2700 1040 C 2415 1040 2415 960 2130 960" },
  { from: 9, to: 10, path: "M 2130 960 C 1815 960 1815 940 1500 940" },
  { from: 10, to: 11, path: "M 1500 940 C 1185 940 1185 980 870 980" },
  { from: 11, to: 12, path: "M 870 980 C 585 980 585 980 300 980" },
  { from: 12, to: 13, path: "M 300 980 C 80 980 80 400 330 400" },
  { from: 13, to: 14, path: "M 330 400 C 615 400 615 400 900 400" },
  { from: 14, to: 15, path: "M 900 400 C 1215 400 1215 400 1530 400" },
  { from: 15, to: 16, path: "M 1530 400 C 1815 400 1815 420 2100 420" },
  { from: 16, to: 17, path: "M 2100 420 C 2385 420 2385 400 2670 400" },
  { from: 17, to: 18, path: "M 2670 400 C 2560 480 2520 740 2790 740" },
  { from: 3, to: 8, path: "M 1500 1620 C 1650 1620 1650 1160 1800 1160", branch: "water" },
  { from: 8, to: 4, path: "M 1800 1160 C 1950 1160 1950 1580 2100 1580", branch: "water", requiresCompletion: "A-3" },
  { from: 4, to: 7, path: "M 2100 1580 C 2220 1580 2220 1860 2340 1860", branch: "secret" },
];
export const mapRoutes = todosLosCaminos.filter(({ to }) => encendido(to));

export function worldAvailable(world: WorldId, progress: Progress): boolean {
  if (world === 7) return progress.secretUnlocked;
  if (world === 8) return progress.waterUnlocked;
  const firstIndex = campaignLevels.findIndex((level) => level.world === world);
  return firstIndex >= 0 && progress.unlocked >= firstIndex;
}

export function mapRouteState(route: MapRoute, progress: Progress): "hidden" | "available" | "open" {
  if (route.detour) return progress.detours?.[route.detour]?.completed && worldAvailable(route.from, progress) && worldAvailable(route.to, progress) ? "open" : "hidden";
  if (route.branch === "secret" && !progress.secretUnlocked) return "hidden";
  if (route.branch === "water" && route.from === 8 && !progress.waterUnlocked) return "hidden";
  if (route.requiresCompletion && !progress.levelStats[route.requiresCompletion]?.completed) return "available";
  if (worldAvailable(route.to, progress)) return "open";
  return worldAvailable(route.from, progress) ? "available" : "hidden";
}

export type MapJourneyStep = { route: MapRoute; reverse: boolean };
export const shortcutRoutes: MapRoute[] = detourCatalog.flatMap((detour) => detour.shortcut ? [{ ...detour.shortcut, detour: detour.id }] : []);

export function findMapJourney(from: WorldId, to: WorldId, progress: Progress): MapJourneyStep[] | null {
  if (from === to) return [];
  if (!worldAvailable(from, progress) || !worldAvailable(to, progress)) return null;
  const queue: Array<{ world: WorldId; steps: MapJourneyStep[] }> = [{ world: from, steps: [] }];
  const visited = new Set<WorldId>([from]);
  for (const entry of queue) {
    // Prefer unlocked shortcuts when several routes join the same worlds.
    for (const route of [...shortcutRoutes, ...mapRoutes]) {
      if (mapRouteState(route, progress) !== "open") continue;
      const reverse = route.to === entry.world;
      if (!reverse && route.from !== entry.world) continue;
      const next = reverse ? route.from : route.to;
      if (visited.has(next)) continue;
      const steps = [...entry.steps, { route, reverse }];
      if (next === to) return steps;
      visited.add(next);
      queue.push({ world: next, steps });
    }
  }
  return null;
}
