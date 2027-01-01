import assert from "node:assert/strict";
import test from "node:test";
import { crearRoer, type EstadoRoer } from "../partida/roer.ts";
import { recorrer, type Paso } from "../partida/jugadorAutomatico.ts";
import { islaLevels } from "../niveles/islaRatoncita.ts";
import { avanzarRata, crearRata, escondites, esSuelo, ganada, llevarErizo, PARTES, parteDe, PRACTICA, quesoDeLaReina, seAsoma, type EstadoRata } from "./rataReina.ts";

const quesos = quesoDeLaReina.isla!.quesos, LEJOS = { x: 0, y: 430, width: 28, height: 26 };
const paso = (rata: EstadoRata, roer: EstadoRoer, comido = -1, noa = LEJOS, delta = .05) => avanzarRata(rata, noa, quesos, escondites, roer, comido, delta, () => 0);
const roe = (rata: EstadoRata, roer: EstadoRoer, cual: number) => { roer.comidos.add(cual); return paso(rata, roer, cual); };
const espera = (rata: EstadoRata, roer: EstadoRoer, segundos: number) => { const sucesos = []; for (let t = 0; t < segundos; t += .05) { const suceso = paso(rata, roer); if (suceso) sucesos.push(suceso); } return sucesos; };

test("es el guardián de la última pantalla de la ratoncita", () => {
  assert.equal(islaLevels.find(({ id }) => id === "R-3")!.boss, "rat-queen");
  assert.ok(escondites.some((i) => esSuelo(quesos[i])) && escondites.some((i) => !esSuelo(quesos[i])));
});

test("se la pilla al roer su escondite, cinco veces, y siempre vuelve a esconderse donde toca", () => {
  const rata = crearRata(escondites[0]), roer = crearRoer();
  for (let n = 1; n <= PARTES.length; n += 1) {
    assert.equal(esSuelo(quesos[rata.celda]), parteDe(rata).donde === "suelo");
    assert.ok(escondites.includes(rata.celda));
    assert.equal(roe(rata, roer, rata.celda), "pillada");
    assert.equal(rata.pillada, n);
    const sucesos = espera(rata, roer, 3);
    assert.equal(sucesos.at(-1), n < PARTES.length ? "llega" : "gana");
    if (n < PARTES.length) assert.equal(roer.comidos.has(rata.celda), false, "su escondite está entero al llegar");
  }
  assert.ok(ganada(rata));
});

test("se escapa al acercarse Noa, tantas veces como diga la parte", () => {
  const rata = crearRata(escondites[0]), roer = crearRoer();
  roe(rata, roer, rata.celda); espera(rata, roer, 3);
  const cerca = () => { const q = quesos[rata.celda]; return { ...LEJOS, x: q.x, y: q.y - 60 }; };
  assert.equal(paso(rata, roer, -1, cerca()), "huye");
  espera(rata, roer, 2);
  assert.equal(paso(rata, roer, -1, cerca()), null, "ya no le quedan huidas");
});

test("lo roído vuelve a crecer, pero no encima de Noa", () => {
  const rata = crearRata(escondites[0]), roer = crearRoer(), q = quesos[0];
  roer.comidos.add(0); paso(rata, roer, 0);
  for (let t = 0; t < 12; t += .05) paso(rata, roer, -1, { ...LEJOS, x: q.x + 10, y: q.y + 10 });
  assert.ok(roer.comidos.has(0));
  paso(rata, roer);
  assert.equal(roer.comidos.has(0), false);
});

test("el erizo entra por el lado contrario a Noa y se va en la celebración", () => {
  const rata = crearRata(escondites[0]), erizo = { x: 690, vx: 42, width: 110, minX: 150, maxX: 810, active: true };
  llevarErizo(rata, erizo, 100);
  assert.equal(erizo.active, false, "al principio no sale");
  rata.pillada = 2;
  llevarErizo(rata, erizo, 100);
  assert.deepEqual([erizo.active, erizo.x, erizo.vx], [true, 700, -125]);
  rata.festejo = 1;
  llevarErizo(rata, erizo, 100);
  assert.equal(erizo.active, false);
});

test("cuando asoma a ratos, se la ve al menos un tercio del tiempo", () => {
  const rata = { ...crearRata(escondites[0]), pillada: 3 };
  const visto = Array.from({ length: 300 }, (_, n) => seAsoma({ ...rata, reloj: n / 100 })).filter(Boolean).length;
  assert.ok(visto >= 100 && visto < 300);
});

for (const [nombre, partes] of [["la práctica", PRACTICA], ["el duelo entero", PARTES]] as const) test(`${nombre} se gana con los mandos de Noa y sin perder corazones`, () => {
  const rata = crearRata(escondites[0], partes);
  let gana = false, empujones = 0;
  function* jugar(): Generator<Paso> {
    while (!gana) {
      const celda = rata.celda, q = quesos[celda], x = q.x + 24, vez = rata.pillada, cambia = () => gana || rata.celda !== celda || rata.pillada !== vez;
      if (rata.festejo > 0 || rata.viaje > 0) { yield { hasta: () => gana || (rata.festejo === 0 && rata.viaje === 0), si: () => false }; continue; }
      if (esSuelo(q)) { yield { a: x, hasta: cambia, roe: true }; yield { a: x, cava: 504, hasta: cambia }; continue; }
      // Por las cucharas de la izquierda hasta lo alto del queso, y a cavar.
      yield { a: 50 };
      yield { a: 46, sube: 360 }; yield { a: 98, sube: 264 }; yield { a: 46, sube: 168 }; yield { a: 98, sube: 72 };
      yield { a: x, hasta: cambia }; yield { a: x, cava: q.y + 48, hasta: cambia };
    }
  }
  const r = recorrer(quesoDeLaReina, jugar(), { limite: 1500, duelo: {
    avanzar: ({ player, enemies, roer, comido, delta }) => { if (avanzarRata(rata, player, quesos, escondites, roer, comido, delta, () => .5) === "gana") gana = true; for (const erizo of enemies) llevarErizo(rata, erizo, player.x); },
    empujon: () => { empujones += 1; }, dibujar: () => {},
  } });
  assert.ok(gana);
  assert.equal(r.vidas, 0);
  assert.ok(empujones < 12);
});
