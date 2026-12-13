import assert from "node:assert/strict";
import { test } from "node:test";
import { animalNuevo } from "./casaBosque.ts";
import {
  alumbrar, apuntarAnimalito, celebrar, DURA_ESCENA, elegirEscena, esconder, escenasPosibles, esperaDeEscena, fiestaPendiente, hallazgosDeLaNoche,
  huellasHacia, libresParaEscena, LUZ_PARA_SALIR_MS, pasoDeEscena, quienCopia, sabeTruco, SITIOS_ESCONDITE, trayectoriaUlu, trucoDe,
} from "./casaBosqueMejoras.ts";
import { normalizeBosque, type BosqueProgress, type IdAnimalBosque } from "./casaProgreso.ts";

const hoy = new Date(2026, 5, 1, 12);
const con = (ids: IdAnimalBosque[], corazones = 0): BosqueProgress =>
  ({ animales: Object.fromEntries(ids.map((id) => [id, { ...animalNuevo(hoy), corazones }])) });
const fijo = (...valores: number[]) => { let i = 0; return () => valores[i++ % valores.length]; };

test("cada especie tiene su truco y se aprende con dos corazones", () => {
  assert.deepEqual((["nube", "chispa", "ulu"] as const).map(trucoDe), ["pata", "voltereta", "loca"]);
  assert.equal(sabeTruco(con(["nube"], 1).animales!.nube), false);
  assert.equal(sabeTruco(con(["nube"], 2).animales!.nube), true);
});

test("la pareja copia una de cada tres veces, si también lo sabe", () => {
  const bosque = con(["nube", "carbon", "chispa"], 2);
  assert.equal(quienCopia(bosque, "nube", ["nube", "carbon", "chispa"], 0.2), "carbon");
  assert.equal(quienCopia(bosque, "nube", ["nube", "carbon"], 0.5), null);
  assert.equal(quienCopia(bosque, "chispa", ["chispa", "nube"], 0), null);
});

test("la fiesta del mejor amigo se celebra una vez", () => {
  const bosque = con(["nube", "carbon"], 5);
  assert.equal(fiestaPendiente(bosque), "nube");
  const despues = celebrar(bosque, "nube");
  assert.equal(fiestaPendiente(despues), "carbon");
  assert.equal(celebrar(despues, "nube"), despues);
});

test("quien pide algo no entra en las escenas y Ulu tampoco", () => {
  const bosque = con(["nube", "carbon", "ulu"]);
  bosque.animales!.carbon!.necesidades.comer = 1;
  assert.deepEqual(libresParaEscena(bosque), ["nube"]);
});

test("las escenas dependen de quién hay y del tiempo", () => {
  const tipos = (ids: IdAnimalBosque[], malTiempo = false) => escenasPosibles(ids, malTiempo, fijo(0.9)).map((e) => e.tipo);
  assert.deepEqual(tipos(["nube", "carbon"]), ["pillapilla", "coro", "siesta"]);
  assert.ok(tipos(["nube", "carbon", "chispa", "mandarina"]).includes("mariposa"));
  assert.ok(!tipos(["chispa", "mandarina"], true).includes("mariposa"));
  assert.equal(elegirEscena([], false, fijo(0)), null);
  assert.ok(!tipos(["nube", "chispa"]).includes("pillapilla"));
  assert.ok(esperaDeEscena(0) === 20_000 && esperaDeEscena(1) === 40_000);
});

test("en las escenas nadie se sale del claro y con mal tiempo se alejan menos", () => {
  const desde = [{ x: 560, y: 510 }, { x: 730, y: 520 }];
  for (const tipo of Object.keys(DURA_ESCENA) as (keyof typeof DURA_ESCENA)[]) {
    const quienes: IdAnimalBosque[] = tipo === "mariposa" ? ["chispa"] : ["nube", "carbon"];
    for (let p = 0; p <= 1; p += 0.05) {
      for (let i = 0; i < quienes.length; i++) {
        const paso = pasoDeEscena({ tipo, quienes }, desde, i, p, false);
        assert.ok(paso.x >= 330 && paso.x <= 950 && paso.y >= 500 && paso.y <= 540, `${tipo} ${p}`);
      }
    }
  }
  const lejos = (mal: boolean) => Math.abs(pasoDeEscena({ tipo: "mariposa", quienes: ["chispa"] }, desde, 0, 0.22, mal).x - 220);
  assert.ok(lejos(true) < lejos(false));
  const siesta = [0, 1].map((i) => pasoDeEscena({ tipo: "siesta", quienes: ["nube", "carbon"] }, desde, i, 0.9, false));
  assert.deepEqual(siesta.map((s) => s.pose), ["dormir", "dormir"]);
  assert.ok(Math.abs(siesta[0].x - siesta[1].x) < 100);
});

test("se esconde un zorrito y, antes de que lleguen, un lobito; no repite sitio", () => {
  assert.equal(esconder(["nube", "chispa"], 0, fijo(0))!.id, "chispa");
  assert.equal(esconder(["nube", "ulu"], 0, fijo(0.99))!.id, "nube");
  assert.equal(esconder(["ulu"], 0, fijo(0)), null);
  for (const sitio of SITIOS_ESCONDITE) {
    const escondite = esconder(["chispa"], 0, fijo(0.5), sitio.id)!;
    assert.notEqual(escondite.sitio, sitio.id);
    assert.equal(huellasHacia(escondite).length, 4);
  }
});

test("Ulu sale del nido y vuelve a él", () => {
  const nido = { x: 640, y: 320 };
  for (const p of [0, 1]) {
    const { x, y } = trayectoriaUlu(nido, p);
    assert.ok(Math.abs(x - 640) < 0.001 && Math.abs(y - 320) < 0.001);
  }
  assert.ok(trayectoriaUlu(nido, 0.25).x > 850);
});

test("cada noche hay tres o cuatro animalitos distintos y salen con medio segundo de luz", () => {
  assert.equal(hallazgosDeLaNoche(fijo(0.1)).length, 3);
  const cuatro = hallazgosDeLaNoche(fijo(0.9));
  assert.equal(new Set(cuatro.map((h) => h.id)).size, 4);
  const [primero] = cuatro;
  const luz = { x: primero.x, y: primero.y - 30 };
  const antes = alumbrar(cuatro, primero.vista, luz, LUZ_PARA_SALIR_MS - 100);
  assert.deepEqual(antes.salen, []);
  assert.ok(alumbrar(antes.hallazgos, primero.vista, luz, 100).salen.includes(primero.id));
  // Si la luz se va, vuelve a empezar.
  assert.equal(alumbrar(antes.hallazgos, primero.vista, null, 100).hallazgos[0].luz, 0);
});

test("se guardan las fiestas y los animalitos vistos, y lo raro se descarta", () => {
  const bosque = apuntarAnimalito(apuntarAnimalito({}, "rana"), "erizo");
  assert.deepEqual(bosque.linterna, ["erizo", "rana"]);
  assert.equal(apuntarAnimalito(bosque, "rana"), bosque);
  assert.deepEqual(normalizeBosque({ linterna: ["rana", "dragon"], fiestas: ["ulu", 3] }, "2026-06-01"), { linterna: ["rana"], fiestas: ["ulu"] });
  assert.equal(normalizeBosque({ linterna: "x" }, "2026-06-01"), undefined);
});

test("los ciervos tienen sus escenas y su truco, sin escondite", () => {
  const tipos = escenasPosibles(["castana", "trebol"], false, () => 0).map((escena) => escena.tipo);
  assert.deepEqual(tipos, ["saltos", "hocico", "siesta"]);
  assert.equal(trucoDe("castana"), "salto");
  assert.equal(esconder(["castana", "trebol"], 0, () => 0), null);
});

test("los osos se rascan, atraen abejas y duermen la siesta; su truco es el baile", () => {
  assert.deepEqual(escenasPosibles(["mora", "turron"], false, () => 0).map((escena) => escena.tipo), ["rascar", "abejas", "siesta"]);
  assert.equal(trucoDe("mora"), "baile");
  assert.equal(esconder(["mora", "turron"], 0, () => 0), null);
});
