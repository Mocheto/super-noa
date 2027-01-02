import assert from "node:assert/strict";
import test from "node:test";
import { textosSueltos, textosSueltosPorArchivo } from "./extraerTextos.ts";

const sueltos = textosSueltosPorArchivo(new URL("../", import.meta.url));

test("ningún archivo tiene texto visible escrito en el código", () => {
  const ejemplos = [...sueltos].flatMap(([archivo, textos]) => textos.slice(0, 3).map((texto) => `  ${archivo}:${texto.linea} «${texto.texto.slice(0, 60)}»`));
  assert.equal(sueltos.size, 0, `Texto visible fuera del catálogo: pásalo a src/textos/es/ con su clave (ver docs/interfaz/catalogo-textos.md).\n${ejemplos.join("\n")}`);
});

test("en las etiquetas que se leen en voz alta cuenta cualquier palabra, también dentro de una plantilla", () => {
  const de = (codigo: string) => textosSueltos("a.tsx", codigo).length;
  assert.equal(de('const a = <i aria-label={`Ver ${b}: ${c ? `${n} pantallas` : "cerrado"}`} />;'), 1);
  assert.equal(de('const a = <i aria-label={`${b}${c ? ", listo" : ""}`} />;'), 1);
  assert.equal(de('const a = <i aria-label={`${t(c === "si" ? "mapa.uno" : "mapa.dos")}. ${b}`} />;'), 0);
});
