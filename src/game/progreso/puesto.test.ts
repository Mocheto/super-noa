import assert from "node:assert/strict";
import test from "node:test";
import { comprar, comprarTraje as cobrarTraje, impedimento, MAX_ESPECIAL, normalizePuesto, quedan, sacarEspecial, PRECIO_TRAJE, saldoDe, TOPE_BIENVENIDA, tieneJuguete, tieneTraje } from "./puesto.ts";
import { abrirPuesto, comprarEnPuesto, comprarTraje, ponerTraje, darEspecialDelPuesto } from "./progressAcciones.ts";
import { collectLifetimeApples, emptyProgress, fusionarProgreso, lifetimeApples, parseProgress, resetCampaignProgress, serializeProgress } from "./progress.ts";

test("el saldo de bienvenida tiene un tope y lo que se coge después cuenta entero", () => {
  assert.equal(saldoDe(undefined, 12), 12);
  assert.equal(saldoDe(undefined, 500), TOPE_BIENVENIDA);
  const progreso = collectLifetimeApples(abrirPuesto({ ...emptyProgress, totalApples: 500 }), 7);
  assert.equal(saldoDe(progreso.puesto, lifetimeApples(progreso)), TOPE_BIENVENIDA + 7);
  // Quien empieza de cero no tiene tope.
  const nuevo = collectLifetimeApples(abrirPuesto(emptyProgress), 200);
  assert.equal(saldoDe(nuevo.puesto, lifetimeApples(nuevo)), 200);
});

test("comprar gasta el saldo, pero no baja el total de siempre", () => {
  const antes = { ...emptyProgress, totalApples: 45 };
  const con = comprarEnPuesto(comprarEnPuesto(antes, "tren"), "tarta");
  assert.equal(lifetimeApples(con), 45);
  assert.equal(con.achievedAt, antes.achievedAt);
  assert.equal(saldoDe(con.puesto, 45), 0);
  assert.ok(tieneJuguete(con.puesto, "tren"));
  assert.equal(quedan(con.puesto, "tarta"), 1);
  assert.equal(impedimento(con.puesto, 45, "helado"), "faltan");
  assert.equal(comprarEnPuesto(con, "helado"), con);
});

test("un juguete se compra una vez y la cesta tiene un máximo", () => {
  const castillo = comprar(undefined, 60, "castillo");
  assert.equal(impedimento(castillo, 60, "castillo"), "tuyo");
  assert.equal(comprar(castillo, 60, "castillo"), castillo);
  const llena = { perdonadas: 0, gastadas: 0, juguetes: [], compradas: { tarta: MAX_ESPECIAL }, dadas: {} };
  assert.equal(impedimento(llena, 500, "tarta"), "lleno");
});

test("dar una comida especial la gasta; sin ninguna, no cambia nada", () => {
  const una = comprarEnPuesto({ ...emptyProgress, totalApples: 10 }, "galleta");
  const dada = darEspecialDelPuesto(una, "galleta");
  assert.equal(quedan(dada.puesto, "galleta"), 0);
  assert.equal(darEspecialDelPuesto(dada, "galleta"), dada);
  assert.equal(sacarEspecial(undefined, "tarta"), undefined);
});

test("se guarda, se lee con tolerancia y falta en los guardados de antes", () => {
  const con = comprarEnPuesto({ ...emptyProgress, totalApples: 60 }, "castillo");
  assert.deepEqual(parseProgress(serializeProgress(con)).puesto, con.puesto);
  assert.equal(parseProgress(serializeProgress(emptyProgress)).puesto, undefined);
  assert.equal(normalizePuesto("roto"), undefined);
  assert.deepEqual(normalizePuesto({ perdonadas: -3, gastadas: "x", juguetes: ["tren", "nave", "tren"], compradas: { tarta: 2, pizza: 4 }, dadas: null }),
    { perdonadas: 0, gastadas: 0, juguetes: ["tren"], compradas: { tarta: 2 }, dadas: {} });
});

test("dos pestañas que compran a la vez no pierden nada", () => {
  const base = { ...emptyProgress, totalApples: 60 };
  const fusion = fusionarProgreso(comprarEnPuesto(base, "castillo"), comprarEnPuesto(base, "tarta"));
  assert.ok(tieneJuguete(fusion.puesto, "castillo"));
  assert.equal(quedan(fusion.puesto, "tarta"), 1);
  assert.equal(lifetimeApples(fusion), 60);
});

test("un traje de pago se compra una vez, con el mismo saldo que el puesto, y queda puesto", () => {
  const antes = { ...emptyProgress, totalApples: 45 };
  assert.equal(ponerTraje(antes, "maga"), antes);
  const con = comprarTraje(antes, "maga");
  assert.equal(con.traje, "maga");
  assert.ok(tieneTraje(con.puesto, "maga"));
  assert.equal(lifetimeApples(con), 45);
  assert.equal(saldoDe(con.puesto, 45), 45 - PRECIO_TRAJE);
  assert.equal(cobrarTraje(con.puesto, 500, "maga"), con.puesto);
  assert.equal(comprarTraje(con, "bombera"), con);
  assert.equal(comprarEnPuesto(con, "castillo"), con);
  // Los libres no se cobran, y se puede ir y volver sin pagar otra vez.
  assert.equal(comprarTraje(antes, "pirata"), antes);
  assert.equal(ponerTraje(ponerTraje(con, "peto"), "maga").traje, "maga");
});

test("los trajes comprados se guardan, se leen con tolerancia y sobreviven a dos pestañas", () => {
  const base = { ...emptyProgress, totalApples: 60 };
  const con = comprarTraje(base, "astronauta");
  assert.deepEqual(parseProgress(serializeProgress(con)), con);
  assert.deepEqual(normalizePuesto({ trajes: ["maga", "pirata", "sirena", "maga"] })?.trajes, ["maga"]);
  assert.equal("trajes" in normalizePuesto({ gastadas: 5 })!, false);
  const fusion = fusionarProgreso(con, comprarTraje(base, "maga"));
  assert.ok(tieneTraje(fusion.puesto, "astronauta") && tieneTraje(fusion.puesto, "maga"));
  // Lo compró otra pestaña con un guardado sin trajes aquí: no se pierde en ningún sentido.
  const juguete = comprarEnPuesto(base, "castillo");
  for (const mezcla of [fusionarProgreso(con, juguete), fusionarProgreso(juguete, con)]) assert.ok(tieneTraje(mezcla.puesto, "astronauta") && tieneJuguete(mezcla.puesto, "castillo"));
  assert.equal(tieneTraje(resetCampaignProgress(con).puesto, "astronauta"), false);
});

test("al borrar el progreso, el puesto vuelve a la bienvenida y el total del tablón se conserva", () => {
  const borrado = resetCampaignProgress(comprarEnPuesto({ ...emptyProgress, totalApples: 300 }, "tren"));
  assert.equal(borrado.puesto, undefined);
  assert.equal(lifetimeApples(borrado), 300);
  assert.equal(saldoDe(borrado.puesto, 300), TOPE_BIENVENIDA);
});
