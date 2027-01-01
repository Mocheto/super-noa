/**
 * Busca una partida ganada de cada pantalla horizontal de la campaña, probando jugadas al azar en el motor de verdad:
 *   npm run partidas:ganadas                → las que faltan o ya no ganan
 *   npm run partidas:ganadas -- 5-1 15-2    → solo esas, de nuevo
 *   … -- 5-1 --segundos=120                 → con más tiempo para cada una (60)
 * Las apunta en `src/game/niveles/partidasGanadas.json`. Si una pantalla recién cambiada no sale ni con mucho tiempo, sospecha de ella.
 */
import { execFile } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { fileURLToPath } from "node:url";
import { PANTALLAS_CON_PARTIDA } from "../../src/game/niveles/partidasGanadas.ts";
import { plateWeighed } from "../../src/game/minijuegos/puzzleRooms.ts";
import { jugarRuta, type Ruta } from "../../src/game/partida/jugadorAutomatico.ts";

const ARCHIVO = new URL("../../src/game/niveles/partidasGanadas.json", import.meta.url);
const datos = process.argv.slice(2), pedidas = datos.filter((dato) => !dato.startsWith("--"));
const segundos = Number(datos.find((dato) => dato.startsWith("--segundos="))?.split("=")[1]) || 60;
const nivelDe = (id: string) => PANTALLAS_CON_PARTIDA.find((nivel) => nivel.id === id) ?? (() => { throw new Error(`«${id}» no es una pantalla horizontal de la campaña`); })();

/** Junta los trozos seguidos con los mismos mandos, si no vuelven a pulsar nada. */
const junta = (ruta: Ruta) => ruta.reduce<Ruta>((hecha, [tics, mandos]) => {
  const ultimo = hecha.at(-1);
  if (ultimo && ultimo[1] === mandos && !/[sf]/.test(mandos)) ultimo[0] += tics; else hecha.push([tics, mandos]);
  return hecha;
}, []);

function buscar(id: string): { ruta: Ruta | null; lejos: number; intentos: number } {
  const nivel = nivelDe(id);
  let semilla = 11;
  const azar = () => (semilla = semilla * 16807 % 2147483647) / 2147483647;
  const sitios = new Map<string, { ruta: Ruta; tics: number; x: number; hecho: number }>([["salida", { ruta: [], tics: 0, x: 0, hecho: 0 }]]);
  const placas = nivel.puzzleRooms?.flatMap(({ triggers }) => triggers.filter(({ kind }) => kind === "plate")) ?? [];
  let orden = [...sitios.values()], primeros = 1, lejos = 0, intentos = 0;
  const fin = Date.now() + segundos * 1000;
  while (Date.now() < fin) {
    intentos++;
    // Casi siempre se sigue desde lo más lejano; a veces, desde más atrás, por si aquello era un callejón.
    // En las salas-rompecabezas hay que volver a por cajones y botones: cualquier sitio vale, entre los que más llevan resuelto.
    const desde = nivel.puzzleRooms && intentos % 8 ? orden[Math.floor(azar() * primeros)]
      : orden[Math.min(orden.length - 1, Math.floor(azar() ** (intentos % 4 ? 5 : 1.5) * orden.length))];
    const ruta = [...desde.ruta];
    function* jugadas(): Generator<[number, string]> {
      yield* desde.ruta;
      for (let i = 0; i < 14; i++) {
        const dado = azar(), lado = dado < .78 ? "d" : dado < .9 ? "i" : "";
        const trozo: [number, string] = [Math.floor(2 + azar() * 12), `${lado}${azar() < .5 ? "s" : ""}${azar() < .25 ? "f" : ""}`];
        ruta.push(trozo);
        yield trozo;
        const k = clave;
        if (!k || roto) continue;
        const antes = sitios.get(k);
        if (!antes || antes.tics > tics) { sitios.set(k, { ruta: [...ruta], tics, x, hecho }); nuevos = true; }
      }
    }
    let clave = "", x = 0, hecho = 0, tics = 0, roto = false, nuevos = false;
    const hecha = jugarRuta(nivel, jugadas(), (donde, motor) => {
      tics++;
      if (!donde || motor.detourProps || motor.shopProps || motor.events.some((e) => e === "life" || e === "water" || e === "secret")) return roto = true;
      ({ x } = donde);
      clave = `${Math.round(x / 50)}|${Math.round(donde.pies / 50)}|${motor.snapshots.at(-1)?.power ?? ""}`;
      const { puzzle } = motor;
      if (puzzle) {
        hecho = puzzle.pressedPaws.size + placas.filter((placa) => plateWeighed(placa, puzzle.crates, null)).length;
        clave += `|${[...puzzle.pressedPaws].join()}|${puzzle.color.join()}|${puzzle.crates.map((cajon) => Math.round(cajon.x / 60)).join()}`;
      }
      lejos = Math.max(lejos, x);
      return false;
    });
    if (hecha.ganada && !roto) return { ruta: junta(ruta), lejos, intentos };
    if (nuevos) {
      orden = [...sitios.values()].sort((a, b) => b.hecho - a.hecho || b.x - a.x);
      primeros = orden.findLastIndex(({ hecho }) => hecho === orden[0].hecho) + 1;
    }
  }
  return { ruta: null, lejos, intentos };
}

if (datos.includes("--una")) console.log(JSON.stringify(buscar(pedidas[0])));
else {
  const guardadas: Record<string, Ruta> = existsSync(ARCHIVO) ? JSON.parse(readFileSync(ARCHIVO, "utf8")) : {};
  const cola = pedidas.length ? pedidas.map((id) => nivelDe(id).id) : PANTALLAS_CON_PARTIDA.filter((nivel) => {
    const ruta = guardadas[nivel.id], hecha = ruta && jugarRuta(nivel, ruta);
    return !hecha || !hecha.ganada || hecha.vidas > 0;
  }).map(({ id }) => id);
  const una = (id: string) => new Promise<void>((listo) => execFile(process.execPath, ["--experimental-strip-types", fileURLToPath(import.meta.url), id, "--una", `--segundos=${segundos}`], { maxBuffer: 1e8 }, (fallo, salida) => {
    const { ruta, lejos, intentos } = fallo ? { ruta: null, lejos: 0, intentos: 0 } : JSON.parse(salida) as ReturnType<typeof buscar>;
    if (ruta) guardadas[id] = ruta; else process.exitCode = 1;
    console.log(ruta ? `${id}: ganada en ${Math.round(ruta.reduce((suma, [tics]) => suma + tics, 0) / 20)} s (${intentos} intentos)` : `${id}: no sale; llega a ${Math.round(lejos)} (${intentos} intentos)${fallo ? ` ${fallo.message}` : ""}`);
    listo();
  }));
  await Promise.all(Array.from({ length: Math.max(1, availableParallelism() - 1) }, async () => { for (let id = cola.shift(); id; id = cola.shift()) await una(id); }));
  const lineas = PANTALLAS_CON_PARTIDA.filter(({ id }) => guardadas[id]).map(({ id }) => `${JSON.stringify(id)}: ${JSON.stringify(guardadas[id])}`);
  writeFileSync(ARCHIVO, `{\n${lineas.join(",\n")}\n}\n`);
}
