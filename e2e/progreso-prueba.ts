/**
 * Genera `e2e/progreso-prueba.json`, el progreso guardado con el que empiezan las pruebas en navegador:
 * los diecisiete mundos y el taller superados, la casa ya visitada con sus llegadas vistas y sus cinco gatitos en casa.
 * Uso: node --experimental-strip-types e2e/progreso-prueba.ts
 */
import { writeFileSync } from "node:fs";
import { asegurarGatitos, casaVacia } from "../src/game/casa/casaProgreso.ts";
import { conMundosCompletos, gatitosRescatados } from "../src/game/casa/casaRescate.ts";
import { emptyProgress, parseProgress, serializeProgress } from "../src/game/progreso/progress.ts";
import { datosTaller } from "../src/game/niveles/nivelesIndiceDatos.ts";
import { levels } from "../src/game/niveles/levels.ts";

const ahora = new Date("2026-12-01T12:00:00");
const levelStats = conMundosCompletos({}, 17);
const mundos = gatitosRescatados(levelStats);
for (const { id } of datosTaller) levelStats[id] = { ...levelStats["17-1"]! };
const casa = { ...asegurarGatitos(casaVacia(ahora), mundos, ahora), presentados: mundos };
const progreso = { ...emptyProgress, levelStats, unlocked: levels.length - 1, casa };
const guardado = serializeProgress(parseProgress(serializeProgress(progreso)));
writeFileSync(new URL("./progreso-prueba.json", import.meta.url), JSON.stringify(JSON.parse(guardado), null, 2) + "\n");
console.log(`progreso de prueba: ${mundos.length} gatitos, ${Object.keys(levelStats).length} pantallas`);
