# Guía para agentes

## Tracker del proyecto

- Usa siempre GitHub Issues de https://github.com/Mocheto/super-noa/issues como tracker de este repositorio, también para wayfinder. No crees un tracker local alternativo.
- Consulta [las operaciones de wayfinder](docs/wayfinder-tracker.md) para mapas de decisiones, issues hijas, dependencias y selección de la frontera.

## Arquitectura

Super Noa es un juego React/Vite de plataformas dibujado sobre Canvas 2D. `src/App.tsx` coordina las pantallas y `src/game/` está repartido por zonas, cada módulo junto a su prueba y su CSS. **Antes de cambiar una zona, lee su documento**: explica qué hace cada módulo, qué se guarda y por qué es así.

| Si vas a tocar… | Carpeta | Documento |
| --- | --- | --- |
| Textos, interfaz común, `App.tsx` y recursos | `src/`, `public/` | [general](docs/arquitectura/general.md) |
| Motor de la partida: física, cámara, dibujo en lienzo, peligros y estado de la partida | `src/game/partida/` | [partida](docs/arquitectura/partida.md) |
| Datos de pantallas, tramos, rutas y desvíos | `src/game/niveles/` | [niveles](docs/arquitectura/niveles.md) |
| Mapa de mundos y tarjeta de cada pantalla | `src/game/mapa/` | [mapa](docs/arquitectura/mapa.md) |
| Guardianes y su juego, la base común de los duelos y la batalla de Papá Noel | `src/game/duelos/` | [duelos](docs/arquitectura/duelos.md) |
| Taller de las Pociones (mundo 18): salas con transformaciones y el duelo del Mago Puf | `src/game/taller/` | [taller](docs/arquitectura/taller.md) |
| Avioneta, fiesta de los gatitos, tienda secreta, juegos de ritmo y salas-rompecabezas | `src/game/minijuegos/` | [minijuegos](docs/arquitectura/minijuegos.md) |
| Habitación, cuidados, decoración, vestidor, fotos, jardín, madriguera, pecera y jaula | `src/game/casa/` | [casa](docs/arquitectura/casa.md) |
| Claro, animales, copas y estanque | `src/game/bosque/` | [bosque](docs/arquitectura/bosque.md) |
| Guardado y copia, regalos, trajes, pegatinas, amigos y tablón con su servidor | `src/game/progreso/`, `server/` | [progreso](docs/arquitectura/progreso.md) y [tablón](docs/arquitectura/tablon.md) |
| Ventanas, HUD, ajustes, pausa e iconos | `src/game/interfaz/` | [interfaz](docs/arquitectura/interfaz.md) |
| Cuentos para aprender a leer: sonidos de las letras y su voz | `src/game/letras/`, `src/sonidos/` | [letras](docs/arquitectura/letras.md) |
| Carga de recursos, audio, música, entrada, mando, temporizadores y tipos | `src/game/comun/` | [comun](docs/arquitectura/comun.md) |

Un módulo nuevo va a la carpeta de su zona y se explica en su documento, en una o dos frases: qué decide y lo que no se ve leyendo el código. El `README.md` es solo la portada: no lleva cifras del juego (mundos, pantallas, pegatinas) ni cómo funciona una zona; eso va en su documento, y las cifras, en los datos. Las especificaciones de la casa están en `docs/casa/`, el arte en `docs/art/` y el vocabulario en `GLOSSARY.md`.

## Reglas

- Mantén los textos visibles en castellano y en catalán, y adecuados para una niña de cinco años.
- **Ningún texto visible escrito en el código.** Todo texto va a `src/textos/es/` y, traducido, a `src/textos/ca/`, con la misma clave y se pide con `t()`, `<Texto>` o `textoLienzo()`; los datos declarativos usan su identificador como clave (`pantallas.1-2.titulo.rotulo`) y dejan de llevar texto. Los textos para Noa son **rótulos** (MAYÚSCULAS sin tildes, de una a cuatro palabras, con pictograma) y, si aporta algo, **para leer juntos**, según [la guía de escritura](docs/interfaz/guia-texto-noa.md). `npm run test:logic` falla si aparece texto visible fuera del catálogo (`src/textos/textoSuelto.test.ts`) y si a un dato le falta un texto o le sobra uno (`src/textos/completitud.test.ts`). Cómo nombrar claves, añadir textos y crear una zona diferida (con su `import "../textos/zonas/<ruta>"` en el módulo que la usa): [catálogo de textos](docs/interfaz/catalogo-textos.md).
- **Estilo visual:** sigue la [guía de estilo visual](docs/interfaz/guia-estilo-visual.md) (tamaños con la tableta vertical de Noa primero, composición en vertical, letra, paleta, marcos, carteles, respuesta al jugar y presupuesto de rendimiento) y su lista de comprobación.
- No copies recursos, niveles, música, sonidos o personajes de Nintendo ni de otros juegos comerciales.
- El arte de `public/assets/` se publica como WebP (lo pequeño, sin pérdida; lo que pesa más de 150 kB, con calidad 90 y la transparencia intacta; `assets.test.ts` falla si queda algún PNG o un dibujo pasa de 1 MB). Un PNG nuevo se convierte con `npm run recursos:webp`, que elige solo; convierte siempre desde el PNG original, porque recomprimir un WebP con pérdida lo estropea; los generadores de `scripts/` y varias pruebas leen y escriben WebP con `cwebp`/`dwebp` de libwebp (`brew install webp`).
- Conserva rutas relativas (`./assets/...`) para que funcione tanto en el dominio propio como bajo una subruta de GitHub Pages.
- El progreso usa la clave `super-noa-progress-v1`. El formato actual declara `version: 2`; amplíalo de forma tolerante a campos ausentes y conserva la migración de guardados anteriores.
- Las fotografías de referencia son privadas: no deben copiarse al repositorio, al sitio ni a documentación pública.
- Los datos de niveles y sus rutas especiales deben permanecer declarativos para poder incorporar pantallas y coleccionables sin cambiar el motor.
- Conserva caminos y marcadores del mapa como elementos interactivos superpuestos; no los incrustes en la ilustración de fondo.
- No edites manualmente `dist-pages/`; es un artefacto generado.
- Conserva la atribución musical y la licencia de `CREDITS.md`.
- Para añadir un mundo, sigue entera la guía [Cómo añadir un mundo](docs/anadir-un-mundo.md). Los atlas propios de enemigos y jefe pueden compartir una cuadrícula de cinco columnas por dos filas: enemigos arriba y las cinco poses del jefe abajo.
- **Variedad:** cada pantalla se ordena en cuatro tramos (presentación, desarrollo, giro y remate) declarados en `Level.beats`, y la pantalla 2 de cada mundo usa un formato nuevo (vertical, exploración, sala-rompecabezas o persecución amable). Nunca van seguidas dos pantallas, ni dos mundos, con el mismo formato nuevo; la horizontal clásica sí puede repetirse. Un mundo cuya mecánica ya es la forma de la pantalla (subir en el cielo, nadar) puede dejar sus tres pantallas en esa forma y no cuenta en la rotación. El vocabulario está en `GLOSSARY.md`.
- Publica cada cambio validado: tras ejecutar las comprobaciones, crea un commit, súbelo a `main` y confirma que el despliegue de GitHub Pages termina correctamente, salvo que la persona usuaria indique expresamente que no se publique.
- El contenedor del ranking debe arrancar `ranking-supervisor.mjs`, no directamente `ranking-server.mjs`. El supervisor consulta `main` cada cinco minutos (`RANKING_UPDATE_INTERVAL_MS` permite cambiarlo), descarga los archivos usando un SHA inmutable, valida su sintaxis y reinicia únicamente el proceso Node, y solo si cambia el contenido de esos archivos; una versión que no arranca se recuerda (también en `ranking-release.json`) y se reintenta con espera creciente, y sin backend sano espera de forma creciente. Un cambio del propio supervisor no se aplica solo: hay que actualizar su archivo en el contenedor y reiniciarlo. No recrea el contenedor ni modifica el volumen o PostgreSQL.

## Verificación

Después de cambios ejecuta:

```bash
npm run lint
npm run build:pages
```

Tras `build:pages`, `npm run tamanos:trozos` comprueba el límite gzip de cada trozo (`scripts/tamanos-trozos.mjs`; la CI lo exige). React va en el trozo estable `vendor` (`vite.github.config.ts`), y el bosque, el vestidor y el baño de la casa se cargan al abrirlos (`lazy` en `CasaGatitos.tsx`).

Ejecuta también `npm run test:logic` cuando cambien reglas, niveles, recursos, entrada, bucle, progreso o textos, y `npm run test:navegador` (tras `build:pages`) cuando cambien la casa, el bosque, el mapa, la interfaz, la carga de recursos o los trozos del paquete. Las pruebas en navegador (`e2e/`, Playwright con Chromium; la primera vez, `npx playwright install chromium`) recorren `dist-pages` con `vite preview` a 800 × 1280 y 740 × 340, con el progreso de `e2e/progreso-prueba.json` (lo genera `e2e/progreso-prueba.ts`), en silencio y con `casaHora=12&casaClima=sol`: mapa, pantalla 1-1 con pausa, habitación con pecera y jaula, jardín y madriguera, bosque y copas, una foto en el álbum y la copia del progreso (guardar, cargar y deshacer); además `duelos.spec.ts` empieza cada duelo, la avioneta y la fiesta de los gatitos (la práctica, si la tienen) y sale, y `pantallas.spec.ts` abre las 49 pantallas de campaña, las 3 acuáticas y las 6 del taller (solo en tamaño tableta). Un duelo, un minijuego o un mundo nuevo se añade a esas listas. Fallan con cualquier error de consola o de la página, una petición fallida o un recurso que no existe; en la CI corren antes de publicar y, si fallan, guardan sus capturas como artefacto. Se llega a cada sitio con clics, por los nombres accesibles de los botones: si cambias uno, cambia también la prueba. `src/game/partida/partidaHuella.test.ts` juega cada pantalla con entradas fijas (avanzar, quedarse quieta e ir a la izquierda en exploración y salas) y la compara con `partidaHuella.json`: si un cambio altera la partida a propósito, regénerala con `npm run huella:partida` y di en el commit por qué; si no, la huella debe quedar igual.

### A mano

Las pruebas en navegador solo ven que todo abre y responde sin errores. Antes de publicar, prueba a mano **solo las zonas que hayas tocado**, y en ellas lo que una prueba no sabe: el sonido, el tacto, el mando y el teclado, las animaciones y cómo se ve en la tableta de Noa (800 × 1280).

- **Partida:** salto y doble salto, natación, las mecánicas y peligros del mundo tocado, cajas, checkpoints, vidas y reaparición, recompensas, rescate del gatito y pausa automática al ocultar la pestaña.
- **Formatos de pantalla:** salas-rompecabezas (activadores, cajón, plataformas de color y «empezar la sala»), exploración (maullido, flecha y puerta de los gatitos) y persecución (paradas, rastro y rincón).
- **Duelos y minijuegos:** una partida entera: ritmo y dificultad, práctica, pausa con cuenta, revancha, rendirse, y el reintento con y sin manzanas.
- **Mapa, álbum y ajustes:** caminos y desbloqueos, pegatinas, trajes (en la partida, el mapa y los duelos), sonido y progreso.
- **Casa de los gatitos:** lo tocado entre cuidados y bandeja, coger y arrastrar, decorar, quién está en casa, hora de dormir, fotos, vestidor, baño, regalos, escondite, pecera y jaula; noche y clima.
- **Jardín, madriguera y bosque:** visitas, maceteros, cuevas, comidas, escenas entre animales, escondites, tesoros, copas y estanque (sus especificaciones están en `docs/casa/`).
