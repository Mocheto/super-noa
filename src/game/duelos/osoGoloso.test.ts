import assert from "node:assert/strict";
import test from "node:test";
import { crearPolen } from "../partida/polen.ts";
import type { Player } from "../partida/gameState.ts";
import { recorrer, type Paso } from "../partida/jugadorAutomatico.ts";
import { avanzarOso, colmenaDelOso, cosquillasDe, crearOso, guia, MIRA, PRACTICA, RONDAS, TARROS, VIAJE, type SucesoOso } from "./osoGoloso.ts";

const noa = (x: number, y = 398) => ({ x: x - 21, y, width: 42, height: 58, vx: 200, vy: 0, grounded: true }) as Player;
const montar = (practica = false) => ({ oso: crearOso(practica), polen: crearPolen(colmenaDelOso.isla!.jardin!) });
const pasa = ({ oso, polen }: ReturnType<typeof montar>, quien: Player, segundos: number) => { const s: SucesoOso[] = []; for (let t = 0; t < segundos; t += .05) s.push(...avanzarOso(oso, quien, polen, .05)); return s; };

test("el polen de su color le hace cosquillas; otro no, y Noa no lo pierde", () => {
  const m = montar(); pasa(m, noa(1400), MIRA + 1);
  const [zarpa] = m.oso.zarpas, al = () => noa(zarpa.x, zarpa.y - 29);
  m.polen.lleva = "rosa";
  assert.deepEqual(pasa(m, al(), .05), ["no"], "con el puño cerrado, todavía no");
  pasa(m, noa(1400), VIAJE * .6);
  m.polen.lleva = "azul";
  assert.deepEqual(pasa(m, al(), .05), ["no"]);
  assert.equal(m.oso.zarpas[0].porque, "color");
  assert.equal(m.polen.lleva, "azul");
  m.polen.lleva = "rosa";
  assert.deepEqual(pasa(m, al(), .05), ["cosquillas"]);
  assert.equal(m.polen.lleva, null);
  pasa(m, noa(1400), 3);
  assert.equal(m.oso.ronda, 1);
});
test("si nadie se lo impide roba, se relame y vuelve al mismo tarro", () => {
  const m = montar(), s = pasa(m, noa(1400), 30);
  assert.ok(m.oso.robos >= 2 && m.oso.ronda === 0 && m.oso.zarpas[0].tarro === 0);
  assert.ok(s.indexOf("tantea") < s.indexOf("roba"));
});
test("al engañar cambia de tarro a medio camino, con el mismo color", () => {
  const m = montar(); m.oso.ronda = 1; m.oso.zarpas[0].fase = "fuera"; pasa(m, noa(1400), .05);
  assert.equal(m.oso.zarpas[0].tarro, 1);
  pasa(m, noa(1400), MIRA + VIAJE);
  assert.equal(m.oso.zarpas[0].tarro, 2);
});
test("la gota la pega un momento y le quita el polen", () => {
  const m = montar(); m.oso.gotas = [{ x: 600, y: 380, espera: 0 }]; m.polen.lleva = "azul";
  const n = noa(600); assert.deepEqual(pasa(m, n, .2), ["gota"]);
  assert.equal(m.polen.lleva, null);
  assert.ok(n.vx < 100);
});

for (const practica of [true, false]) test(`${practica ? "la práctica" : "el duelo entero"} se gana haciendo lo que dice la flecha`, () => {
  const oso = crearOso(practica), total = cosquillasDe(practica ? PRACTICA : RONDAS);
  let gana = false, pasos = 0, segundos = 0;
  function* jugar(): Generator<Paso> {
    while (!gana && pasos++ < 900) {
      const toca = guia(oso, true), cambia = () => { const otra = guia(oso, true); return gana || otra?.que !== toca?.que || Math.abs(otra!.x - toca!.x) > 30; };
      if (!toca) { yield { hasta: () => gana || guia(oso, true) !== null }; continue; }
      // Desde arriba del todo, primero se baja.
      if (toca.que === "polen" && oso.noa.y < 400 && Math.abs(oso.noa.x - 720) < 130) yield { a: 540, hasta: ({ pies }) => pies > 440 };
      yield { a: toca.x, hasta: cambia };
      if (toca.que === "gota") { yield { sube: -999, hasta: ({ pies }) => gana || pies < 200 }; const z = oso.zarpas.find(({ intento }) => intento.color === oso.lleva); if (z) yield { a: TARROS[z.tarro].x, hasta: ({ pies }) => gana || oso.lleva === null || pies > 440 }; }
      else { let n = 30; yield { hasta: () => cambia() || --n < 0 }; }
    }
  }
  const r = recorrer(colmenaDelOso, jugar(), { limite: 2400, duelo: {
    avanzar: ({ player, polen, delta }) => { segundos += delta; if (avanzarOso(oso, player, polen!, delta).includes("gana")) gana = true; },
    empujon: () => {}, dibujar: () => {},
  } });
  assert.ok(gana, `${oso.cosquillas} de ${total}`);
  assert.equal(r.vidas, 0);
  assert.equal(oso.cosquillas, total);
  assert.ok(segundos < 180 && oso.robos <= 6, `${Math.round(segundos)} s y ${oso.robos} robos`);
});
