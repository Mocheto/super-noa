import assert from "node:assert/strict";
import test from "node:test";
import { crearGlobos } from "../partida/globos.ts";
import type { Player } from "../partida/gameState.ts";
import { recorrer, type Paso } from "../partida/jugadorAutomatico.ts";
import { ACHIS, AVISO, avanzarDragon, BOCADOS, crearDragon, cuevaDelDragon, enLaRafaga, puntaDeBoca, SITIOS, type SucesoDragon } from "./dragonResfriado.ts";

const noa = (x: number, y = 398) => ({ x, y, width: 42, height: 58, vx: 0, vy: 0, grounded: true }) as Player;
const montar = (practica = false) => ({ dragon: crearDragon(practica), volcan: crearGlobos(cuevaDelDragon.isla!.globos!, []) });
const pasa = ({ dragon, volcan }: ReturnType<typeof montar>, quien: Player, segundos: number) => { const s: SucesoDragon[] = []; for (let t = 0; t < segundos; t += .05) s.push(...avanzarDragon(dragon, quien, volcan, .05)); return s; };

test("tres llamas derriten el hielo y la guindilla se coge al tocarla", () => {
  const m = montar(), lejos = noa(600);
  for (let n = 0; n < 3; n += 1) { m.volcan.llamas = [{ x: SITIOS[0].x, y: 420, v: 0, vida: 1 }]; pasa(m, lejos, .05); }
  assert.equal(m.dragon.guindilla.como, "suelta");
  assert.deepEqual(pasa(m, noa(SITIOS[0].x - 20), .05), ["coge"]);
});
test("se la come si Noa está a la altura de la boca mientras la tiene abierta", () => {
  const m = montar(); m.dragon.guindilla.como = "lleva"; m.dragon.fase = "aviso";
  assert.deepEqual(pasa(m, noa(370, 400), .2), []);
  assert.deepEqual(pasa(m, noa(370, puntaDeBoca(m.dragon).y - 29), 1), ["lanza", "traga"]);
  assert.equal(m.dragon.comidos, 1);
});
test("el estornudo sale a la altura de la boca: agachada abajo, tras la roca o por el otro lado no alcanza", () => {
  const { dragon } = montar();
  assert.ok(enLaRafaga(dragon, noa(370, 240)));
  assert.ok(!enLaRafaga(dragon, noa(370, 398)) && !enLaRafaga(dragon, noa(1000, 240)));
  dragon.boca = 390;
  assert.ok(enLaRafaga(dragon, noa(370)) && !enLaRafaga(dragon, noa(120)));
});
test("si la pilla se hiela otra vez la guindilla, menos practicando", () => {
  for (const [practica, queda] of [[false, "hielo"], [true, "lleva"]] as const) {
    const m = montar(practica), n = noa(370, 240); m.dragon.guindilla.como = "lleva"; m.dragon.fase = "achis"; m.dragon.reloj = 0;
    assert.ok(pasa(m, n, ACHIS / 2).includes("pillada"));
    assert.equal(m.dragon.guindilla.como, queda);
    assert.ok(n.vx < 0);
  }
});

for (const practica of [true, false]) test(`${practica ? "la práctica" : "el duelo entero"} se gana con los mandos de Noa`, () => {
  const dragon = crearDragon(practica);
  let gana = false, pilladas = 0, pasos = 0, segundos = 0;
  function* jugar(): Generator<Paso> {
    while (!gana && pasos++ < 400) {
      const g = dragon.guindilla, cual = g.como, sitio = SITIOS[dragon.bocados[Math.min(dragon.comidos, dragon.bocados.length - 1)].donde], fuera = () => gana || g.como !== cual || dragon.guindilla !== g;
      if (dragon.fase === "traga" || dragon.fase === "fiesta" || cual === "vuela") { yield { hasta: () => gana || dragon.fase === "calma" }; continue; }
      const izquierda = sitio.x <= 720, globo = izquierda ? 398 : 1042, hacia = sitio.x === 720 ? 1 : izquierda ? -1 : 1;
      if (cual !== "lleva" && sitio.y < 400) {
        // En globo hasta el saliente.
        yield { a: globo, hasta: fuera }; yield { roe: true, hasta: ({ pies }) => pies <= Math.max(150, sitio.y - 20) || fuera() || pasos > 400 };
      }
      if (cual === "hielo") { yield { a: sitio.x - hacia * 62, salta: sitio.y < 400, hasta: fuera }; yield { a: sitio.x - hacia * 45, hasta: fuera }; yield { roe: true, hasta: (() => { let n = 130; return () => fuera() || --n < 0; })() }; continue; }
      if (cual === "suelta") { yield { a: sitio.x, hasta: fuera }; continue; }
      // Si cae un carámbano donde espera, se aparta.
      const cae = (x: number) => dragon.hielos.some((h) => Math.abs(h.x - x) < 60);
      if (cae(globo)) { const libre = [-95, 95, -150, 150].map((d) => globo + d).find((x) => !cae(x)) ?? globo; yield { a: libre, hasta: fuera }; yield { hasta: () => fuera() || !dragon.hielos.length }; continue; }
      yield { a: globo, hasta: () => fuera() || cae(globo) };
      // Espera abajo y, con la boca abierta, calienta o suelta para ponerse a su altura.
      yield { hasta: () => fuera() || cae(globo) || dragon.fase === "aviso" };
      for (let n = 0; n < 500 && !fuera() && dragon.fase === "aviso"; n += 1) { yield { roe: true, hasta: ({ pies }) => fuera() || dragon.fase !== "aviso" || pies - 29 <= dragon.boca + 20 }; yield { hasta: ({ pies }) => fuera() || dragon.fase !== "aviso" || pies - 29 > dragon.boca + 20 }; }
    }
  }
  const r = recorrer(cuevaDelDragon, jugar(), { limite: 1500, duelo: {
    avanzar: ({ player, volcan, delta }) => { segundos += delta; for (const s of avanzarDragon(dragon, player, volcan!, delta)) { if (s === "gana") gana = true; if (s === "pillada") pilladas += 1; } },
    empujon: () => {}, dibujar: () => {},
  } });
  assert.ok(gana, `${dragon.comidos} de ${dragon.bocados.length}, ${JSON.stringify(dragon.guindilla)}`);
  assert.equal(r.vidas, 0);
  assert.ok(segundos < 240 && pilladas <= 8, `${Math.round(segundos)} s y ${pilladas} sustos`);
  assert.ok(AVISO > 3 && BOCADOS.length === 5);
});
