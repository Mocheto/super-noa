import assert from "node:assert/strict";
import test from "node:test";
import { crearGlobos } from "../partida/globos.ts";
import type { Player } from "../partida/gameState.ts";
import { recorrer, type Paso } from "../partida/jugadorAutomatico.ts";
import { aCubierto, ACHIS, AVISO, avanzarDragon, crearDragon, cuevaDelDragon, FIESTA, hogueras } from "./dragonResfriado.ts";

const isla = cuevaDelDragon.isla!, noa = (x: number) => ({ x, y: 398, width: 42, height: 58, vx: 0, vy: 0, grounded: true }) as Player;
const montar = (practica = false) => ({ dragon: crearDragon(practica), volcan: crearGlobos(isla.globos!, hogueras) });
const pasa = ({ dragon, volcan }: ReturnType<typeof montar>, quien: Player, segundos: number) => { const s: string[] = []; for (let t = 0; t < segundos; t += .05) { const r = avanzarDragon(dragon, quien, volcan, .05); if (r) s.push(r); } return s; };

test("el estornudo empuja a Noa y apaga la última hoguera, una sola vez", () => {
  const m = montar(), n = noa(500); m.volcan.encendidos[1] = 0; m.volcan.encendidos[0] = 0;
  assert.deepEqual(pasa(m, n, 7 + AVISO + ACHIS), ["aviso", "achis", "pillada"]);
  assert.equal(m.volcan.encendidos.filter((d) => d >= 0).length, 1);
  assert.ok(n.vx < 0);
});
test("detrás de la roca no pasa nada, y practicando no se apaga ninguna", () => {
  const m = montar(); m.volcan.encendidos[0] = 0;
  assert.ok(aCubierto(noa(120)) && aCubierto(noa(1300)) && !aCubierto(noa(330)));
  assert.deepEqual(pasa(m, noa(120), 12), ["aviso", "achis"]);
  const p = montar(true); p.volcan.encendidos[0] = 0;
  assert.ok(pasa(p, noa(500), 14).includes("pillada"));
  assert.ok(p.volcan.encendidos[0] >= 0);
});
test("el tercer aviso es un amago; con todas encendidas, se queda contento", () => {
  const m = montar();
  assert.ok(pasa(m, noa(120), 36).includes("amago"));
  m.volcan.encendidos.fill(0);
  assert.deepEqual(pasa(m, noa(120), FIESTA + .2), ["contento", "gana"]);
});

for (const practica of [true, false]) test(`${practica ? "la práctica" : "el duelo entero"} se gana con los mandos de Noa`, () => {
  const dragon = crearDragon(practica);
  let gana = false, pilladas = 0, enc: number[] = [];
  const peligro = () => dragon.fase === "aviso" || dragon.fase === "achis", ya = (i: number) => gana || peligro() || dragon.orden.includes(i);
  function* jugar(): Generator<Paso> {
    let donde = 400, vueltas = 0;
    while (!gana && vueltas++ < 300) {
      if (peligro()) { yield { a: donde < 720 ? 230 : 1210, salta: true, hasta: () => gana || !peligro() }; yield { hasta: () => gana || !peligro() }; continue; }
      const i = [0, 1, 3, 4, 2].find((n) => !dragon.orden.includes(n));
      if (i === undefined) { yield { hasta: () => gana }; continue; }
      if (i === 0) { yield { a: donde = 400, hasta: () => ya(i) }; yield { a: 440, hasta: () => ya(i) }; yield { roe: true, hasta: () => ya(i) }; }
      if (i === 1) { donde = 190; yield { a: 215, hasta: () => ya(i) }; yield { a: 190, hasta: () => ya(i) }; yield { roe: true, hasta: () => ya(i) }; }
      if (i === 2) { donde = 1260; yield { a: 1230, hasta: () => ya(i) }; yield { a: 1260, hasta: () => ya(i) }; yield { roe: true, hasta: () => ya(i) }; }
      if (i === 3) { donde = 398; yield { a: 430, hasta: () => ya(i) }; yield { a: 400, hasta: () => ya(i) }; yield { roe: true, hasta: () => ya(i) }; }
      if (i === 4) { donde = 1058; yield { a: 1085, hasta: () => ya(i) }; yield { a: 1056, hasta: () => ya(i) }; yield { roe: true, hasta: () => ya(i) }; }
    }
  }
  const r = recorrer(cuevaDelDragon, jugar(), { limite: 1500, duelo: {
    avanzar: ({ player, volcan, delta }) => { const s = avanzarDragon(dragon, player, volcan!, delta); enc = volcan!.encendidos; if (s === "gana") gana = true; if (s === "pillada") pilladas += 1; },
    empujon: () => {}, dibujar: () => {},
  } });
  assert.ok(gana, JSON.stringify(enc));
  assert.equal(r.vidas, 0);
  assert.ok(pilladas <= 3, `${pilladas} estornudos encima`);
});
