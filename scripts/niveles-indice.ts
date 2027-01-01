// npm run niveles:indice — genera src/game/niveles/nivelesIndiceDatos.ts a partir de src/game/niveles/levels.ts y tallerNiveles.ts.
// El índice lleva lo que la interfaz usa sin la geometría; nivelesIndice.test.ts comprueba que no se desfasa.
import { writeFileSync } from "node:fs";
import { islaLevels } from "../src/game/niveles/islaRatoncita.ts";
import { levels, waterLevels } from "../src/game/niveles/levels.ts";
import { tallerLevels } from "../src/game/taller/tallerNiveles.ts";
import { muestrasDe } from "../src/game/progreso/amigosMuestra.ts";
import { resumenDeNivel } from "../src/game/niveles/nivelesIndice.ts";

export function codigoIndice(): string {
  const lista = (nombre: string, datos: unknown[]) =>
    `export const ${nombre}: NivelResumenDatos[] = [\n${datos.map((dato) => `  ${JSON.stringify(dato)},`).join("\n")}\n];\n`;
  return [
    "// Generado por `npm run niveles:indice` desde levels.ts. No se edita a mano.",
    'import type { NivelResumenDatos } from "./nivelesIndice.ts";',
    "",
    lista("datosCampana", levels.map(resumenDeNivel)),
    lista("datosAgua", waterLevels.map(resumenDeNivel)),
    lista("datosTaller", tallerLevels.map(resumenDeNivel)),
    lista("datosIslas", islaLevels.map(resumenDeNivel)),
  ].join("\n");
}

export function codigoMuestras(): string {
  return [
    "// Generado por `npm run niveles:indice` desde levels.ts. No se edita a mano.",
    'import type { MuestraAmigo } from "./amigosMuestra.ts";',
    "",
    "export const datosMuestras: Record<string, MuestraAmigo> = {",
    ...Object.entries(muestrasDe([...levels, ...waterLevels])).map(([tipo, muestra]) => `  ${JSON.stringify(tipo)}: ${JSON.stringify(muestra)},`),
    "};",
    "",
  ].join("\n");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  writeFileSync(new URL("../src/game/niveles/nivelesIndiceDatos.ts", import.meta.url), codigoIndice());
  writeFileSync(new URL("../src/game/progreso/amigosMuestraDatos.ts", import.meta.url), codigoMuestras());
  console.log(`Índice: ${levels.length} pantallas de campaña, ${waterLevels.length} acuáticas, ${tallerLevels.length} del taller y ${islaLevels.length} de las islas.`);
}
