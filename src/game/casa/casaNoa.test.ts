import assert from "node:assert/strict";
import test from "node:test";
import { statSync } from "node:fs";
import { alLadoDe, avanzarNoa, cuadroDeNoa, CUENTO_MS, deprisa, dondeSeSueltaNoa, DUERME_EN, enSuCama, hojaDeNoa, LLEGA_MS, llevarNoa, mandarNoa, noaEn, nuevaNoa, paginaDelCuento, PAGINAS, pasear, posar } from "./casaNoa.ts";
import { guardarFoto, normalizeFotos, type FotoCasa } from "./casaFoto.ts";
import { normalizeCasa } from "./casaProgreso.ts";
import { JARDIN } from "./casaJardin.ts";
import { HABITACION_CASA } from "./casaHabitacion.ts";
import { trajesDisponibles } from "../progreso/trajes.ts";

const casa = { gatitos: {}, huellas: [], calculadoEn: "2026-01-01T10:00:00.000Z", presentados: [] };

test("cada ropa tiene su hoja", () => {
  for (const ropa of [...trajesDisponibles(), "pijama" as const]) assert.ok(statSync(`public/${hojaDeNoa(ropa).slice(2)}`).size > 0);
});

test("a por un gatito no tarda más de LLEGA_MS, aunque esté lejos", () => {
  const desde = { x: -300, y: 500 };
  const hasta = { x: 1500, y: 420 };
  const noa = mandarNoa(nuevaNoa(desde, 0), hasta, 0, { pose: "acaricia", ms: 1000, velocidad: deprisa(desde, hasta) });
  const hecho = avanzarNoa(noa, LLEGA_MS + 1, LLEGA_MS);
  assert.equal(hecho.llega, true);
  assert.equal(hecho.noa.x, hasta.x);
  assert.equal(cuadroDeNoa(hecho.noa, LLEGA_MS), 5);
});

test("se agacha al lado que cabe, mirando al gatito", () => {
  assert.equal(alLadoDe({ x: 500, y: 450 }, -330).mira, 1);
  assert.equal(alLadoDe({ x: -320, y: 450 }, -330).mira, -1);
});

test("al pasear se queda en el suelo; de noche no cruza la puerta", () => {
  for (const noche of [false, true]) {
    const noa = pasear(nuevaNoa({ x: 0, y: 500 }, 0), JARDIN.suelo, JARDIN.sitios.puerta, () => 0, 0, noche);
    assert.equal(noa.tarea?.que, noche ? undefined : "puerta");
  }
});

test("el cuento pasa sus páginas y acaba", () => {
  const noa = posar(nuevaNoa({ x: 0, y: 0 }, 0), "lee", CUENTO_MS, 0);
  assert.equal(paginaDelCuento(noa, 0), 0);
  assert.equal(paginaDelCuento(noa, CUENTO_MS), PAGINAS - 1);
  assert.equal(cuadroDeNoa(noa, 100), 10);
});

test("cada sitio donde se suelta", () => {
  const en = (x: number, y: number, estancia: "habitacion" | "jardin" = "habitacion") => dondeSeSueltaNoa({ x, y: y - 130 }, { x, y }, { estancia, acostando: false });
  assert.equal(en(HABITACION_CASA.sitios.cojin.x, HABITACION_CASA.sitios.cojin.y), "cojin");
  assert.equal(en(1400, 470), "cama");
  assert.equal(en(1560, 440), "estanteria");
  assert.equal(en(-215, 420), "pecera");
  assert.equal(en(740, 410), "ventana");
  assert.equal(en(140, 420), "puerta");
  assert.equal(en(600, 500), "suelo");
  assert.equal(en(600, 485, "jardin"), "colchoneta");
});

test("solo se guarda en qué estancia está", () => {
  assert.equal(noaEn(casa), "habitacion");
  const fuera = llevarNoa(casa, "jardin");
  assert.equal(noaEn(normalizeCasa(fuera)!), "jardin");
  assert.equal("noaEnJardin" in llevarNoa(fuera, "habitacion"), false);
});

test("las fotos guardan a Noa, también en la alcoba; las de antes quedan sin ella", () => {
  const foto: FotoCasa = { hecha: "2026-01-01T10:00:00.000Z", vista: { x: 680, ancho: 960 }, decoracion: {} as FotoCasa["decoracion"], noche: true, apagada: false, gatitos: [],
    noa: { x: 1360, y: 450, cuadro: 13, mira: 1, ropa: "pijama", arropada: true } };
  const [leida] = normalizeFotos(guardarFoto(casa, foto).fotos);
  assert.deepEqual(leida.noa, foto.noa);
  assert.equal(leida.vista.x, 680);
  const sin: FotoCasa = { ...foto };
  delete sin.noa;
  assert.equal(normalizeFotos([sin])[0].noa, undefined);
});

test("de camino a la cama aún no se la arropa", () => {
  const yendo = mandarNoa(nuevaNoa({ x: 0, y: 500 }, 0), DUERME_EN, 0, { pose: "duerme", ms: Infinity, velocidad: 260 });
  assert.equal(enSuCama(yendo), false);
  assert.equal(enSuCama(avanzarNoa(yendo, 60_000, 60_000).noa), true);
});

test("recién echada a andar, con el reloj del dibujo un poco atrasado, ya da un paso", () => {
  assert.equal(cuadroDeNoa(mandarNoa(nuevaNoa({ x: 0, y: 500 }, 0), { x: 200, y: 500 }, 1000), 950), 1);
});
