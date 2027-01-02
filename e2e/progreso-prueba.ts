/**
 * Genera `e2e/progreso-prueba.json`, el progreso guardado con el que empiezan las pruebas en navegador:
 * los dieciocho mundos y las islas de la dragoncita, la abeja, la pingüina y la final superados (sin las pantallas de detrás del dragón), la casa ya visitada con sus llegadas vistas y sus cinco gatitos en casa.
 * Uso: node --experimental-strip-types e2e/progreso-prueba.ts
 */
import { writeFileSync } from "node:fs";
import { asegurarGatitos, casaVacia } from "../src/game/casa/casaProgreso.ts";
import { conMundosCompletos, gatitosRescatados } from "../src/game/casa/casaRescate.ts";
import { emptyProgress, parseProgress, serializeProgress } from "../src/game/progreso/progress.ts";
import { levels } from "../src/game/niveles/levels.ts";

const ahora = new Date("2026-12-01T12:00:00");
// Con las islas hasta su guardián, para abrir las pantallas de detrás.
const levelStats = { ...conMundosCompletos({}, 18), ...Object.fromEntries(["R-1", "R-2", "R-3", "D-1", "D-2", "D-3", "B-1", "B-2", "B-3", "H-1", "H-2", "H-3", "Z-1", "Z-2", "Z-3", "Z-4", "Z-5"].map((id) => [id, { completed: true, bestApples: 0 }])) };
const mundos = gatitosRescatados(levelStats);
const casa = { ...asegurarGatitos(casaVacia(ahora), mundos, ahora), presentados: mundos };
const progreso = { ...emptyProgress, levelStats, unlocked: levels.length - 1, casa };
const guardado = serializeProgress(parseProgress(serializeProgress(progreso)));
writeFileSync(new URL("./progreso-prueba.json", import.meta.url), JSON.stringify(JSON.parse(guardado), null, 2) + "\n");
console.log(`progreso de prueba: ${mundos.length} gatitos, ${Object.keys(levelStats).length} pantallas`);
