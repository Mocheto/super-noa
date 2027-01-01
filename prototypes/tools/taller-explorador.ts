/**
 * Explorador de las salas del Taller de las Pociones: prueba jugadas al azar hasta salir de una sala. Sirve al añadir pisos:
 *   node --experimental-strip-types prototypes/tools/taller-explorador.ts chimenea           → la salida más corta que encuentra
 *   node --experimental-strip-types prototypes/tools/taller-explorador.ts chimenea abeja     → sin esa forma, no debería salir
 *   … chimenea "" --guardar                                                                 → además la apunta en tallerSoluciones.json
 *   … chimenea "" --encierros                                                               → sitios desde los que no encuentra la salida
 * Un cuarto dato cambia los segundos (20). `--encierros` insiste después, hasta el doble de tiempo, desde los sitios dudosos, y sale con 1 si queda
 * alguno. En las salas grandes, con pocos segundos, aún puede ser una falsa alarma: repite con más.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { empezarSala, pasoSala, type EstadoSala, type Mandos } from "../../src/game/taller/taller.ts";
import { SALAS_TALLER } from "../../src/game/taller/tallerSalas.ts";

const [id, sin = "", ...resto] = process.argv.slice(2);
const original = Object.values(SALAS_TALLER).flat().find((sala) => sala.id === id);
if (!original) throw new Error(`No hay ninguna sala «${id}»`);
const sala = { ...original, items: [], calderos: original.calderos.filter(({ forma }) => forma !== sin) };
const segundos = Number(resto.find((dato) => Number(dato))) || 20, guardar = resto.includes("--guardar"), encierros = resto.includes("--encierros");
const SOLUCIONES = new URL("../../src/game/taller/tallerSoluciones.json", import.meta.url);
let semilla = 11;
const azar = () => (semilla = semilla * 16807 % 2147483647) / 2147483647;
const copia = (s: EstadoSala): EstadoSala => ({ ...s, luces: [...s.luces], hielos: s.hielos.map((h) => ({ ...h })), muros: [...s.muros], llamas: s.llamas.map((l) => ({ ...l })) });
const clave = (s: EstadoSala) => [Math.round(s.x / 50), Math.round(s.y / 50), s.forma, Number(s.pisa), s.saltos, Number(s.polen), [...s.luces].sort().join(), s.muros.join(""),
  // Una llama en vuelo o un hielo en marcha aún pueden abrir la salida: no es la misma situación.
  ...(encierros ? [s.llamas.length > 0, s.hielos.map(({ vx }) => vx !== 0).join()] : [])].join("|");
/** Jugada: pasos y mandos en cuatro letras (`d`erecha, `i`zquierda, `s`alto, `f`uego). */
type Ruta = [number, string][];
const archivo = new Map<string, { s: EstadoSala; ruta: Ruta }>(), claves: string[] = [];
/** De qué situaciones se llega a cada una, para buscar encierros hacia atrás desde la salida. */
const vienen = new Map<string, Set<string>>();
const unir = (desde: string, hasta: string) => { if (desde !== hasta) vienen.set(hasta, (vienen.get(hasta) ?? new Set()).add(desde)); };
const apuntar = (s: EstadoSala, ruta: Ruta) => {
  const k = clave(s), antes = archivo.get(k);
  if (antes && antes.s.t <= s.t + 1) return;
  if (!antes) claves.push(k);
  archivo.set(k, { s: copia(s), ruta });
};
apuntar(empezarSala(sala), []);
let mejor: { t: number; ruta: Ruta } | null = null;
/** Seis jugadas al azar desde una situación ya vista, apuntando todo lo que se encuentra. */
const probar = (k: string) => {
  const desde = archivo.get(k)!, s = copia(desde.s);
  let ruta = desde.ruta, antes = clave(s);
  for (let i = 0; i < 6 && !s.fin; i++) {
    const derecha = azar() < .5, m: Mandos = { derecha, izquierda: !derecha && azar() < .85, salto: azar() < .6, fuego: azar() < .25 };
    const pasos = Math.floor(4 + azar() * 30);
    let dados = 0;
    while (dados < pasos && !s.fin) { pasoSala(sala, s, m); dados++; }
    ruta = [...ruta, [dados, `${m.derecha ? "d" : ""}${m.izquierda ? "i" : ""}${m.salto ? "s" : ""}${m.fuego ? "f" : ""}`]];
    if (!s.fin) apuntar(s, ruta);
    if (encierros) { const ahora = s.fin ? "fin" : clave(s); unir(antes, ahora); antes = ahora; }
  }
  if (s.fin && (!mejor || s.t < mejor.t)) mejor = { t: s.t, ruta };
};
// Buscando encierros se parte de la salida ya apuntada: en las salas grandes, encontrarla al azar se lleva casi todo el tiempo.
if (encierros) {
  const s = empezarSala(sala), ruta: Ruta = [];
  let antes = clave(s);
  const apuntada = (JSON.parse(readFileSync(SOLUCIONES, "utf8")) as Record<string, Ruta>)[id] ?? [];
  for (const [pasos, mandos] of apuntada) {
    for (let i = 0; i < pasos && !s.fin; i++) pasoSala(sala, s, { derecha: mandos.includes("d"), izquierda: mandos.includes("i"), salto: mandos.includes("s"), fuego: mandos.includes("f") });
    ruta.push([pasos, mandos]);
    if (!s.fin) apuntar(s, [...ruta]);
    const ahora = s.fin ? "fin" : clave(s);
    unir(antes, ahora);
    antes = ahora;
  }
  if (s.fin) mejor = { t: s.t, ruta };
}
let fin = Date.now() + segundos * 1000;
while (Date.now() < fin && !(mejor && sin)) probar(claves[Math.floor((azar() < .5 ? 1 - azar() ** 3 : azar()) * claves.length)] ?? claves[0]);
console.log(`${id}${sin ? ` sin ${sin}` : ""}: ${mejor ? `sale en ${mejor.t.toFixed(1)} s` : `no sale (${claves.length} situaciones)`}`);
if (encierros) {
  /** Las situaciones desde las que se llega a la salida, hacia atrás desde ella. */
  const conSalida = () => {
    const salen = new Set(["fin"]), cola = ["fin"];
    for (const hasta of cola) for (const desde of vienen.get(hasta) ?? []) if (!salen.has(desde)) { salen.add(desde); cola.push(desde); }
    return salen;
  };
  // Lo que queda sin salida casi siempre es que aún no se ha probado bastante: se insiste solo desde ahí, hasta que no
  // quede nada o se acabe el tiempo. De un encierro de verdad no se sale por mucho que se insista.
  let salen = conSalida();
  fin = Date.now() + segundos * 2000;
  while (mejor && Date.now() < fin) {
    const dudosas = claves.filter((k) => !salen.has(k));
    if (!dudosas.length) break;
    for (let i = 0; i < 3000; i++) probar(dudosas[Math.floor(azar() * dudosas.length)]);
    salen = conSalida();
  }
  // Solo los sitios donde se está de pie, juntos por forma, luces y muros.
  const sitios = new Map<string, string[]>();
  for (const k of claves) {
    const { s } = archivo.get(k)!;
    if (salen.has(k) || !s.pisa) continue;
    const grupo = `${s.forma} luces=${[...s.luces].sort().join()} muros=${s.muros.join()}`;
    sitios.set(grupo, [...sitios.get(grupo) ?? [], `${Math.round(s.x)},${Math.round(s.y + s.height)}`]);
  }
  console.log(`${claves.length} situaciones, ${[...sitios.values()].flat().length} de pie sin salida`);
  for (const [grupo, puntos] of sitios) console.log(`  ${grupo}: ${puntos.slice(0, 12).join(" ")}${puntos.length > 12 ? ` … (${puntos.length})` : ""}`);
  if (!mejor || sitios.size) process.exitCode = 1;
}
if (guardar && mejor && !sin) {
  let todas: Record<string, Ruta> = {};
  try { todas = JSON.parse(readFileSync(SOLUCIONES, "utf8")); } catch { /* Aún no hay ninguna. */ }
  todas[id] = mejor.ruta;
  writeFileSync(SOLUCIONES, `{\n${Object.entries(todas).map(([k, r]) => `${JSON.stringify(k)}: ${JSON.stringify(r)}`).join(",\n")}\n}\n`);
}
