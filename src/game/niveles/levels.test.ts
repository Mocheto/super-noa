import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { webpSinPerdida } from "../comun/imagenTestUtils.ts";
import { levels } from "./levels.ts";
import { GRAVITY, JUMP_SPEED, SKY_BOUNCE_SPEED, SPRING_SPEED } from "../partida/gameplay.ts";
import { getStickerSprite, stickerCatalog } from "../progreso/stickers.ts";
import { bossCatalog } from "../duelos/bosses.ts";

const castle = levels.filter((level) => level.world === 6);

test("solo cinco repisas opcionales tienen tiendas con identificadores estables", () => {
  const shops = levels.filter((level) => level.secretShop);
  assert.deepEqual(shops.map((level) => [level.id, level.secretShop]), [
    ["1-3", { id: "shop-1-2", x: 2240, y: 200, width: 64, height: 80 }],
    ["3-2", { id: "shop-3-2", x: 1150, y: 230, width: 64, height: 80 }],
    ["6-3", { id: "shop-6-2", x: 1400, y: 195, width: 64, height: 80 }],
    ["10-1", { id: "shop-10-2", x: 1300, y: 230, width: 64, height: 80 }],
    ["12-1", { id: "shop-12-2", x: 1660, y: 230, width: 64, height: 80 }],
  ]);
  assert.equal(new Set(shops.map((level) => level.secretShop!.id)).size, 5);
  const overlap = (a: { x: number; y: number; width: number; height: number }, b: typeof a) =>
    a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  for (const level of shops) {
    const door = level.secretShop!;
    const surfaceY = door.y + door.height;
    const support = level.platforms.find((platform) => platform.y === surfaceY
      && platform.x <= door.x - 42 && platform.x + platform.width >= door.x + door.width + 42);
    assert.ok(support, `${level.id}: Noa necesita sitio para entrar y salir`);
    const floor = level.platforms.find((platform) => platform.y === 456 && platform.x <= support.x
      && platform.x + platform.width >= support.x + support.width);
    assert.ok(floor, `${level.id}: la repisa opcional no debe esconder un precipicio debajo`);
    assert.ok(floor.y - support.y <= (JUMP_SPEED ** 2 + (JUMP_SPEED * .94) ** 2) / (2 * GRAVITY),
      `${level.id}: la tienda debe alcanzarse con el doble salto`);
    assert.ok(door.height >= 58 && door.width >= 42);
    // En una exploración la meta (la puerta de los gatitos) está junto al inicio: se mide contra el ancho.
    const end = level.orientation === "explore" ? level.width : level.goalX;
    assert.ok(door.x > level.start.x + 150 && door.x + door.width < end - 900);
    assert.ok(door.x > level.start.x + 960, `${level.id}: no debe verse desde la cámara inicial`);
    assert.ok(door.x >= level.width * .2 && door.x + door.width < level.width * .5,
      `${level.id}: el desvío debe quedar más adentro de la primera mitad`);
    assert.ok(level.enemies.some((enemy) => enemy.x > door.x + door.width && enemy.x < door.x + 1000),
      `${level.id}: la tienda debe preceder un reto útil`);
    assert.ok(level.checkpoints.every((checkpoint) => Math.abs(checkpoint + 43 - (door.x + 32)) > 180));
    const clearance = { x: door.x - 42, y: door.y - 32, width: door.width + 84, height: door.height + 32 };
    for (const platform of level.platforms) {
      assert.ok(!overlap(clearance, platform), `${level.id}: techo o bloque sobre la puerta`);
    }
    for (const block of level.rewardBlocks) {
      assert.ok(!overlap(clearance, { ...block, width: 48, height: 48 }), `${level.id}: caja sobre la puerta`);
    }
    const hazards = [
      ...(level.spikePits ?? []), ...(level.deadlyWater ?? []), ...(level.windZones ?? []),
      ...(level.lavaJets ?? []).map((jet) => ({ x: jet.x, y: jet.baseY - jet.height, width: jet.width, height: jet.height })),
      ...(level.chainGuardians ?? []).map((guardian) => ({
        x: guardian.anchorX - guardian.leashLength - guardian.width / 2,
        y: guardian.groundY - guardian.height,
        width: guardian.leashLength * 2 + guardian.width, height: guardian.height,
      })),
      ...level.enemies.map((enemy) => ({
        x: enemy.minX, y: enemy.y, width: enemy.maxX - enemy.minX + enemy.width, height: enemy.height,
      })),
    ];
    for (const hazard of hazards) {
      const margin = { x: hazard.x - 32, y: hazard.y - 32, width: hazard.width + 64, height: hazard.height + 64 };
      assert.ok(!overlap(clearance, margin), `${level.id}: peligro demasiado cerca de la tienda`);
    }
    // Una tienda puede estar en la pantalla del jefe si queda lejos de él (la condición de goalX de arriba).
    assert.equal(level.route?.finale, undefined);
  }
});

test("todos los checkpoints reaparecen sobre una superficie que permite aterrizar", () => {
  const playerWidth = 42;
  const playerHeight = 58;
  let checkpointCount = 0;
  for (const level of levels) {
    for (const checkpoint of level.checkpoints) {
      checkpointCount += 1;
      const x = checkpoint + 22;
      let y = level.start.y;
      let velocity = 0;
      let landing: (typeof level.platforms)[number] | undefined;
      for (let tick = 0; tick < 180 && y <= 660 && !landing; tick += 1) {
        const previousBottom = y + playerHeight;
        velocity += GRAVITY / 60;
        y += velocity / 60;
        landing = level.platforms.find((platform) =>
          velocity >= 0 && x + playerWidth > platform.x && x < platform.x + platform.width &&
          previousBottom <= platform.y + 10 && y + playerHeight >= platform.y);
      }
      assert.ok(landing, `${level.id}: checkpoint ${checkpoint} reaparece por debajo del suelo`);
      assert.ok(landing.y < 660, `${level.id}: checkpoint ${checkpoint} cae fuera de la pantalla`);
      assert.ok(![...(level.spikePits ?? []), ...(level.deadlyWater ?? [])].some((hazard) =>
        x + playerWidth > hazard.x && x < hazard.x + hazard.width &&
        landing.y > hazard.y && landing.y - playerHeight < hazard.y + hazard.height),
      `${level.id}: checkpoint ${checkpoint} aterriza en un peligro`);
    }
  }
  assert.equal(checkpointCount, 172);
});

test("el mundo del agua se abre entre los dos bosques desde una poza segura", () => {
  const aquatic = levels.filter((level) => level.world === 8);
  assert.deepEqual(aquatic.map((level) => level.id), ["A-1", "A-2", "A-3"]);
  assert.equal(levels[levels.findIndex((level) => level.id === "3-3") + 1].id, "A-1");
  assert.equal(levels[levels.findIndex((level) => level.id === "A-3") + 1].id, "4-1");
  assert.equal(aquatic[2].boss, "shark-captain");
  assert.equal(levels.filter((level) => level.world !== 7 && level.world !== 8).length, 45);
  assert.equal(levels.find((level) => level.id === "2-3")?.waterEntrance, undefined);
  const forest = levels.find((level) => level.id === "3-3")!;
  const entrance = forest.waterEntrance!;
  assert.ok(entrance);
  assert.ok(!forest.platforms.some((platform) => platform.y >= 456 && platform.x < entrance.x + entrance.width && platform.x + platform.width > entrance.x));
  assert.ok(forest.platforms.some((platform) => platform.y === 456 && platform.x + platform.width === entrance.x));
  assert.ok(forest.platforms.some((platform) => platform.y === 456 && platform.x === entrance.x + entrance.width));
  for (const level of aquatic) {
    assert.ok(level.waterZones?.length);
    assert.ok(level.enemies.some((enemy) => enemy.kind === "fish"));
    assert.ok(level.enemies.some((enemy) => enemy.kind === "urchin"));
    assert.ok(level.items.some((item) => item.id === `sticker-a-${level.screen}`));
    for (const checkpoint of level.checkpoints) {
      assert.ok(level.platforms.some((platform) => platform.kind === "sea-ground" && platform.x <= checkpoint + 22 && platform.x + platform.width >= checkpoint + 64));
      assert.ok(!level.enemies.some((enemy) => enemy.kind === "urchin" && Math.abs(enemy.x - (checkpoint + 22)) < 80));
    }
  }
});

test("los diecisiete jefes del álbum tienen retrato y duelo", () => {
  const bosses = levels.filter((level) => level.boss);
  assert.equal(bosses.length, 17);
  assert.equal(new Set(bosses.map((level) => level.boss)).size, 17);
  for (const level of bosses) {
    assert.ok(level.boss);
    const boss = bossCatalog[level.boss];
    assert.ok(boss?.name);
    const portrait = readFileSync(new URL(`../../../public/${boss.assetAtlas?.slice(2) ?? `${boss.assetPrefix.slice(2)}-0.webp`}`, import.meta.url));
    assert.ok(webpSinPerdida(portrait).width > 0, `Falta el retrato de ${boss.name}`);
  }
});

test("los muelles grandes llegan más alto que el doble salto y tienen destinos", () => {
  const doubleJumpRise = (JUMP_SPEED ** 2 + (JUMP_SPEED * 0.94) ** 2) / (2 * GRAVITY);
  const springRise = SPRING_SPEED ** 2 / (2 * GRAVITY);
  assert.ok(springRise > doubleJumpRise + 100);
  for (const level of levels.filter((entry) => entry.world === 1)) {
    const springs = level.platforms.filter((platform) => platform.kind === "spring");
    assert.equal(springs.length, 2, `Faltan muelles en ${level.id}`);
    for (const spring of springs) {
      assert.equal(spring.height, 58);
      assert.ok(level.platforms.some((platform) =>
        platform.kind === "branch" && platform.y <= 95 &&
        platform.x < spring.x + spring.width && platform.x + platform.width > spring.x &&
        spring.y - platform.y < springRise), `Sin destino alto para el muelle de ${level.id}`);
    }
  }
  const muelle = webpSinPerdida(readFileSync(new URL("../../../public/assets/sprites/spring-large-v1.webp", import.meta.url)));
  assert.ok(muelle.alpha, "El muelle debe tener transparencia RGBA");
});

test("la plataforma secreta de los jabalíes exige el muelle", () => {
  const level = levels.find((entry) => entry.id === "4-3");
  assert.ok(level);
  const block = level.rewardBlocks.find((reward) => reward.reward === "secret-vine");
  assert.ok(block);
  const destination = level.platforms.find((platform) => platform.kind === "canopy" && platform.x <= block.x && platform.x + platform.width >= block.x + 48 && platform.y === 190);
  const spring = level.platforms.find((platform) => platform.kind === "spring" && platform.x < block.x && platform.x + platform.width > block.x);
  assert.ok(destination);
  assert.ok(spring);
  assert.equal(level.platforms.filter((platform) => platform.kind === "canopy" && platform.y >= 430).length, 0,
    "No deben quedar repisas decorativas pegadas al suelo junto al muelle");
  const doubleJumpRise = (JUMP_SPEED ** 2 + (JUMP_SPEED * 0.94) ** 2) / (2 * GRAVITY);
  const springRise = SPRING_SPEED ** 2 / (2 * GRAVITY);
  assert.ok(spring.y - destination.y < springRise);
  assert.ok(456 - destination.y > doubleJumpRise);
  for (const other of level.platforms.filter((platform) => platform !== destination && platform.kind !== "spring")) {
    const gap = Math.max(0, destination.x - (other.x + other.width), other.x - (destination.x + destination.width));
    const rise = other.y - destination.y;
    if (rise > doubleJumpRise) continue;
    // Tiempo máximo a esta altura con el segundo salto en cualquier momento del vuelo.
    let maxFlightTime = 0;
    for (let tick = 0; tick <= 760; tick += 1) {
      const doubleJumpAt = tick / 1000;
      const firstRise = JUMP_SPEED * doubleJumpAt - GRAVITY * doubleJumpAt ** 2 / 2;
      const remainingRise = rise - firstRise;
      const discriminant = (JUMP_SPEED * 0.94) ** 2 - 2 * GRAVITY * remainingRise;
      if (discriminant < 0) continue;
      const landingAtHeight = doubleJumpAt + (JUMP_SPEED * 0.94 + Math.sqrt(discriminant)) / GRAVITY;
      maxFlightTime = Math.max(maxFlightTime, landingAtHeight);
    }
    assert.ok(gap > 250 * maxFlightTime, `Otra plataforma alcanza la repisa secreta: x=${other.x}`);
  }
});

test("el castillo tiene tres pantallas, un jefe y una pegatina por pantalla", () => {
  assert.deepEqual(castle.map((level) => level.id), ["6-1", "6-2", "6-3"]);
  assert.equal(castle[2].boss, "vampire-count");
  for (const level of castle) {
    const sticker = level.items.find((item) => item.kind === "sticker");
    assert.equal(sticker?.id, `sticker-${level.id}`);
    assert.ok(stickerCatalog.some((entry) => entry.id === sticker?.id));
    // La sala-rompecabezas (6-2) no tiene enemigos: sus perritos son piezas de las salas.
    if (!level.puzzleRooms) assert.ok(level.enemies.some((enemy) => enemy.kind === "ghost"));
  }
});

test("la isla jurásica continúa tras el castillo y todos sus huecos son agua mortal", () => {
  const island = levels.filter((level) => level.world === 9);
  assert.deepEqual(island.map((level) => level.id), ["9-1", "9-2", "9-3"]);
  assert.equal(levels.find((level) => level.id === "6-3")?.route?.next, "9-1");
  assert.equal(island[2].route?.next, "10-1");
  assert.equal(island[2].boss, "triceratops-queen");
  for (const level of island) {
    assert.ok(level.enemies.some((enemy) => enemy.kind === "baby-t-rex"));
    assert.ok(level.enemies.some((enemy) => enemy.kind === "pterodactyl"));
    assert.equal(level.items.find((item) => item.kind === "sticker")?.id, `sticker-${level.id}`);
    const horizontal = (level.orientation ?? "horizontal") === "horizontal";
    const floors = level.platforms.filter((platform) => platform.kind === "dino-ground").sort((a, b) => a.x - b.x);
    const gaps = floors.slice(0, -1).map((floor, index) => [floor.x + floor.width, floors[index + 1].x] as const);
    if (horizontal) {
      assert.equal(level.deadlyWater?.length, gaps.length);
      gaps.forEach(([start, end], index) => {
        assert.equal(level.deadlyWater?.[index].x, start);
        assert.equal(level.deadlyWater?.[index].width, end - start);
      });
    }
    // Los saltadores se presentan ya en la pantalla 1; en las horizontales hay uno en cada hueco.
    if (level.waterJumpers) {
      if (horizontal) assert.equal(level.waterJumpers.length, gaps.length);
      for (const fish of level.waterJumpers) {
        assert.ok(fish.interval >= 2 && fish.interval <= 3);
        assert.ok(level.deadlyWater?.some((water) => fish.x >= water.x && fish.x + fish.width <= water.x + water.width), `${fish.id} debe saltar desde el agua`);
      }
    }
  }
});

test("los mundos recientes forman una aventura completa con mecánicas propias", () => {
  const expectations = [
    { world: 10, ids: ["10-1", "10-2", "10-3"], boss: "ruby-dragon", enemies: ["baby-dragon", "fire-salamander", "flying-dragon"], platforms: ["volcano-ground"] },
    { world: 11, ids: ["11-1", "11-2", "11-3"], boss: "queen-bee", enemies: ["ant", "snail", "bee"], platforms: ["garden-ground"] },
    { world: 12, ids: ["12-1", "12-2", "12-3"], boss: "polar-bear", enemies: ["penguin", "snow-fox", "snowy-owl"], platforms: ["ice-ground"] },
    { world: 13, ids: ["13-1", "13-2", "13-3"], boss: "santa-claus", enemies: ["toy-elf", "toy-robot", "toy-bird", "gift-box", "gift-gnome", "star-lantern"], platforms: ["snow-ground", "factory-ground", "warehouse-ground"] },
    { world: 14, ids: ["14-1", "14-2", "14-3"], boss: "siroco", enemies: ["desert-scarab", "fennec", "tumbleweed"], platforms: ["desert-ground"] },
    { world: 15, ids: ["15-1", "15-2", "15-3"], boss: "don-silbato", enemies: ["rolling-suitcase", "conductor-pigeon", "clockwork-mouse"], platforms: ["train-ground", "train-roof"] },
    { world: 16, ids: ["16-1", "16-2", "16-3"], boss: "maestra-armonia", enemies: ["walking-drum", "note-bird", "violin-mouse"], platforms: ["music-ground", "music-stage"] },
  ] as const;
  for (const expected of expectations) {
    const world = levels.filter((level) => level.world === expected.world);
    assert.deepEqual(world.map((level) => level.id), [...expected.ids]);
    assert.equal(world[2].boss, expected.boss);
    for (const level of world) {
      assert.equal(level.items.find((item) => item.kind === "sticker")?.id, `sticker-${level.id}`);
      assert.ok(level.platforms.some((platform) => expected.platforms.includes(platform.kind as never)));
      // Las pantallas con formato propio (salas, persecución, exploración, vertical) no siguen la plantilla horizontal.
      if (level.puzzleRooms || (level.orientation ?? "horizontal") !== "horizontal") continue;
      assert.ok(level.width >= 5600, `${level.id} debe ser más largo que los mundos iniciales`);
      assert.ok(level.deadlyWater?.length);
    }
    for (const kind of expected.enemies) assert.ok(world.some((level) => level.enemies.some((enemy) => enemy.kind === kind)));
  }
  for (const level of levels.filter((entry) => entry.world === 10)) assert.ok(level.lavaJets?.length, `${level.id} necesita chorros de lava`);
  for (const level of levels.filter((entry) => entry.world === 11)) assert.ok(level.platforms.some((platform) => platform.kind === "dew"), `${level.id} necesita gotas de rocío`);
  for (const level of levels.filter((entry) => entry.world === 12)) assert.ok(level.windZones?.length, `${level.id} necesita ráfagas de viento`);
  for (const level of levels.filter((entry) => entry.world === 16)) assert.ok(level.beatPlatforms?.length, `${level.id} necesita plataformas de compás`);
  assert.equal(levels.find((level) => level.id === "12-3")?.route?.next, "13-1");
  assert.equal(levels.find((level) => level.id === "13-3")?.route?.next, "14-1");
  assert.equal(levels.find((level) => level.id === "14-3")?.route?.next, "15-1");
  assert.equal(levels.find((level) => level.id === "15-3")?.route?.next, "16-1");
  assert.equal(levels.find((level) => level.id === "16-3")?.route?.next, "17-1");
  assert.equal(levels.find((level) => level.id === "17-3")?.route?.finale, true);
});

test("el Reino Celeste sube en vertical sin camino de regreso", () => {
  const sky = levels.filter((level) => level.world === 17);
  assert.deepEqual(sky.map((level) => level.id), ["17-1", "17-2", "17-3"]);
  assert.equal(sky[2].boss, "aurora-celeste");
  for (const level of sky) {
    assert.equal(level.orientation, "vertical");
    assert.ok((level.height ?? 0) >= 3500);
    assert.equal(level.width, 960);
    assert.ok(level.platforms.every((platform) => platform.kind === "sky-cloud" || platform.kind === "sky-bounce" || platform.kind === "sky-lift-station"));
    assert.ok(level.verticalCheckpoints?.length);
    assert.equal(level.skyLifts?.length, 1);
    const lift = level.skyLifts![0];
    assert.ok(lift.bottomY - lift.topY >= 400, `${level.id}: el ascensor debe ahorrar varios saltos`);
    assert.ok(lift.speed <= 100, `${level.id}: el ascensor debe subir despacio`);
    assert.ok(level.platforms.some((platform) => platform.kind === "sky-cloud" && platform.y === lift.bottomY
      && platform.x <= lift.lever.x && platform.x + platform.width >= lift.lever.x + lift.lever.width), `${level.id}: la palanca necesita una nube segura`);
    const corridor = { left: lift.x, right: lift.x + lift.width };
    assert.ok(level.platforms.some((platform) => platform.kind === "sky-lift-station" && platform.y === lift.topY
      && platform.x === corridor.right), `${level.id}: la salida debe conectar el ascensor con la ruta alta`);
    assert.ok(level.platforms.filter((platform) => platform.kind === "sky-cloud" && platform.y < lift.bottomY && platform.y > lift.topY)
      .every((platform) => platform.x >= corridor.right || platform.x + platform.width <= corridor.left), `${level.id}: la ruta de saltos no debe cruzar el hueco del ascensor`);
    assert.ok(level.platforms.some((platform) => platform.kind === "sky-cloud" && platform.y === lift.bottomY
      && platform.x - corridor.right >= 35 && platform.x - corridor.right <= 70), `${level.id}: subir al ascensor debe requerir elegir el desvío lateral`);
    assert.ok(level.enemies.every((enemy) => enemy.kind === "puffling"));
    assert.equal(level.items.find((item) => item.kind === "sticker")?.id, `sticker-${level.id}`);
  }
});

test("desierto, tren y música ya no repiten la misma plantilla de precipicios y plataformas", () => {
  const pitSignature = (id: string) => levels.find((level) => level.id === id)!.deadlyWater!.map((pit) => `${pit.x}:${pit.width}`).join("|");
  assert.ok(levels.find((level) => level.id === "15-1")!.platforms.some((platform) => platform.kind === "train-roof" && platform.width >= 500),
    "el andén necesita un trayecto largo sobre un vagón");
  assert.ok(levels.find((level) => level.id === "16-1")!.platforms.some((platform) => platform.kind === "music-ground" && platform.x === 0 && platform.width >= 1700),
    "el jardín musical empieza con un paseo sin huecos");
  assert.ok(levels.find((level) => level.id === "16-3")!.platforms.some((platform) => platform.kind === "music-ground" && platform.width >= 1500),
    "el teatro termina sobre un escenario continuo");
  assert.equal(new Set([pitSignature("14-1"), pitSignature("15-2"), pitSignature("16-1")]).size, 3);
});

test("cada nube normal del Reino Celeste se alcanza con doble salto y los bordes conectados", () => {
  const maxRise = (JUMP_SPEED ** 2 + (JUMP_SPEED * .94) ** 2) / (2 * GRAVITY);
  let maxFlightTime = 0;
  for (let tick = 0; tick <= 760; tick += 1) {
    const doubleJumpAt = tick / 1000;
    const firstRise = JUMP_SPEED * doubleJumpAt - GRAVITY * doubleJumpAt ** 2 / 2;
    const remainingRise = 145 - firstRise;
    const discriminant = (JUMP_SPEED * .94) ** 2 - 2 * GRAVITY * remainingRise;
    if (discriminant < 0) continue;
    maxFlightTime = Math.max(maxFlightTime, doubleJumpAt + (JUMP_SPEED * .94 + Math.sqrt(discriminant)) / GRAVITY);
  }
  const intervalGap = (left: (typeof levels)[number]["platforms"][number], right: typeof left) =>
    Math.max(0, right.x - (left.x + left.width), left.x - (right.x + right.width));
  for (const level of levels.filter((entry) => entry.world === 17)) {
    const route = level.platforms.filter((platform) => platform.kind === "sky-cloud").sort((a, b) => b.y - a.y);
    for (let index = 0; index < route.length - 1; index += 1) {
      const from = route[index], to = route[index + 1];
      const rise = from.y - to.y;
      const gap = Math.min(intervalGap(from, to), intervalGap(from, { ...to, x: to.x + level.width }), intervalGap(from, { ...to, x: to.x - level.width }));
      assert.ok(rise <= maxRise, `${level.id}: nube demasiado alta, ${rise}px`);
      assert.ok(gap <= 250 * maxFlightTime, `${level.id}: nube demasiado lejos, ${gap}px`);
      // Margen amplio para una niña de cinco años: el doble salto no tiene que ser perfecto.
      assert.ok(gap <= 80, `${level.id}: salto demasiado justo entre nubes, ${gap}px`);
    }
  }
});

test("los pajaritos del Reino Celeste vuelan junto a la ruta, no encima de ella", () => {
  for (const level of levels.filter((entry) => entry.world === 17)) {
    const clouds = level.platforms.filter((platform) => platform.kind === "sky-cloud");
    // Las nubes de cruce, pegadas a los bordes, no cuentan como ruta: los pájaros solo deben evitar su altura (comprobado abajo).
    const routeRight = Math.max(...clouds.filter((cloud) => cloud.y > 120 && cloud.y < (level.height ?? 0) - 100 && cloud.x > 0 && cloud.x + cloud.width < level.width).map((cloud) => cloud.x + cloud.width));
    for (const bird of level.enemies) {
      assert.ok(bird.maxX - bird.minX >= 200 && bird.minX >= routeRight - 60, `${level.id}: ${bird.id} invade la ruta de nubes`);
      assert.ok(bird.maxX + bird.width <= level.width - 30, `${level.id}: ${bird.id} se sale por el borde`);
      assert.ok(bird.speed <= 80, `${level.id}: ${bird.id} vuela demasiado deprisa`);
      assert.ok(clouds.every((cloud) => bird.y + bird.height < cloud.y - 40 || bird.y > cloud.y + cloud.height), `${level.id}: ${bird.id} vuela pegado a una nube`);
    }
  }
});

test("las nubes esponjosas son atajos opcionales de cuatro alturas", () => {
  const bounceRise = SKY_BOUNCE_SPEED ** 2 / (2 * GRAVITY);
  assert.ok(bounceRise > 145 * 4);
  for (const level of levels.filter((entry) => entry.world === 17)) {
    const bounces = level.platforms.filter((platform) => platform.kind === "sky-bounce");
    assert.ok(bounces.length >= 3, `${level.id}: faltan atajos esponjosos`);
    for (const cloud of bounces) {
      assert.equal(cloud.bounceSpeed, SKY_BOUNCE_SPEED);
      assert.ok((cloud.bounceDrift ?? 0) >= 300);
      assert.ok(level.platforms.some((platform) => platform.kind === "sky-cloud" && platform.y === cloud.y), "el atajo debe ser opcional junto a una ruta normal");
    }
  }
});

test("el valle usa monstruos gigantes y trampolines sin tapar los precipicios", () => {
  for (const level of levels.filter((entry) => entry.world === 11)) {
    const pits = level.deadlyWater ?? [];
    for (const enemy of level.enemies) {
      assert.ok(enemy.width >= 76 && enemy.height >= 64, `${level.id}: ${enemy.id} debe ser más grande que Noa`);
    }
    for (const platform of level.platforms.filter((entry) => entry.kind === "dew" || entry.kind === "garden-ledge")) {
      assert.ok(!pits.some((pit) => platform.x < pit.x + pit.width && platform.x + platform.width > pit.x), `${level.id}: ${platform.kind} en ${platform.x} no debe cubrir un precipicio`);
      if (platform.kind === "dew") {
        assert.equal(platform.y + platform.height, 456, `${level.id}: el trampolín debe descansar sobre el suelo`);
        assert.ok(level.platforms.some((ground) => ground.kind === "garden-ground" && ground.x <= platform.x && ground.x + ground.width >= platform.x + platform.width), `${level.id}: el trampolín debe estar completamente sobre terreno seguro`);
      }
    }
  }
});

test("las cajas de los mundos nuevos flotan sobre apoyos alcanzables", () => {
  const maxJumpRise = JUMP_SPEED ** 2 / (2 * GRAVITY);
  for (const level of levels.filter((entry) => entry.world >= 10)) {
    for (const block of level.rewardBlocks) {
      const support = level.platforms
        .filter((platform) => platform.kind !== "dew" && platform.x <= block.x && platform.x + platform.width >= block.x + 48 && platform.y > block.y + 48)
        .sort((a, b) => a.y - b.y)[0];
      assert.ok(support, `${level.id}: la caja ${block.id} no tiene apoyo debajo`);
      const distanceToHit = support.y - 58 - (block.y + 48);
      assert.ok(distanceToHit >= 35 && distanceToHit < maxJumpRise, `${level.id}: la caja ${block.id} debe flotar con espacio visible (${distanceToHit}px)`);
    }
  }
});

test("las cajas jurásicas sobre repisas tienen espacio para golpearlas desde abajo", () => {
  const maxJumpRise = JUMP_SPEED ** 2 / (2 * GRAVITY);
  for (const level of levels.filter((entry) => entry.world === 9 && entry.screen >= 2)) {
    for (const block of level.rewardBlocks) {
      const support = level.platforms
        .filter((platform) => platform.x <= block.x && platform.x + platform.width >= block.x + 48 && platform.y > block.y + 48)
        .sort((a, b) => a.y - b.y)[0];
      assert.ok(support, `${level.id}: la caja ${block.id} no tiene apoyo debajo`);
      const distanceToHit = support.y - 58 - (block.y + 48);
      assert.ok(distanceToHit >= 14 && distanceToHit < maxJumpRise,
        `${level.id}: la caja ${block.id} está demasiado cerca o lejos del apoyo (${distanceToHit}px)`);
    }
  }
});

test("el bloque de gato tras el segundo checkpoint del conde exige usar la repisa", () => {
  const level = levels.find((entry) => entry.id === "6-3");
  const block = level?.rewardBlocks.find((reward) => reward.id === "c3r2");
  assert.ok(block);
  assert.equal(block.y, 210);
  assert.ok(level?.platforms.some((platform) =>
    platform.kind === "castle-ledge" && platform.x <= block.x && platform.x + platform.width >= block.x + 48 && platform.y > block.y,
  ));
});

test("las cajas del castillo se golpean desde apoyos seguros, sin quedar pegadas a las repisas", () => {
  const maxJumpRise = JUMP_SPEED ** 2 / (2 * GRAVITY);
  for (const level of castle) {
    for (const block of level.rewardBlocks) {
      const support = level.platforms
        .filter((platform) => platform.x <= block.x && platform.x + platform.width >= block.x + 48 && platform.y > block.y + 48)
        .sort((a, b) => a.y - b.y)[0];
      assert.ok(support, `${level.id}: la caja ${block.id} no tiene apoyo debajo`);
      const distanceToHit = support.y - 58 - (block.y + 48);
      assert.ok(distanceToHit >= 14 && distanceToHit < maxJumpRise,
        `${level.id}: la caja ${block.id} está demasiado cerca o lejos del apoyo (${distanceToHit}px)`);
      if (block.id !== "c3r2") {
        assert.ok(!level.spikePits?.some((pit) => pit.x < block.x + 48 && pit.x + pit.width > block.x),
          `${level.id}: la caja ${block.id} queda sobre los pinchos`);
      }
    }
  }
});

test("cada hueco del castillo contiene pinchos y los puntos seguros tienen suelo", () => {
  for (const level of castle) {
    const floors = level.platforms.filter((platform) => platform.kind === "castle-ground").sort((a, b) => a.x - b.x);
    const gaps = floors.slice(0, -1).map((floor, index) => [floor.x + floor.width, floors[index + 1].x] as const);
    assert.equal(level.spikePits?.length, gaps.length);
    gaps.forEach(([start, end], index) => {
      assert.equal(level.spikePits?.[index].x, start);
      assert.equal(level.spikePits?.[index].width, end - start);
      assert.ok(end - start < 190, `Hueco demasiado ancho en ${level.id}`);
    });
    for (const x of [level.start.x, ...level.checkpoints, level.goalX]) {
      assert.ok(floors.some((floor) => x >= floor.x && x < floor.x + floor.width), `Sin suelo en ${level.id}, x=${x}`);
    }
  }
});

test("el reino secreto conserva sus identificadores y está después de la campaña", () => {
  const secret = levels.at(-1);
  assert.equal(secret?.id, "S-1");
  assert.equal(secret.world, 7);
  assert.deepEqual(stickerCatalog.filter((entry) => entry.world === 7).map((entry) => entry.id), ["sticker-s-1", "sticker-s-2", "sticker-s-3"]);
});

test("todas las insignias del juego tienen un sprite transparente y su celda correcta", () => {
  const ids = levels.flatMap((level) => level.items.filter((item) => item.kind === "sticker").map((item) => item.id));
  assert.equal(ids.length, 51);
  assert.deepEqual(new Set(ids), new Set(stickerCatalog.map((entry) => entry.id)));
  for (const sticker of stickerCatalog) {
    const sprite = getStickerSprite(sticker.id);
    assert.ok(sprite);
    assert.equal(sprite.column, Number(sticker.id.at(-1)) - 1);
    assert.equal(sprite.src, `./assets/stickers/world-${sticker.world}-v1.webp`);
    const webp = readFileSync(new URL(`../../../public/${sprite.src.slice(2)}`, import.meta.url));
    assert.equal(webp.toString("ascii", 0, 4), "RIFF");
    assert.equal(webp.toString("ascii", 8, 12), "WEBP");
    const format = webp.toString("ascii", 12, 16);
    assert.ok(format === "VP8X" || format === "VP8L", `Formato WebP no esperado: ${format}`);
    if (format === "VP8X") {
      assert.equal(webp.readUIntLE(24, 3) + 1, 2172);
      assert.equal(webp.readUIntLE(27, 3) + 1, 724);
      assert.ok((webp[20] & 0x10) !== 0, "El atlas debe declarar transparencia");
      assert.ok(webp.indexOf(Buffer.from("ALPH")) >= 0, "El atlas debe conservar la transparencia");
    } else {
      const losslessHeader = webp.readUInt32LE(21);
      assert.equal((losslessHeader & 0x3fff) + 1, 2172);
      assert.equal(((losslessHeader >>> 14) & 0x3fff) + 1, 724);
      assert.ok((losslessHeader & 0x10000000) !== 0, "El atlas debe conservar la transparencia");
    }
  }
});

test("los lobos dormilones se introducen con sueño largo y aviso antes de despertar", () => {
  const forest = levels.filter((level) => level.world === 3);
  assert.deepEqual(forest.map((level) => level.enemies.filter((enemy) => enemy.sleepCycle).length), [4, 6, 7]);
  for (const level of levels) {
    for (const enemy of level.enemies) {
      if (level.world !== 3 || enemy.kind !== "wolf") {
        assert.equal(enemy.sleepCycle, undefined, `${level.id}: solo los lobos de este bosque duermen`);
        continue;
      }
      const cycle = enemy.sleepCycle;
      assert.ok(cycle, `${level.id}: ${enemy.id} necesita su ciclo de sueño`);
      assert.ok(Object.values(cycle).every(Number.isFinite));
      assert.ok(cycle.interval >= 10 && cycle.interval <= 12);
      assert.ok(cycle.sleepDuration >= 6 && cycle.sleepDuration >= cycle.interval / 2);
      assert.ok(cycle.warningDuration >= 1.5);
      assert.ok(cycle.sleepDuration + cycle.warningDuration <= cycle.interval - 2);
      assert.ok(cycle.delay >= 0 && cycle.delay < cycle.sleepDuration, "El primer estado debe ser dormido");
      assert.ok(level.platforms.some((platform) =>
        platform.kind === "ground" && platform.x <= enemy.minX &&
        platform.x + platform.width >= enemy.maxX + enemy.width));
    }
  }
  const firstWolf = forest[0].enemies[0];
  assert.equal(firstWolf.sleepCycle?.delay, 0);
  assert.ok(firstWolf.sleepCycle!.sleepDuration > (firstWolf.x - forest[0].start.x) / 250 + 3,
    "El primer lobo debe dar tiempo para reconocer los ZZZ y pasar");
});

test("los puentes de flores son opcionales, avisan con tiempo y no sostienen checkpoints", () => {
  const valley = levels.filter((level) => level.world === 11);
  assert.deepEqual(valley.map((level) => level.bloomBridges?.length), [1, 3, 4]);
  for (const level of levels) {
    if (level.world !== 11) {
      assert.equal(level.bloomBridges, undefined);
      continue;
    }
    const bridges = level.bloomBridges ?? [];
    assert.equal(new Set(bridges.map((bridge) => bridge.id)).size, bridges.length);
    for (const bridge of bridges) {
      assert.ok(Object.entries(bridge).filter(([key]) => key !== "id").every(([, value]) => typeof value === "number" && Number.isFinite(value)));
      assert.ok(bridge.height > 0 && bridge.width > 0);
      assert.ok(bridge.interval >= 11 && bridge.interval <= 12);
      assert.ok(bridge.openDuration >= 7 && bridge.openDuration < bridge.interval);
      assert.ok(bridge.warningDuration >= 1.8 && bridge.warningDuration < bridge.openDuration);
      assert.ok(bridge.openDuration + bridge.warningDuration <= bridge.interval - 2);
      assert.ok(bridge.delay >= 0 && bridge.delay < bridge.openDuration);
      const pit = level.deadlyWater?.find((pit) =>
        bridge.x <= pit.x && bridge.x + bridge.width >= pit.x + pit.width);
      assert.ok(pit, `${level.id}: ${bridge.id} debe ayudar sobre un hueco existente`);
      assert.ok(bridge.y <= pit.y - 14, "Los pies deben quedar fuera del peligro");
      assert.ok(pit.x - bridge.x <= 20 && bridge.x + bridge.width - pit.x - pit.width <= 20,
        "La flor no debe sustituir los recorridos permanentes");
      const floors = level.platforms.filter((platform) => platform.kind === "garden-ground");
      assert.ok(floors.some((floor) => floor.x + floor.width === pit.x));
      assert.ok(floors.some((floor) => floor.x === pit.x + pit.width));

      let x = pit.x - 42;
      let y = 456 - 58;
      let velocity = -JUMP_SPEED;
      do {
        velocity += GRAVITY / 60;
        x += 250 / 60;
        y += velocity / 60;
      } while (y + 58 < 456);
      assert.ok(x + 42 > pit.x + pit.width, `${level.id}: el hueco debe poder saltarse con la flor cerrada`);
      assert.ok((pit.width / 2 + 42) / 250 < bridge.warningDuration,
        "El aviso debe permitir salir hacia una orilla segura");
      for (const checkpoint of level.checkpoints) {
        assert.ok(checkpoint + 64 <= bridge.x || checkpoint >= bridge.x + bridge.width,
          `${level.id}: el checkpoint ${checkpoint} no debe estar sobre pétalos temporales`);
      }
      for (const x of [level.start.x, level.goalX]) {
        assert.ok(x + 42 <= bridge.x || x >= bridge.x + bridge.width);
      }
    }
  }
});

test("las tres corrientes del reino secreto son ayudas locales con entrada y destino permanentes", () => {
  const secret = levels.find((level) => level.id === "S-1")!;
  const columns = secret.updrafts ?? [];
  assert.equal(columns.length, 3);
  assert.equal(new Set(columns.map((column) => column.id)).size, 3);
  assert.ok(columns.reduce((total, column) => total + column.width, 0) < secret.width / 10);
  for (const level of levels.filter((level) => level.id !== "S-1")) assert.equal(level.updrafts, undefined);
  for (const column of columns) {
    assert.ok(Object.entries(column).filter(([key]) => key !== "id").every(([, value]) => typeof value === "number" && Number.isFinite(value)));
    assert.ok(column.x > secret.start.x + 42 && column.x + column.width < secret.goalX);
    assert.ok(column.width >= 140 && column.width <= 180);
    assert.ok(column.y >= 60 && column.height > 0 && column.y + column.height <= 456);
    assert.ok(column.strength > GRAVITY && column.strength <= GRAVITY + 500);
    assert.ok(column.maxRiseSpeed >= 100 && column.maxRiseSpeed <= 145);
    assert.ok(secret.platforms.some((platform) =>
      platform.y === column.y + column.height && platform.x <= column.x &&
      platform.x + platform.width >= column.x + 42), `${column.id}: falta una entrada sobre una nube`);
    assert.ok(secret.platforms.some((platform) =>
      platform.y > column.y && platform.y < column.y + column.height - 80 &&
      platform.x < column.x + column.width && platform.x + platform.width > column.x),
    `${column.id}: falta una nube alta donde salir del aire`);
    for (const checkpoint of secret.checkpoints) {
      assert.ok(checkpoint + 64 <= column.x || checkpoint >= column.x + column.width);
    }
  }
  for (let index = 1; index < columns.length; index += 1) {
    assert.ok(columns[index].x - columns[index - 1].x - columns[index - 1].width >= 1000,
      "Las corrientes no deben enlazarse para saltarse el reino entero");
  }
});

test("cada mundo presente conserva una identidad jugable propia", () => {
  const worlds = new Set(levels.map((level) => level.world));
  assert.equal(worlds.size, 17);
  for (const world of worlds) {
    const screens = levels.filter((level) => level.world === world);
    const platforms = screens.flatMap((level) => level.platforms);
    const enemies = screens.flatMap((level) => level.enemies);
    switch (world) {
      case 1:
        assert.ok(platforms.some((platform) => platform.kind === "spring"));
        break;
      case 2:
        assert.ok(platforms.some((platform) => platform.kind === "cave-wall"));
        break;
      case 3:
        assert.ok(enemies.some((enemy) => enemy.kind === "wolf" && enemy.sleepCycle));
        assert.deepEqual(screens.filter((level) => level.enemies.some((enemy) => enemy.kind === "wolf" && enemy.sleepCycle)).map((level) => level.id),
          ["3-1", "3-2", "3-3"]);
        break;
      case 4:
        assert.ok(enemies.some((enemy) => enemy.kind === "boar"));
        assert.ok(platforms.some((platform) => platform.kind === "canopy"));
        break;
      case 5:
        assert.ok(screens.some((level) => level.cannons?.length));
        break;
      case 6:
        assert.ok(screens.some((level) => level.spikePits?.length));
        break;
      case 7:
        assert.deepEqual(screens.filter((level) => level.updrafts?.length).map((level) => level.id), ["S-1"]);
        break;
      case 8:
        assert.ok(screens.some((level) => level.waterZones?.length));
        break;
      case 9:
        assert.ok(screens.some((level) => level.waterJumpers?.length && level.deadlyWater?.length));
        break;
      case 10:
        assert.ok(screens.some((level) => level.lavaJets?.length));
        break;
      case 11:
        assert.deepEqual(screens.filter((level) => level.bloomBridges?.length).map((level) => level.id),
          ["11-1", "11-2", "11-3"]);
        break;
      case 12:
        assert.ok(screens.some((level) =>
          level.platforms.some((platform) => platform.kind === "ice-ground" || platform.kind === "ice-ledge" || platform.kind === "ice-wall") &&
          level.windZones?.length));
        break;
      case 13:
        assert.deepEqual(screens.map((level) => level.theme), ["winter-snow", "toy-factory", "gift-warehouse"]);
        assert.equal(screens.find((level) => level.boss)?.boss, "santa-claus");
        break;
      case 14:
        assert.ok(screens.every((level) => level.sandGeysers?.length));
        assert.equal(screens.find((level) => level.boss)?.boss, "siroco");
        break;
      case 15:
        assert.ok(platforms.some((platform) => platform.kind === "train-roof" && platform.beltSpeed));
        assert.ok(screens.some((level) => level.lavaJets?.length));
        assert.equal(screens.find((level) => level.boss)?.boss, "don-silbato");
        break;
      case 16:
        assert.ok(screens.every((level) => level.windZones?.length));
        assert.ok(screens.every((level) => level.beatPlatforms?.length));
        assert.ok(platforms.some((platform) => platform.kind === "music-stage"));
        assert.equal(screens.find((level) => level.boss)?.boss, "maestra-armonia");
        break;
      case 17:
        assert.ok(screens.every((level) => level.orientation === "vertical"));
        assert.ok(platforms.every((platform) => platform.kind === "sky-cloud" || platform.kind === "sky-bounce" || platform.kind === "sky-lift-station"));
        assert.ok(enemies.every((enemy) => enemy.kind === "puffling"));
        assert.equal(screens.find((level) => level.boss)?.boss, "aurora-celeste");
        break;
      default:
        assert.fail(`El mundo ${world} necesita una comprobación de identidad jugable`);
    }
  }
});

test("Papá Noel ofrece rutas escalonadas, cintas reversibles y regalos sobre suelo seguro", () => {
  const holiday = levels.filter((level) => level.world === 13);
  // Las reglas de suelo valen para las pantallas horizontales; la subida (13-2) tiene sus propias pruebas.
  for (const level of holiday.filter((l) => (l.orientation ?? "horizontal") === "horizontal")) {
    assert.ok(level.platforms.filter((p) => p.y < 400).length >= 17, level.id);
    for (const parcel of level.platforms.filter((p) => p.kind === "gift-spring")) {
      assert.ok(level.platforms.some((p) => p.y === 456 && p.x <= parcel.x && p.x + p.width >= parcel.x + parcel.width));
      assert.ok(level.platforms.some((p) => p.y < 300 && p.x > parcel.x && p.x - parcel.x < 400));
    }
    for (const belt of level.platforms.filter((p) => p.beltSpeed)) {
      assert.ok(Math.abs(belt.beltSpeed!) <= 100);
      assert.ok(belt.x > 200 && belt.x + belt.width < level.goalX);
    }
  }
  for (const level of holiday.slice(1)) {
    assert.ok(level.platforms.some((p) => (p.beltSpeed ?? 0) > 0));
    assert.ok(level.platforms.some((p) => (p.beltSpeed ?? 0) < 0));
  }
});


test("Navidad mantiene los precipicios abiertos y todos los apoyos dentro de suelo seguro", () => {
  for (const level of levels.filter((l) => l.world === 13 && (l.orientation ?? "horizontal") === "horizontal")) {
    const ground = level.platforms.filter((p) => p.y === 456);
    for (const ledge of level.platforms.filter((p) => p.y < 456)) {
      assert.ok(ground.some((p) => ledge.x >= p.x + 16 && ledge.x + ledge.width <= p.x + p.width - 16),
        `${level.id}: apoyo ${ledge.x} dentro de un tramo de suelo`);
      for (const pit of level.deadlyWater ?? []) {
        assert.ok(ledge.x + ledge.width <= pit.x || ledge.x >= pit.x + pit.width,
          `${level.id}: apoyo ${ledge.x} tapa un precipicio`);
      }
    }
    const ledges = level.platforms.filter((p) => p.y < 400);
    for (const p of ledges) for (const q of ledges) {
      if (p === q || p.x + p.width <= q.x || p.x >= q.x + q.width) continue;
      assert.ok(Math.abs(p.y - q.y) >= 152, `${level.id}: no hay pasillos bajos entre repisas ${p.x}/${q.x}`);
    }
  }
});

test("Noa cabe bajo cada caja navideña, incluso donde un apoyo solo la solapa parcialmente", () => {
  const maxRise = JUMP_SPEED ** 2 / (2 * GRAVITY);
  for (const level of levels.filter((l) => l.world === 13 && (l.orientation ?? "horizontal") === "horizontal")) {
    for (const box of level.rewardBlocks) {
      const supports = level.platforms.filter((p) => p.x < box.x + 48 && p.x + p.width > box.x && p.y > box.y);
      assert.ok(supports.length);
      for (const p of supports) {
        const clearance = p.y - box.y - 48;
        assert.ok(clearance >= 150, `${level.id}/${box.id}: ${clearance}px de espacio real`);
      }
      assert.ok(supports.some((p) => p.x + 20 <= box.x && p.x + p.width - 20 >= box.x + 48
        && p.y - box.y - 48 - 58 < maxRise), `${box.id}: se golpea con un salto desde un apoyo amplio`);
      assert.ok(box.y >= 30, `${box.id}: la caja permanece visible`);
    }
  }
});

test("la senda navideña tiene terreno y criaturas propios, sin suelo resbaladizo de hielo", () => {
  const snow = levels.find((l) => l.id === "13-1")!;
  assert.ok(snow.platforms.some((p) => p.kind === "snow-ground"));
  assert.ok(snow.platforms.every((p) => !p.kind?.startsWith("ice-")));
  assert.deepEqual([...new Set(snow.enemies.map((e) => e.kind))], ["snow-scout", "toy-reindeer", "winter-robin"]);
});
