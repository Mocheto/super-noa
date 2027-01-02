// Tamaño gzip de cada trozo JS publicado, con un límite por nombre (sin el hash): sale con 1 si alguno se pasa.
// Se ejecuta tras `npm run build:pages`. Subir un límite es una decisión: dilo en el commit.
import { readdirSync, readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const carpeta = process.argv[2] ?? "dist-pages/assets";
/** kB (de 1000 bytes) comprimidos, que es lo que viaja a la tableta. */
const LIMITES = { vendor: 69, "idioma-ca": 45, main: 42, textos: 25, CasaGatitos: 59, casaArte: 38, BosqueCasa: 23, GameCanvas: 54, levels: 37, /** Los textos y las voces de los libros de letras, en sus tres idiomas; se baja al abrirlos. */ voz: 18 };
const POR_DEFECTO = 15;
const nombreDe = (archivo) => archivo.replace(/-[\w-]{8}\.js$/, "");

const archivos = readdirSync(carpeta).filter((archivo) => archivo.endsWith(".js")).sort();
let pasados = 0;
for (const archivo of archivos) {
  const kb = gzipSync(readFileSync(`${carpeta}/${archivo}`), { level: 9 }).length / 1000;
  const limite = LIMITES[nombreDe(archivo)] ?? POR_DEFECTO;
  if (kb > limite) { pasados++; console.error(`✗ ${archivo}: ${kb.toFixed(1)} kB gzip, y su límite son ${limite} kB`); }
}
for (const nombre of Object.keys(LIMITES)) {
  if (!archivos.some((archivo) => nombreDe(archivo) === nombre)) console.warn(`aviso: ningún trozo se llama «${nombre}»`);
}
if (pasados) process.exit(1);
console.log(`${archivos.length} trozos dentro de su límite.`);
