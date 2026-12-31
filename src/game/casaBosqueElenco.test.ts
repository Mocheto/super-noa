import assert from "node:assert/strict";
import test from "node:test";
import { nuevoAndarin } from "./casaBosque.ts";
import { elencoDelBosque, type EstadoElenco } from "./casaBosqueElenco.ts";

const animal = (corazones = 0) => ({ necesidades: { comer: 0, mimos: 0, jugar: 0 }, corazones, corazonesHoy: 0, dia: "2026-12-31", lanzamientos: 0, favoritaDescubierta: false });
const base: EstadoElenco = {
  ahora: 1000, bosque: { animales: { nube: animal(), carbon: animal(), ulu: animal() } }, vista: "lobitos", aqui: ["nube", "carbon"],
  andarines: { nube: { ...nuevoAndarin("nube", 0, 0), x: 500, y: 510 } }, reacciones: {},
  noche: false, coro: false, dormidos: false, malTiempo: false, reduceMotion: false,
  palo: null, hojas: null, pelota: null, aro: null, prado: null, coronas: [], tronco: { x: 0, de: 0, a: 0, rueda: 0, id: null, fase: "quieto", desde: 0 }, abrazo: false,
  escena: null, vecino: null, trucos: {}, escondite: null, enFiesta: false, alumbrado: () => false,
  ulu: { hay: true, despierto: true, vuelaDesde: null, enRama: false, giro: 0, aguila: null },
};
const deNube = (cambios: Partial<EstadoElenco>) => elencoDelBosque({ ...base, ...cambios }).dibujos.find((d) => d.id === "nube");

test("cada uno está donde anda, y de noche en su cama", () => {
  assert.deepEqual([deNube({})!.x, deNube({})!.y, deNube({})!.pose], [500, 510, "sentado"]);
  const dormido = deNube({ noche: true, dormidos: true })!;
  assert.equal(dormido.pose, "dormir");
  assert.notEqual(dormido.x, 500);
});

test("la respuesta manda sobre lo demás solo mientras dura", () => {
  assert.equal(deNube({ reacciones: { nube: { pose: "comer", hasta: 1500, comida: "seta" } } })!.pose, "comer");
  const pasada = deNube({ reacciones: { nube: { pose: "comer", hasta: 900, comida: "seta" } } })!;
  assert.deepEqual([pasada.pose, pasada.comida], ["sentado", undefined]);
});

test("Ulu está en su nido, en el aire o en la rama baja", () => {
  assert.equal(elencoDelBosque(base).uluAbajo, null);
  assert.equal(elencoDelBosque({ ...base, ulu: { ...base.ulu, vuelaDesde: 500 } }).ulu?.vuela, true);
  assert.equal(elencoDelBosque({ ...base, reduceMotion: true, ulu: { ...base.ulu, vuelaDesde: 500 } }).ulu, null, "con movimiento tranquilo desaparece un momento");
  const abajo = elencoDelBosque({ ...base, vista: "claro", aqui: [], ulu: { ...base.ulu, enRama: true } });
  assert.equal(abajo.enElSuelo.at(-1)?.rama, true);
  assert.deepEqual(abajo.posicion("ulu"), { x: abajo.uluAbajo!.x, y: abajo.uluAbajo!.y });
});
