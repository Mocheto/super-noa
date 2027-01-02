// BOCETO (#906): junta la plantilla con los trazos del juego y las grabaciones. node prototypes/trazo-con-voz/montar.mjs <salida>
import { readFileSync, writeFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
const aqui = import.meta.dirname, raiz = `${aqui}/../..`;
const trazos = stripTypeScriptTypes(readFileSync(`${raiz}/src/game/letras/trazos.ts`, "utf8")).replace(/^export /gm, "");
const audio = Object.fromEntries([..."mlsntfrcjz"].map((l) => [l, `data:audio/mpeg;base64,${readFileSync(`${raiz}/public/assets/audio/letras/sonido-${l}.mp3`, "base64")}`]));
writeFileSync(process.argv[2], readFileSync(`${aqui}/plantilla.html`, "utf8").replace("/*TRAZOS*/", () => `const {trazosDe,juzgarLetra}=(()=>{${trazos}\nreturn {trazosDe,juzgarLetra}})();`).replace("/*AUDIO*/", () => JSON.stringify(audio)));
