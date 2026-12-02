# Cómo partir `rendering.ts`

Investigación de la issue [#568](https://github.com/Mocheto/super-noa/issues/568) (mapa #564). Fecha: 2-12-2026, sobre `main` en `cb493ae`.

Todo lo de abajo sale de leer el código (`src/game/rendering.ts`, sus importadores y `src/game/engineTestHarness.ts`) y de medir el paquete real: `vite build --config vite.github.config.ts --sourcemap` y un script que reparte los bytes de cada bloque según su mapa de fuentes (byte a byte, hasta la línea de origen). Los pesos son del JS minificado sin comprimir; gzip ≈ ×0,31 (el bloque entero: 67,98 kB → 21,41 kB gzip).

## Resumen

- `rendering.ts` (2369 líneas) es un único bloque del paquete, `rendering-*.js`: **67,98 kB (21,41 kB gzip)**, de los que 61,9 kB son del propio archivo y el resto de `worldMechanics`, `chainGuardians`, `cartelLienzo`, `gameState`, `worldEnemySprites` y `starPowerVisuals`.
- Lo cargan **cuatro** bloques: `GameCanvas` (la partida), y además `DibujoAmigo` → `FriendsTab`, `FotosCasa` y `CasaGatitos`, que **solo usan `drawEnemy`** (≈13 kB). Hoy, abrir la casa o la pestaña Amigos descarga también fondos, terreno, peligros y objetos (≈49 kB, ≈15 kB gzip) que no usan. Esta es la ganancia clara del corte.
- Todo el código es puro: no guarda estado de módulo, no usa azar ni reloj, no modifica a nadie (comprobado con `grep`). Partirlo no puede cambiar la partida por sí mismo.
- **El único riesgo para la huella** es el arnés de pruebas: `mountEngine` reemplaza `drawBackground`, `drawEnemy` y `drawChainGuardian` en el objeto de exportaciones de `./rendering`, y de `drawBackground` saca el `cameraX` con el que calcula `worldPlayerRect`, que es justo lo que apunta la huella. Si una función se va a otro módulo y `rendering.ts` la reexporta, TypeScript la compila como propiedad de solo lectura (getter) y la asignación del arnés lanza `TypeError`; si se cambia el importador, el reemplazo deja de verse y `cameraX` se queda en 0 → la huella cambia. Hay que tocar el arnés en el mismo commit que mueve cada una de esas tres funciones.
- Propuesta: partir **por tipo de cosa dibujada** (siete módulos planos, `xxxRendering.ts` como `chaseRendering.ts`), no por mundo. Cargar código por mundo ahorraría como mucho ≈1 kB gzip por mundo, obligaría a dibujar de forma asíncrona y la pestaña Amigos necesita los enemigos de todos los mundos igualmente. Primer corte: los enemigos.
- `rendering.ts` **no dibuja al jefe** (solo la puerta del duelo, `drawBossGate`); los jefes están en `BossBattle.tsx`, `santaBattleRendering.ts`, etc. AGENTS.md lo dice mal y hay que corregirlo al partir.

## Quién lo importa

| Importador | Qué usa | Bloque del paquete |
| --- | --- | --- |
| `src/game/GameCanvas.tsx:11-16` | todas las funciones exportadas (30) | `GameCanvas-*.js` (65 kB) |
| `src/game/chaseRendering.ts:5` | `drawEnemy` | dentro de `GameCanvas-*.js` |
| `src/game/DibujoAmigo.tsx:3` | `drawEnemy` | `DibujoAmigo-*.js`, que cargan `FriendsTab`, `FotosCasa` y `CasaGatitos` |
| Pruebas por `engineModules()("./rendering")` | `rendering.test.ts`, `mechanicSprites.test.ts`, `worldEnemySprites.test.ts`, `worldMechanics.test.ts`, `chainGuardians.test.ts` | — |
| `engineTestHarness.ts:135-150` | reemplaza `drawBackground` (captura `cameraX`), `drawEnemy` (apunta `drawnEnemies`) y `drawChainGuardian` (apunta `drawnGuardians`) | — |

En el paquete, `main-*.js` lista `rendering-*.js` entre las dependencias que precarga con `GameCanvas`, `FriendsTab` y `FotosCasa` (`__vitePreload`); `VentanaAlbum.tsx:14` ya lo comenta («La pestaña Amigos (que arrastra rendering.ts)…»).

Sus propias dependencias: `cartelLienzo`, `gameState` (`enemyY`, `lavaJetState`, `positiveModulo`, `waterJumperState`), `constants`, `worldMechanics` (`bloomBridgeState`), `mechanicSprites`, `worldEnemySprites`, `chainGuardians` (`guardianBounds`), `starPowerVisuals`, `textos`. Ninguna circular con `GameCanvas`.

## Inventario

Líneas de `src/game/rendering.ts` en `cb493ae`; bytes del bloque minificado atribuidos por el mapa de fuentes.

| Parte | Líneas | Qué dibuja | Bytes min. |
| --- | --- | --- | ---: |
| Mecánicas de cabecera | 13–175 | telesilla del cielo (`drawSkyLift`), puerta de la tienda secreta, aura de la estrella (`drawStarAura`), perrito encadenado del castillo (`drawChainGuardian`) | 3 646 |
| Atlas y terreno por mundo | 176–316 | tablas del atlas de enemigos clásicos, `drawAtlasCell`, `drawCastleSprite`, terreno de dinosaurios, de los mundos 10-12, de Navidad y de aventura 14-16, `drawAdventurePrecipices` | 3 125 |
| Ayudas comunes | 317–393 | `drawCollectibleSprite`, `stampTileTexture`, `stampPlatformTile`, `stampWorldTile`, `worldPlatformCells`, `drawEnemyAtlasSprite`, `drawPixelCloud`, `drawTinySparkle` | 1 511 |
| **Fondos** | 394–877 | sol, luna, cueva; laguna; ilustrado mundos 1-12 (salvo 8); castillo (6); dinosaurios (7); volcán (8); valle (9); Navidad (13); cielo (17); aventura (14-16); hielo, cueva de cristal, nubes secretas; fondo clásico por código de los mundos 1-5 (bosque, lobos, jabalíes, piratas) | 13 099 |
| ↳ fondo clásico 1-5 | 734–877 | cielo, nubes, montes, árboles, barcos | 3 818 |
| ↳ cada mundo ilustrado/temático | 544–733 | de 345 (cielo 17) a 1 443 (hielo + cueva + nubes) | 345–1 443 |
| Primer plano ambiental | 878–897 | hojas (3-4) y chispas (2) | 390 |
| **Terreno** (`drawPlatform`) | 898–1352 | una cadena de `if (platform.kind === …)`: cielo, desierto, tren, sala-rompecabezas, música, nieve, volcán, jardín, muelle de regalo, cinta (`beltSpeed`), fábrica/almacén, rocío, hielo, dinosaurios, mar, castillo, suelo de nubes, cueva, barco, tablón, muelle, niebla, copas, rama, piedra y el genérico de los mundos 1-4 | 14 141 |
| Roca que asoma | 2351–2369 | `drawSeaRock` (laguna) | 785 |
| **Objetos** | 1353–1448 | manzana, gato (poder), pegatina, caja de premio, caja secreta y enredadera | 2 117 |
| **Enemigos** | 1449–1931 | aviso ¡OINK!/¡AUUU!, dibujo de reserva, lobo dormido, `drawEnemy`: dragón volador, atlas por mundo (9-16, agua, dinosaurios, castillo, unicornio, murciélago), jabalí y pájaro, atlas clásico y dibujo a mano de los mundos 1-5 | 12 974 |
| **Peligros y mecánicas** | 1932–2149 | agua mortal, saltarines del agua, chorros de lava, viento, puente de flores, corriente de aire, entrada al agua | 6 286 |
| Cañones | 2150–2211 | cañón y bala | 1 348 |
| **Meta y puntos** | 2212–2350 | checkpoint, entrada de la cueva, gatito de la meta y rescate, puerta del guardián (`drawBossGate`) | 2 911 |
| Total del archivo | | | 61 943 |

Raster usado (veces que se lee cada campo de `RasterAssets`): `worldCharacters` 27, `tiles` 12, `worldTerrain` 9, `cave` 8, `waterBackground` 6, y otros 38 campos una a cuatro veces. Cada módulo propuesto recibe el `RasterAssets` entero, como hoy; no hace falta tocar `assets.ts`.

Textos del lienzo (`textoLienzo`) viven en enemigos (avisos, lobo dormido), peligros (puente, corriente, agua) y meta (gatito, puerta): `textoSuelto.test.ts` y `completitud.test.ts` siguen valiendo porque las claves no cambian. Las tablas de `docs/interfaz/guia-texto-noa.md` e `inventario-textos.md` citan líneas de `rendering.ts`; son registro histórico y pueden quedarse.

## Por mundo o por tipo

Lo propio de cada mundo está repartido en tres sitios: su rama de `drawBackground` (345–1 443 B), sus `kind` de plataforma (≈300–1 000 B cada familia) y sus enemigos (≈300–1 500 B). Sumado, unos 2–4 kB minificados por mundo, **≈1 kB gzip**, frente a cientos de kB del arte del mismo mundo (que `assets.ts` ya carga de forma diferida). Cargarlo con el mundo exigiría:

- que `drawBackground`, `drawPlatform` y `drawEnemy` dejaran de ser síncronos o consultaran un registro que `precargarPantalla` llenara con un `import()` por mundo;
- un plan para la pestaña Amigos y las fotos de la casa, que pintan enemigos de cualquier mundo;
- y en el arnés, transpilar y cargar también esos módulos dinámicos.

No compensa. Sí conviene que, dentro de cada módulo nuevo, lo de cada mundo quede agrupado (tablas por `theme`/`kind` en vez de una cadena de `if` mezclada), para que añadir un mundo sea tocar sitios previsibles y para que un corte por mundo fuera mecánico si algún día compensa.

**Cuidado con el orden:** en `drawPlatform` y `drawEnemy` gana la primera rama que coincide (por ejemplo `platform.beltSpeed` va antes que la fábrica, y en `drawEnemy` el lobo dormido y el dragón van antes que la imagen especializada). Al pasar a tablas, conservar ese orden o comprobar que no hay solapes.

## Propuesta de módulos

Archivos planos en `src/game/` (las pruebas de `npm run test:logic` solo miran `src/game/*.test.ts`: una carpeta `rendering/` dejaría fuera sus pruebas sin ampliar ese patrón), con el sufijo de los ya existentes (`chaseRendering.ts`, `puzzleRoomsRendering.ts`, `detourRendering.ts`):

| Módulo | Contenido | ≈ min. / gzip | Lo importan |
| --- | --- | ---: | --- |
| `renderingShared.ts` | `drawAtlasCell`, `drawCastleSprite`, `drawCollectibleSprite`, `drawTinySparkle`, `drawPixelCloud`, `stamp*`, `worldPlatformCells` | 2,5 kB / 0,8 kB | todos los demás |
| `enemyRendering.ts` | tablas del atlas clásico, `drawEnemyAtlasSprite`, aviso, reserva, lobo dormido, `drawEnemy` | 13,5 kB / 4,2 kB | `GameCanvas`, `chaseRendering`, `DibujoAmigo` |
| `backgroundRendering.ts` | sol, luna, cueva, `drawBackground`, `drawAmbientForeground` | 13,1 kB / 4,1 kB | `GameCanvas` |
| `terrainRendering.ts` | terreno por mundo, `drawAdventurePrecipices`, `drawPlatform`, `drawSeaRock` | 17,2 kB / 5,3 kB | `GameCanvas` |
| `hazardRendering.ts` | agua mortal, saltarines, lava, viento, puente de flores, corriente, entrada al agua, cañones y balas, telesilla | 8,6 kB / 2,7 kB | `GameCanvas` |
| `pickupRendering.ts` | manzana, gato, pegatina, cajas, enredadera, checkpoint, entrada de la cueva, gatito de la meta, puerta del guardián | 5,0 kB / 1,6 kB | `GameCanvas` |
| `playerFxRendering.ts` | aura de la estrella, puerta de la tienda, perrito encadenado | 2,3 kB / 0,7 kB | `GameCanvas` |

(Los pesos son la suma de los tramos medidos; los módulos de la partida acabarán todos en el bloque de `GameCanvas` o en uno compartido, así que para la partida el total no cambia. La ganancia está en la casa y en Amigos.)

Efecto esperado en el paquete: `DibujoAmigo` pasa a depender solo de `enemyRendering` + `renderingShared` (≈16 kB con sus dependencias) en vez de 68 kB; la casa, sus fotos y Amigos se ahorran ≈50 kB minificados, ≈15 kB gzip. Comprobarlo con el build tras el corte 2 (que `DibujoAmigo-*.js` ya no importe el bloque grande).

## Orden de cortes

Cada corte es un commit con `npm run lint`, `npm run test:logic` (la huella **sin regenerar**) y `npm run build:pages`.

0. **Arnés.** En `engineTestHarness.ts`, envolver cada función en el módulo que la define, no en `./rendering`: una ayuda `envolver(modulo, nombre, envoltura)` que haga `load(modulo)[nombre] = …`. Funciona porque el código transpilado a CommonJS lee la exportación en cada llamada (`(0, x_1.drawBackground)(…)`), venga directa o por reexportación. En este commit aún apunta a `./rendering`; no cambia nada.
1. **`renderingShared.ts`**: solo ayudas sin estado. `rendering.ts` las importa. Sin cambio de API.
2. **`enemyRendering.ts`** (el que da la ganancia): mover `drawEnemy` y sus ayudas; `DibujoAmigo.tsx` y `chaseRendering.ts` importan de él; el arnés envuelve `drawEnemy` allí. `GameCanvas` puede seguir importando de `./rendering` si este reexporta, pero mejor apuntarlo ya al módulo nuevo. Medir el build.
3. **`backgroundRendering.ts`**: mover `drawBackground` y `drawAmbientForeground`; el arnés captura `cameraX` en el módulo nuevo. Es el corte que más fácilmente rompe la huella si se olvida el arnés (todas las pantallas cambiarían de golpe: `worldPlayerRect` sin cámara).
4. **`terrainRendering.ts`**: `drawPlatform` y el terreno por mundo. Si se aprovecha para pasar la cadena de `if` a una tabla por `kind`, hacerlo en un commit aparte y conservar el orden.
5. **`hazardRendering.ts`**.
6. **`pickupRendering.ts`** y **`playerFxRendering.ts`** (con `drawChainGuardian`, el tercer envoltorio del arnés).
7. **Cierre**: borrar `rendering.ts` (o dejarlo como reexportación solo si alguien lo pide; mejor borrarlo para que nadie vuelva a meter dibujo ahí), cambiar las pruebas que cargan `./rendering` (`rendering.test.ts`, `mechanicSprites.test.ts`, `worldEnemySprites.test.ts`, `worldMechanics.test.ts`, `chainGuardians.test.ts`) y actualizar la documentación:
   - AGENTS.md, «Arquitectura»: sustituir la línea de `rendering.ts` por los siete módulos y quitar «jefe»;
   - AGENTS.md, «Cómo añadir un mundo», pasos 3 y 4: «registra esos recortes en `terrainRendering.ts`», «añade el dibujo del tema en `backgroundRendering.ts`, terreno en `terrainRendering.ts`, peligros en `hazardRendering.ts` y enemigos en `enemyRendering.ts`»;
   - el comentario de `VentanaAlbum.tsx:14` y las menciones de `docs/art/navidad-v2.md` y `docs/art/laguna-roca-v1.md`.

Los cortes 1 y 2 se pueden hacer solos y ya dan todo el beneficio de carga; 3–7 son orden y legibilidad.

## Fuentes

- `src/game/rendering.ts` (`cb493ae`), en particular las cadenas de `drawBackground` (495–877), `drawPlatform` (899–1352) y `drawEnemy` (1522–1931).
- `src/game/engineTestHarness.ts:13-40` (cargador CommonJS con `ts.transpileModule`) y `:135-150` (envoltorios).
- `src/game/partidaHuella.test.ts` (qué guarda la huella: `worldPlayerRect`, eventos y última instantánea).
- Salida de `ts.transpileModule` para `export { x } from "./y"`: `Object.defineProperty(exports, "x", { enumerable: true, get: … })`, sin setter.
- `package.json` (`test:logic` solo con `src/game/*.test.ts`), `vite.github.config.ts`, y el build con mapas de fuentes: `rendering-*.js` 67,98 kB / 21,41 kB gzip, importado por `GameCanvas`, `DibujoAmigo`, `FotosCasa` y `main` (precarga).
