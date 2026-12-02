import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ANCHO_CLARO, bichoVivo, estadoDeRana, estanqueNuevo, esperaDeCroar, pasoEstanque, posicionBicho, puedeSaltarSola, SITIOS_ESTANQUE, tocarRana,
  type Contexto, type Estanque,
} from "./casaEstanque.ts";

const dia: Contexto = { noche: false, clima: "sol", quieto: false };
const fijo = (...valores: number[]) => { let i = 0; return () => valores[i++ % valores.length]; };
const correr = (e: Estanque, desde: number, hasta: number, contexto: Contexto, azar: () => number) => {
  const eventos: string[] = [];
  for (let t = desde; t <= hasta; t += 80) {
    const paso = pasoEstanque(e, t, contexto, azar);
    e = paso.estanque;
    eventos.push(...paso.eventos.map((v) => v.tipo));
  }
  return { e, eventos };
};

test("el estanque tiene tres ranas en sitios distintos, dentro del claro alargado", () => {
  const e = estanqueNuevo(0, fijo(0.5));
  assert.equal(e.ranas.length, 3);
  assert.equal(new Set(e.ranas.map((r) => r.sitio)).size, 3);
  assert.ok(SITIOS_ESTANQUE.every((s) => s.x > 1280 && s.x < ANCHO_CLARO));
});

test("croan de una en una y más de noche que de día", () => {
  const { eventos } = correr(estanqueNuevo(0, fijo(0)), 0, 60_000, dia, fijo(0.5));
  assert.ok(eventos.filter((v) => v === "croa").length >= 2);
  // Nunca dos croan a la vez: entre dos «croa» seguidos hay al menos lo que dura un croar.
  let e = estanqueNuevo(0, fijo(0));
  let ultimo = -Infinity;
  for (let t = 0; t <= 60_000; t += 80) {
    const paso = pasoEstanque(e, t, dia, fijo(0.5));
    e = paso.estanque;
    if (paso.eventos.some((v) => v.tipo === "croa")) { assert.ok(t - ultimo >= 800); ultimo = t; }
  }
  assert.ok(esperaDeCroar({ ...dia, noche: true }, 1) < esperaDeCroar(dia, 1));
  assert.ok(esperaDeCroar({ ...dia, clima: "nieve" }, 0) > esperaDeCroar(dia, 0));
});

test("con lluvia, nieve o movimiento tranquilo no saltan solas", () => {
  assert.equal(puedeSaltarSola(dia), true);
  assert.equal(puedeSaltarSola({ ...dia, clima: "lluvia" }), false);
  assert.equal(puedeSaltarSola({ ...dia, clima: "nieve" }), false);
  assert.equal(puedeSaltarSola({ ...dia, quieto: true }), false);
  const { eventos } = correr(estanqueNuevo(0, fijo(0)), 0, 120_000, { ...dia, clima: "lluvia" }, fijo(0.3));
  assert.ok(!eventos.includes("salta"));
  assert.ok(correr(estanqueNuevo(0, fijo(0)), 0, 120_000, dia, fijo(0.3)).eventos.includes("salta"));
});

test("al tocar una rana, salta al agua, está sumergida y vuelve a un nenúfar libre", () => {
  const inicio = estanqueNuevo(0, fijo(0.5));
  const { estanque, eventos } = tocarRana(inicio, 1, 1000, dia, fijo(0.5));
  assert.deepEqual(eventos.map((v) => v.tipo), ["chapuzon"]);
  assert.equal(estadoDeRana(estanque.ranas[1], 1100).pose, "agachada");
  assert.equal(estadoDeRana(estanque.ranas[1], 2500).agua, true);
  const { e } = correr(estanque, 1080, 12_000, dia, fijo(0.5));
  const rana = e.ranas[1];
  assert.equal(rana.accion, null);
  assert.equal(estadoDeRana(rana, 12_000).agua, false);
  // Nadie comparte sitio.
  assert.equal(new Set(e.ranas.map((r) => r.sitio)).size, 3);
});

test("con nieve da un saltito sobre el hielo y vuelve a su sitio", () => {
  const inicio = estanqueNuevo(0, fijo(0.5));
  const nieve: Contexto = { ...dia, clima: "nieve" };
  const { estanque, eventos } = tocarRana(inicio, 0, 500, nieve, fijo(0.5));
  assert.deepEqual(eventos.map((v) => v.tipo), ["hielo"]);
  const sitio = estanque.ranas[0].sitio;
  const alto = estadoDeRana(estanque.ranas[0], 500 + 300);
  assert.ok(alto.y < SITIOS_ESTANQUE[sitio].y && !alto.agua);
  const { e } = correr(estanque, 580, 3000, nieve, fijo(0.5));
  assert.equal(e.ranas[0].sitio, sitio);
  assert.equal(e.ranas[0].accion, null);
});

test("de día salen moscas, de noche luciérnagas y con lluvia ninguna", () => {
  const tipos = (contexto: Contexto) => {
    const { e } = correr(estanqueNuevo(0, fijo(0.5)), 0, 6000, contexto, fijo(0.7));
    return new Set(e.bichos.map((b) => b.tipo));
  };
  assert.deepEqual([...tipos(dia)], ["mosca"]);
  assert.deepEqual([...tipos({ ...dia, noche: true })], ["luciernaga"]);
  assert.equal(tipos({ ...dia, clima: "lluvia" }).size, 0);
  const b = { id: 1, tipo: "mosca" as const, nace: 0, dura: 9000, sentido: 1 as const, altura: 380 };
  assert.ok(posicionBicho(b, 0).x < posicionBicho(b, 9000).x);
  assert.equal(bichoVivo(b, 9000), false);
});

test("si un bicho pasa cerca, la rana saca la lengua y se lo come solo", () => {
  let e = estanqueNuevo(0, fijo(0.99));
  const rana = e.ranas[1];
  const pos = SITIOS_ESTANQUE[rana.sitio];
  // Una mosca justo encima de la rana.
  e = { ...e, bichos: [{ id: 50, tipo: "mosca", nace: 0, dura: 20_000, sentido: 1, altura: pos.y - 20 }], siguienteBicho: 51, proxBichos: 1e9 };
  const llega = (1330 + 0) + (pos.x - 1330);
  const momento = Math.round(((llega - 1330) / 340) * 20_000);
  let eventos: string[] = [];
  let hubo = false;
  for (let t = momento - 2000; t <= momento + 2000; t += 80) {
    const paso = pasoEstanque(e, t, dia, fijo(0.99));
    e = paso.estanque;
    eventos = [...eventos, ...paso.eventos.map((v) => v.tipo)];
    if (e.ranas.some((r) => r.accion?.tipo === "lengua")) hubo = true;
  }
  assert.ok(hubo, "sacó la lengua");
  assert.ok(eventos.includes("nam"));
  assert.equal(e.bichos.length, 0);
});
