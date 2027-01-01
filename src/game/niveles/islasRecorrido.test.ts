/** Un jugador automático acaba cada pantalla de la ratoncita con los mandos de Noa: ninguna la deja encerrada ni pide cruzar un erizo. */
import assert from "node:assert/strict";
import test from "node:test";
import { recorrer, type Paso } from "../partida/jugadorAutomatico.ts";
import { islaLevels } from "./islaRatoncita.ts";

const piso = (n: number) => 1500 - n * 240;
const aLaDerecha = (n: number): Paso[] => [{ a: 744 }, { a: 792, sube: piso(n) - 96 }, { a: 864 }, { a: 864, sube: piso(n + 1), luego: 780, roe: true }];
const aLaIzquierda = (n: number): Paso[] => [{ a: 168, sube: piso(n) - 96, roe: true }, { a: 96 }, { a: 96, sube: piso(n + 1), luego: 180, roe: true }];

test("la torre se acaba subiendo piso a piso", () => {
  // Detrás del erizo hasta la segunda rendija; cuando ya ha pasado por encima de vuelta, a la escalera.
  const trasElErizo = (n: number): Paso[] => [
    { si: (erizos) => erizos.some(({ x, vx }) => vx > 0 && x > 400) }, { a: 504 }, { a: 504, cava: piso(n) + 48 },
    { si: (erizos) => erizos.some(({ x, vx }) => vx < 0 && x < 340) },
  ];
  const r = recorrer(islaLevels[1], [
    ...aLaDerecha(0), { a: 260, roe: true }, ...aLaIzquierda(1), ...trasElErizo(2), ...aLaDerecha(2),
    { a: 600, roe: true }, { a: 600, sube: 684, luego: 552, roe: true }, { a: 504, roe: true }, { a: 512, cava: 780 }, { a: 260, roe: true }, ...aLaIzquierda(3),
    ...trasElErizo(4), ...aLaDerecha(4), { a: 180 },
  ]);
  assert.ok(r.acabada, "llega a la bandera");
  assert.equal(r.vidas, 0);
});

test("la mesa se acaba: balsas, dos erizos y el queso laberinto", () => {
  const antes = (x: number) => (erizos: { x: number; vx: number }[]) => erizos.some((erizo) => erizo.vx > 0 && erizo.x > x && erizo.x < x + 200);
  const r = recorrer(islaLevels[2], [
    { a: 430 }, { a: 860, salta: true }, { a: 1010, salta: true }, { a: 1180, salta: true }, { a: 1350, salta: true }, { a: 1520, salta: true }, { a: 1700, salta: true }, { a: 2016 },
    { si: antes(2250) }, { a: 2302 }, { si: antes(2500) }, { a: 2782 }, { si: antes(3000) }, { a: 3700 }, { a: 4030 },
    { a: 4074, sube: 408, luego: 4120, roe: true }, { a: 4266, roe: true }, { a: 4362, roe: true }, { a: 4362, sube: 312, luego: 4410, roe: true }, { a: 4458, roe: true }, { a: 4458, cava: 456 },
    { a: 4554, roe: true }, { a: 4554, sube: 312, luego: 4602, roe: true }, { a: 4650, roe: true }, { a: 4650, sube: 264, luego: 4698, roe: true }, { a: 4746, roe: true }, { a: 5700, roe: true },
  ]);
  assert.ok(r.acabada, "llega a la bandera");
  assert.equal(r.vidas, 0);
});
