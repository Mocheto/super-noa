import assert from "node:assert/strict";
import test from "node:test";
import { statSync } from "node:fs";
import { mountEngine } from "./engineTestHarness.ts";
import type { Level } from "../comun/types";

const level = (overrides: Partial<Level> = {}): Level => ({
  id: "motor-test", world: 1, screen: 2, title: "Prueba", subtitle: "", theme: "orchard-day",
  width: 2000, start: { x: 450, y: 398 }, goalX: 500,
  platforms: [{ x: 0, y: 456, width: 2000, height: 84, kind: "ground" }],
  items: [
    { id: "apple", kind: "apple", x: 499, y: 398 },
    { id: "sticker", kind: "sticker", x: 499, y: 398 },
    { id: "cat", kind: "cat", x: 499, y: 398 },
  ],
  enemies: [], rewardBlocks: [], checkpoints: [455], ...overrides,
});

for (const boss of [undefined, "bramble-king"] as const) {
  test(`recogida y meta en el mismo paso comunican estado atómico ${boss ?? "normal"}`, () => {
    const engine = mountEngine(level({ boss }));
    try {
      engine.tick(1000);
      engine.tick(1017);
      assert.equal(engine.snapshots.at(-1)!.apples, 0);
      engine.input.right = true;
      engine.tick(1034);
      engine.tick(1051);
      const final = engine.snapshots.at(-1)!;
      assert.equal(final.apples, 1);
      assert.deepEqual(Array.from(final.stickers), ["sticker"]);
      assert.equal(final.power, "cat");
      assert.equal(final.checkpoint, 1);
      assert.equal(final.paused, false);
      engine.setRunning(false);
      assert.equal(engine.pending.size, 0, "la transición también detiene sus frames");
      assert.equal(engine.completed.length + engine.bosses.length, 0);
      engine.setRunning(true);
      engine.tick(20_000);
      assert.equal(engine.completed.length + engine.bosses.length, 0, "no recupera tiempo de pausa");
      for (let now = 20_100; now <= 22_000; now += 100) engine.tick(now);
      assert.equal((boss ? engine.bosses : engine.completed).length, 1);
      assert.equal((boss ? engine.bosses : engine.completed)[0], final, "el callback recibe el snapshot emitido, no estado React");
      assert.equal(engine.snapshots.filter((snapshot) => snapshot.apples === 1).length, 1);
    } finally {
      engine.unmount();
    }
  });
}

test("salida acuática recoge y comunica objetos del mismo paso antes de pausar", () => {
  const engine = mountEngine(level({ goalX: 1800, waterEntrance: { x: 499, y: 398, width: 100, height: 58 } }));
  try {
    engine.tick(1000);
    engine.tick(1017);
    engine.input.right = true;
    engine.tick(1034);
    engine.tick(1051);
    assert.equal(engine.snapshots.at(-1)!.apples, 1);
    engine.setRunning(false);
    assert.equal(engine.events.includes("water"), false);
    engine.setRunning(true);
    engine.tick(10_000);
    // La salida dura lo que el círculo de la transición: 1,2 s de simulación.
    for (let now = 10_100; now <= 11_100; now += 100) engine.tick(now);
    assert.equal(engine.events.includes("water"), false);
    engine.tick(11_200);
    engine.tick(11_300);
    assert.equal(engine.events.filter((event) => event === "water").length, 1);
  } finally {
    engine.unmount();
  }
});

test("desmontar cancela una finalización pendiente", () => {
  const engine = mountEngine(level({ goalX: 450 }));
  engine.tick(1000);
  engine.tick(1017);
  engine.unmount();
  assert.equal(engine.pending.size, 0);
  assert.equal(engine.completed.length, 0);
});

test("el canvas recupera foco sin desplazar solo al iniciar y reanudar", () => {
  const engine = mountEngine(level());
  try {
    assert.equal(engine.focusCalls.length, 1);
    assert.equal(engine.focusCalls[0].preventScroll, true);
    engine.tick(1000);
    engine.tick(1017);
    engine.setRunning(true);
    assert.equal(engine.focusCalls.length, 1, "no roba foco en cada render ni frame");
    engine.setRunning(false);
    assert.equal(engine.focusCalls.length, 1, "no roba foco a modales durante la pausa");
    engine.setRunning(true);
    assert.equal(engine.focusCalls.length, 2);
    assert.equal(engine.focusCalls[1].preventScroll, true);
  } finally {
    engine.unmount();
  }
});

test("la enredadera emite snapshot final y su transición espera al reanudar", () => {
  const engine = mountEngine(level({
    start: { x: 100, y: 348 }, goalX: 1800, checkpoints: [], items: [],
    platforms: [{ x: 0, y: 406, width: 2000, height: 134, kind: "ground" }],
    rewardBlocks: [{ id: "vine", x: 100, y: 300, reward: "secret-vine" }],
  }));
  try {
    engine.tick(1000);
    engine.tick(1017);
    engine.input.jump = true;
    engine.input.jumpQueued = true;
    engine.tick(1034);
    engine.input.jump = false;
    let now = 1034;
    while (engine.events.filter((event) => event === "checkpoint").length === 0 && now < 3000) {
      now += 17;
      engine.tick(now);
    }
    assert.ok(now < 3000, "se golpea el bloque y se toca la enredadera real");
    assert.equal(engine.events.at(-1), "snapshot");
    const count = engine.snapshots.length;
    engine.setRunning(false);
    assert.equal(engine.events.includes("secret"), false);
    engine.setRunning(true);
    now += 10_000;
    engine.tick(now);
    assert.equal(engine.events.includes("secret"), false);
    for (let tick = 0; tick < 11; tick += 1) { now += 100; engine.tick(now); }
    assert.equal(engine.events.includes("secret"), false, "la salida dura 1,2 s");
    for (let tick = 0; tick < 2; tick += 1) { now += 100; engine.tick(now); }
    assert.equal(engine.events.filter((event) => event === "secret").length, 1);
    assert.equal(engine.snapshots.length, count);
  } finally {
    engine.unmount();
  }
});

test("el primer frame difiere poses y gráficos no utilizados y reduce la descarga inicial", () => {
  const engine = mountEngine(level({ checkpoints: [1500] }));
  try {
    assert.equal(engine.requested.length, 0, "montar no descarga todas las poses ni todo el catálogo");
    engine.tick(1000);
    assert.ok(engine.requested.some((src) => src.endsWith("noa-jump-v2.webp")));
    assert.ok(!engine.requested.some((src) => /noa-cat|gold-armor|yarn-ball|world-8|checkpoint/.test(src)));
    const bytes = engine.requested.reduce((sum, src) => sum + statSync(new URL(`../../../public/${src.slice(2)}`, import.meta.url)).size, 0);
    assert.ok(bytes < 16_084_617 / 2, `descarga inicial ${bytes} debe reducir más del 50% frente a 16.084.617 bytes`);
  } finally {
    engine.unmount();
  }
});

test("en vertical, caer antes del primer punto seguro cuesta una sola vida: la cámara baja a donde reaparece Noa", async () => {
  const { levels } = await import("../niveles/levels.ts");
  const engine = mountEngine(levels.find((candidate) => candidate.id === "13-2")!);
  try {
    let now = 1000;
    engine.tick(now);
    // El guion «avanza» de la huella: en 13-2 sube hasta y≈2040 y cae antes del punto seguro de y=1880.
    for (let tic = 0; tic < 200 && !engine.events.includes("life"); tic++) {
      engine.input.right = true;
      const paso = tic % 14;
      if (paso === 0 || paso === 4) engine.input.jumpQueued = true;
      engine.input.jump = paso < 6;
      engine.tick(now += 50);
    }
    assert.equal(engine.events.filter((event) => event === "life").length, 1);
    engine.input.right = false;
    engine.input.jump = false;
    for (let tic = 0; tic < 40; tic++) engine.tick(now += 50);
    assert.equal(engine.events.filter((event) => event === "life").length, 1, "reaparecer bajo la vista no debe volver a contar como caída");
    // En vertical el lienzo ya está trasladado por la cámara: el rectángulo dibujado está en coordenadas del mundo.
    assert.equal(engine.playerRect!.y, 2482, "Noa sigue de pie en el suelo de la salida");
  } finally {
    engine.unmount();
  }
});
