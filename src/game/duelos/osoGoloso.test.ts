import assert from "node:assert/strict";
import test from "node:test";
import { crearPolen } from "../partida/polen.ts";
import type { Player } from "../partida/gameState.ts";
import { recorrer, type Paso } from "../partida/jugadorAutomatico.ts";
import { aLaVista, avanzarOso, colmenaDelOso, cosquillasDe, crearOso, MIRA, PRACTICA, RONDAS, TARROS, VIAJE, type SucesoOso } from "./osoGoloso.ts";

const noa = (x: number, y = 398) => ({ x: x - 21, y, width: 42, height: 58, vx: 200, vy: 0, grounded: true }) as Player;
const montar = (practica = false) => ({ oso: crearOso(practica), polen: crearPolen(colmenaDelOso.isla!.jardin!) });
const pasa = ({ oso, polen }: ReturnType<typeof montar>, quien: Player, segundos: number) => { const s: SucesoOso[] = []; for (let t = 0; t < segundos; t += .05) s.push(...avanzarOso(oso, quien, polen, .05)); return s; };

test("el polen de su color le hace cosquillas; otro no, y Noa no lo pierde", () => {
  const m = montar(); pasa(m, noa(1400), MIRA + 1);
  const [zarpa] = m.oso.zarpas, al = () => noa(zarpa.x, zarpa.y - 29);
  m.polen.lleva = "rosa";
  assert.deepEqual(pasa(m, al(), .05), [], "con el puño cerrado, nada");
  pasa(m, noa(1400), VIAJE * .6);
  m.polen.lleva = "azul";
  assert.deepEqual(pasa(m, al(), .05), ["no"]);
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

for (const practica of [true, false]) test(`${practica ? "la práctica" : "el duelo entero"} se gana con los mandos de Noa`, () => {
  const oso = crearOso(practica), total = cosquillasDe(practica ? PRACTICA : RONDAS), fuentes = colmenaDelOso.isla!.jardin!.polenes;
  let gana = false, pasos = 0, segundos = 0, lleva: string | null = null, x = 620;
  function* jugar(): Generator<Paso> {
    while (!gana && pasos++ < 400) {
      const zarpa = oso.zarpas.find(aLaVista) ?? oso.zarpas.find(({ fase }) => fase === "mira");
      if (!zarpa) { yield { hasta: () => gana || oso.zarpas.some(aLaVista) }; continue; }
      const { color } = zarpa.intento;
      if (lleva !== color) { const f = [...fuentes].filter((p) => p.color === color).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]; yield { a: f.x, hasta: () => gana || lleva === color }; let n = 20; yield { hasta: () => lleva === color || --n < 0 }; continue; }
      const t = TARROS[zarpa.tarro], tarro = zarpa.tarro, ya = () => gana || lleva !== color || zarpa.tarro !== tarro || zarpa.fase === "fuera";
      if (t.y > 400) { yield { a: t.x, hasta: ya }; while (!ya()) { const g = oso.gotas.find((g) => Math.abs(g.x - x - 21) < 50); if (g) yield { a: t.x + (g.x > t.x ? -75 : 75), hasta: ya }; yield { hasta: () => ya() || !g && oso.gotas.some((o) => Math.abs(o.x - x - 21) < 50) || Boolean(g && !oso.gotas.includes(g)) }; yield { a: t.x, hasta: ya }; } continue; }
      const m = t.x < 720 || t.x === 720 && x < 720 ? 402 : 1038;
      yield { a: m, hasta: ya }; yield { sube: -999, hasta: ({ pies }) => ya() || pies < 200 }; yield { a: t.x, sube: t.y, hasta: ya }; yield { a: t.x, hasta: ya }; yield { hasta: ya };
    }
  }
  const r = recorrer(colmenaDelOso, jugar(), { limite: 2400, duelo: {
    avanzar: ({ player, polen, delta }) => { segundos += delta; x = player.x; if (avanzarOso(oso, player, polen!, delta).includes("gana")) gana = true; lleva = polen!.lleva; },
    empujon: () => {}, dibujar: () => {},
  } });
  assert.ok(gana, `${oso.cosquillas} de ${total}`);
  assert.equal(r.vidas, 0);
  assert.equal(oso.cosquillas, total);
  assert.ok(segundos < 180 && oso.robos <= 6, `${Math.round(segundos)} s y ${oso.robos} robos`);
});
