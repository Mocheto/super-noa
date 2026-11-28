import assert from "node:assert/strict";
import test from "node:test";
import { asegurarGatitos, casaVacia } from "./casa.ts";
import { azarDelDia, climaDeAhora, climaDePrueba, climaQueSeVe, climaSiguiente, miranPorLaVentana, temporadaDeNieve, TRAMO_MAX, TRAMO_MIN } from "./casaClima.ts";
import { decidir, nuevoAndante } from "./casaDeambular.ts";
import { HABITACION_CASA } from "./casaHabitacion.ts";
import { normalizeFotos } from "./casaFoto.ts";

const dias = (desde: Date, cuantos: number) => Array.from({ length: cuantos }, (_, i) => new Date(desde.getFullYear(), desde.getMonth(), desde.getDate() + i, 12));

const minutos = (dia: Date, cada = 1) => Array.from({ length: Math.floor(1440 / cada) }, (_, i) => new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), 0, i * cada));

test("el clima cambia en tramos de 5 a 10 minutos y es el mismo para la misma hora", () => {
  const dia = new Date(2026, 4, 10);
  const climas = minutos(dia).map(climaDeAhora);
  assert.equal(climaDeAhora(new Date(2026, 4, 10, 8, 3)), climaDeAhora(new Date(2026, 4, 10, 8, 3, 59)));
  const cambios = climas.flatMap((clima, i) => i && clima !== climas[i - 1] ? [i] : []);
  const duraciones = cambios.slice(1).map((minuto, i) => minuto - cambios[i]);
  assert.ok(duraciones.every((d) => d >= TRAMO_MIN && d <= TRAMO_MAX), `cada tramo dura de 5 a 10 minutos: ${Math.min(...duraciones)}-${Math.max(...duraciones)}`);
  assert.ok(azarDelDia("2026-05-10") >= 0 && azarDelDia("2026-05-10") < 1);
});

test("tras la lluvia, arcoíris o sol; tras la nieve, sol; nunca dos tramos iguales seguidos", () => {
  assert.equal(climaSiguiente("lluvia", 0.1, "lluvia"), "arcoiris");
  assert.equal(climaSiguiente("lluvia", 0.9, "lluvia"), "sol");
  assert.equal(climaSiguiente("nieve", 0.1, "nieve"), "sol");
  for (const antes of ["sol", "lluvia", "nieve", "arcoiris"] as const) {
    for (const tirada of [0, 0.3, 0.6, 0.99]) assert.notEqual(climaSiguiente(antes, tirada, "lluvia"), antes);
  }
});

test("nieva solo del 22 de diciembre al 31 de enero, y entonces también llueve", () => {
  assert.ok(temporadaDeNieve(new Date(2026, 11, 22)) && temporadaDeNieve(new Date(2027, 0, 31)));
  assert.ok(!temporadaDeNieve(new Date(2026, 11, 21)) && !temporadaDeNieve(new Date(2027, 1, 1)));
  const deEpoca = (desde: Date) => dias(desde, 5).flatMap((dia) => minutos(dia, 5).map(climaDeAhora));
  const invierno = deEpoca(new Date(2026, 11, 22)), primavera = deEpoca(new Date(2026, 4, 1));
  assert.ok(invierno.includes("nieve") && invierno.includes("lluvia"));
  assert.ok(!primavera.includes("nieve") && primavera.includes("lluvia") && primavera.includes("arcoiris"));
});

test("de noche el arcoíris no se ve; lluvia y nieve siguen", () => {
  assert.equal(climaQueSeVe("arcoiris", true), "sol");
  assert.equal(climaQueSeVe("arcoiris", false), "arcoiris");
  assert.equal(climaQueSeVe("nieve", true), "nieve");
  assert.ok(miranPorLaVentana("lluvia") && miranPorLaVentana("nieve") && !miranPorLaVentana("arcoiris"));
});

test("en la web se puede forzar el clima para probarlo", () => {
  assert.equal(climaDePrueba("?casaClima=nieve"), "nieve");
  assert.equal(climaDePrueba("?casaClima=granizo"), null);
  assert.equal(climaDePrueba(null), null);
});

test("con lluvia o nieve, los gatitos van a sentarse a la ventana", () => {
  const ahora = new Date(2026, 4, 10, 12);
  const gatito = asegurarGatitos(casaVacia(ahora), [1], ahora).gatitos[1];
  const ventana = HABITACION_CASA.sitios.ventana!;
  const contexto = { habitacion: HABITACION_CASA, noche: false, casaLimpia: true, alguienPide: false, sitioNoche: { x: 0, y: 0 }, azar: () => 0.1, ahora: 0 };
  const andante = nuevoAndante({ x: 300, y: 480 }, 0);
  const conLluvia = decidir(andante, gatito, [], { ...contexto, miranFuera: true });
  assert.deepEqual(conLluvia.destino, { x: ventana.x, y: ventana.y });
  const conSol = decidir(andante, gatito, [], contexto);
  assert.notDeepEqual(conSol.destino, { x: ventana.x, y: ventana.y });
});

test("la foto guarda el clima, y las antiguas (sin él) siguen valiendo", () => {
  const base = { hecha: "2026-11-23T10:00:00.000Z", vista: { x: 0, ancho: 960 }, noche: false, gatitos: [] };
  assert.equal(normalizeFotos([{ ...base, clima: "nieve" }])[0].clima, "nieve");
  assert.equal(normalizeFotos([base])[0].clima, undefined);
  assert.equal(normalizeFotos([{ ...base, clima: "granizo" }])[0].clima, undefined);
});
