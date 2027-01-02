import assert from "node:assert/strict";
import test from "node:test";
import { stickerCatalog } from "../progreso/stickers.ts";
import { paginasDelAlbum } from "./paginasAlbum.ts";

test("el álbum reparte todas las pegatinas, una página por mundo y las islas al final", () => {
  const paginas = paginasDelAlbum(stickerCatalog);
  assert.equal(paginas.reduce((suma, { pegatinas }) => suma + pegatinas.length, 0), stickerCatalog.length);
  assert.equal(new Set(paginas.map(({ mundo }) => mundo)).size, paginas.length);
  for (const { mundo, pegatinas } of paginas) assert.ok(pegatinas.every(({ world }) => world === mundo));
  assert.deepEqual(paginas.slice(-5).map(({ mundo }) => mundo), [19, 20, 21, 22, 23]);
});
