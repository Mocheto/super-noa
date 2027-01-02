# Créditos y licencias

## Música

Las pistas `manzanos.mp3`, `gatitos.mp3` y `lobos.mp3` proceden del paquete [Platformer Chiptunes](https://opengameart.org/content/platformer-chiptunes), de Guy G. Gamerson.

- Licencia declarada por el autor: [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/).
- Archivos originales: `stage1.mp3`, `stage2.mp3` y `stage3.mp3`.
- Cada una se usa solo en un mundo: `gatitos.mp3` en el Bosque de los Gatitos, `lobos.mp3` en el Bosque de los Lobos y `manzanos.mp3` en la Flota de las Nubes.
- Descargados el 3 de octubre de 2026.

La pista `castillo.wav` del sexto mundo es una composición original sintetizada para Super Noa mediante `scripts/build-castle-music.mjs`; no emplea muestras ni melodías de terceros.

La pista `laguna.wav` del mundo acuático es una composición original sintetizada para Super Noa mediante `scripts/build-water-music.mjs`; no emplea muestras ni melodías de terceros.

La pista `jurasico.wav` de la isla de los dinosaurios es una composición original sintetizada para Super Noa mediante `scripts/build-dinosaur-music.mjs`; no emplea muestras ni melodías de terceros.

«La fiesta de los gatitos» es una composición original de Super Noa que el propio juego genera en el navegador a partir de su partitura: 100 pulsos por minuto en compás de 4, acordes de Do, Sol, La menor y Fa con bajo, madera, marimba y cascabeles sintetizados, maullidos de aviso y una escala festiva final. No emplea muestras ni melodías de terceros.

«Jardín ninja», la música de «La abeja ninja», es una composición original de Super Noa que el juego genera en el navegador a partir de su partitura, con doce samples originales (koto, flauta de bambú, taiko, bajo, zumbido y efectos) sintetizados por código mediante `prototypes/tools/abeja-ninja-samples.py` en `public/assets/audio/abeja-ninja/`. No emplea grabaciones, muestras ni melodías de terceros.

La pista `noa-estelar.mp3`, «Brillo de Noa», es una composición original de 12 segundos creada con `scripts/build-star-music.mjs`: ocho compases a 160 BPM, campanas agudas entre MIDI 84 y 100 y 80 notas de corchea o semicorchea, con un bajo discreto. Se sintetiza localmente sin muestras ni melodías de terceros y se codifica con FFmpeg/libmp3lame en mono a 32 kHz y 96 kbit/s. Su tamaño es 145.025 bytes; el pico PCM original es 0,230 y el decodificado 0,218, con RMS 0,090 y sin saturación. La rapidez y el registro transmiten urgencia sin depender de un volumen elevado. `node scripts/build-star-music.mjs --check` comprueba la mezcla y compara el archivo generado en memoria sin escribirlo; requiere las mismas versiones de Node.js y FFmpeg para la igualdad binaria.

La atribución no es obligatoria bajo CC0, pero se conserva por cortesía y trazabilidad.

### Música original del bosque y las aventuras

Las siguientes composiciones se han creado específicamente para Super Noa mediante `scripts/build-adventure-music.mjs`. Sus partituras, armonías, arreglos y sonidos son originales: no utilizan grabaciones, muestras, melodías ni personajes de juegos comerciales. La mención de CC0 anterior corresponde al paquete de Guy G. Gamerson; estas pistas no proceden de ese paquete ni alteran su atribución o licencia.

| Archivo en `public/assets/music/` | Título | Compás y tempo | Tonalidad y carácter | Duración decodificada | Tamaño |
| --- | --- | --- | --- | --- | --- |
| `volcan.mp3` | Dragones de caramelo | 4/4, 108 BPM | Do mayor / La menor; aventura cálida con voz de pulso suavizado, bajo redondo, toms melódicos y arpegios de brasas | 71,111 s | 695,9 KiB |
| `valle.mp3` | El vals de las flores gigantes | 3/4, 96 BPM | Fa mayor; marimba de triángulo, pequeños acordes de vals, pasos graves de gigantes amables y semillas tintineantes | 60,000 s | 587,3 KiB |
| `hielo.mp3` | Patines de cristal | 4/4, 90 BPM | Re mayor / Si menor; campanas redondeadas, celesta arpegiada y acordes sostenidos como nieve | 85,333 s | 834,6 KiB |
| `bosque-manzanos.mp3` | Brisa entre manzanos | 4/4, 84 BPM | Do mayor; paseo tranquilo entre manzanos, flauta senoidal de registro medio, arpa amortiguada y pad cálido, sin percusión | 91,429 s | 894,2 KiB |
| `musica.mp3` | La gran orquesta de Tempo | 4/4, 112 BPM | Do mayor; desfile alegre con campanas, piano de juguete, tamborcitos y bajo saltarín | 68,571 s | 670,9 KiB |
| `encinas.mp3` | Pasos entre encinas | 4/4, 104 BPM | Re menor; flauta de madera, bajo suave y campanitas de bellota | 73,846 s | 722,6 KiB |
| `nubes-piratas.mp3` | Brisa de las nubes secretas | 4/4, 112 BPM | Sol mayor; silbato redondo, arpa y tambor de viaje | 68,571 s | 670,8 KiB |
| `invierno-regalos.mp3` | Copos y juguetes | 4/4, 98 BPM | Si bemol mayor; celesta tibia, cascabeles suaves y bajo acogedor | 78,367 s | 766,4 KiB |
| `dunas-doradas.mp3` | Brisa de las dunas | 4/4, 92 BPM | La menor; cuerda pulsada, palmas ligeras y estrellas lejanas | 83,478 s | 816,3 KiB |
| `expreso-noa.mp3` | Rieles de colores | 4/4, 108 BPM | Mi mayor; piano de juguete, ruedas rítmicas y silbato amable | 71,111 s | 695,9 KiB |
| `reino-celeste.mp3` | Puentes de estrella | 4/4, 88 BPM | Re mayor; arpa luminosa, campanas y una nube de acordes | 87,273 s | 853,6 KiB |
| `taller-pociones.mp3` | Burbujas en el caldero | 4/4, 100 BPM | Mi menor / Sol mayor; caja de música de puntillas, madera a contratiempo y burbujas que suben | 76,800 s | 751,5 KiB |
| `isla-ratoncita.mp3` | Ratoncita en la despensa | 4/4 con balanceo, 116 BPM | Sol mayor / Mi menor; madera pellizcada que corretea, bajo saltarín, pasitos y chilliditos, con un trozo de puntillas | 66,207 s | 648,1 KiB |
| `isla-dragoncita.mp3` | Dragoncita en globo | 4/4, 108 BPM | Re mayor / Si menor; flauta que sube, bajo que se mece, tambores de lava y ascuas que chispean | 71,111 s | 696,0 KiB |
| `isla-abeja.mp3` | Abeja de flor en flor | 3/4, 108 BPM | Fa mayor / Re menor; vals de campanillas y arpa de pétalos, bajo con andares de oso y un zumbido que va y viene | 53,333 s | 522,3 KiB |
| `isla-pinguina.mp3` | Pingüina bajo el hielo | 4/4, 104 BPM | La mayor / Fa# menor; caja de música que patina, bajo que se hunde, burbujas que suben y cascabeles de escarcha | 73,846 s | 722,7 KiB |
| `isla-final.mp3` | Los cuatro y la isla dormida | 4/4, 116 BPM | Re mayor / Si menor; marcha de caja de música sobre un bajo que respira, con un animal por frase: pasitos, ascuas, zumbido y burbujas | 66,207 s | 648,0 KiB |

- Composición y síntesis: originales de Super Noa, generadas localmente con Node.js; codificación con FFmpeg y `libmp3lame`. No se han empleado servicios externos ni recursos musicales ajenos.
- Cada pieza tiene su propia melodía y progresión, 32 compases y dos vueltas con pequeñas variaciones de arreglo. Ningún mundo reutiliza una pista. Las ondas contienen pocos armónicos, con ataques y salidas suaves, sin ruido explosivo ni efectos de susto.
- Formato: MP3 estéreo, 32 kHz, 80 kbit/s, menos de 1 MiB por pista, reproducible mediante HTMLAudio. Los metadatos ID3 incluyen título, proyecto, composición original, BPM, tonalidad, estilo y compás.
- Las colas y los ecos se mezclan circularmente, sin fundido general ni silencio añadido entre vueltas. La cabecera Xing/LAME conserva la compensación del retardo y del relleno del codificador; la continuidad exacta de la reproducción repetida depende también del navegador y su implementación de HTMLAudio.
- La validación sobre los tres MP3 de las últimas aventuras decodificados confirma cero muestras recortadas, picos de −3,79 dBFS y niveles RMS respectivos de −17,52, −17,54 y −16,20 dBFS. El salto máximo de muestra en la unión es inferior a 0,004 y el cambio de pendiente inferior a 0,006 (escala normalizada ±1). Se comprueba también que la unión conserva sonido y que su ataque energético es coherente con los otros inicios de compás.
- La nueva pieza del bosque usa una melodía propia entre Sol3 y La4, silencios y notas sostenidas sobre acordes mayores de Do, Fa y Sol. Sus sonidos se construyen con senos y unos pocos armónicos redondeados, sin ondas cuadradas o de sierra. El codificador limita además la banda a 3,2 kHz: la menor estridencia no depende solo de bajar el volumen. Su pico decodificado es −7,19 dBFS, su RMS −19,20 dBFS y tiene cero clipping; el salto de muestra del bucle es 0,00148 y el cambio de pendiente 0,00474.
- El generador mide la proporción de potencia por encima de 4 kHz mediante FFT local (espectro de Welch, ventanas Hann de 4096 muestras y 50 % de solape), decodificando ambos temas a mono y 32 kHz. La proporción es aproximadamente `1,160 × 10⁻⁸ %` en `bosque-manzanos.mp3`, frente al 1,8193 % de `manzanos.mp3`: una reducción espectral de 81,96 dB, independiente del nivel de reproducción. Es una medición de banda, no una medida de sonoridad percibida. La verificación exige menos de 0,1 % y al menos diez veces menos que la pista anterior.
- `bosque-manzanos.mp3` es un archivo nuevo para el primer mundo. Se conserva intacto `manzanos.mp3`, incluida su atribución CC0, para el mundo de los piratas. Las demás composiciones originales tampoco cambian.

Generación reproducible desde la raíz del repositorio (Node.js, `ffmpeg` con `libmp3lame` y `ffprobe` instalados):

```bash
node scripts/build-adventure-music.mjs
node scripts/build-adventure-music.mjs --check
node scripts/build-adventure-music.mjs --only=musica
node scripts/build-adventure-music.mjs --check --only=musica
```

El primer comando genera las dieciséis pistas y las verifica; el segundo solo verifica los archivos existentes. `--only=nombre` permite generar o comprobar únicamente una de ellas, sin escribir las demás. Se comprueban formato, duración musical exacta tras compensar el retardo MP3, tamaño, metadatos de título, nivel medio, margen de pico, clipping y continuidad de la unión; el bosque incluye también la comparación espectral con el archivo anterior. Los errores terminan con código distinto de cero. Todo el PCM se procesa en memoria: no se guardan WAV ni archivos intermedios. Con las mismas versiones de Node.js, FFmpeg y `libmp3lame`, la generación es determinista.

- **«Vals de la avioneta»** (La avioneta de las nubes): composición original de Super Noa en compás de tres, generada por código en el navegador con Web Audio (`src/game/minijuegos/AvionetaGame.tsx`, melodía de ocho compases en do mayor con bajo y acompañamiento). No usa samples ni grabaciones de terceros.

## Recursos originales del proyecto

- Diseño de Noa: interpretación pixelada original creada para Super Noa a partir de referencias privadas. Las fotografías no se distribuyen ni forman parte del repositorio.
- Gestos de Noa para los duelos: cuatro sprites originales derivados únicamente de la hoja pixelada del personaje, sin reutilizar las fotografías privadas.
- Escenarios, objetos, enemigos e interfaz: creados específicamente para Super Noa.
- Reino Celeste: `sky-kingdom-background-v1.webp`, `sky-kingdom-terrain-v1.webp`, `sky-kingdom-characters-v1.webp`, `world-17-v1.webp` y `world-cat-17-v1.webp` son ilustraciones originales generadas para este proyecto con la herramienta de imágenes de OpenAI. Sus indicaciones pidieron expresamente un reino de nubes infantil y original, sin personajes, arquitectura ni recursos reconocibles de Nintendo o de otros juegos comerciales.
- Ascensor del Reino Celeste: `sky-lift-v1.webp` es un atlas RGBA original generado para Super Noa con la herramienta de imágenes de OpenAI. Incluye nube móvil, palancas apagada y encendida, guía luminosa, remate de estación y señal de subida; no contiene texto, personajes ni recursos comerciales.
- Desvíos secretos: `secret-detours-v1.svg`, `detour-switches-v1.svg` y `detour-scenes-v1.svg` son ilustraciones vectoriales originales dibujadas para Super Noa: luciérnagas, túnel y vagoneta, molino y campana, biblioteca y libros, jardín y regadera. Se reutiliza el retrato original de Bruma para el gatito minero, con un casco dibujado sobre Canvas. No contienen recursos comerciales, referencias privadas, fuentes externas ni imágenes enlazadas de terceros. Los mundos conservan sus músicas acreditadas.
- Tiendas secretas: puerta de tres estados, destellos de estrellas doradas/violetas/blancas y habitación acogedora, dibujados localmente mediante `scripts/build-secret-shop-art.mjs`, sin recursos comerciales ni servicios externos. El minijuego reutiliza los retratos originales `world-cat-1-v1.webp` a `world-cat-12-v1.webp`, agrupados de tres en tres mediante `scripts/build-shop-world-cats.mjs` y `src/game/minijuegos/secretShopCats.ts`. Las cinco hojas de 384 × 192 mantienen las proporciones y la transparencia de los personajes; no son personajes nuevos ni reinterpretaciones. Ambos generadores aceptan `--check` para verificar los archivos sin escribirlos.
- Salas de los jefes de acción: `desert-boss-arena-v1.webp` y `train-boss-arena-v1.webp` son fondos panorámicos originales generados para este proyecto con la herramienta de imágenes de OpenAI. Muestran, respectivamente, ruinas con oasis y una estación de montaña al atardecer; no contienen personajes, texto, recursos comerciales ni referencias privadas.
- Lobos dormidos y despertando, flores y puentes de pétalos, corrientes ascendentes, ráfagas de hielo, chorros y superficie de lava, agua del valle y de la montaña de hielo, poza de entrada, barcos voladores, tablones aéreos y plataformas de niebla: doce hojas de sprites originales RGBA, dibujadas localmente mediante `scripts/build-mechanic-sprites.mjs`. No utilizan recursos ni servicios externos. `node scripts/build-mechanic-sprites.mjs --check` comprueba que los PNG corresponden al generador; sin opciones los regenera. Las señales, partículas y dibujos de emergencia permanecen en Canvas y no sustituyen los sprites cuando están cargados.
- Dragón volador del volcán: `enemy-flying-dragon-v1.webp` contiene cuatro poses de vuelo originales con alas animadas y patas recogidas. `scripts/build-flying-dragon.mjs` combina detalles del dragón propio del proyecto con alas articuladas nuevas, sin recursos externos ni fragmentos de la fila del jefe. Ejecuta `node scripts/build-flying-dragon.mjs` para regenerarlo o añade `--check` para verificarlo.
- Perrito mecánico encadenado del castillo: diseño original de cuatro patas, orejas altas, hocico alargado y armadura de cobre y turquesa, con cuatro poses de patrulla, aviso y mordisco. `castle-hound-v1.webp`, `castle-chain-link-v1.webp` y `castle-chain-post-v1.webp` se dibujan localmente mediante `scripts/build-castle-hound.mjs`, sin recursos externos ni personajes comerciales. Añade `--check` para verificar las imágenes sin modificarlas.
- Insignias troqueladas de los siete mundos, postales y gatitos de recuerdo, y coraza dorada de Noa: recursos pixel art originales generados para este proyecto. La coraza dorada se utiliza cuando Noa está protegida.
- Monstruos finales: Rey Zarzal, Condesa Niebla, Gran Lobo, Gran Jabalí, Capitán Celeste, Conde Vampiro y Reina Arcoíris son diseños pixelados originales generados para Super Noa. No copian personajes de Nintendo, Sega ni de otros juegos.
- Efectos de sonido: sintetizados en tiempo real mediante Web Audio API.
- Mundo acuático: fondos, terreno, peces, erizos, gatita Perla, pegatinas, gestos de nado de Noa y Don Aleta son recursos originales creados para Super Noa.
- El muro de arrecife transparente `sea-reef-wall-v2.webp` es un recorte original generado para este proyecto a partir del atlas acuático propio; el proceso y el prompt están en `WATER_ART.md`.
- Las nuevas ilustraciones panorámicas del mapa para los mundos 1–5 son versiones originales de las escenas de Super Noa; sus descripciones de generación están en `MAP_ART.md`.
- El paisaje continuo `noa-adventure-map-v2.webp` (y antes `noa-adventure-map-v1.webp`, ya retirado) es una ilustración original generada para el mapa interactivo de Super Noa. Los caminos, marcadores y cuadros de mundo son interfaz del juego, no elementos copiados ni incrustados en la imagen. Su descripción de generación está en `MAP_ART.md`.
- Dibujos de los libros de letras (`libros-de-letras-v1.webp`): originales, generados para Super Noa; el prompt y el recorte están en `docs/art/libros-de-letras-v1.md`.
- Sonidos de las consonantes de los libros de letras (`public/assets/audio/letras/`): grabaciones propias hechas para Super Noa, recortadas y con el volumen igualado.

## Tipografía

El texto para Noa usa [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P), de CodeMan38, bajo la [SIL Open Font License 1.1](https://openfontlicense.org/). Se sirve desde el propio juego con el paquete `@fontsource/press-start-2p`, que incluye la licencia; no se ha modificado ni recortado.

Lo que se lee en los libros de letras usa [Quicksand](https://fonts.google.com/specimen/Quicksand), de Andrew Paglinawan, bajo la misma licencia, con el paquete `@fontsource/quicksand`, también sin modificar.
