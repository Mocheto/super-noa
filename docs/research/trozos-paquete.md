# Trozos del paquete: vendor, casa y límite de tamaño

Investigación de la issue [#569](https://github.com/Mocheto/super-noa/issues/569) (mapa #564). Medido el 2 de diciembre de 2026 sobre `cb493ae`, con Vite 8.0.13 y Rolldown 1.0.1 (`vite.github.config.ts`). Los tamaños están en kB de 1000 bytes, como los da Vite: «bruto» es el archivo minificado y «gzip» es comprimido con gzip a nivel 9.

## Resumen

- **El trozo con React se llama `rankingServidor-….js` por cómo nombra Rolldown los trozos comunes.** Un trozo común toma el nombre del último módulo que ejecuta. Este trozo lo comparten las dos entradas (`index.html` y `revision.html`) y contiene React, react-dom, scheduler, los textos del bloque principal y `src/game/rankingServidor.ts`, que es el último módulo. Su hash cambia en cada publicación que toca un texto, así que hoy se vuelven a bajar 247 kB (78 kB gzip) casi siempre.
- **Propuesta para el vendor:** usar `output.codeSplitting.groups` con un grupo `vendor` solo para React. Queda `vendor-….js` (190 kB, 60 kB gzip). Lo comprobé con un texto y un módulo del juego cambiados: el nombre del archivo no cambió. Lo que queda del trozo común son los textos y `rankingServidor` (57 kB, 19 kB gzip); con `chunkFileNames` como función se llama `textos-….js`. La carga inicial no cambia (404 kB, 121 kB gzip).
- **Casa:** `CasaGatitos-….js` (203 kB, 65 kB gzip) contiene toda la casa menos la lógica y el dibujo que comparte con las fotos, que van en el trozo común `casaBosqueArte-….js` (93 kB, 34 kB gzip). **Diferir el bosque, el vestidor y el baño** (`lazy()`, porque solo se montan al abrirlos) baja la casa a 134 kB (42 kB gzip). Lo que se descarga al abrirla pasa de 459 kB a 415 kB (de 146 a 132 kB gzip). Diferir también la pecera, la jaula y los conejos solo ahorra 8 kB gzip más y harían aparecer tarde cosas que se ven al entrar: no lo recomiendo.
- **Hallazgo:** al abrir la casa también se bajan `levels-….js` (77 kB) y `rendering-….js` (68 kB), porque `DibujoAmigo.tsx` busca un enemigo de muestra en `levels` para dibujar al visitante. Es el mayor ahorro posible (`levels`, 77 kB y 21 kB gzip), pero exige cambiar código. Lo dejo como tarea aparte.
- **Límite en la CI:** `chunkSizeWarningLimit` de Vite solo avisa (500 kB sin comprimir). Propongo `scripts/tamanos-trozos.mjs` como paso tras `npm run build:pages` en `super-noa-pages.yml`, con un límite en gzip por nombre de trozo. Los límites están más abajo.

## 1. Mapa actual de trozos

`npm ci && npm run build:pages` en `cb493ae`. Estos son los trozos JS de más de 10 kB:

| Trozo | Bruto | gzip | Cuándo se carga |
| --- | ---: | ---: | --- |
| `rankingServidor-….js` | 246,8 | 78,2 | al empezar (común a `main` y `revision`) |
| `CasaGatitos-….js` | 203,3 | 65,4 | al abrir la casa |
| `main-….js` | 156,7 | 43,6 | al empezar |
| `casaBosqueArte-….js` | 93,4 | 33,7 | casa o fotos (común) |
| `levels-….js` | 76,7 | 20,6 | partida, paseos, amigos y casa |
| `rendering-….js` | 67,9 | 21,4 | partida, amigos y casa |
| `GameCanvas-….js` | 64,9 | 23,8 | partida |
| `WorldMap-….js` | 22,4 | 7,3 | mapa |
| `BeeNinjaGame`, `MeriendaJabatosGame`, `ArmoniaDrumGame` | 19–21 | 6,6–7,7 | cada duelo |
| `CatPartyGame`, `BossBattle`, `SantaBossBattle`, `VueloAuroraGame`, `NidoReinaGame`, `FotosCasa` | 10–16 | 4–6 | cada uno |

Carga inicial (`main` y lo que importa de forma estática): **403,5 kB, 120,5 kB gzip**.

Hice las mediciones con una configuración aparte que añade un complemento en `generateBundle`. El complemento vuelca, para cada trozo, `modules` (con `renderedLength`), `imports` y `dynamicImports`. Así sé qué módulo hay en cada trozo y qué se descarga al abrir cada uno (el cierre de sus `imports` estáticos menos lo que ya cargó `main`).

## 2. Por qué el trozo con React se llama `rankingServidor`

**Qué contiene** (tamaños antes de minificar): react-dom 448 kB, react 16 kB, scheduler 9 kB y los textos del bloque principal (`src/textos/index.ts`, `pictogramas.ts` y `es/pantallas`, `adultos`, `pegatinas`, `partida`, `guardianes`, `mapa`…, unos 70 kB). También el polyfill de `modulepreload`, el runtime de Rolldown y `src/game/rankingServidor.ts` (0,1 kB).

**Por qué existe:** la configuración tiene dos entradas (`main` y `revision`). Rolldown saca a un trozo común los módulos que importa más de una entrada, para que cada módulo exista una sola vez y cada entrada ejecute solo lo que importa ([Rolldown, *Automatic code splitting*](https://rolldown.rs/in-depth/automatic-code-splitting)). La revisión de alias importa React, los textos y `rankingServidor.ts`. El juego también.

**Por qué ese nombre:** Rolldown nombra un trozo común con el nombre representativo del **último** módulo del trozo (sin contar el runtime). El comentario del código fuente lo explica así: *«rollup use the first entered/last executed module as the `[name]` of common chunks»*. Está en [`crates/rolldown/src/stages/generate_stage/mod.rs` en v1.0.1](https://github.com/rolldown/rolldown/blob/v1.0.1/crates/rolldown/src/stages/generate_stage/mod.rs#L243-L260): `chunk.modules.iter().rev().find(|each| **each != runtime)`. `rankingServidor.ts` es el último módulo que se ejecuta de ese grupo, así que el trozo se llama así. El nombre no es estable: depende del orden de los módulos. En una prueba con la casa diferida, el trozo común de la casa pasó de llamarse `casaBosqueArte` a `casaDecoracionArte` sin que cambiara nada de esos archivos.

**Por qué no se queda en caché:** `[hash]` es el hash del contenido final del trozo, incluidos los hashes de los archivos a los que remite ([Rolldown, `chunkFileNames`](https://rolldown.rs/reference/OutputOptions.chunkFileNames)). Los textos están en el mismo trozo que React, así que cualquier cambio de texto cambia el hash y obliga a volver a bajar React.

## 3. Propuesta: vendor estable

Vite 8 renombra `build.rollupOptions` a `build.rolldownOptions` (el nombre antiguo queda obsoleto). La forma de objeto de `output.manualChunks` ya no se admite y la de función está obsoleta. En su lugar se recomienda `codeSplitting` de Rolldown ([Vite, *Migration from v7*](https://vite.dev/guide/migration)). `codeSplitting.groups` agrupa por `test` (expresión regular sobre la ruta del módulo) en un trozo de nombre `name`. Así los trozos de bibliotecas que no cambian se quedan en la caché del navegador. Al usar grupos, Rolldown crea siempre un trozo `runtime` aparte ([Rolldown, *Manual code splitting*](https://rolldown.rs/in-depth/manual-code-splitting); [`codeSplitting`](https://rolldown.rs/reference/OutputOptions.codeSplitting)).

```ts
// vite.github.config.ts
build: {
  outDir: "dist-pages",
  emptyOutDir: true,
  rolldownOptions: {
    input: { main: resolve(process.cwd(), "index.html"), revision: resolve(process.cwd(), "revision.html") },
    output: {
      // React en su propio trozo: su hash solo cambia al actualizar React.
      codeSplitting: { groups: [{ name: "vendor", test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/ }] },
      // El trozo común de las dos entradas (textos del bloque principal) tomaría el nombre de su último módulo.
      chunkFileNames: (trozo) =>
        trozo.moduleIds.some((id) => /[\\/]src[\\/]textos[\\/]index\.ts$/.test(id)) ? "assets/textos-[hash].js" : "assets/[name]-[hash].js",
    },
  },
},
```

- La expresión regular lista los paquetes a propósito. `/node_modules/` a secas metería en el vendor, que se carga al empezar, cualquier biblioteca futura que solo use un minijuego diferido. Hoy `@fontsource/press-start-2p` solo aporta CSS y fuentes, y `pg` es del servidor.
- No metas los textos en un grupo. Un grupo atrapa todos los módulos que cumplen `test`, también las zonas diferidas (`src/textos/es/casa.ts`, los minijuegos…), y los cargaría al empezar. Por eso el trozo común se renombra con `chunkFileNames` como función, sin forzar su contenido.

**Medido** (con la casa igual que hoy):

| Trozo | Hoy | Con la propuesta |
| --- | --- | --- |
| React y compañía | `rankingServidor` 246,8 / 78,2 | `vendor` 189,6 / 59,6 |
| Textos del bloque principal y `rankingServidor.ts` | (dentro del anterior) | `textos` 57,2 / 18,6 |
| `main` | 156,7 / 43,6 | 135,1 / 40,3 |
| `nivelesIndice` | (dentro de `main`) | 19,7 / 3,4 |
| `rolldown-runtime` | (dentro del común) | 0,08 |
| Carga inicial | 403,5 / 120,5 | 404,0 / 121,2 |

(bruto / gzip, kB)

- **Estabilidad:** cambié un rótulo de `src/textos/es/inicio.ts` y añadí una exportación a `src/game/rankingServidor.ts`. Cambiaron `main` y `rankingServidor`/`textos`, pero `vendor-DQetmMOh.js` y `rolldown-runtime-CYXGtc7J.js` conservaron su nombre. Una publicación normal deja de obligar a bajar 60 kB gzip.
- **Funciona:** serví la compilación con `vite preview`. La pantalla de inicio y `revision.html` cargan sin errores en la consola. Las dos entradas precargan `vendor`, `textos` y `rolldown-runtime`.
- **Riesgo:** el manual de `codeSplitting` advierte que agrupar a mano puede cambiar el orden de los efectos secundarios ([`codeSplitting`](https://rolldown.rs/reference/OutputOptions.codeSplitting)). React no depende de efectos de los módulos del juego, así que el riesgo es bajo. Aun así, conviene probar la casa, una partida y un duelo antes de publicar.

## 4. Qué hay en la casa y qué puede esperar

`CasaGatitos-….js` (203,3 kB, 65,4 kB gzip). Estos son sus módulos por tamaño antes de minificar: `CasaGatitos.tsx` 145 kB, `BosqueCasa.tsx` 62 kB, `ConejosCasa.tsx` 22 kB, `JaulaHamsters.tsx` 19 kB, `textos/es/casa.ts` 16 kB, `casaSonido.ts` 16 kB, `casaMadrigueraMejoras.ts` 15 kB, `PeceraCasa.tsx` 11 kB, `useMejorasBosque.ts` 9 kB, `BanoGatito.tsx` 7 kB, `casaPelota.ts` 7 kB, `VestidorGatito.tsx` 6 kB y unos veinte módulos pequeños más.

La lógica y el arte que la casa comparte con `FotosCasa` (que vuelve a dibujar las fotos de todas las estancias) van en el trozo común `casaBosqueArte-….js`. Contiene `casaBosqueArte`, `casaGatoAnclas`, `casaPecera`, `casaHamsters`, `casaConejos`, `casaBosque`, `casaEstanque`, `casaJardin`, `casaDecoracion`, `casaVestidorArte`, `casa.ts`… Al abrir la casa también se bajan `casaGatoArte` (5,8 kB), `DibujoAmigo` (9,4 kB) y, a través de este último, `levels` y `rendering`. En total, **abrir la casa por primera vez descarga 459 kB (146 kB gzip)** además de la carga inicial.

Hoy todo se importa de forma estática desde `CasaGatitos.tsx`. Probé tres cortes con `React.lazy` (sin publicarlos):

| Variante | `CasaGatitos` | Al abrir la casa | Lo diferido, al abrirlo |
| --- | ---: | ---: | --- |
| Hoy | 203,3 / 65,4 | 459,1 / 145,8 | — |
| **B: bosque, vestidor y baño diferidos** | 134,0 / 42,4 | 414,5 / 132,4 | bosque +38,0 / 13,4; vestidor +3,5 / 1,5; baño +5,8 / 2,5 |
| C: B y además pecera, jaula y conejos | 97,3 / 31,1 | 386,4 / 124,4 | pecera +6,4 / 2,2; jaula +10,8 / 3,8; conejos +12,7 / 4,7 |

(bruto / gzip, kB; con el vendor del apartado 3)

- **Bosque, vestidor y baño (variante B, recomendada).** Solo se montan al abrirlos (`enBosque`, `vestidor !== null`, `bano !== null`), así que pueden esperar sin que se note: basta un `Suspense` con `fallback={null}` (el bosque tarda una fracción de segundo más la primera vez). Rolldown saca además a trozos pequeños compartidos lo que usan los tres y la casa (`textos` de la zona `casa`, `MenuGatito`, `PiezaAccesorio`, `useTemporizadores`). Por eso el ahorro de la casa (69 kB) es mayor que la suma de los tres (47 kB).
- **Pecera, jaula y conejos (variante C), no.** Están montados siempre (la pecera y la jaula en la ampliación de la habitación, y los conejos llevan su reloj aunque no estén a la vista). Diferirlos los haría aparecer tarde para ahorrar solo 8 kB gzip. Además, `COMIDA_ICONO` se importa de `ConejosCasa.tsx` y habría que moverlo.
- **La madriguera** ya forma parte de `ConejosCasa` y de `casaMadrigueraMejoras.ts`, que se queda en la casa porque la bandeja de la madriguera lo usa.
- **El trozo común `casaBosqueArte`** (93 kB) no se puede partir más con lazy, porque `CasaGatitos.tsx` y las fotos usan sus funciones al montar. Se puede reducir con `casaGatoAnclas.ts` (21 kB generados): pasar sus números a un formato más compacto o a un JSON que se pida con `fetch`. Queda como idea.
- **`DibujoAmigo.tsx`** importa `levels` entero para `sample()` (busca la primera pantalla con un enemigo del tipo del amigo y toma sus medidas y su mundo) y `rendering` para `drawEnemy`. Para dibujar al visitante, la casa no debería necesitar la geometría de todas las pantallas. Puede usar una tabla generada por `npm run niveles:indice` (tipo de enemigo → pantalla de muestra, ancho y alto) y quitarse 77 kB brutos (21 kB gzip) cuando la casa se abre antes de jugar. `rendering` seguiría siendo necesario, salvo que `drawEnemy` salga a un módulo propio.

## 5. Límite de tamaño en la CI

`build.chunkSizeWarningLimit` (500 kB por defecto) se compara con el tamaño sin comprimir y la documentación solo lo describe como aviso ([Vite, *Build options*](https://vite.dev/config/build-options)). No para la CI ni distingue entre trozos. Propongo un script que se ejecute **después** de `npm run build:pages`. La CI ya ejecuta `npm run test:logic` antes de compilar, así que una prueba de `node:test` no encontraría `dist-pages`.

```js
// scripts/tamanos-trozos.mjs: tamaño gzip de cada trozo JS de dist-pages; sale con 1 si alguno se pasa.
import { readdirSync, readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const carpeta = process.argv[2] ?? "dist-pages/assets";
// kB gzip por nombre de trozo (sin el hash). Lo que no está en la tabla, POR_DEFECTO.
const LIMITES = { vendor: 65, main: 45, textos: 22, CasaGatitos: 48, casaBosqueArte: 38, GameCanvas: 27, rendering: 25, levels: 24 };
const POR_DEFECTO = 15;
const nombreDe = (archivo) => archivo.replace(/-[\w-]{8}\.js$/, "");

const archivos = readdirSync(carpeta).filter((f) => f.endsWith(".js"));
let mal = 0;
for (const archivo of archivos.sort()) {
  const gz = gzipSync(readFileSync(`${carpeta}/${archivo}`), { level: 9 }).length / 1000;
  const limite = LIMITES[nombreDe(archivo)] ?? POR_DEFECTO;
  if (gz > limite) { mal++; console.error(`✗ ${archivo}: ${gz.toFixed(1)} kB gzip > ${limite} kB`); }
}
for (const n of Object.keys(LIMITES)) if (!archivos.some((f) => nombreDe(f) === n)) console.warn(`aviso: ningún trozo se llama «${n}»`);
if (mal) process.exit(1);
```

En `package.json`: `"tamanos:trozos": "node scripts/tamanos-trozos.mjs"`. En `.github/workflows/super-noa-pages.yml`, añade un paso `npm run tamanos:trozos` justo después de `npm run build:pages`.

**Límites sugeridos** (gzip, con un margen del 8–15 % sobre lo medido tras aplicar los apartados 3 y 4B):

| Trozo | Medido | Límite |
| --- | ---: | ---: |
| `vendor` | 59,6 | 65 |
| `main` | 40,3 | 45 |
| `textos` | 18,6 | 22 |
| `CasaGatitos` | 42,4 | 48 |
| `casaBosqueArte` (o el nombre que tome el común de la casa) | 33,7 | 38 |
| `GameCanvas` | 23,8 | 27 |
| `rendering` | 21,4 | 25 |
| `levels` | 20,6 | 24 |
| cualquier otro | ≤ 13,5 (`BosqueCasa`) | 15 |

- **Por qué gzip y por nombre:** GitHub Pages sirve comprimido, y lo que nota la tableta es lo que viaja. El nombre sin hash es lo único estable entre compilaciones. El aviso de nombres sin trozo detecta cuándo Rolldown cambia el nombre de un trozo común. Ya ocurrió en la prueba de la casa: `casaBosqueArte` pasó a `casaDecoracionArte`. Si molesta, ese trozo se puede renombrar también con `chunkFileNames`, como `textos`.
- **Probado** contra la compilación de hoy: falla con `rankingServidor` (77 kB > 15) y `CasaGatitos` (65 kB > 48). Con solo el vendor, falla únicamente `CasaGatitos`. Por eso el límite debe entrar en el mismo cambio que el vendor y el corte de la casa, o con `CasaGatitos: 68` hasta que se haga el corte.
- **Opcional:** un límite para la carga inicial (cierre de `main`: 121 kB gzip hoy, límite 130). Necesita el grafo de `imports`, que se lee de `dist-pages/.vite/manifest.json` si se activa `build.manifest`. Para empezar, basta con el límite por trozo.

## Fuentes

- Rolldown, *Automatic code splitting*: https://rolldown.rs/in-depth/automatic-code-splitting
- Rolldown, *Manual code splitting*: https://rolldown.rs/in-depth/manual-code-splitting
- Rolldown, `output.codeSplitting`: https://rolldown.rs/reference/OutputOptions.codeSplitting
- Rolldown, `output.chunkFileNames`: https://rolldown.rs/reference/OutputOptions.chunkFileNames
- Rolldown v1.0.1, nombre de los trozos comunes: https://github.com/rolldown/rolldown/blob/v1.0.1/crates/rolldown/src/stages/generate_stage/mod.rs#L243-L260
- Vite, *Migration from v7*: https://vite.dev/guide/migration
- Vite, *Build options* (`chunkSizeWarningLimit`, `rolldownOptions`, `reportCompressedSize`): https://vite.dev/config/build-options
- Mediciones propias: `npm run build:pages` en `cb493ae` y compilaciones de prueba con un complemento `generateBundle` que vuelca `modules`, `imports` y `dynamicImports`.
