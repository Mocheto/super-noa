import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  plugins: [react()],
  build: {
    outDir: "dist-pages",
    emptyOutDir: true,
    rolldownOptions: {
      // `revision.html`: revisión de alias del tablón para la persona adulta; no se enlaza desde el juego.
      input: { main: resolve(process.cwd(), "index.html"), revision: resolve(process.cwd(), "revision.html") },
      output: {
        // React en su propio trozo: su nombre solo cambia al actualizar React, y la tableta no lo vuelve a bajar.
        // Los paquetes van listados a propósito, para no meter en el arranque una biblioteca que solo use algo diferido.
        codeSplitting: { groups: [{ name: "vendor", test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/ }] },
        // Los trozos comunes tomarían el nombre de su último módulo, que cambia solo: el de las dos entradas (los textos
        // del bloque principal) y el que comparten la casa y las fotos se nombran a mano, para su límite de tamaño.
        chunkFileNames: (trozo) => {
          const lleva = (modulo: string) => trozo.moduleIds.some((id) => id.replaceAll("\\", "/").endsWith(modulo));
          const nombre = lleva("/src/textos/index.ts") ? "textos" : lleva("/src/game/casaGatoAnclas.ts") ? "casaArte" : "[name]";
          return `assets/${nombre}-[hash].js`;
        },
      },
    },
  },
});
