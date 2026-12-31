import assert from "node:assert/strict";
import test from "node:test";
import { existsSync } from "node:fs";
import { CANCION, MAULLIDO_PIDE, notaHz, NOTAS_CONEJOS, NOTAS_ESCONDITE, NOTAS_JAULA, PIDE_CADA_MS, tonoDe } from "./casaSonido.ts";
import { RONRONEO, VOCES_ANIMALES } from "./casaVoces.ts";
import { MUNDOS_CASA } from "./casaRescate.ts";

test("cada gatito de la casa maúlla en su tono: Bruma más grave y Pino más agudo que Miel", () => {
  const tonos = MUNDOS_CASA.map(tonoDe);
  assert.equal(new Set(tonos).size, MUNDOS_CASA.length);
  assert.ok(tonoDe(2) < tonoDe(1) && tonoDe(1) < tonoDe(3));
  assert.equal(tonoDe(99), 1, "un gatito sin tono usa el de Miel");
});

test("pedir maúlla con el sample y «gracias» suena más agudo y alegre que «ahora no»", () => {
  assert.ok(existsSync(new URL(`../../../public/assets/audio/gatitos/${MAULLIDO_PIDE.sample}.wav`, import.meta.url)));
  const { gracias, ahoraNo } = VOCES_ANIMALES;
  assert.ok(gracias.at(-1)!.f!.at(-1)! > gracias[0].f![0], "gracias sube");
  assert.ok(ahoraNo[0].f!.at(-1)! < ahoraNo[0].f![0], "ahora no baja");
  assert.ok(PIDE_CADA_MS >= 5000, "pedir no maúlla sin parar");
});

test("las voces de los animales son cortas, sin saturar y con valores que el audio admite", () => {
  for (const [animal, voces] of Object.entries(VOCES_ANIMALES)) {
    assert.ok(voces.length > 0, animal);
    assert.ok(voces.every((v) => v.g > 0 && v.g <= 0.9 && (v.t ?? 0) + v.d <= 1.1 && (v.f ?? []).every((hz) => hz > 0)), animal);
  }
  assert.ok(RONRONEO.at(-1)!.t! + RONRONEO.at(-1)!.d >= 5, "el ronroneo dura más que la respuesta a la caricia");
});

test("la canción tiene cuatro notas en la tonalidad de cada gatito", () => {
  assert.equal(CANCION.length, 4);
  assert.ok(Math.abs(notaHz(1, 0) - 523.25) < 0.01);
  assert.ok(Math.abs(notaHz(1, 12) / notaHz(1, 0) - 2) < 1e-9, "doce semitonos son una octava");
  assert.ok(notaHz(3, 0) > notaHz(1, 0) && notaHz(2, 0) < notaHz(1, 0));
});

test("el baño suena: agua y secador mientras se frota, burbujas, cepillo y campanita, y maullidos", async () => {
  const { sonidoDelBano, GOLPE_BANO_CADA_MS } = await import("./casaSonido.ts");
  assert.deepEqual(sonidoDelBano("frotando", "alcachofa"), { bucle: "agua" });
  assert.deepEqual(sonidoDelBano("frotando", "secador"), { bucle: "secador" });
  assert.deepEqual(sonidoDelBano("frotando", "jabon"), { golpe: "burbuja" });
  assert.deepEqual(sonidoDelBano("frotando", "peine"), { golpe: "cepillo" });
  assert.deepEqual(sonidoDelBano("nada", null), { bucle: null }, "al soltar se para el agua");
  assert.deepEqual(sonidoDelBano("pasoHecho", "alcachofa"), { bucle: null, golpe: "campanita" });
  assert.deepEqual(sonidoDelBano("todaviaNo", "peine"), { bucle: null, maullido: "ahoraNo" });
  assert.deepEqual(sonidoDelBano("terminado", null), { bucle: null, maullido: "gracias", cantar: true });
  assert.ok(GOLPE_BANO_CADA_MS >= 100, "frotar no suena a ametralladora");
});

test("el cepillado tiene un sonido corto y suave para cada cosa", async () => {
  const { NOTAS_CEPILLADO } = await import("./casaSonido.ts");
  const sonidos = Object.values(NOTAS_CEPILLADO);
  assert.equal(new Set(sonidos.map((notas) => JSON.stringify(notas))).size, 6);
  for (const notas of sonidos) for (const nota of notas) assert.ok(nota.volumen <= 0.1 && nota.retraso + nota.dura < 1.2);
});

test("cada cosa de la jaula de hámsters tiene su sonido, corto y suave", () => {
  const sonidos = Object.values(NOTAS_JAULA);
  assert.equal(new Set(sonidos.map((notas) => JSON.stringify(notas))).size, 8);
  for (const notas of sonidos) {
    assert.ok(notas.length > 0);
    assert.ok(notas.every((n) => n.volumen <= 0.1 && n.retraso + n.dura <= 0.6 && n.desde > 0 && n.hasta > 0));
  }
});

test("las puertas y el maullido del escondite son sonidos cortos generados por código", () => {
  const sonidos = Object.values(NOTAS_ESCONDITE);
  assert.equal(new Set(sonidos.map((notas) => JSON.stringify(notas))).size, 3);
  assert.ok(sonidos.every((notas) => notas.every((n) => n.volumen <= 0.1 && n.retraso + n.dura <= 0.6 && n.desde > 0 && n.hasta > 0)));
});

test("cada cosa de la madriguera tiene su sonido, corto y suave", () => {
  const sonidos = Object.values(NOTAS_CONEJOS);
  assert.equal(new Set(sonidos.map((notas) => JSON.stringify(notas))).size, 14);
  assert.ok(sonidos.every((notas) => notas.length > 0 && notas.every((n) => n.volumen <= 0.1 && n.retraso + n.dura <= 1 && n.desde > 0 && n.hasta > 0)));
});
