import assert from "node:assert/strict";
import test from "node:test";
import { asegurarGatitos, casaVacia } from "./casaProgreso.ts";
import { conNecesidadesDePrueba, conRegaloDePrueba, pruebasDeCasa } from "./casaPruebas.ts";

test("abrir el bosque, las copas o la jaula solo vale en desarrollo; el clima y el regalo, también publicados", () => {
  const busqueda = "?prueba=casa&bosque=1&copas=1&jaula=1&casaClima=nieve&casaRegalo=1";
  const publicada = pruebasDeCasa(busqueda, false);
  assert.deepEqual([publicada.verBosque, publicada.verCopas, publicada.verJaula], [false, false, false]);
  assert.equal(publicada.clima, "nieve");
  assert.equal(publicada.regalo, true);
  const desarrollo = pruebasDeCasa(busqueda, true);
  assert.deepEqual([desarrollo.verBosque, desarrollo.verCopas, desarrollo.verJaula], [true, true, true]);
  assert.equal(pruebasDeCasa("", true).clima, null);
});

test("con casaRegalo=1 espera un regalo, y nunca dos", () => {
  const regalos = { ganados: [], recibidos: 0, abiertos: 0 };
  const uno = conRegaloDePrueba(regalos, pruebasDeCasa("?casaRegalo=1", false));
  assert.equal(uno.recibidos, 1);
  assert.equal(conRegaloDePrueba(uno, pruebasDeCasa("?casaRegalo=1", false)), uno);
  assert.equal(conRegaloDePrueba(regalos, pruebasDeCasa("", false)), regalos);
});

test("con casaNecesidades=pide piden todo; con senota, dan pistas; sin nada, la casa no cambia", () => {
  const ahora = new Date(2026, 11, 3, 12);
  const casa = asegurarGatitos(casaVacia(ahora), [1, 2], ahora);
  assert.equal(conNecesidadesDePrueba(casa, pruebasDeCasa("", false)), casa);
  const pide = conNecesidadesDePrueba(casa, pruebasDeCasa("?casaNecesidades=pide", false));
  assert.deepEqual(Object.values(pide.gatitos[1].necesidades), [1, 1, 1, 1]);
  const senota = conNecesidadesDePrueba(casa, pruebasDeCasa("?casaNecesidades=senota", false));
  assert.deepEqual(Object.values(senota.gatitos[2].necesidades), [0.6, 0.6, 0.6, 0.6]);
});
