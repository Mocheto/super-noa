import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { detourCatalog } from "../niveles/detours.ts";
import { mapBottomReserve, mapCenterAt, mapFrame, mapPointAt, mapPointIsVisible, mapZoomLimits } from "./mapCamera.ts";
import { levels } from "../niveles/levels.ts";
import { emptyProgress } from "../progreso/progress.ts";
import { acentoMundo, emblemaMundo, findMapJourney, MAP_HEIGHT, MAP_WIDTH, mapLandscape, mapRoutes, mapRouteState, shortcutRoutes, worldAvailable, worldCatalog } from "./worldMapData.ts";

test("el mapa representa los dieciocho mundos y todos sus caminos tienen destinos", () => {
  assert.equal(worldCatalog.length, 18);
  assert.equal(new Set(worldCatalog.map((world) => world.id)).size, 18);
  assert.ok(existsSync(new URL(`../../../public/${mapLandscape.slice(2)}`, import.meta.url)));
  for (const world of worldCatalog) {
    assert.ok(world.id === 18 || levels.some((level) => level.world === world.id));
    assert.ok(world.x > 0 && world.x < 100 && world.y > 0 && world.y < 100);
    assert.ok(existsSync(new URL(`../../../public/${world.catAsset.slice(2)}`, import.meta.url)), `Falta el gatito de ${world.name}`);
  }
  for (const route of mapRoutes) {
    assert.ok(worldCatalog.some((world) => world.id === route.from));
    assert.ok(worldCatalog.some((world) => world.id === route.to));
    if (route.requiresCompletion) assert.ok(levels.some((level) => level.id === route.requiresCompletion));
  }
});

test("los cinco mundos nuevos tienen gatitos propios en finales y postales", () => {
  const newWorlds = worldCatalog.filter((world) => world.id >= 13 && world.id <= 17);
  assert.equal(newWorlds.length, 5);
  assert.equal(new Set(newWorlds.map((world) => world.catAsset)).size, 5);
  for (const world of newWorlds) assert.equal(world.catAsset, `./assets/sprites/world-cat-${world.id}-v1.webp`);
});

test("los caminos se iluminan con el progreso sin adelantar la salida de la laguna", () => {
  const orchard = mapRoutes.find((route) => route.from === 1 && route.to === 2)!;
  const lagoonEntry = mapRoutes.find((route) => route.from === 3 && route.to === 8)!;
  const lagoonExit = mapRoutes.find((route) => route.from === 8 && route.to === 4)!;
  const secret = mapRoutes.find((route) => route.to === 7)!;
  assert.equal(mapRouteState(orchard, emptyProgress), "available");
  assert.equal(mapRouteState(lagoonEntry, emptyProgress), "hidden");
  assert.equal(mapRouteState(secret, emptyProgress), "hidden");

  const atWolves = { ...emptyProgress, unlocked: 6 };
  assert.equal(worldAvailable(3, atWolves), true);
  assert.equal(mapRouteState(orchard, atWolves), "open");
  assert.equal(mapRouteState(lagoonEntry, atWolves), "available");

  const inLagoon = { ...atWolves, waterUnlocked: true, unlocked: 9 };
  assert.equal(mapRouteState(lagoonEntry, inLagoon), "open");
  assert.equal(mapRouteState(lagoonExit, inLagoon), "available");
  const lagoonFinished = { ...inLagoon, levelStats: { "A-3": { completed: true, bestApples: 0 } } };
  assert.equal(mapRouteState(lagoonExit, lagoonFinished), "open");
  assert.equal(mapRouteState(secret, { ...lagoonFinished, secretUnlocked: true }), "open");
});

test("Noa recorre solo caminos abiertos y puede volver por ellos", () => {
  assert.deepEqual(findMapJourney(1, 1, emptyProgress), []);
  assert.equal(findMapJourney(1, 2, emptyProgress), null);
  const inCastle = { ...emptyProgress, unlocked: 17, waterUnlocked: true, secretUnlocked: true };
  const backwards = findMapJourney(6, 1, inCastle);
  assert.deepEqual(backwards?.map(({ route, reverse }) => [route.from, route.to, reverse]), [
    [5, 6, true], [4, 5, true], [3, 4, true], [2, 3, true], [1, 2, true],
  ]);
  assert.deepEqual(findMapJourney(6, 8, inCastle)?.map(({ route, reverse }) => reverse ? route.from : route.to), [5, 4, 3, 8]);
  assert.equal(findMapJourney(1, 7, { ...emptyProgress, unlocked: 17 }), null);
  assert.deepEqual(findMapJourney(9, 6, { ...emptyProgress, unlocked: 20 })?.map(({ route, reverse }) => [route.from, route.to, reverse]), [[6, 9, true]]);
  assert.deepEqual(findMapJourney(12, 9, { ...emptyProgress, unlocked: 29 })?.map(({ route, reverse }) => [route.from, route.to, reverse]), [[11, 12, true], [10, 11, true], [9, 10, true]]);
});

test("las rutas de la S y sus ramales coinciden con sus marcadores", () => {
  const worlds = new Map(worldCatalog.map((world) => [world.id, world]));
  const coordinates = ({ x, y }: { x: number; y: number }) => [x * MAP_WIDTH / 100, y * MAP_HEIGHT / 100];
  const check = (path: string, from: { x: number; y: number }, to: { x: number; y: number }) => {
    const points = path.match(/\d+/g)!.map(Number);
    assert.deepEqual(points.slice(0, 2), coordinates(from));
    assert.deepEqual(points.slice(-2), coordinates(to));
  };
  for (const route of [...mapRoutes, ...shortcutRoutes]) check(route.path, worlds.get(route.from)!, worlds.get(route.to)!);
  for (const detour of detourCatalog) check(detour.path, worlds.get(detour.world)!, detour);

  // El Taller cuelga del último mundo de la S, en su torre.
  const campaign = mapRoutes.filter((route) => !route.branch && route.to !== 18);
  const campaignIds = [campaign[0].from, ...campaign.map((route) => route.to)];
  const rows = [campaignIds.slice(0, 5), campaignIds.slice(5, 10), campaignIds.slice(10)];
  for (const [row, ids] of rows.entries()) {
    const positions = ids.map((id) => worlds.get(id)!);
    assert.equal(positions.length, 5);
    for (let index = 1; index < positions.length; index++) {
      assert.ok((positions[index].x - positions[index - 1].x) * (row === 1 ? -1 : 1) > 0);
    }
    const next = rows[row + 1];
    if (next) assert.ok(Math.min(...positions.map(({ y }) => y)) > Math.max(...next.map((id) => worlds.get(id)!.y)));
  }
});

test("la cámara encuadra el mapa entero, conserva un anclaje al ampliar y limita los bordes", () => {
  const viewport = { width: 360, height: 440 };
  const center = { x: 30, y: 78 };
  const fit = mapFrame(viewport, center, "all");
  assert.equal(fit.width, 360);
  assert.equal(fit.height, 240);
  assert.equal(fit.x, 0);
  assert.equal(fit.y, 88);
  const near = mapFrame(viewport, center, "near");
  assert.ok(mapPointIsVisible(viewport, near, center));
  const pivot = { x: 170, y: 210 };
  const anchor = mapPointAt(near, pivot);
  const zoomed = mapFrame(viewport, center, mapZoomLimits(viewport).max);
  const placed = mapFrame(viewport, mapCenterAt(viewport, zoomed, anchor, pivot), zoomed.width);
  const after = mapPointAt(placed, pivot);
  assert.ok(Math.abs(after.x - anchor.x) < 0.0001);
  assert.ok(Math.abs(after.y - anchor.y) < 0.0001);
  const edge = mapFrame(viewport, { x: 1000, y: -500 }, "near");
  assert.equal(edge.x, viewport.width - near.width);
  assert.equal(edge.y, 0);
});

test("la cámara deja subir el mapa sobre los botones de abajo para llegar al reino secreto y a la avioneta", () => {
  for (const viewport of [{ width: 1280, height: 720 }, { width: 844, height: 390 }]) {
    const secreto = worldCatalog.find((world) => world.id === 7)!;
    const frame = mapFrame(viewport, { x: secreto.x, y: 100 }, "near");
    const y = frame.y + frame.height * secreto.y / 100;
    assert.ok(y + 26 <= viewport.height - mapBottomReserve(viewport) + 26, `el reino secreto queda tapado en ${viewport.width}x${viewport.height}`);
    assert.ok(!mapPointIsVisible(viewport, mapFrame(viewport, { x: secreto.x, y: 50 }, "near"), secreto));
  }
});

test("los botones de abajo no tapan el reino secreto cuando el mapa cabe en la ventana ni con el mapa entero a la vista", () => {
  const secreto = worldCatalog.find((world) => world.id === 7)!;
  const abajo = (viewport: { width: number; height: number }, zoom: "near" | "all") => {
    const frame = mapFrame(viewport, zoom === "near" ? secreto : { x: 50, y: 50 }, zoom);
    return frame.y + frame.height * secreto.y / 100 + (zoom === "near" ? 26 : 13);
  };
  // 1608 × 1140: el mapa de cerca mide 1133 de alto, un poco menos que la ventana.
  for (const viewport of [{ width: 1608, height: 1140 }, { width: 800, height: 1280 }, { width: 1920, height: 1000 }, { width: 740, height: 340 }]) {
    for (const zoom of ["near", "all"] as const) {
      assert.ok(abajo(viewport, zoom) <= viewport.height - mapBottomReserve(viewport), `${zoom} en ${viewport.width}x${viewport.height}`);
    }
  }
});

const luminancia = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contraste = (a: string, b: string) => { const [x, y] = [luminancia(a), luminancia(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

test("cada mundo declara los tres colores de acento de su marco y se distinguen del contorno ciruela", () => {
  for (const world of worldCatalog) {
    const { base, oscuro, claro } = acentoMundo(world.id);
    for (const color of [base, oscuro, claro]) assert.match(color, /^#[0-9a-f]{6}$/, `Color de acento no válido en ${world.name}`);
    assert.ok(luminancia(oscuro) < luminancia(base) && luminancia(base) < luminancia(claro), `En ${world.name} el acento oscuro, base y claro deben ir de más oscuro a más claro`);
    assert.ok(contraste(base, "#3d1430") >= 3, `El acento de ${world.name} se confunde con el contorno ciruela`);
    assert.ok(contraste(claro, "#3d1430") >= 7, `El acento claro de ${world.name} no destaca sobre el ciruela`);
  }
});

test("el emblema del marco es el mismo distintivo que el marcador del mapa", () => {
  assert.deepEqual(emblemaMundo(7), { pictograma: "nube" });
  assert.deepEqual(emblemaMundo(8), { pictograma: "agua" });
  assert.equal(emblemaMundo(12), "12");
});
