# Más pantallas en las islas de la ratoncita y la pingüina

Dossier del arte de las pantallas R-4 a R-6 y H-4 a H-6, del mapa [Más pantallas en las islas de la ratoncita y la pingüina](https://github.com/Mocheto/super-noa/issues/848). Lo pinta `src/game/partida/extra/extraRendering.ts`.

## Estado

Hecho (2-1-2027): las dos láminas están montadas. Se recortan con `uv run --with pillow --with numpy --with scipy python prototypes/tools/islas-mas-recorte.py CARPETA_ORIGEN`.

Se arregló con los propios dibujos: la ballena vino mirando a la izquierda y se le da la vuelta; el brazo del gato se alarga repitiendo su pelo, del derecho y del revés; la columna del chorro se estira y la copa no.

## Las dos láminas

| # | Lámina | Adjuntar | Formato | Dibujos |
|---|---|---|---|---|
| 1 | El gato y las ratoneras (`gato`) | `ratoncita.png` | cuadrado o 4:3 | 12 |
| 2 | La ballena y los pingüinitos (`ballena`) | `pinguina.png` | cuadrado o 4:3 | 12 |

1. Usa la **resolución más alta** que deje el generador.
2. Cuenta los dibujos y mira que no se toquen. Si solo falla uno, se pide ese suelto con el mismo adjunto.
3. Las pupilas del gato, el color y el símbolo de cada ratonera, la cuerda larga, el hielo del tobogán y el borde blanco de las pegatinas los pone el juego.
4. Si el generador rechaza una petición, quita «16-bit game».

## 1. El gato y las ratoneras (`gato`)

Adjunta `ratoncita.png`. Formato cuadrado o 4:3. Doce dibujos en tres filas de cuatro.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat colors with at most two or three shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients. Everything original, nothing copied from any game. The attached image shows the heroine of the game: use it ONLY as the reference for drawing style, outline thickness and pixel size, and do NOT draw her. These are the things of a giant pantry, where the heroine is a tiny mouse and a huge sleepy cat naps in the background. Exactly TWELVE drawings in three rows of four, same style and pixel size. TOP ROW, the SAME chubby, funny, friendly orange tabby cat (#F0A04B, stripes #C96F27, cream muzzle #FFF1DC, pink nose and inner ears), never scary: 1. ONLY his big round head seen exactly from the front, fast asleep, eyes closed like calm arcs, ears relaxed; 2. the same head, same size, half awake, one eye closed and the other just a little open, one ear up; 3. the same head, same size, wide awake and curious, ears straight up, big round plain pale-yellow eyes WITHOUT pupils (the game adds the pupils), closed mouth; 4. ONLY his body, lying down like a big wide loaf seen from the front, with his two front paws folded and the striped tail curled around, WITHOUT head: the top is a smooth rounded back. MIDDLE ROW: 5. ONLY one of his front legs hanging straight down, soft rounded paw at the bottom with pink pads, a long straight arm going up; 6. a round shiny golden bell with a small ring on top; 7. a short thick piece of rope wound three times around and tied in a big knot, seen from the front, like a parcel string; 8. a little mouse door: a simple round arch seen exactly from the front, with a thick pale cream frame (#FFF3DC) and a plain very dark interior (#2A1626), flat at the bottom. BOTTOM ROW: 9. an old chunky golden key with a heart-shaped handle, seen from the side, standing upright; then three cute stickers, all about the same size, with happy faces and NO white border: 10. a smiling wedge of yellow cheese wearing a tiny rope bow; 11. the orange tabby cat curled up asleep in a ball, smiling; 12. a smiling golden key with rosy cheeks. Every drawing is complete and fully separate, with clear empty space around it: nothing touches or overlaps a neighbor, nothing is cut by the edge of the image. Plain flat solid pure green background (#00FF00) behind and between all drawings, no floor, no cast shadow, no motion lines, no bright green on the drawings, no grid lines, no text, no letters, no numbers, no labels, no watermark.
```

**Para darla por buena:** es el mismo gato en todo y da risa, no miedo; las tres cabezas son del mismo tamaño y miran de frente; el cuerpo no tiene cabeza; la ratonera es un arco liso de marco claro.

## 2. La ballena y los pingüinitos (`ballena`)

Adjunta `pinguina.png`. Formato cuadrado o 4:3. Doce dibujos en tres filas de cuatro.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat colors with at most two or three shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients. Everything original, nothing copied from any game. The attached image shows the heroine of the game: use it ONLY as the reference for drawing style, outline thickness and pixel size, and do NOT draw her. These are the friends of her frozen sea, where she is a penguin. Exactly TWELVE drawings in three rows of four, same style and pixel size. TOP ROW: 1. a big, chubby, smiling blue whale (#5F93E6, shadow #4D7FD0, pale belly #E9F6FF, rosy cheek) seen from the side, facing RIGHT, long and low, with a wide FLAT back where someone can stand, a small blowhole in the middle of the back, one side fin, and WITHOUT tail: the left end is smoothly rounded; 2. ONLY her tail, seen from the side, the narrow end on the RIGHT and the two flukes on the LEFT; 3. a tall straight jet of water shooting up, pale blue and white, with a round splashing crown of drops on top; 4. a snowman of two snowballs with a carrot nose pointing LEFT, two dark eyes and a small red scarf. MIDDLE ROW, the SAME tiny fluffy grey baby penguin (#B6C2DE, white face and belly, orange beak and feet), all the same size: 5. walking, seen from the side, facing RIGHT, happy; 6. lost and a little sad, standing, seen from the front, one tear; 7. cheering, seen from the front, both flippers up, eyes closed like happy arcs; 8. swimming flat on its belly, seen from the side, facing RIGHT. BOTTOM ROW: 9. a wide low round nest of brown twigs with soft white feathers inside, seen from the side, empty; then three cute stickers, all about the same size, with happy faces and NO white border: 10. a smiling little snowman sliding on a small red sled; 11. two baby penguins hugging; 12. a small round blue whale spouting a little heart-shaped jet of water. Every drawing is complete and fully separate, with clear empty space around it: nothing touches or overlaps a neighbor, nothing is cut by the edge of the image. Plain flat solid pure green background (#00FF00) behind and between all drawings, no floor, no cast shadow, no motion lines, no bright green on the drawings, no grid lines, no text, no letters, no numbers, no labels, no watermark.
```

**Para darla por buena:** la ballena mira a la derecha, tiene el lomo plano y no tiene cola; los cuatro pingüinitos son el mismo y del mismo tamaño; el nido está vacío; el chorro es recto.
