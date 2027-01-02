# Lo que no es `src/game/`

- `src/textos/`: catálogo de textos en español (`es/<zona>.ts`, una zona por archivo; las del bloque principal en `es/base.ts` y las diferidas, como los duelos, los amigos, la casa y cada minijuego, registradas por `src/textos/zonas/<ruta>.ts`, que importa con un `import` de efecto cada módulo que usa sus claves; `zonas.test.ts` lo vigila), `t()`, `<Texto>` y `textoLienzo()` para pedirlos por clave, y `pictogramas.ts` con los nombres de los pictogramas. La guía del catálogo está en `docs/interfaz/catalogo-textos.md`, la de escritura del texto para Noa en `docs/interfaz/guia-texto-noa.md`, la de estilo visual en `docs/interfaz/guia-estilo-visual.md` y los pictogramas en `docs/interfaz/pictogramas.md`; `npm run textos:json` exporta el catálogo a `dist-textos/es.json` (ignorado) con plurales ICU.
- `src/interfaz.css`: cimientos de la interfaz: Press Start 2P servida desde el propio juego (`@fontsource/press-start-2p`), colores comunes, escala del texto para Noa (28/20/14 px; en móvil, apaisado o vertical, 20/16/12 px y botones de 44 px), `.texto-noa`, `.juntos`, pictogramas a ×1 o ×2 (`.pictograma-doble`) y los botones comunes `.boton` (`-seguir`, `-jugar`, secundario) y `.boton-control`; en React, `<Boton>`, `<BotonControl>` y `<Pictograma>` de `src/textos/Texto.tsx`. En desarrollo, `?prueba=interfaz` los muestra.
- `src/App.tsx`: navegación, HUD de esquinas sobre el escenario (vidas como corazones, contadores, pantalla con banderas en puntos y pausa; sonido y pantalla grande van en la ventana de pausa), música, modales y pausa automática al perder visibilidad o foco, con su estado en hooks: `useAjustes` (claves en `ajustes.ts`), `useEfectos` y `useMusicaDeFondo` (`useSonidoJuego.ts`; qué suena lo decide `musicaDePantalla.ts`, puro), `usePausaAutomatica` y `useMandoEnMenus`, `useProgreso` (cada escritura del progreso es una acción pura de `progressAcciones.ts`), `useVentanas` y `useTablon` (el tablón opcional: interruptor, alta, envío, estado y cambio del alias).
- `src/game/interfaz/ventanasDiferidas.ts`: las ventanas que no hacen falta para arrancar (álbum, ajustes, ayuda, créditos, tablón y las de resultado, en `VentanasDeResultado.tsx`), cada una en su trozo. `PRECARGAS` dice cuáles se adelantan en cada pantalla con el navegador en reposo. Una ventana nueva se añade aquí y no se importa directamente desde `App.tsx`.
- `public/assets/`: ilustraciones por mundo, atlas, sprites, hojas de animación, música y arte de la tienda.
- `src/game/comun/arteDeMundo.ts`: qué fondo, losetas, terreno, personajes y láminas propias usa cada mundo, con lo que cambian el decorado (`ARTE_DE_TEMA`) y la isla. `assets.ts` los carga; un mundo nuevo se añade en la tabla, no con otra condición por su número.

## Dependencias

Dependabot (`.github/dependabot.yml`) abre cada lunes una PR con las versiones menores juntas, otra con React y una por cada versión mayor; las acciones de GitHub van en la suya. Pasan la misma CI que cualquier cambio. Estas se quedan atrás a propósito, y al quitar el motivo se quita su `ignore`:

- `react` y `react-dom` 19.3, con sus tipos: añade 9 kB al arranque (el trozo `vendor` se pasa de su límite) y el juego no usa nada nuevo suyo. De la 19.2 sí entran los parches.
- `eslint` y `@eslint/js` 10: `eslint-plugin-react` y `eslint-plugin-jsx-a11y` solo admiten ESLint hasta la 9.
- `typescript` 7: `typescript-eslint` pide una versión menor que la 6.1.
- `@types/node`: sigue a la versión de Node de la CI (22).

## Arte y música que salen de un programa

Cada generador de `scripts/` reescribe sus archivos de `public/assets/`; casi todos, con `--check`, solo comprueban que coinciden. Los de dibujos necesitan `cwebp`/`dwebp` (libwebp), y los de música, FFmpeg.

- `build-mechanic-sprites.mjs`: las piezas de las mecánicas (flores, puentes, aire, barcos, niebla); `--contact-sheet` las junta en una imagen para verlas. Los recortes conservan la superficie que se pisa.
- `build-castle-hound.mjs` y `build-flying-dragon.mjs`: el perrito del castillo y el dragón volador.
- `build-secret-shop-art.mjs` y `build-shop-world-cats.mjs`: la tienda secreta y los gatitos de cada tienda (el segundo, con `node --experimental-strip-types`).
- `build-adventure-music.mjs` (`--only=<nombre>` para una sola pista) y `build-star-music.mjs`: las canciones de las aventuras y la de las estrellas. `build-castle-music.mjs`, `build-dinosaur-music.mjs` y `build-water-music.mjs` hacen las del castillo, los dinosaurios y la laguna, sin `--check`.
