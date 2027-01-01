/** Un jugador automático acaba cada pantalla de la ratoncita con los mandos de Noa: ninguna la deja encerrada ni pide cruzar un erizo. */
import assert from "node:assert/strict";
import test from "node:test";
import { mountEngine } from "../partida/engineTestHarness.ts";
import { esErizo } from "../partida/roer.ts";
import { islaLevels } from "./islaRatoncita.ts";

type Paso = { a?: number; /** Hasta tener los pies a esta altura o más arriba. */ sube?: number; /** Y, ya por encima, aterriza hacia aquí. */ luego?: number; roe?: boolean; salta?: boolean; /** Parada, roe el suelo hasta esta altura. */ cava?: number; /** Espera a que el erizo vaya por aquí: `true`, puede salir. */ si?: (erizos: { x: number; vx: number }[]) => boolean };
const TIC = 1000 / 60;

function recorrer(id: string, pasos: Paso[], limite = 900) {
  const motor = mountEngine(islaLevels.find((nivel) => nivel.id === id)!), { input } = motor;
  let ahora = 1000, antes = { x: 0, pies: 0 }, quieto = 0, enElAire = 0, pisa = 0;
  motor.tick(ahora);
  const donde = () => { const r = motor.worldPlayerRect!; return { x: r.x + r.width / 2, pies: r.y + r.height }; };
  try {
    for (const [n, paso] of pasos.entries()) {
      let tics = 0;
      for (; tics < limite && motor.pending.size && !motor.completed.length; tics++) {
        const { x, pies } = donde(), firme = Math.abs(pies - antes.pies) < .01;
        enElAire = firme ? 0 : enElAire + 1;
        pisa = firme ? pisa + 1 : 0;
        const meta = paso.luego !== undefined && pies <= paso.sube! + 1 ? paso.luego : paso.a, lejos = meta === undefined ? 0 : meta - x;
        const llega = Math.abs(lejos) < 14, frenada = (x - antes.x) * 5, dir = llega || Math.abs(lejos) < Math.abs(frenada) && lejos * frenada > 0 ? 0 : Math.sign(lejos);
        quieto = dir && Math.abs(x - antes.x) < .01 ? quieto + 1 : 0;
        antes = { x, pies };
        const listo = paso.si ? paso.si(motor.drawnEnemies.map(({ enemy }) => enemy).filter(esErizo)) : paso.sube !== undefined ? pies <= paso.sube + 1 && pisa > 1 : paso.cava ? pies >= paso.cava - 1 && pisa > 1 : llega && pisa > 1;
        if (listo && tics > 2) break;
        input.left = dir < 0; input.right = dir > 0;
        // Una hormiga delante se salta, como haría Noa.
        const hormiga = motor.drawnEnemies.some(({ enemy }) => !esErizo(enemy) && Math.abs(enemy.y + enemy.height - pies) < 20 && (enemy.x + enemy.width / 2 - x) * dir > 0 && Math.abs(enemy.x + enemy.width / 2 - x) < 110);
        const empuja = hormiga || quieto > (paso.roe ? 45 : 6) || Boolean(paso.salta && !llega) || paso.sube !== undefined;
        if (empuja && pisa > 2) input.jumpQueued = true;
        // Doble salto al caer, si aún no ha llegado.
        if (empuja && enElAire === 24 && (paso.sube === undefined ? !llega : pies > paso.sube)) input.jumpQueued = true;
        input.jump = empuja && (pisa > 2 || enElAire > 0 && enElAire < 40) && !(paso.sube !== undefined && pies <= paso.sube + 1);
        input.shoot = Boolean(paso.roe);
        if (paso.cava && tics % 14 === 0) input.shootQueued = true;
        ahora += TIC;
        motor.tick(ahora);
      }
      if (motor.completed.length) break;
      assert.ok(tics < limite, `${id}: atascada en el paso ${n} ${JSON.stringify(paso)}, en ${JSON.stringify(donde())}`);
    }
    return { acabada: motor.completed.length > 0, vidas: motor.events.filter((evento) => evento === "life").length };
  } finally { motor.unmount(); }
}

const piso = (n: number) => 1500 - n * 240;
const aLaDerecha = (n: number): Paso[] => [{ a: 744 }, { a: 792, sube: piso(n) - 96 }, { a: 864 }, { a: 864, sube: piso(n + 1), luego: 780, roe: true }];
const aLaIzquierda = (n: number): Paso[] => [{ a: 168, sube: piso(n) - 96, roe: true }, { a: 96 }, { a: 96, sube: piso(n + 1), luego: 180, roe: true }];

test("la torre se acaba subiendo piso a piso", () => {
  // Detrás del erizo hasta la segunda rendija; cuando ya ha pasado por encima de vuelta, a la escalera.
  const trasElErizo = (n: number): Paso[] => [
    { si: (erizos) => erizos.some(({ x, vx }) => vx > 0 && x > 400) }, { a: 504 }, { a: 504, cava: piso(n) + 48 },
    { si: (erizos) => erizos.some(({ x, vx }) => vx < 0 && x < 340) },
  ];
  const r = recorrer("R-2", [
    ...aLaDerecha(0), { a: 260, roe: true }, ...aLaIzquierda(1), ...trasElErizo(2), ...aLaDerecha(2),
    { a: 600, roe: true }, { a: 600, sube: 684, luego: 552, roe: true }, { a: 504, roe: true }, { a: 512, cava: 780 }, { a: 260, roe: true }, ...aLaIzquierda(3),
    ...trasElErizo(4), ...aLaDerecha(4), { a: 180 },
  ]);
  assert.ok(r.acabada, "llega a la bandera");
  assert.equal(r.vidas, 0);
});

test("la mesa se acaba: balsas, dos erizos y el queso laberinto", () => {
  const antes = (x: number) => (erizos: { x: number; vx: number }[]) => erizos.some((erizo) => erizo.vx > 0 && erizo.x > x && erizo.x < x + 200);
  const r = recorrer("R-3", [
    { a: 430 }, { a: 860, salta: true }, { a: 1010, salta: true }, { a: 1180, salta: true }, { a: 1350, salta: true }, { a: 1520, salta: true }, { a: 1700, salta: true }, { a: 2016 },
    { si: antes(2250) }, { a: 2302 }, { si: antes(2500) }, { a: 2782 }, { si: antes(3000) }, { a: 3700 }, { a: 4030 },
    { a: 4074, sube: 408, luego: 4120, roe: true }, { a: 4266, roe: true }, { a: 4362, roe: true }, { a: 4362, sube: 312, luego: 4410, roe: true }, { a: 4458, roe: true }, { a: 4458, cava: 456 },
    { a: 4554, roe: true }, { a: 4554, sube: 312, luego: 4602, roe: true }, { a: 4650, roe: true }, { a: 4650, sube: 264, luego: 4698, roe: true }, { a: 4746, roe: true }, { a: 5700, roe: true },
  ]);
  assert.ok(r.acabada, "llega a la bandera");
  assert.equal(r.vidas, 0);
});
