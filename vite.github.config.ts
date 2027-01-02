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
      // `sonidos.html`: escuchar los sonidos de los cuentos y marcar o grabar los que haya que cambiar; tampoco se enlaza.
      input: { main: resolve(process.cwd(), "index.html"), revision: resolve(process.cwd(), "revision.html"), sonidos: resolve(process.cwd(), "sonidos.html") },
      output: {
        // React en su propio trozo: su nombre solo cambia al actualizar React, y la tableta no lo vuelve a bajar.
        // Los paquetes van listados a propósito, para no meter en el arranque una biblioteca que solo use algo diferido.
        codeSplitting: { groups: [{ name: "vendor", test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/ }] },
        // Los trozos comunes tomarían el nombre de su último módulo, que cambia solo: el de las dos entradas (los textos
        // del bloque principal), el que comparten la casa y las fotos y el de la geometría de las pantallas se nombran a mano, para su límite de tamaño.
        chunkFileNames: (trozo) => {
          const lleva = (modulo: string) => trozo.moduleIds.some((id) => id.replaceAll("\\", "/").endsWith(modulo));
          const nombre = lleva("/src/textos/ca/index.ts") ? "idioma-ca" : lleva("/src/textos/index.ts") ? "textos" : lleva("/src/game/casa/casaGatoAnclas.ts") ? "casaArte" : lleva("/src/game/niveles/levels.ts") ? "levels" : "[name]";
          return `assets/${nombre}-[hash].js`;
        },
      },
    },
  },
});
