# La interfaz

- `src/game/interfaz/Recuperacion.tsx`: la ventana con OTRA VEZ cuando falla la carga de un trozo o el dibujo de una pantalla; envuelve la aplicación en `src/main.tsx`.
- `src/game/interfaz/Ventana.tsx`: ventana común (`<Ventana>`: papel crema, cinta dorada con el título, frase para leer juntos debajo de su rótulo y botones comunes, en columna a la derecha en móvil apaisado) y `<Medalla>`; la usan la pausa y la pantalla de resultado (¡MUY BIEN!, ¡CASI!, ¡BRAVO, NOA!), y los minijuegos deben reutilizarla. `?prueba=interfaz&ventana=resultado` la muestra en desarrollo.
- `src/game/interfaz/PantallaInicio.tsx` e `inicio.css`: el inicio. El botón grande, SIGUE, abre de un toque la pantalla que toca (`pantallaPorJugar`, en `niveles/routes.ts`), con el dibujo de su mundo; en una partida nueva dice ¡A JUGAR! y, si no queda nada por jugar, el grande es MAPA.
- `src/game/interfaz/GameAssetIcon.tsx` y `src/game/interfaz/PixelIcon.tsx`: iconos de assets y pixeles.
- `src/game/interfaz/registroErrores.ts` y `UltimosErrores.tsx`: los diez últimos errores (del bucle, de un toque, de una promesa o de lo que recoge `Recuperacion.tsx`), con su pantalla y la versión publicada, guardados solo en este aparato (`super-noa-errores`). Salen en Ajustes si hay alguno, para copiarlos o borrarlos. No se envían a ningún sitio.
