import assert from "node:assert/strict";
import test from "node:test";
import { asegurarGatitos, casaVacia, cuidar } from "./casa.ts";
import { normalizeFotos } from "./casaFoto.ts";
import { dentroDelSuelo, HABITACION_CASA } from "./casaHabitacion.ts";
import { JARDIN } from "./casaJardin.ts";
import { BAJA_DEL_TREN, CASTILLO, celdaDeTarta, comerEspecial, enElVagon, jugueteBajo, mesaDeTarta, PROYECTOR, SITIO_TREN, sitiosDeJuguetes, TREN, trenEn } from "./casaPuesto.ts";
import { DECORACION_DE_SIEMPRE } from "./casaProgreso.ts";

const ahora = new Date(2026, 11, 31, 12);

test("solo los juguetes comprados se tocan y dan sitios de interés", () => {
  const enCastillo = { x: CASTILLO.left + 100, y: CASTILLO.top + 120 };
  assert.equal(jugueteBajo(enCastillo, []), null);
  assert.equal(jugueteBajo(enCastillo, ["castillo"]), "castillo");
  assert.equal(jugueteBajo({ x: enCastillo.x, y: CASTILLO.top + 20 }, ["castillo"]), null, "por encima de las almenas se toca la puerta");
  assert.equal(jugueteBajo(TREN.via, ["tren"]), "tren");
  assert.equal(jugueteBajo({ x: PROYECTOR.left + 10, y: PROYECTOR.top + 10 }, ["proyector"]), "proyector");
  assert.deepEqual(Object.keys(sitiosDeJuguetes(["proyector"])), []);
  assert.deepEqual(Object.keys(sitiosDeJuguetes(["castillo", "tren"])), ["castillo", "tren"]);
});

test("el tren sale de la parada, da la vuelta y vuelve a ella", () => {
  const cerca = (a: { x: number; y: number }, b: { x: number; y: number }) => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < 0.001);
  cerca(enElVagon(0), SITIO_TREN);
  cerca(enElVagon(TREN.vueltaMs), SITIO_TREN);
  assert.equal(trenEn(0).vagon.mira, -1);
  assert.equal(trenEn(TREN.vueltaMs / 2).vagon.mira, 1);
  assert.ok(dentroDelSuelo(HABITACION_CASA, BAJA_DEL_TREN.x, BAJA_DEL_TREN.y));
});

test("la tarta y sus asientos caben en el suelo, caiga donde caiga", () => {
  for (const estancia of [HABITACION_CASA, JARDIN]) for (const x of [-2000, 500, 3000]) for (const y of [0, 540]) {
    const { suelo } = estancia;
    for (const punto of mesaDeTarta(estancia, { x, y }).asientos) {
      assert.ok(punto.x >= suelo.izquierda && punto.x <= suelo.derecha && punto.y >= suelo.fondo && punto.y <= suelo.delante, JSON.stringify(punto));
    }
  }
  assert.deepEqual([celdaDeTarta(3, 3), celdaDeTarta(1, 3), celdaDeTarta(0, 3)], [0, 3, 4]);
});

test("una comida especial gusta siempre: sin hambre no da corazón, pero tampoco dice «ahora no»", () => {
  const casa = asegurarGatitos(casaVacia(ahora), [1], ahora);
  const comido = cuidar(casa, 1, "comer", ahora).casa;
  assert.equal(cuidar(comido, 1, "comer", ahora).respuesta, "ahoraNo");
  const especial = comerEspecial(comido, 1, ahora);
  assert.deepEqual([especial.respuesta, especial.corazon, especial.casa], ["gracias", false, comido]);
});

test("las fotos guardan el puesto y el color del helado, y leen con tolerancia", () => {
  const gatito = { mundo: 1, x: 600, y: 470, animacion: "sentado", cuadro: 0, mira: 1, sucio: false, mejorAmigo: false, arropado: false };
  const base = { hecha: ahora.toISOString(), vista: { x: 0, ancho: 600 }, decoracion: DECORACION_DE_SIEMPRE, noche: false, apagada: false };
  const [foto] = normalizeFotos([{ ...base, gatitos: [{ ...gatito, arcoiris: 2 }], puesto: { juguetes: ["tren", "cohete"], tren: 1200, estrellas: true } }]);
  assert.deepEqual(foto.puesto, { juguetes: ["tren"], tren: 1200, estrellas: true });
  assert.equal(foto.gatitos[0].arcoiris, 2);
  const [antigua] = normalizeFotos([{ ...base, gatitos: [{ ...gatito, arcoiris: "azul" }], puesto: 7 }]);
  assert.equal(antigua.puesto, undefined);
  assert.equal(antigua.gatitos[0].arcoiris, undefined);
});
