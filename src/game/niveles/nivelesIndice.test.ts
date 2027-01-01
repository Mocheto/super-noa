import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { conTransformacion, PANTALLAS_CON_TRANSFORMACION } from "./transformaciones.ts";
import { codigoIndice, codigoMuestras } from "../../../scripts/niveles-indice.ts";
import { datosMuestras } from "../progreso/amigosMuestraDatos.ts";
import { friendCatalog } from "../progreso/friends.ts";
import { levels, waterLevels } from "./levels.ts";
import { nivelCompleto } from "./nivelCompleto.ts";
import { nivelesAgua, nivelesCampana } from "./nivelesIndice.ts";

test("el índice de pantallas está al día con levels.ts (npm run niveles:indice)", () => {
  assert.equal(readFileSync(new URL("./nivelesIndiceDatos.ts", import.meta.url), "utf8"), codigoIndice());
});

test("las muestras de los amigos están al día con levels.ts (npm run niveles:indice)", () => {
  assert.equal(readFileSync(new URL("../progreso/amigosMuestraDatos.ts", import.meta.url), "utf8"), codigoMuestras());
  for (const { kind } of friendCatalog) assert.ok(datosMuestras[kind], kind);
});

test("cada resumen corresponde a su pantalla, en el mismo orden y con los mismos textos", () => {
  // El Taller no está en `levels`: lo mira `taller.test.ts`.
  for (const [resumenes, completas] of [[nivelesCampana.filter(({ world }) => world !== 18), levels], [nivelesAgua, waterLevels]] as const) {
    assert.deepEqual(resumenes.map((nivel) => nivel.id), completas.map((nivel) => nivel.id));
    resumenes.forEach((resumen, index) => {
      const completa = completas[index];
      assert.equal(resumen.title, completa.title);
      assert.equal(resumen.subtitle, completa.subtitle);
      assert.equal(resumen.route?.nextLabel, completa.route?.nextLabel);
      // Con su tramo de transformación, si lo tiene; si no, la misma.
      if (PANTALLAS_CON_TRANSFORMACION.includes(completa.id)) assert.deepEqual(nivelCompleto(resumen), conTransformacion(completa));
      else assert.equal(nivelCompleto(resumen), completa);
    });
  }
});
