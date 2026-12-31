/**
 * Explorador de las salas del Taller de las Pociones: prueba jugadas al azar hasta salir de una sala. Sirve al añadir pisos:
 *   node --experimental-strip-types prototypes/tools/taller-explorador.ts chimenea           → la salida más corta que encuentra
 *   node --experimental-strip-types prototypes/tools/taller-explorador.ts chimenea abeja     → sin esa forma, no debería salir
 *   … chimenea "" --guardar                                                                 → además la apunta en tallerSoluciones.json
 * Un cuarto dato cambia los segundos (20).
 */
import { readFileSync, writeFileSync } from "node:fs";
import { empezarSala, pasoSala, type EstadoSala, type Mandos } from "../../src/game/taller/taller.ts";
import { SALAS_TALLER } from "../../src/game/taller/tallerSalas.ts";

const [id, sin = "", ...resto] = process.argv.slice(2);
const original = Object.values(SALAS_TALLER).flat().find((sala) => sala.id === id);
if (!original) throw new Error(`No hay ninguna sala «${id}»`);
const sala = { ...original, items: [], calderos: original.calderos.filter(({ forma }) => forma !== sin) };
const segundos = Number(resto.find((dato) => Number(dato))) || 20, guardar = resto.includes("--guardar");
let semilla = 11;
const azar = () => (semilla = semilla * 16807 % 2147483647) / 2147483647;
const copia = (s: EstadoSala): EstadoSala => ({ ...s, luces: [...s.luces], hielos: s.hielos.map((h) => ({ ...h })), muros: [...s.muros], llamas: s.llamas.map((l) => ({ ...l })) });
const clave = (s: EstadoSala) => [Math.round(s.x / 50), Math.round(s.y / 50), s.forma, Number(s.pisa), s.saltos, Number(s.polen), [...s.luces].sort().join(), s.muros.join("")].join("|");
/** Jugada: pasos y mandos en cuatro letras (`d`erecha, `i`zquierda, `s`alto, `f`uego). */
type Ruta = [number, string][];
const archivo = new Map<string, { s: EstadoSala; ruta: Ruta }>(), claves: string[] = [];
const apuntar = (s: EstadoSala, ruta: Ruta) => {
  const k = clave(s), antes = archivo.get(k);
  if (antes && antes.s.t <= s.t + 1) return;
  if (!antes) claves.push(k);
  archivo.set(k, { s: copia(s), ruta });
};
apuntar(empezarSala(sala), []);
let mejor: { t: number; ruta: Ruta } | null = null;
const fin = Date.now() + segundos * 1000;
while (Date.now() < fin && !(mejor && sin)) {
  const desde = archivo.get(claves[Math.floor((azar() < .5 ? 1 - azar() ** 3 : azar()) * claves.length)] ?? claves[0])!, s = copia(desde.s);
  let ruta = desde.ruta;
  for (let i = 0; i < 6 && !s.fin; i++) {
    const derecha = azar() < .5, m: Mandos = { derecha, izquierda: !derecha && azar() < .85, salto: azar() < .6, fuego: azar() < .25 };
    const pasos = Math.floor(4 + azar() * 30);
    let dados = 0;
    while (dados < pasos && !s.fin) { pasoSala(sala, s, m); dados++; }
    ruta = [...ruta, [dados, `${m.derecha ? "d" : ""}${m.izquierda ? "i" : ""}${m.salto ? "s" : ""}${m.fuego ? "f" : ""}`]];
    if (!s.fin) apuntar(s, ruta);
  }
  if (s.fin && (!mejor || s.t < mejor.t)) mejor = { t: s.t, ruta };
}
console.log(`${id}${sin ? ` sin ${sin}` : ""}: ${mejor ? `sale en ${mejor.t.toFixed(1)} s` : `no sale (${claves.length} situaciones)`}`);
if (guardar && mejor && !sin) {
  const url = new URL("../../src/game/taller/tallerSoluciones.json", import.meta.url);
  let todas: Record<string, Ruta> = {};
  try { todas = JSON.parse(readFileSync(url, "utf8")); } catch { /* Aún no hay ninguna. */ }
  todas[id] = mejor.ruta;
  writeFileSync(url, `{\n${Object.entries(todas).map(([k, r]) => `${JSON.stringify(k)}: ${JSON.stringify(r)}`).join(",\n")}\n}\n`);
}
