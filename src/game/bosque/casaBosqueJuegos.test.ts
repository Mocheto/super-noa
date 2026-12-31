import assert from "node:assert/strict";
import test from "node:test";
import { nuevoAndarin, type BosqueProgress } from "./casaBosque.ts";
import { acercar, masCercano, quienVaAJugar, VELOCIDAD_JUEGO } from "./casaBosqueJuegos.ts";

const en = (x: number, y = 500) => ({ ...nuevoAndarin("nube", 0, 0), x, y });

test("corre hacia su meta mirando hacia ella y al llegar se queda justo encima", () => {
  const lejos = acercar(en(100), { x: 400, y: 500 }, 1000, false);
  assert.equal(lejos.llega, false);
  assert.equal(lejos.andarin.x, 100 + VELOCIDAD_JUEGO);
  assert.equal(lejos.andarin.mira, 1);
  assert.deepEqual(lejos.andarin.destino, { x: 400, y: 500 });
  assert.equal(acercar(en(400), { x: 100, y: 500 }, 100, false).andarin.mira, -1);
  const cerca = acercar(en(390), { x: 400, y: 510 }, 1000, false);
  assert.deepEqual([cerca.llega, cerca.andarin.x, cerca.andarin.y, cerca.andarin.destino], [true, 400, 510, null]);
});

test("con movimiento tranquilo llega sin carrera", () => {
  assert.equal(acercar(en(0), { x: 900, y: 500 }, 80, true).llega, true);
});

test("va a jugar el que tiene ganas aunque esté más lejos; si no hay ganas, el más cercano", () => {
  const animal = (jugar: number) => ({ necesidades: { comer: 0, mimos: 0, jugar }, corazones: 0, corazonesHoy: 0, dia: "2026-12-31", lanzamientos: 0, favoritaDescubierta: false });
  const donde = (id: string) => ({ x: id === "mora" ? 700 : 300 });
  const bosque = (mora: number, turron: number): BosqueProgress => ({ animales: { mora: animal(mora), turron: animal(turron) } });
  assert.equal(quienVaAJugar(bosque(1, 0), ["mora", "turron"], 320, donde), "mora");
  assert.equal(quienVaAJugar(bosque(0, 0), ["mora", "turron"], 320, donde), "turron");
  assert.equal(quienVaAJugar(bosque(0, 0), [], 320, donde), null);
  assert.equal(masCercano(["mora", "turron"], 500, donde), "mora", "con empate, el primero");
});
