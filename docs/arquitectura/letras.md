# Los cuentos para aprender a leer

Mapa [Los cuentos de Noa: aprender a leer y escribir jugando](https://github.com/Mocheto/super-noa/issues/857). Los libros son un boceto apagado: se ven con `?funciones=letras` (botón LETRAS del mapa), con dibujos provisionales.

- `src/game/letras/sonidos.ts`: cada letra, sílaba y palabra con un identificador estable. Lo que ve Noa (`rotulo`) y lo que lee la voz (`voz`) están en la zona diferida de textos `letras`.
- `src/game/letras/voz.ts`: `decir(id)` usa la grabación propia, si la hay en `GRABADOS`, y si no la voz de la tableta. Con varios los dice seguidos, y cualquier otra petición (o `callar()`) corta la serie entera. `elegirVoz.ts` prefiere una voz de España y sin conexión, y nunca una de otro idioma.
- `sonidos.html` y `src/sonidos/`: página aparte para la persona adulta (no enlazada desde el juego, `noindex`) donde se escuchan todos, se marca cuáles cambiar y se prueba a escribirlos de otra forma o a grabarlos. Lo marcado se guarda solo en ese navegador (`super-noa-sonidos`) y se saca en `sonidos-noa.json`. No cambia el juego por sí sola.
- `src/game/letras/libros.ts`: los libros, por temáticas, con sus letras y palabras; los juegos propios (con las letras) y los comunes a todos (con las palabras), y la marca que se guarda de cada uno en el campo opcional `letras` del progreso. Un libro usa también las palabras de los anteriores.
- `src/game/letras/rondas.ts`: las preguntas de cada juego, solo datos y con el azar por parámetro. «Lee y toca» no lleva voz a propósito: diría la respuesta.
- `src/game/letras/trazos.ts`: los trazos de cada letra (los que enseña la animación) y `juzgarLetra`, que compara con ellos lo dibujado a mano alzada: que lo pintado caiga sobre la letra, que no le falte ningún trozo y que no haya tanta tinta que sea un garabato. Da igual el orden, la dirección y levantar el dedo. De memoria, antes lleva el dibujo al sitio y tamaño de la letra.
- `src/game/letras/LibrosDeLetras.tsx`, `JuegoDeLetras.tsx` y `TrazarLetra.tsx`: la balda, el libro y el juego. Sin reloj ni vidas: lo que se falla se aparta y, a los dos fallos, la buena brilla. En silencio solo habla el altavoz.
- La voz guía a quien aún no lee (grupo `guia` de `sonidos.ts`): qué hacer al entrar en la balda, en un libro y en cada juego; al fallar, lo que se ha tocado y «prueba otra vez»; al acertar, la letra y su palabra, después del efecto para que no la tape. La ronda siguiente espera a que acabe la voz. El altavoz repite qué hay que hacer.

**Añadir un libro:** su entrada en `LIBROS` (y fuera de `LIBROS_PRONTO`), los trazos de sus letras, sus textos en la zona `letras` y los sonidos nuevos en `sonidos.ts`, con su `guia-<libro>`; `letras.test.ts` dice qué falta. **Añadir un juego común:** su nombre en `JUEGOS_COMUNES`, sus rondas en `rondas.ts`, su `guia-<juego>`, su dibujo en `LibrosDeLetras.tsx` y sus textos.

**Cambiar un sonido:** si vale con escribirlo de otra forma, cambia su `voz` en `src/textos/es/letras.ts`. Si es una grabación, pásala a MP3 en `public/assets/audio/letras/<id>.mp3` y añádela a `GRABADOS`. El repositorio y la web son públicos: la grabación también lo será.
