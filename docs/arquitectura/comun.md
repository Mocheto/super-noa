# Lo común

- `src/game/comun/music.ts`: motor de audio y gestión de pistas; `musicTracks` da la de cada mundo y `musicaDeIsla` la de las islas con canción propia (las demás suenan con la de su mundo).
- `src/game/comun/input.ts`: teclado y controles táctiles.
- `src/game/comun/sinGestos.ts`: `sinGestosTactiles`, el `ref` de los botones que se mantienen pulsados (partida, Papá Noel, «El suelo es lava» y avioneta). Evita que el iPhone elija texto o amplíe la página y corte la pulsación; con él no llegan los `click`. El resto del juego no deja elegir texto por `styles.css`, salvo donde se escribe.
- `src/game/comun/assets.ts`: carga diferida por mundo y reutilización de imágenes, atlas, sprites y música.
- `src/game/comun/temporizadores.ts` y `src/game/comun/useTemporizadores.ts`: todo lo que la casa (y el baño) programa para luego pasa por `useTemporizadores()` y se cancela al cerrarla; `useEfimero` (riego, reacción, destello, pelota, brillo) y `useRespuestas` (bocadillos de respuesta, uno por gatito) se quitan solos.
- `src/game/comun/types.ts`: tipos del motor y extensión futura.
- `src/game/comun/cargaImagenes.ts`: cada imagen se pide una vez; si falla, se vuelve a pedir con espera creciente en lugar de en cada cuadro, y el dibujo aparece en cuanto llega.
