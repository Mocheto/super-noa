/** Un jugador automático para las pruebas: lleva a la ratoncita paso a paso con los mandos de Noa, sin dibujar nada. */
import assert from "node:assert/strict";
import type { FormaIsla, Level } from "../comun/types.ts";
import type { DueloEnPartida } from "./dueloEnPartida.ts";
import { mountEngine } from "./engineTestHarness.ts";
import { esErizo } from "./roer.ts";

export type Paso = { /** Isla final: cambia de animal. */ forma?: FormaIsla; a?: number; /** Hasta tener los pies a esta altura o más arriba. */ sube?: number; /** Y, ya por encima, aterriza hacia aquí. */ luego?: number; roe?: boolean; salta?: boolean; /** Mantiene el salto: la abeja planea. */ vuela?: boolean; /** En el mar: se hunde, o mantiene el salto para subir. */ nada?: "baja" | "sube"; /** Parada, roe el suelo hasta esta altura. */ cava?: number; /** Espera a que el erizo vaya por aquí: `true`, puede salir. */ /** Se da por hecho en cuanto se cumple. */ hasta?: (donde: { x: number; pies: number; /** Cuántas veces ha sonado, y pasos desde que empezó este. */ suena: (sonido: string) => number; tics: number }) => boolean; /** Entra por la ratonera en la que está. */ entra?: boolean; si?: (erizos: { x: number; vx: number }[]) => boolean };
const TIC = 1000 / 60;

export function recorrer(nivel: Level, pasos: Iterable<Paso>, { limite = 900, duelo }: { limite?: number; duelo?: DueloEnPartida } = {}) {
  const motor = mountEngine(nivel, { duelo }), { input } = motor;
  let ahora = 1000, antes = { x: 0, pies: 0 }, quieto = 0, enElAire = 0, pisa = 0, fuera = 0, perdida = 0;
  const acabada = () => motor.completed.length + motor.bosses.length > 0;
  motor.tick(ahora);
  const donde = () => { const r = motor.worldPlayerRect!; return { x: r.x + r.width / 2, pies: r.y + r.height }; };
  try {
    let n = -1;
    for (const paso of pasos) {
      n += 1;
      let tics = 0;
      if (paso.forma) { input.formaQueued = paso.forma; for (let k = 0; k < 2; k += 1) motor.tick(ahora += TIC); continue; }
      const suena = (sonido: string) => motor.events.filter((evento) => evento === sonido).length;
      for (; tics < limite && motor.pending.size && !acabada(); tics++) {
        const { x, pies } = donde(), firme = Math.abs(pies - antes.pies) < .01;
        // Cuántos pasos seguidos lleva Noa fuera de lo que enseña la cámara.
        fuera = pies < motor.camara.y || pies > motor.camara.y + 560 || x < motor.camara.x || x > motor.camara.x + 960 ? fuera + 1 : 0;
        perdida = Math.max(perdida, fuera);
        enElAire = firme ? 0 : enElAire + 1;
        pisa = firme ? pisa + 1 : 0;
        const meta = paso.luego !== undefined && pies <= paso.sube! + 1 ? paso.luego : paso.a, lejos = meta === undefined ? 0 : meta - x;
        const llega = Math.abs(lejos) < 14, frenada = (x - antes.x) * 5, dir = llega || Math.abs(lejos) < Math.abs(frenada) && lejos * frenada > 0 ? 0 : Math.sign(lejos);
        quieto = dir && Math.abs(x - antes.x) < .01 ? quieto + 1 : 0;
        antes = { x, pies };
        const listo = paso.hasta && paso.a === undefined ? paso.hasta({ x, pies, suena, tics }) : paso.hasta?.({ x, pies, suena, tics }) || (paso.si ? paso.si(motor.drawnEnemies.map(({ enemy }) => enemy).filter(esErizo)) : paso.sube !== undefined ? pies <= paso.sube + 1 && pisa > 1 : paso.cava ? pies >= paso.cava - 1 && pisa > 1 : llega && pisa > 1);
        if (listo && tics > 2) break;
        input.left = dir < 0; input.right = dir > 0;
        // Una hormiga delante se salta, como haría Noa.
        const hormiga = motor.drawnEnemies.some(({ enemy }) => !esErizo(enemy) && Math.abs(enemy.y + enemy.height - pies) < 20 && (enemy.x + enemy.width / 2 - x) * dir > 0 && Math.abs(enemy.x + enemy.width / 2 - x) < 110);
        const empuja = hormiga || quieto > (paso.roe ? 45 : 6) || Boolean(paso.salta && !llega) || paso.sube !== undefined;
        if (empuja && pisa > 2) input.jumpQueued = true;
        // Doble salto al caer, si aún no ha llegado.
        if (empuja && enElAire === 24 && (paso.sube === undefined ? !llega : pies > paso.sube)) input.jumpQueued = true;
        // Flotando en el agua de la isla final, salta para salir.
        const flota = Boolean(nivel.isla?.formas?.tortuga) && enElAire > 60;
        if (empuja && flota && enElAire % 30 === 0) input.jumpQueued = true;
        input.jump = paso.vuela && pisa < 1 || empuja && (pisa > 2 || enElAire > 0 && (enElAire < 40 || flota && enElAire % 30 < 20)) && !(paso.sube !== undefined && pies <= paso.sube + 1);
        input.shoot = Boolean(paso.roe);
        if (paso.entra && tics === 1) input.enterQueued = true;
        if (paso.nada) { input.jump = paso.nada === "sube"; input.jumpQueued = false; }
        if (paso.cava && tics % 14 === 0) input.shootQueued = true;
        ahora += TIC;
        motor.tick(ahora);
      }
      if (acabada()) break;
      assert.ok(tics < limite, `${nivel.id}: atascada en el paso ${n} ${JSON.stringify(paso)}, en ${JSON.stringify(donde())}`);
    }
    return { acabada: acabada(), vidas: motor.events.filter((evento) => evento === "life").length, perdida, pegatinas: [...motor.snapshots.at(-1)?.stickers ?? []] };
  } finally { motor.unmount(); }
}

/** Una partida apuntada: tics de 50 ms y mandos en letras (`d`erecha, `i`zquierda, `s`alto, `f`uego: lana). El salto se pulsa al empezar el trozo. */
export type Ruta = [number, string][];
export const TIC_RUTA = 50;

/** Juega una ruta desde el principio. `mira` ve cada tic y corta la partida devolviendo `true`. */
export function jugarRuta(nivel: Level, ruta: Iterable<readonly [number, string]>, mira: (donde: { x: number; pies: number } | undefined, motor: ReturnType<typeof mountEngine>) => boolean | void = () => {}) {
  const motor = mountEngine(nivel), { input } = motor;
  let ahora = 1000, tics = 0;
  const fin = () => motor.completed.length + motor.bosses.length > 0;
  try {
    motor.tick(ahora);
    jugada: for (const [dura, mandos] of ruta) {
      input.left = mandos.includes("i"); input.right = mandos.includes("d"); input.jump = mandos.includes("s");
      if (input.jump) input.jumpQueued = true;
      if (mandos.includes("f")) input.shootQueued = true;
      for (let i = 0; i < dura; i++) {
        if (fin() || !motor.pending.size) break jugada;
        motor.tick(ahora += TIC_RUTA); tics++;
        const r = motor.worldPlayerRect;
        if (mira(r && { x: r.x + r.width / 2, pies: r.y + r.height }, motor)) break jugada;
      }
    }
    return { ganada: fin(), vidas: motor.events.filter((evento) => evento === "life").length, tics };
  } finally { motor.unmount(); }
}
