import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
export default defineConfig({ root: import.meta.dirname, base: "./", publicDir: "../../public", plugins: [react()], build: { outDir: "/tmp/despensa", emptyOutDir: true, copyPublicDir: false } });
