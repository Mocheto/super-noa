import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
// BOCETO=ratoncita o BOCETO=pinguina: cada isla, en su página.
export default defineConfig({ root: import.meta.dirname, base: "./", publicDir: "../../public", plugins: [react()], define: { __ISLA__: JSON.stringify(process.env.BOCETO ?? "ratoncita") }, build: { outDir: `/tmp/boceto-${process.env.BOCETO ?? "ratoncita"}`, emptyOutDir: true, copyPublicDir: false } });
