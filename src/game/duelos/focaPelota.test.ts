import assert from "node:assert/strict";
import test from "node:test";
import { bajoElAgua, bucear, crearMar, huecoEn, romperHielo, solidosDelMar } from "../partida/bucear.ts";
import { aterrizar } from "../partida/colisionPartida.ts";
import { GRAVITY, keepInsidePatrol, rectanglesOverlap, resolveHorizontalWallCollision } from "../partida/gameplay.ts";
import { createInitialPlayer, type LiveEnemy } from "../partida/gameState.ts";
import { avanzarFoca, acertaria, AGUJEROS, cabezazosDe, charcaDeLaFoca, crearFoca, enElAire, guia, pinchar, PRACTICA, RONDAS, type EstadoFoca, type SucesoFoca } from "./focaPelota.ts";

const mar = charcaDeLaFoca.isla!.mar!, PASO = 1 / 60;
type Mando = { left: boolean; right: boolean; jump: boolean };
/** Juega con la física de verdad del mar. `decide` mira la foca y dice los mandos. */
function juega(practica: boolean, decide: (foca: EstadoFoca, erizos: LiveEnemy[]) => Mando, segundos = 200) {
  const foca = crearFoca(practica), hielo = crearMar(mar), noa = createInitialPlayer(charcaDeLaFoca), sucesos: SucesoFoca[] = [];
  const erizos: LiveEnemy[] = charcaDeLaFoca.enemies.map((e) => ({ ...e, vx: e.speed, active: true, phase: 0 }));
  let n = 0, pinchazos = 0;
  for (; n < segundos * 60 && foca.fase !== "fin"; n += 1) {
    const mando = decide(foca, erizos), antes = { ...noa };
    romperHielo(mar, hielo, noa, PASO);
    const solidos = solidosDelMar(mar, hielo);
    if (bajoElAgua(mar, noa)) bucear(mar, noa, { ...mando, pulsado: false }, 960, PASO);
    else { noa.vx = (Number(mando.right) - Number(mando.left)) * 250; noa.vy += GRAVITY * PASO; }
    noa.x = Math.max(0, Math.min(918, noa.x + noa.vx * PASO));
    for (const s of solidos) noa.x = resolveHorizontalWallCollision(antes.x, noa.x, noa.y, noa.width, noa.height, s);
    noa.y += noa.vy * PASO;
    aterrizar(noa, solidos, { y: antes.y, bottom: antes.y + antes.height, grounded: antes.grounded }, { rebotesNube: 0, bloqueoGiro: 0, apoyos: [], ascensores: [], idsAscensor: [] });
    hielo.dentro = bajoElAgua(mar, noa);
    sucesos.push(...avanzarFoca(foca, noa, hielo, PASO, erizos));
    noa.invincible = Math.max(0, noa.invincible - PASO);
    for (const e of erizos.filter(({ active }) => active)) {
      e.x += e.vx * PASO; const p = keepInsidePatrol(e.x, e.vx, e.minX, e.maxX); e.x = p.x; e.vx = p.velocity;
      if (noa.invincible > 0 || !rectanglesOverlap(noa, e)) continue;
      pinchar(foca); pinchazos += 1; noa.invincible = 2; noa.vy = -330; noa.vx = noa.x < e.x ? -360 : 360;
    }
  }
  return { foca, sucesos, pinchazos, segundos: n / 60 };
}
const quieta: Mando = { left: false, right: false, jump: false };
/** Quien hace caso: va a la diana por debajo, baja y sube cuando toca. Sin mirar los erizos. */
const lista = (foca: EstadoFoca): Mando => {
  const p = foca.pelotas.filter((una) => enElAire(una) || una.fase === "apunta").sort((a, b) => b.y - a.y)[0];
  if (!p) return quieta;
  const lejos = AGUJEROS[p.agujero] - foca.noa.x, sube = foca.dentro && Math.abs(lejos) < 30 && p.fase === "cae" && acertaria(foca, p);
  return { left: lejos < -10, right: lejos > 10, jump: sube || foca.dentro && foca.noa.vy < -400 && Math.abs(lejos) < 40 };
};
test("haciendo caso a la foca se acaba el duelo entero sin que se le caiga casi ninguna", () => {
  const { foca, sucesos, segundos } = juega(false, lista);
  assert.equal(foca.fase, "fin"); assert.equal(foca.cabezazos, cabezazosDe(RONDAS)); assert.ok(foca.caidas <= 4, `${foca.caidas} caídas`);
  assert.ok(segundos > 35 && segundos < 120, `${segundos} s`); assert.ok(sucesos.includes("sopla") && sucesos.includes("hiela"));
});
test("la práctica son tres cabezazos", () => {
  const { foca } = juega(true, lista);
  assert.equal(foca.cabezazos, cabezazosDe(PRACTICA)); assert.equal(foca.cabezazos, 3); assert.equal(foca.caidas, 0);
});
test("los erizos salen de la segunda ronda en adelante, pinchan y marean, y se va uno por cada pelota caída", () => {
  const r = juega(false, lista, 300);
  assert.equal(r.foca.fase, "fin"); assert.ok(r.pinchazos >= 2, `${r.pinchazos} pinchazos`);
  assert.equal(RONDAS[0].erizos, 0); assert.ok(RONDAS.slice(1).every(({ erizos }) => erizos >= 1));
  const foca = crearFoca(false), noa = { ...createInitialPlayer(charcaDeLaFoca), x: 480, y: 400 }, mar = crearMar(charcaDeLaFoca.isla!.mar!);
  const erizos: LiveEnemy[] = charcaDeLaFoca.enemies.map((e) => ({ ...e, vx: e.speed, active: true, phase: 0 }));
  const vivos = () => { avanzarFoca(foca, noa, mar, PASO, erizos); return erizos.filter(({ active }) => active).length; };
  foca.ronda = 4; assert.equal(vivos(), 2); foca.seguidas = 1; assert.equal(vivos(), 1); foca.seguidas = 5; assert.equal(vivos(), 0);
  pinchar(foca); mar.dentro = true; noa.vy = -900; avanzarFoca(foca, noa, mar, PASO, erizos); assert.ok(noa.vy >= -70);
});
test("sin hacer nada no se pierde: la foca recoge la pelota y repite", () => {
  const { foca } = juega(false, () => quieta, 40);
  assert.equal(foca.ronda, 0); assert.ok(foca.caidas >= 2); assert.equal(foca.fase, "juega");
});
test("sin salir del agua no vale: la pelota bota y avisa", () => {
  const foca = crearFoca(false), hielo = crearMar(mar), noa = createInitialPlayer(charcaDeLaFoca), p = foca.pelotas[0];
  Object.assign(p, { fase: "cae", x: AGUJEROS[1], y: 200 }); Object.assign(noa, { x: AGUJEROS[1] - 21, y: 190, vy: -300 });
  assert.deepEqual(avanzarFoca(foca, noa, hielo, PASO), ["boing"]); assert.equal(p.porque, "agua"); assert.equal(foca.cabezazos, 0);
});
test("al helar los agujeros, el de Noa sigue abierto", () => {
  const foca = crearFoca(false), hielo = crearMar(mar), noa = { ...createInitialPlayer(charcaDeLaFoca), x: AGUJEROS[2] };
  foca.ronda = 4; avanzarFoca(foca, noa, hielo, PASO);
  assert.deepEqual(hielo.rotos.map((r) => r >= 0), [false, false, true, false]);
  assert.ok(huecoEn(mar, AGUJEROS[0], 960));
});
test("la flecha lleva a la diana, luego abajo y luego arriba", () => {
  const vistas = new Set<string>();
  juega(true, (foca) => { const g = guia(foca); if (g) vistas.add(g.que); return lista(foca); });
  assert.deepEqual([...vistas].sort(), ["agujero", "baja", "espera", "sube"]);
});
