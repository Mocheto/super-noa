# La isla de la ratoncita

Dossier del arte de la isla. Ticket: [Dibujos, música, pegatinas y gatito](https://github.com/Mocheto/super-noa/issues/789), del mapa [La isla de la ratoncita](https://github.com/Mocheto/super-noa/issues/777). Sustituye los dibujos hechos por código de `despensaRendering.ts` y `rataReinaPintura.ts`.

## Estado

Hecho (1-1-2027): las cinco láminas están montadas. Se recortan con `uv run --with pillow --with numpy --with scipy python prototypes/tools/isla-ratoncita-recorte.py CARPETA_ORIGEN`.

Se arregló con los propios dibujos, sin pedir otra lámina: de los tres cuadrados se usa solo el interior (el canto y las muescas harían cuadrícula), el segundo paso de la hormiga recoge las patas, la ratonera tiene los muelles más cortos, las cuerdas del letrero se alargan hasta el techo, las pegatinas llevan su borde blanco y el fondo se corta entre los dos tarros partidos, con la luz igualada, para repetirlo de lado. El pañuelo de cuadros de Miga en la casa sale del de Miel. El arco de galleta está sin usar.

## Las cinco láminas

Con la receta corta de la maga: lo que va junto se dibuja junto y sale igual.

| # | Lámina | Adjuntar | Formato | Dibujos |
|---|---|---|---|---|
| 1 | Personajes (`personajes`) | `ratoncita.png` | horizontal 16:9 | 10 |
| 2 | Cosas de la despensa (`cosas`) | `ratoncita.png` | cuadrado o 4:3 | 9 |
| 3 | Gatito y pegatinas (`premios`) | `gatito-y-pegatinas.png` | horizontal 16:9 | 4 |
| 4 | Fondo de la despensa (`fondo`) | nada | horizontal 16:9 | 1 |
| 5 | Las cuatro islas del mapa (`islas`) | `mapa-islas.png` | cuadrado 1:1 | 4 |

1. Usa la **resolución más alta** que deje el generador: cada dibujo ocupa poco.
2. Empieza por la 1. Si el estilo casa con la ratoncita, las demás saldrán igual.
3. Cuenta los dibujos y mira que no se toquen. Si solo falla uno, se pide ese suelto con el mismo adjunto.
4. El borde blanco de las pegatinas, las sombras, las migas, la fondue y las cucharas más largas se hacen por código: no hay que pedirlos.
5. Si el generador rechaza una petición, quita «16-bit game».

## 1. Personajes (`personajes`)

Adjunta `ratoncita.png`. Formato horizontal 16:9. Diez dibujos: cinco arriba y cinco abajo.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat colors with at most two or three shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients. Everything original, nothing copied from any game. The attached image shows the heroine of the game: use it ONLY as the reference for drawing style, outline thickness and pixel size, and do NOT draw her. All the drawings belong to ONE sprite sheet, with the same style and pixel size. Exactly TEN drawings in two rows of five. TOP ROW, five drawings of the SAME character, the Rat Queen: a chubby, funny and friendly grey-lilac rat (#B3ACC6, shadow #8D86A3), big round ears with pink insides (#F3A7B8), pink round nose, rosy cheeks, two little front teeth, a big shiny golden crown with three points (#FFD45F) and a short crimson cape with a cream fur collar; playful, never scary. Same size, colors and details in the five: 1. only her head and crown with both front paws under the chin, seen from the front, as if peeking out of a round hole, eyes wide open and a naughty smile; 2. whole body, running to the right on two legs, holding her crown with one paw, cape and long pink tail flying behind, looking back and laughing; 3. whole body, seen from the front, surprised and caught: both paws up, mouth open in a big laugh, eyes closed like two happy arcs, crown tilted; 4. whole body, standing proudly in three-quarter view facing right, one paw on her hip, the other holding a small wedge of yellow cheese; 5. whole body, sitting and offering a big wedge of cheese with both paws, warm smile. BOTTOM ROW: first three drawings of the SAME giant hedgehog, side view facing right, big and round, as tall as the whole row, brown back full of thick pointed spines (#6B4630, tips #C98D5E), cream face and belly (#E9BD8C), black round nose, grumpy but cute, four short legs: 6. walking, front legs forward; 7. the same, walking, front legs back; 8. the same, stopped, nose down sniffing the floor, curious raised eyebrow. Then two drawings of the SAME small red-brown ant (#A8432F), side view facing right, about one third of the hedgehog's height, big friendly eyes, carrying a small cube of yellow cheese on its back: 9. walking, legs in one position; 10. walking, legs in the opposite position. Every drawing is complete and fully separate, with clear empty space around it: nothing touches or overlaps a neighbor, nothing is cut by the edge of the image. Plain flat solid pure green background (#00FF00) behind and between all drawings, no floor, no cast shadow, no motion lines, no bright green on the drawings, no grid lines, no text, no letters, no numbers, no labels, no watermark.
```

**Para darla por buena:** la Rata Reina es la misma en las cinco, da risa y no miedo; el erizo tiene los pinchos bien visibles; los pasos del erizo y de la hormiga cambian de patas.

## 2. Cosas de la despensa (`cosas`)

Adjunta `ratoncita.png`. Formato cuadrado o 4:3. Nueve dibujos en tres filas de tres.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat colors with at most two or three shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients. Everything original, nothing copied from any game. The attached image shows the heroine of the game: use it ONLY as the reference for drawing style, outline thickness and pixel size, and do NOT draw her. She is tiny and lives in a giant kitchen pantry; these are the objects around her. Exactly NINE drawings in three rows of three, same style and pixel size. TOP ROW, three flat square building blocks, seen exactly from the front with no perspective, each a PERFECT SQUARE with straight edges and square corners, all the same size, made so that many copies placed side by side look like one big piece: 1. yellow cheese (#FFCF3F, shadow #E29D20, light #FFE07A) with four or five round holes of different sizes, none of them touching the edge, and NO outline around the square; 2. golden-brown cookie (#C98646, shadow #8A5428) with small darker dots and a few crumbs, and NO outline around the square; 3. warm wooden plank (#A5683A, light #D79A5B) with a lighter top edge and soft wood grain, and NO outline around the square. MIDDLE ROW: 4. a small triangular wedge of yellow cheese with two holes, bright and appetizing, seen from the side; 5. a silver kitchen spoon (#DFE6EE, shadow #AAB4C4) lying perfectly horizontal, seen from the side, flat enough to stand on, long straight handle to the left and the bowl to the right; 6. a toy mousetrap used as a trampoline: a small wooden board with two metal springs and a soft red cushion on top, seen from the side, no sharp parts. BOTTOM ROW: 7. the same mousetrap, pressed down, springs squashed and cushion low; 8. a hanging wooden sign, empty, wide rectangle with rounded corners, cream front (#FFF3DC), held by two short strings; 9. a cookie arch, like a small round doorway for mice, made of the same golden-brown cookie, with a little cheese wedge on top. Every drawing is complete and fully separate, with clear empty space around it: nothing touches or overlaps a neighbor, nothing is cut by the edge of the image. Plain flat solid pure green background (#00FF00) behind and between all drawings, no floor, no cast shadow, no motion lines, no bright green on the drawings, no grid lines, no text, no letters, no numbers, no labels, no watermark.
```

**Para darla por buena:** los tres cuadrados de arriba son cuadrados de verdad, de frente y sin borde oscuro; la cuchara está recta; el letrero está vacío.

## 3. Gatito y pegatinas (`premios`)

Adjunta `gatito-y-pegatinas.png`. Formato horizontal 16:9. Cuatro dibujos en una fila.

```text
Exactly FOUR separate drawings in ONE row, evenly spaced. The attached image shows two reference styles: a kitten on the left and three stickers on the right. Drawing 1 is the biggest and follows the KITTEN: same cute soft storybook style, same sitting pose, same proportions and same soft outline, but a NEW kitten: fluffy honey-and-cream fur with soft caramel patches, cream tummy, cream paws and a cream tail tip, big amber eyes, happy open smile. It wears a small red and white checkered picnic scarf around its neck, with a tiny golden cheese pendant, and it sits on a big round wheel of yellow cheese with holes. Both ears visible, no hat. Drawings 2, 3 and 4 follow the STICKERS: chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat colors with at most two or three shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients. Everything original, nothing copied from any game. All three about the same size, with happy faces, and with NO white border: 2. a big wedge of yellow cheese with one large bite taken out of a corner, very proud smile; 3. a tall wobbly tower of four golden-brown round cookies, the top one with a sleepy happy face; 4. a big shiny golden crown with three points, resting on a small round cheese with a naughty smile. Every drawing is complete and fully separate, with clear empty space around it: nothing touches or overlaps a neighbor, nothing is cut by the edge of the image. Plain flat solid pure green background (#00FF00) behind and between all drawings, no floor, no cast shadow, no motion lines, no bright green on the drawings, no grid lines, no text, no letters, no numbers, no labels, no watermark.
```

**Para darla por buena:** el gatito se parece a los otros del mapa y se le ven las dos orejas; las tres pegatinas son del mismo tamaño.

## 4. Fondo de la despensa (`fondo`)

No adjuntes nada. Formato horizontal 16:9. Ocupa la imagen entera, sin fondo verde.

```text
Background for a charming 16-bit platform game for young children, chunky pixel art, crisp pixels, flat soft colors, no characters. The inside of a cozy giant kitchen pantry at night, seen exactly from the front by someone as small as a mouse: a warm brown wooden wall, long wooden shelves, and on them enormous glass jars with wooden lids full of red jam, honey, purple jam, olives and orange marmalade, a few paper bags, a hanging bunch of garlic and a copper pot, everything huge and partly out of frame. A soft warm light enters from the left through a crack of the door. Calm and not busy: low contrast, muted and slightly hazy colors, large simple shapes, with the brightest and most detailed things in the upper half and a quiet, almost plain lower third, because the game is drawn on top. The left and right edges must match so that the image can be repeated sideways. Fills the whole image edge to edge. No cheese, no cookies, no floor in the foreground, no platforms, no animals, no people, no labels on the jars, no text, no letters, no numbers, no border, no watermark.
```

**Para darla por buena:** es tranquilo y algo apagado, para que se vean bien la ratoncita y el queso; no hay letras en los tarros.

## 5. Las cuatro islas del mapa (`islas`)

Adjunta `mapa-islas.png`. Formato cuadrado 1:1. Cuatro dibujos, dos arriba y dos abajo.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat colors with at most two or three shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients. Everything original, nothing copied from any game. The attached image is a sketch of a sea map with four small floating islands: keep the idea of each theme, but draw the islands NEW, much prettier and all in the same style. Exactly FOUR separate small round islands in two rows of two, all the same size, each seen from the front and slightly from above, with a flat rocky base that floats and a few small details, and NO water around them. 1. top left, the little mouse island: a huge wedge of yellow cheese with round holes as a mountain, one of the holes with a tiny round wooden door and a lit window, two giant jam jars, a cookie path and a spoon as a bridge; 2. top right, the little dragon island: a friendly small volcano with glowing orange lava, dark warm rocks and a few red crystals; 3. bottom left, the little bee island: giant pink and yellow flowers, a golden honeycomb house and drops of honey; 4. bottom right, the little penguin island: snowy hills, pale blue ice crystals, a round igloo with a warm light inside and a small frozen pond. No animals, no people, no mist, no clouds. Use olive or bluish greens for any leaves, never pure green. Every drawing is complete and fully separate, with clear empty space around it: nothing touches or overlaps a neighbor, nothing is cut by the edge of the image. Plain flat solid pure green background (#00FF00) behind and between all drawings, no floor, no cast shadow, no motion lines, no bright green on the drawings, no grid lines, no text, no letters, no numbers, no labels, no watermark.
```

**Para darla por buena:** las cuatro tienen el mismo tamaño y se reconoce cada una de un vistazo.
