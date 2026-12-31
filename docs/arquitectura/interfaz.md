# La interfaz

- `src/game/interfaz/Recuperacion.tsx`: la ventana con OTRA VEZ cuando falla la carga de un trozo o el dibujo de una pantalla; envuelve la aplicación en `src/main.tsx`.
- `src/game/interfaz/Ventana.tsx`: ventana común (`<Ventana>`: papel crema, cinta dorada con el título, frase para leer juntos debajo de su rótulo y botones comunes, en columna a la derecha en móvil apaisado) y `<Medalla>`; la usan la pausa y la pantalla de resultado (¡MUY BIEN!, ¡CASI!, ¡BRAVO, NOA!), y los minijuegos deben reutilizarla. `?prueba=interfaz&ventana=resultado` la muestra en desarrollo.
- `src/game/interfaz/GameAssetIcon.tsx` y `src/game/interfaz/PixelIcon.tsx`: iconos de assets y pixeles.
