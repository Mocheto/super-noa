import assert from "node:assert/strict";
import test from "node:test";
import { conReloj, MARCADOR_VACIO, partidaInicial, pasoDePartida, VIDAS, type AccionPartida, type Partida } from "./partidaEstado.ts";

const jugar = (...acciones: AccionPartida[]) => acciones.reduce<Partida>(pasoDePartida, partidaInicial("map"));
const marcador = { ...MARCADOR_VACIO, apples: 4, power: "apple" as const };

test("empezar un nivel lo deja todo nuevo", () => {
  const sucia: Partida = { ...jugar({ tipo: "empezar", nivel: 2 }, { tipo: "perder-vida" }, { tipo: "marcador", marcador }), pausa: true, revancha: true, mundoDelMapa: 2 };
  const nueva = pasoDePartida(sucia, { tipo: "empezar", nivel: 5 });
  assert.deepEqual([nueva.pantalla, nueva.nivel, nueva.vidas, nueva.marcador, nueva.pausa, nueva.revancha, nueva.mundoDelMapa], ["game", 5, VIDAS, MARCADOR_VACIO, false, false, undefined]);
  assert.equal(nueva.intento, sucia.intento + 1, "la partida se vuelve a montar");
});

test("con la última vida sale la ventana de otra oportunidad", () => {
  const caida: AccionPartida = { tipo: "perder-vida" };
  const casi = jugar({ tipo: "empezar", nivel: 0 }, caida, caida);
  assert.deepEqual([casi.vidas, casi.pantalla], [1, "game"]);
  const fin = pasoDePartida(casi, caida);
  assert.deepEqual([fin.vidas, fin.pantalla], [0, "gameover"]);
  assert.equal(pasoDePartida(fin, { tipo: "empezar", nivel: 0 }).vidas, VIDAS);
});

test("perder contra el guardián repite el nivel sin devolver vidas; OTRA VEZ sí las devuelve", () => {
  const duelo = jugar({ tipo: "empezar", nivel: 4 }, { tipo: "perder-vida" }, { tipo: "guardian", marcador });
  assert.deepEqual([duelo.pantalla, duelo.marcador.apples], ["boss", 4]);
  const repite = pasoDePartida(duelo, { tipo: "repetir-antes-del-guardian" });
  assert.deepEqual([repite.pantalla, repite.nivel, repite.vidas, repite.marcador], ["game", 4, VIDAS - 1, MARCADOR_VACIO]);
  const otra = pasoDePartida({ ...duelo, pausa: true, desvio: "flores" as never }, { tipo: "otra-vez" });
  assert.deepEqual([otra.vidas, otra.pausa, otra.desvio, otra.intento], [VIDAS, false, null, duelo.intento + 1]);
});

test("la última manzana quita su poder y nunca queda en negativo", () => {
  const con = (apples: number) => pasoDePartida(jugar({ tipo: "marcador", marcador: { ...marcador, apples } }), { tipo: "gastar-manzana" }).marcador;
  assert.deepEqual([con(2).apples, con(2).power], [1, "apple"]);
  assert.deepEqual([con(1).apples, con(1).power], [0, "normal"]);
  assert.equal(con(0).apples, 0);
});

test("la revancha vuelve a donde se abrió el álbum", () => {
  const revancha: AccionPartida = { tipo: "revancha", nivel: 3 };
  assert.equal(pasoDePartida(pasoDePartida(partidaInicial("home"), revancha), { tipo: "fin-revancha" }).pantalla, "home");
  const delMapa = jugar(revancha, { tipo: "fin-revancha" });
  assert.deepEqual([delMapa.pantalla, delMapa.revancha], ["map", false]);
});

test("al completar se guarda lo que enseña la ventana, y el regalo de la avioneta solo vale para ese vuelo", () => {
  const hecha = jugar({ tipo: "empezar", nivel: 1 }, { tipo: "completar", marcador, a: "complete", invitacionFiesta: true, regaloNuevo: true });
  assert.deepEqual([hecha.pantalla, hecha.invitacionFiesta, hecha.regaloNuevo, hecha.marcador], ["complete", true, true, marcador]);
  assert.equal(pasoDePartida(hecha, { tipo: "fiesta" }).invitacionFiesta, false);
  const vuelo = jugar({ tipo: "completar", marcador, a: "avioneta" });
  assert.equal(vuelo.avionetaRegalada, true);
  assert.equal(pasoDePartida(vuelo, { tipo: "al-mapa" }).avionetaRegalada, false);
});

test("salir al mapa quita la pausa y recuerda el mundo; un progreso nuevo empieza de cero", () => {
  const enMapa = pasoDePartida({ ...jugar({ tipo: "fiesta" }), pausa: true }, { tipo: "al-mapa", mundo: 2 });
  assert.deepEqual([enMapa.pantalla, enMapa.pausa, enMapa.mundoDelMapa], ["map", false, 2]);
  const cero = pasoDePartida({ ...enMapa, nivel: 9, intento: 7, vidas: 1 }, { tipo: "de-cero" });
  assert.deepEqual([cero.pantalla, cero.nivel, cero.intento, cero.vidas, cero.mundoDelMapa], ["map", 0, 0, VIDAS, undefined]);
});

test("la pausa se alterna y solo tiene sentido donde hay reloj", () => {
  const alterna: AccionPartida = { tipo: "pausa", valor: (antes) => !antes };
  assert.equal(jugar(alterna).pausa, true);
  assert.equal(jugar(alterna, alterna).pausa, false);
  assert.equal(conReloj("game"), true);
  assert.equal(conReloj("casa"), false);
});
