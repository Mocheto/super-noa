import assert from "node:assert/strict";
import test from "node:test";
import { animarLienzo, type CuadroLienzo } from "./duelo.ts";

test("el reloj del lienzo mide el tiempo con tope, avisa al cambiar de tamaño y se para", () => {
  const globales = globalThis as unknown as Record<string, unknown>;
  const antes = { requestAnimationFrame: globales.requestAnimationFrame, cancelAnimationFrame: globales.cancelAnimationFrame, window: globales.window };
  let pendiente: ((ahora: number) => void) | null = null;
  globales.requestAnimationFrame = (paso: (ahora: number) => void) => { pendiente = paso; return 1; };
  globales.cancelAnimationFrame = () => { pendiente = null; };
  globales.window = { devicePixelRatio: 3 };
  try {
    const escalas: number[][] = [];
    const lienzo = { clientWidth: 0, clientHeight: 0, width: 300, height: 150, getContext: () => ({ setTransform: (...n: number[]) => escalas.push(n) }) };
    const cuadros: CuadroLienzo[] = [];
    const parar = animarLienzo({ current: lienzo as unknown as HTMLCanvasElement }, (cuadro) => { cuadros.push(cuadro); cuadro.encajar(100, 50); });
    const dar = (ahora: number) => pendiente!(ahora);
    dar(0);
    assert.equal(cuadros.length, 0, "sin hueco todavía no se pinta");
    lienzo.clientWidth = 400; lienzo.clientHeight = 200;
    dar(20); dar(36); dar(9_036);
    assert.deepEqual(cuadros.map(({ segundos }) => segundos), [0.02, 0.016, 0.05], "una espera larga no salta la partida");
    assert.deepEqual(cuadros.map(({ cambio }) => cambio), [true, false, false]);
    assert.deepEqual([lienzo.width, lienzo.height], [800, 400], "la densidad no pasa de 2");
    assert.deepEqual(escalas[0], [8, 0, 0, 8, 0, 0]);
    parar();
    assert.equal(pendiente, null);
  } finally { Object.assign(globales, antes); }
});
