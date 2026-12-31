import assert from "node:assert/strict";
import test from "node:test";
import {
  aguilaEnEscena, aguilaNueva, pasoAguila, pasoTortugas, plumaEnEscena, tocarAguila, tocarTortuga, tortugasDeFoto, tortugasEnEscena, tortugasNuevas,
  ENTRE_PASADAS_MS, ESCONDIDA_MS, HUNDIDA_MS, NADO, ORILLA, PINOS, type ContextoAguila, type ContextoFauna, type Tortugas,
} from "./casaFauna.ts";

const fijo = (n: number) => () => n;
const dia: ContextoFauna = { noche: false, clima: "sol", quieto: false };
const correr = (t: Tortugas, desde: number, hasta: number, contexto: ContextoFauna) => {
  let chapoteos = 0;
  for (let m = desde; m <= hasta; m += 80) {
    const paso = pasoTortugas(t, 80, m, contexto, fijo(0.8));
    t = paso.tortugas;
    if (paso.chapoteo) chapoteos++;
  }
  return { t, chapoteos };
};

test("las tortugas pasean por la orilla y nadan sin salirse, y la del agua bucea a veces", () => {
  let t = tortugasNuevas(0, fijo(0));
  const antes = tortugasEnEscena(t, 0, dia);
  const r = correr(t, 0, 60_000, dia);
  t = r.t;
  const [orilla, agua] = tortugasEnEscena(t, 60_000, dia);
  assert.notEqual(orilla.x, antes[0].x);
  assert.ok(orilla.x >= ORILLA.desde && orilla.x <= ORILLA.hasta);
  assert.ok(Math.abs(agua.x - NADO.x) <= NADO.rx && Math.abs(agua.y - NADO.y) <= NADO.ry);
  assert.ok(r.chapoteos >= 2);
});

test("de noche duermen y con nieve se esconden y asoma un ojo", () => {
  const t = tortugasNuevas(0, fijo(0.5));
  assert.ok(tortugasEnEscena(t, 0, { noche: true, clima: "sol" }).every((d) => d.zetas));
  assert.ok(tortugasEnEscena(t, 0, { noche: false, clima: "lluvia" }).every((d) => !d.zetas));
  const [orilla, agua] = tortugasDeFoto(false, "nieve");
  assert.equal(orilla.cuadro, 3);
  assert.deepEqual([agua.cuadro, agua.ojo], [6, true]);
  assert.equal(correr(t, 0, 60_000, { ...dia, noche: true }).chapoteos, 0);
});

test("al tocarlas se esconden: la de la orilla asoma al rato y la del agua sale cerca de los juncos", () => {
  let t = tocarTortuga(tocarTortuga(tortugasNuevas(0, fijo(0.5)), "orilla", 100), "agua", 100);
  assert.equal(tortugasEnEscena(t, 200, dia)[0].cuadro, 2);
  assert.equal(tortugasEnEscena(t, 200, dia)[1].cuadro, 6);
  assert.equal(tortugasEnEscena(t, 100 + ESCONDIDA_MS, dia)[0].cuadro, 3);
  assert.equal(tortugasEnEscena(t, 1500, dia)[1].hundida, true);
  t = pasoTortugas(t, 0, 100 + HUNDIDA_MS, dia, fijo(0.5)).tortugas;
  const agua = tortugasEnEscena(t, 100 + HUNDIDA_MS, dia)[1];
  assert.deepEqual([agua.hundida, agua.x], [undefined, NADO.x + NADO.rx]);
});

const cielo: ContextoAguila = { vista: "claro", ancho: 1680, noche: false, quieto: false, presente: true };

test("el águila pasa de día, cada 20–40 s, y nunca de noche ni antes del mundo 5", () => {
  const nueva = aguilaNueva(0, fijo(0));
  assert.equal(pasoAguila(nueva, 60_000, { ...cielo, noche: true }, fijo(0.5)).aguila.vuelo, null);
  assert.equal(pasoAguila(nueva, 60_000, { ...cielo, presente: false }, fijo(0.5)).aguila.vuelo, null);
  let a = pasoAguila(nueva, 60_000, cielo, fijo(0.9)).aguila;
  assert.ok(a.vuelo);
  assert.ok(aguilaEnEscena(a, 61_000, false));
  const fin = 60_000 + a.vuelo!.dura;
  a = pasoAguila(a, fin, cielo, fijo(0)).aguila;
  assert.equal(a.vuelo, null);
  assert.equal(a.proxima, fin + ENTRE_PASADAS_MS[0]);
});

test("a veces se posa en un pino y, al tocarla, hace un rizo y deja una pluma que cae", () => {
  const a = pasoAguila(aguilaNueva(0, fijo(0)), 10_000, cielo, fijo(0)).aguila;
  const posada = Array.from({ length: 300 }, (_, i) => aguilaEnEscena(a, 10_000 + i * 100, false)!).find((d) => d.cuadro === 4)!;
  assert.deepEqual({ x: posada.x, y: posada.y }, PINOS[0]);
  const tocada = tocarAguila(a, 11_000, false);
  assert.equal(aguilaEnEscena(tocada, 11_300, false)!.cuadro, 3);
  assert.ok(plumaEnEscena(tocada, 13_000)!.y > plumaEnEscena(tocada, 11_100)!.y);
});

test("al cambiar de pantalla o hacerse de noche se va", () => {
  const a = pasoAguila(aguilaNueva(0, fijo(0)), 10_000, cielo, fijo(0.9)).aguila;
  assert.equal(pasoAguila(a, 10_100, { ...cielo, vista: null }, fijo(0.5)).aguila.vuelo, null);
  assert.equal(pasoAguila(a, 10_100, { ...cielo, noche: true }, fijo(0.5)).aguila.vuelo, null);
});
