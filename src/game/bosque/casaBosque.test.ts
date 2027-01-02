import assert from "node:assert/strict";
import test from "node:test";
import { avanzar } from "../casa/casa.ts";
import {
  ANIMALES, ANUNCIO_MAX_MS, ANUNCIO_MIN_MS, acariciarBosque, anunciar, bocadilloBosque, bosqueAbierto, cambiarNido, cestaDe, darDeComerBosque,
  devolver, estaListo, jugarBosque, llegadasBosque, meterAnimales, pasear, nuevoAndarin, PASEO_CON_MAL_TIEMPO, pistaDeComida, RECARGA_MS,
  recoger, robar, SITIOS_BOSQUE, sitiosALaVista, uluDespierto, salidaAbierta, sitiosPorConocer, guaridaDe, saltoDelAro, darMiel, rodar, type BosqueProgress,
} from "./casaBosque.ts";
import { conMundosCompletos } from "../casa/casaRescate.ts";
import { casaVacia, MAX_CESTA, normalizeBosque, normalizeCasa } from "../casa/casaProgreso.ts";

const ahora = new Date(2026, 10, 28, 10, 0);
const con = (cesta: Partial<Record<"bellota" | "seta" | "pina", number>> = {}, hambre = 1): BosqueProgress => {
  const base = meterAnimales(undefined, ["nube", "ulu"], ahora);
  base.animales!.nube!.necesidades = { comer: hambre, mimos: 1, jugar: 1 };
  return { ...base, cesta: { bellota: 0, seta: 0, pina: 0, ...cesta } };
};
const mundos = (hasta: number) => conMundosCompletos({}, hasta);

test("el portillo se abre con el mundo 3 y los animales llegan con el suyo; Ulu, en las copas", () => {
  assert.equal(bosqueAbierto(mundos(2)), false);
  assert.equal(bosqueAbierto(mundos(3)), true);
  assert.deepEqual(llegadasBosque(undefined, mundos(3), "lobitos"), ["nube", "carbon"]);
  assert.deepEqual(llegadasBosque(undefined, mundos(12), "claro"), []);
  assert.deepEqual(llegadasBosque(undefined, mundos(4), "copas"), ["ulu"]);
  assert.deepEqual(llegadasBosque(undefined, mundos(12), "zorritos"), ["chispa", "mandarina"]);
  assert.equal(salidaAbierta(undefined, mundos(3), "lobitos"), true);
  assert.equal(salidaAbierta(undefined, mundos(3), "zorritos"), false);
  assert.equal(salidaAbierta(undefined, mundos(12), "zorritos"), true);
  assert.deepEqual(llegadasBosque(meterAnimales(undefined, ["nube", "carbon"], ahora), mundos(3), "lobitos"), []);
});

test("comer gasta de la cesta solo con hambre, da corazón y descubre la favorita", () => {
  const sin = darDeComerBosque(con({ pina: 0 }), "nube", "pina", ahora);
  assert.equal(sin.respuesta, "noQueda");
  const harto = darDeComerBosque(con({ pina: 2 }, 0), "nube", "pina", ahora);
  assert.equal(harto.respuesta, "ahoraNo");
  assert.equal(cestaDe(harto.bosque).pina, 2);
  const come = darDeComerBosque(con({ pina: 2 }), "nube", "pina", ahora);
  assert.equal(come.respuesta, "gracias");
  assert.equal(come.favorita, true);
  assert.equal(come.corazon, true);
  assert.equal(cestaDe(come.bosque).pina, 1);
  assert.equal(come.bosque.animales!.nube!.favoritaDescubierta, true);
  const otra = darDeComerBosque(con({ seta: 1 }), "nube", "seta", ahora);
  assert.equal(otra.respuesta, "gracias");
  assert.equal(otra.favorita, false);
});

test("caricia y juego como en los gatitos: tres juegos, dos corazones al día", () => {
  const caricia = acariciarBosque(con(), "nube", ahora);
  assert.equal(caricia.respuesta, "gracias");
  assert.equal(acariciarBosque(caricia.bosque, "nube", ahora).respuesta, "ronronea");
  let estado = con();
  const respuestas = [];
  for (let i = 0; i < 3; i++) { const r = jugarBosque(estado, "nube", ahora); estado = r.bosque; respuestas.push(r.respuesta); }
  assert.deepEqual(respuestas, ["sigueJugando", "sigueJugando", "gracias"]);
  const comio = darDeComerBosque({ ...estado, cesta: { bellota: 1, seta: 0, pina: 0 } }, "nube", "bellota", ahora);
  assert.equal(comio.respuesta, "gracias");
  assert.equal(comio.bosque.animales!.nube!.corazones, 2);
  const tercero = acariciarBosque(comio.bosque, "nube", ahora);
  assert.equal(tercero.corazon, false);
});

test("las necesidades suben con las de los gatitos y piden comer a las 6 h despierto", () => {
  const casa = { ...casaVacia(ahora), bosque: meterAnimales(undefined, ["nube"], ahora) };
  const luego = avanzar(casa, new Date(ahora.getTime() + 6 * 3_600_000));
  assert.equal(bocadilloBosque(luego.bosque!.animales!.nube), "comer");
  assert.equal(luego.bosque!.animales!.nube!.necesidades.jugar < 1, true);
});

test("la cesta tiene cinco de cada cosa y los sitios vuelven a los tres minutos", () => {
  let bosque: BosqueProgress = {};
  for (let i = 0; i < MAX_CESTA; i++) bosque = recoger(bosque, "seta").bosque;
  assert.equal(recoger(bosque, "seta").cabe, false);
  assert.equal(cestaDe(bosque).seta, MAX_CESTA);
  const sitio = SITIOS_BOSQUE[0];
  assert.equal(estaListo({}, sitio, 0), true);
  assert.equal(estaListo({ [sitio.id]: 1000 }, sitio, 1000 + RECARGA_MS - 1), false);
  assert.equal(estaListo({ [sitio.id]: 1000 }, sitio, 1000 + RECARGA_MS), true);
  assert.deepEqual(pistaDeComida({}, "pina", 0), { brillan: ["pina-1", "pina-2"], brote: null });
  assert.deepEqual(pistaDeComida({ "pina-1": 100, "pina-2": 50 }, "pina", 200), { brillan: [], brote: "pina-2" });
});

test("con cinco de una cosa, esa cosa deja de salir hasta que se gasta alguna", () => {
  const ids = (bosque: BosqueProgress) => sitiosALaVista({}, bosque, "claro", 0).map((sitio) => sitio.comida);
  assert.equal(ids({}).filter((c) => c === "seta").length, 2);
  const llena: BosqueProgress = { cesta: { bellota: 0, seta: MAX_CESTA, pina: 0 } };
  assert.equal(ids(llena).includes("seta"), false);
  assert.equal(ids(llena).includes("bellota"), true);
  assert.equal(ids({ cesta: { bellota: 0, seta: MAX_CESTA - 1, pina: 0 } }).includes("seta"), true);
  assert.deepEqual(sitiosALaVista({}, { cesta: { bellota: MAX_CESTA, seta: 0, pina: 0 } }, "copas", 0), []);
});

test("Avellana roba una cosa de la cesta y se puede devolver; con la cesta vacía, nada", () => {
  assert.equal(robar({}, 0.5), null);
  const robo = robar(con({ pina: 1 }), 0)!;
  assert.equal(robo.comida, "pina");
  assert.equal(cestaDe(robo.bosque).pina, 0);
  assert.equal(cestaDe(devolver(robo.bosque, robo.comida)).pina, 1);
});

test("Ulu despierto de noche o recién despertado; el nido cambia por partes", () => {
  assert.equal(uluDespierto(true, 0, 5000), true);
  assert.equal(uluDespierto(false, 6000, 5000), true);
  assert.equal(uluDespierto(false, 4000, 5000), false);
  assert.deepEqual(cambiarNido({}, "adorno", 3).nido, { lecho: 0, adorno: 3 });
});

test("los anuncios del jardín van cada 40 a 90 segundos y de noche ulula más", () => {
  for (let i = 0; i < 20; i++) {
    const { esperaMs } = anunciar(() => i / 20, false);
    assert.equal(esperaMs >= ANUNCIO_MIN_MS && esperaMs <= ANUNCIO_MAX_MS, true);
  }
  assert.equal(anunciar(() => 0.5, true).tipo, "buho");
  assert.notEqual(anunciar(() => 0.5, false).tipo, "buho");
});

test("pasean cerca de su guarida y con mal tiempo, más cerca", () => {
  let a = nuevoAndarin("nube", 0, 0);
  a = pasear("nube", { ...a, hasta: 0 }, 100, 10_000, () => 1, true);
  assert.equal(Math.abs(a.destino!.x - guaridaDe("nube").x) <= PASEO_CON_MAL_TIEMPO, true);
});

test("cada lobito pasea por su lado de la guarida, sin juntarse", () => {
  const hasta = (id: "nube" | "carbon", tirada: number) =>
    pasear(id, { ...nuevoAndarin(id, id === "nube" ? 0 : 1, 0), hasta: 0 }, 100, 10_000, () => tirada, false).destino!.x;
  assert.ok(hasta("carbon", 0) - hasta("nube", 1) >= 150);
});

test("el bosque se guarda y se lee de forma tolerante", () => {
  assert.equal(normalizeBosque(undefined, "2026-11-28"), undefined);
  assert.equal(normalizeBosque({}, "2026-11-28"), undefined);
  const leido = normalizeBosque({ animales: { nube: { necesidades: { comer: 4 }, corazones: 99 }, gato: {} }, cesta: { seta: 8 }, nido: { lecho: 2, adorno: 9 } }, "2026-11-28")!;
  assert.deepEqual(Object.keys(leido.animales!), ["nube"]);
  assert.equal(leido.animales!.nube!.necesidades.comer, 1);
  assert.equal(leido.animales!.nube!.corazones, 5);
  assert.equal(leido.cesta!.seta, MAX_CESTA);
  assert.deepEqual(leido.nido, { lecho: 2, adorno: 0 });
  const casa = normalizeCasa(JSON.parse(JSON.stringify({ ...casaVacia(ahora), bosque: leido })))!;
  assert.deepEqual(casa.bosque, leido);
  assert.equal(ANIMALES.ulu.favorita, "bellota");
});

test("los ciervos llegan con el mundo 6: antes su sendero está tapado", () => {
  assert.equal(salidaAbierta(undefined, mundos(5), "ciervos"), false);
  assert.equal(salidaAbierta(undefined, mundos(6), "ciervos"), true);
  assert.deepEqual(llegadasBosque(undefined, mundos(6), "ciervos"), ["castana", "trebol"]);
  const leido = normalizeBosque(meterAnimales(undefined, ["castana", "trebol"], ahora), "2026-11-28");
  assert.deepEqual(Object.keys(leido!.animales!), ["castana", "trebol"]);
});

test("el aro se salta desde el lado en el que se está y se cae al otro", () => {
  const aro = { x: 640, y: 515 };
  assert.ok(saltoDelAro(aro, 500).de.x < aro.x && saltoDelAro(aro, 500).a.x > aro.x);
  assert.ok(saltoDelAro(aro, 800).de.x > aro.x && saltoDelAro(aro, 800).a.x < aro.x);
});

test("Trébol pasea cerca de su madre y no la deja irse", () => {
  const lejos = { ...nuevoAndarin("trebol", 1, 0), x: 400, hasta: 10_000 };
  const paso = pasear("trebol", lejos, 80, 1, () => 0.5, false, { x: 850 });
  assert.equal(paso.destino?.x, 850);
});

test("los osos llegan con el mundo 11; la miel solo se gasta con hambre y no sale de la cesta", () => {
  assert.equal(salidaAbierta(undefined, mundos(10), "osos"), false);
  assert.deepEqual(llegadasBosque(undefined, mundos(11), "osos"), ["mora", "turron"]);
  const bosque = meterAnimales(undefined, ["mora", "nube"], ahora);
  assert.equal(darMiel(bosque, "mora", ahora).respuesta, "ahoraNo");
  bosque.animales!.mora!.necesidades.comer = 1;
  const come = darMiel(bosque, "mora", ahora);
  assert.equal(come.respuesta, "gracias");
  assert.equal(come.bosque.animales!.mora!.favoritaDescubierta, true);
  assert.equal(come.bosque.cesta, undefined);
  bosque.animales!.nube!.necesidades.comer = 1;
  assert.equal(darMiel(bosque, "nube", ahora).respuesta, "ahoraNo");
});

test("el tronco rueda hacia donde se empuja y, en el tope, al otro lado", () => {
  assert.equal(rodar(600, 1), 820);
  assert.equal(rodar(600, -1), 420);
  assert.equal(rodar(860, 1), 640);
});

test("el tablero enseña una ficha por sitio con amigos por conocer, cerrada mientras su sendero siga tapado", () => {
  const sitios = (bosque: BosqueProgress | undefined, hasta: number) => sitiosPorConocer(bosque, mundos(hasta)).map(({ vista, abierta }) => `${vista}${abierta ? "" : " cerrada"}`);
  assert.deepEqual(sitios(undefined, 3), ["lobitos", "zorritos cerrada", "copas", "ciervos cerrada", "osos cerrada"]);
  const conLobos = meterAnimales(undefined, ["nube", "carbon", "ulu"], ahora);
  assert.deepEqual(sitios(conLobos, 6), ["zorritos cerrada", "ciervos", "osos cerrada"]);
});
