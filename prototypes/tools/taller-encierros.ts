/**
 * Comprueba que ninguna sala del Taller que haya cambiado deja a Noa sin salida, comparando con otra rama o commit:
 *   node --experimental-strip-types prototypes/tools/taller-encierros.ts origin/main
 *   … --todas                → todas las salas, sin comparar
 * Si cambia la física del Taller, se miran todas. La búsqueda es la de `taller-explorador.ts … --encierros`. Sale con 1 si encuentra alguno.
 */
import { execFile, execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { SALAS_TALLER } from "../../src/game/taller/tallerSalas.ts";

const SEGUNDOS = 30;
const raiz = fileURLToPath(new URL("../../", import.meta.url)), base = process.argv[2] ?? "origin/main";
const git = (...datos: string[]) => execFileSync("git", ["-C", raiz, ...datos], { maxBuffer: 1e9 });
const salas = Object.values(SALAS_TALLER).flat();

async function cambiadas() {
  if (base === "--todas" || git("diff", "--name-only", base, "--", "src/game/taller/taller.ts").length) return salas;
  if (!git("diff", "--name-only", base, "--", "src/game/taller/tallerSalas.ts").length) return [];
  const carpeta = mkdtempSync(join(tmpdir(), "taller-"));
  try {
    execFileSync("tar", ["-x", "-C", carpeta], { input: git("archive", base, "src/game") });
    const antes = await import(pathToFileURL(join(carpeta, "src/game/taller/tallerSalas.ts")).href) as typeof import("../../src/game/taller/tallerSalas.ts");
    const deAntes = new Map(Object.values(antes.SALAS_TALLER).flat().map((sala) => [sala.id, JSON.stringify(sala)]));
    return salas.filter((sala) => deAntes.get(sala.id) !== JSON.stringify(sala));
  } finally { rmSync(carpeta, { recursive: true, force: true }); }
}

const cola = (await cambiadas()).map(({ id }) => id);
console.log(cola.length ? `Salas que mirar: ${cola.join(", ")}` : "No ha cambiado ninguna sala del Taller.");
const explorador = fileURLToPath(new URL("./taller-explorador.ts", import.meta.url));
const mirar = (id: string) => new Promise<void>((listo) => execFile(process.execPath, ["--experimental-strip-types", explorador, id, "", String(SEGUNDOS), "--encierros"], { maxBuffer: 1e8 }, (fallo, salida, avisos) => {
  if (fallo) process.exitCode = 1;
  console.log(`${fallo ? "✗" : "✓"} ${salida}${fallo && !salida ? avisos : ""}`);
  listo();
}));
await Promise.all(Array.from({ length: Math.max(1, availableParallelism() - 1) }, async () => { for (let id = cola.shift(); id; id = cola.shift()) await mirar(id); }));
