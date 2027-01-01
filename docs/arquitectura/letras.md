# Los cuentos para aprender a leer

Mapa [Los cuentos de Noa: aprender a leer y escribir jugando](https://github.com/Mocheto/super-noa/issues/857). De momento están los sonidos; los cuentos vienen después.

- `src/game/letras/sonidos.ts`: cada letra, sílaba y palabra con un identificador estable. Lo que ve Noa (`rotulo`) y lo que lee la voz (`voz`) están en la zona diferida de textos `letras`.
- `src/game/letras/voz.ts`: `decir(id)` usa la grabación propia, si la hay en `GRABADOS`, y si no la voz de la tableta. `elegirVoz.ts` prefiere una voz de España y sin conexión, y nunca una de otro idioma.
- `sonidos.html` y `src/sonidos/`: página aparte para la persona adulta (no enlazada desde el juego, `noindex`) donde se escuchan todos, se marca cuáles cambiar y se prueba a escribirlos de otra forma o a grabarlos. Lo marcado se guarda solo en ese navegador (`super-noa-sonidos`) y se saca en `sonidos-noa.json`. No cambia el juego por sí sola.

**Cambiar un sonido:** si vale con escribirlo de otra forma, cambia su `voz` en `src/textos/es/letras.ts`. Si es una grabación, pásala a MP3 en `public/assets/audio/letras/<id>.mp3` y añádela a `GRABADOS`. El repositorio y la web son públicos: la grabación también lo será.
