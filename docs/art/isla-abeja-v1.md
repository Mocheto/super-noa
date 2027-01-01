# La isla de la abeja

Dossier del arte de la isla, del mapa [La isla de la abeja](https://github.com/Mocheto/super-noa/issues/802). Lo pintan `jardinRendering.ts` y `osoGolosoPintura.ts`.

## Estado

Hecho (1-1-2027): las tres láminas están montadas. Se recortan con `uv run --with pillow --with numpy --with scipy python prototypes/tools/isla-abeja-recorte.py CARPETA_ORIGEN`.

Se arregló con los propios dibujos: las cabezas sueltas pierden su pañuelo (el cuerpo ya lleva uno), los brazos que cuelgan se separan del cuerpo para que el que se alarga no salga dos veces, y las pupilas las pone el juego, porque miran al tarro que quiere. Las flores y el polen salen en los tres colores. La bufanda de la gatita Melosa en la casa sale de la de Estrella. El fondo del jardín, el suelo, los bichos, Noa abeja y la isla del mapa no hacen falta: ya existen.

## Las tres láminas

| # | Lámina | Adjuntar | Formato | Dibujos |
|---|---|---|---|---|
| 1 | El Oso Goloso (`oso`) | `abeja.png` | horizontal 16:9 | 8 |
| 2 | Cosas del jardín (`jardin`) | `abeja.png` | cuadrado o 4:3 | 12 |
| 3 | Gatito y pegatinas (`premios`) | `gatito-y-pegatinas.png` | horizontal 16:9 | 4 |

1. Usa la **resolución más alta** que deje el generador.
2. Cuenta los dibujos y mira que no se toquen. Si solo falla uno, se pide ese suelto con el mismo adjunto.
3. Las flores se piden solo en rosa: el azul, el amarillo y el corazón, la estrella o la luna de cada color se ponen por código. También el color de las almohadillas y el borde blanco de las pegatinas.
4. Si el generador rechaza una petición, quita «16-bit game».

## 1. El Oso Goloso (`oso`)

Adjunta `abeja.png`. Formato horizontal 16:9. Ocho dibujos en dos filas de cuatro. El brazo se estira en el juego, por eso el cuerpo, las cabezas y las zarpas van sueltos.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat colors with at most two or three shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients. Everything original, nothing copied from any game. The attached image shows the heroine of the game: use it ONLY as the reference for drawing style, outline thickness and pixel size, and do NOT draw her. All the drawings belong to ONE sprite sheet and show the SAME character: a big, chubby, funny and friendly brown bear who loves honey. Warm brown fur (#A9683A, shadow #87502B, light #C98750), cream muzzle and belly (#E6B583), round ears, a small honey-yellow bandana; cute, mischievous, never scary. Exactly EIGHT drawings in two rows of four. TOP ROW, four drawings of ONLY his head, seen exactly from the front, all the same size: 1. greedy and curious, big round eyes looking to the LEFT, tip of the tongue out; 2. cheeky wink, one eye closed, crooked smile; 3. laughing out loud, eyes closed like happy arcs, mouth wide open; 4. licking his lips with delight, eyes closed, a little honey on the muzzle. BOTTOM ROW: 5. ONLY his body, sitting, seen exactly from the front, big round belly, legs and feet, the bandana at the top, WITHOUT head and WITHOUT arms: the bandana is the top end of the drawing; 6. ONLY one short piece of his arm, a simple straight horizontal tube of brown fur, flat left end and flat right end, made so that copies placed one next to another look like one long arm; 7. ONLY his paw closed in a fist, seen from the front, knuckles up, no arm; 8. ONLY his paw wide open, seen from the front, palm facing us, four round toes up and one big round palm pad, the pads in plain light cream (#FFF3DC), no claws, no arm. Every drawing is complete and fully separate, with clear empty space around it: nothing touches or overlaps a neighbor, nothing is cut by the edge of the image. Plain flat solid pure green background (#00FF00) behind and between all drawings, no floor, no cast shadow, no motion lines, no bright green on the drawings, no grid lines, no text, no letters, no numbers, no labels, no watermark.
```

**Para darla por buena:** es el mismo oso en todo, da risa y no miedo; las cuatro cabezas son del mismo tamaño y miran de frente; el cuerpo no tiene cabeza ni brazos; la mano abierta tiene la almohadilla clara y lisa.

## 2. Cosas del jardín (`jardin`)

Adjunta `abeja.png`. Formato cuadrado o 4:3. Doce dibujos en tres filas de cuatro.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat colors with at most two or three shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients. Everything original, nothing copied from any game. The attached image shows the heroine of the game: use it ONLY as the reference for drawing style, outline thickness and pixel size, and do NOT draw her. These are the objects of her giant garden, where she is a bee and carries pollen to sleeping flowers. Exactly TWELVE drawings in three rows of four, same style and pixel size. TOP ROW, four flowers of the same pink family (#FF8FBD, shadow #E0558F, light #FFD3E5) with olive-green stem and two leaves, all standing straight and seen exactly from the front: 1. an open flower with a big round plain light center full of pollen, no face; 2. a closed flower bud, fast asleep, with a cute sleeping face; 3. a tall open flower whose petals form a WIDE FLAT platform on top, seen from the side, with a happy face under the edge; 4. a short open flower, wide and bouncy like a trampoline, petals forming a soft cushion, with a happy face. MIDDLE ROW: 5. one chunky piece of a thorny garden hedge, olive green, a square block whose top and bottom edges match so that copies stacked look like one tall hedge; 6. one piece of a bridge made of a thick olive-green leaf and vine, seen from the side, flat on top, whose left and right edges match so that copies in a row look like one long bridge; 7. one SQUARE block of golden honeycomb (#FFC53D, shadow #D98A1E), completely filled with hexagons, whose edges match so that copies look like one big wall; 8. one fluffy round ball of pollen, plain white and light grey, no face. BOTTOM ROW: 9. one shiny golden drop of honey (#FFB52E), appetizing; 10. a round clay honey jar full of honey that overflows a little; 11. the same clay jar, same size, empty and a little sad; 12. a small puddle of sticky honey on the floor, seen from the side, with two drops stretching up. Use olive or bluish greens, never pure green. Every drawing is complete and fully separate, with clear empty space around it: nothing touches or overlaps a neighbor, nothing is cut by the edge of the image. Plain flat solid pure green background (#00FF00) behind and between all drawings, no floor, no cast shadow, no motion lines, no bright green on the drawings, no grid lines, no text, no letters, no numbers, no labels, no watermark.
```

**Para darla por buena:** la flor 3 es plana y ancha por arriba; el seto, el puente y el panal tienen los bordes rectos; los dos tarros son iguales de tamaño.

## 3. Gatito y pegatinas (`premios`)

Adjunta `gatito-y-pegatinas.png`. Formato horizontal 16:9. Cuatro dibujos en una fila.

```text
Exactly FOUR separate drawings in ONE row, evenly spaced. The attached image shows two reference styles: a kitten and some stickers. Drawing 1 is the biggest and follows the KITTEN: same cute soft storybook style, same sitting pose, same proportions and same soft outline, but a NEW kitten: fluffy chocolate-brown fur with honey-gold patches on the ears, paws and tail tip, cream tummy, big amber eyes, happy open smile. It wears a small yellow scarf with a tiny honeycomb pendant, and it sits inside a small round golden honeycomb nest, its front paws resting on the rim. Both ears visible, no hat. Drawings 2, 3 and 4 follow the STICKERS: chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat colors with at most two or three shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients. Everything original, nothing copied from any game. All three about the same size, with happy faces, and with NO white border: 2. a pink flower with a proud smile; 3. a round clay honey jar with rosy cheeks, overflowing with honey; 4. a cute little brown bear with a yellow bandana, laughing out loud. Every drawing is complete and fully separate, with clear empty space around it: nothing touches or overlaps a neighbor, nothing is cut by the edge of the image. Plain flat solid pure green background (#00FF00) behind and between all drawings, no floor, no cast shadow, no motion lines, no bright green on the drawings, no grid lines, no text, no letters, no numbers, no labels, no watermark.
```

**Para darla por buena:** el gatito se parece a los otros del mapa y se le ven las dos orejas; las tres pegatinas son del mismo tamaño y no llevan borde.
