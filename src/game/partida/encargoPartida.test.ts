import assert from "node:assert/strict";
import test from "node:test";
import { avanzarEncargo, crearEncargo, pistaDelEncargo } from "./encargoPartida.ts";
import { sitioDelAmigo } from "../mapa/encargoMapa.ts";

const noaEn = (x: number, y = 400) => ({ x, y, width: 40, height: 60 });

test("basta con tocar lo perdido, y solo se encuentra una vez", () => {
  const estado = crearEncargo({ id: "gorro", x: 1000, y: 455 });
  assert.equal(avanzarEncargo(estado, noaEn(700), 5000, 1 / 60), false);
  assert.equal(avanzarEncargo(estado, noaEn(990), 5000, 1 / 60), true);
  assert.equal(avanzarEncargo(estado, noaEn(990), 5000, 1 / 60), false);
  assert.equal(pistaDelEncargo(estado, noaEn(990)), "nada");
});

test("la pista piensa de lejos y apunta de cerca, si tarda y antes de la meta", () => {
  const estado = crearEncargo({ id: "gorro", x: 3000, y: 455 });
  assert.equal(pistaDelEncargo(estado, noaEn(100)), "nada");
  assert.equal(pistaDelEncargo(estado, noaEn(2300)), "piensa");
  assert.equal(pistaDelEncargo(estado, noaEn(2800)), "apunta");
  avanzarEncargo(estado, noaEn(100), 5000, 46);
  assert.equal(pistaDelEncargo(estado, noaEn(100)), "apunta");
  avanzarEncargo(estado, noaEn(100), 5000, 7);
  assert.equal(pistaDelEncargo(estado, noaEn(100)), "nada");
  avanzarEncargo(estado, noaEn(4800), 5000, 1 / 60);
  assert.equal(pistaDelEncargo(estado, noaEn(4800)), "apunta");
});

test("en el mapa, el amigo está en su mundo o, si no se ve, en el borde y apunta hacia él", () => {
  const vista = { width: 800, height: 1200 };
  assert.deepEqual(sitioDelAmigo({ x: 0, y: 0, width: 1000, height: 1200 }, vista, { x: 50, y: 50 }), { x: 500, y: 600, lejos: null });
  const fuera = sitioDelAmigo({ x: 0, y: 0, width: 2000, height: 1200 }, vista, { x: 90, y: 50 });
  assert.deepEqual(fuera, { x: 742, y: 600, lejos: 0 });
});
