# La isla de la dragoncita

Dossier del arte de la isla, del mapa [La isla de la dragoncita](https://github.com/Mocheto/super-noa/issues/793). Lo pintan `globosRendering.ts` y `dragonResfriadoPintura.ts`.

## Estado

Hecho (1-1-2027): las tres láminas están montadas. Se recortan con `uv run --with pillow --with numpy --with scipy python prototypes/tools/isla-dragoncita-recorte.py CARPETA_ORIGEN`.

Se arregló con los propios dibujos: las cabezas sueltas pierden su bufanda (el cuerpo ya lleva una), el dragón sale en azul, lila y rojo, y el globo en cuatro colores. La reja repite un trozo de la hoja izquierda. La bufanda de la gatita Brasa en la casa sale de la de Estrella. El fondo del volcán, el suelo y la isla del mapa no hacen falta: ya existen.

## Las tres láminas

| # | Lámina | Adjuntar | Formato | Dibujos |
|---|---|---|---|---|
| 1 | El dragón resfriado (`dragon`) | `dragoncita.png` | horizontal 16:9 | 8 |
| 2 | Cosas del volcán (`cosas`) | `dragoncita.png` | cuadrado o 4:3 | 12 |
| 3 | Gatito, pegatinas y Noa soplando (`premios`) | `gatito-pegatinas-y-dragoncita.png` | horizontal 16:9 | 5 |

1. Usa la **resolución más alta** que deje el generador.
2. Cuenta los dibujos y mira que no se toquen. Si solo falla uno, se pide ese suelto con el mismo adjunto.
3. Los colores de los otros globos, el cambio de azul a rojo del dragón, el borde blanco de las pegatinas, las chispas y los copos se hacen por código: no hay que pedirlos.
4. Si el generador rechaza una petición, quita «16-bit game».

## 1. El dragón resfriado (`dragon`)

Adjunta `dragoncita.png`. Formato horizontal 16:9. Ocho dibujos en dos filas de cuatro. El cuello se estira en el juego, por eso el cuerpo y las cabezas van sueltos.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat colors with at most two or three shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients. Everything original, nothing copied from any game. The attached image shows the heroine of the game: use it ONLY as the reference for drawing style, outline thickness and pixel size, and do NOT draw her. All the drawings belong to ONE sprite sheet and show the SAME character: a big, chubby, funny and friendly dragon who has a cold. Ice-blue skin (#6FA8D6, shadow #4D82B2, light #A5D0EF), cream belly (#FFE7C4), cream horns, small rounded wings, round red runny nose (#FF5A5A), a thick yellow knitted scarf (#FFD45F); cute, never scary. Exactly EIGHT drawings in two rows of four. TOP ROW: 1. the whole dragon sitting, three-quarter view facing right, shivering with cold, hugging himself, sad sleepy eyes; 2. the whole dragon sitting in the same size and view, now cured and very happy: eyes closed like two happy arcs, big smile, a small warm orange flame coming out of his mouth, nose no longer red; 3. ONLY his body, sitting, facing right, with wings, tail, legs and scarf but WITHOUT head and WITHOUT neck: the top of the scarf is the end of the drawing; 4. ONLY one short piece of his neck, a simple straight vertical tube with cream belly scales on the right side, flat top and flat bottom, made so that copies stacked one on top of another look like one long neck. BOTTOM ROW, four drawings of ONLY his head, side view facing right, all the same size and with the back of the head in the same place: 5. mouth closed, sad tired eye, red nose; 6. about to sneeze: mouth wide open and round, head tilted back a little, eye half closed; 7. sneezing: eye squeezed shut, cheeks puffed, mouth open forward; 8. chewing something spicy and delicious: cheeks full and rosy, eye closed like a happy arc. Every drawing is complete and fully separate, with clear empty space around it: nothing touches or overlaps a neighbor, nothing is cut by the edge of the image. Plain flat solid pure green background (#00FF00) behind and between all drawings, no floor, no cast shadow, no motion lines, no bright green on the drawings, no grid lines, no text, no letters, no numbers, no labels, no watermark.
```

**Para darla por buena:** es el mismo dragón en las ocho, da risa y no miedo; el cuerpo 3 no tiene cabeza; las cuatro cabezas miran a la derecha y son del mismo tamaño.

## 2. Cosas del volcán (`cosas`)

Adjunta `dragoncita.png`. Formato cuadrado o 4:3. Doce dibujos en tres filas de cuatro.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat colors with at most two or three shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients. Everything original, nothing copied from any game. The attached image shows the heroine of the game: use it ONLY as the reference for drawing style, outline thickness and pixel size, and do NOT draw her. These are the objects of her volcano world, where she rides hot-air balloons by blowing fire. Exactly TWELVE drawings in three rows of four, same style and pixel size. TOP ROW: 1. the cloth part of a hot-air balloon ONLY, no basket and no ropes: tall rounded shape, open at the bottom, wide vertical stripes in red (#E8342E) and cream (#FFF3DC), seen exactly from the front; 2. a wide wicker balloon basket ONLY, seen exactly from the front, with a flat straight rim on top, empty; 3. a stone fire bowl on a short foot, unlit, with a few dark coals; 4. the same stone fire bowl, same size, lit with a big cheerful orange flame. MIDDLE ROW: 5. a tall narrow iron gate with thick vertical bars and a dragon-claw top, seen exactly from the front; 6. a long horizontal trapdoor of dark planks with iron bands, seen exactly from the side, flat on top; 7. one shiny red chili pepper (#E8342E) with an olive-green stem, appetizing, slightly curved; 8. the same red chili pepper frozen inside a chunky block of pale blue ice, clearly visible. BOTTOM ROW: 9. one big pale blue icicle hanging with its point straight down; 10. a VERTICAL breath of dragon fire going straight UP, narrow at the bottom and wide and curly at the top, orange, yellow and cream; 11. the same vertical breath of fire, same size, with the flames in a different position, as the next animation frame; 12. a small round cold sneeze cloud, pale blue and white, with two or three snowflakes inside. Use olive or bluish greens for any stem, never pure green. Every drawing is complete and fully separate, with clear empty space around it: nothing touches or overlaps a neighbor, nothing is cut by the edge of the image. Plain flat solid pure green background (#00FF00) behind and between all drawings, no floor, no cast shadow, no motion lines, no bright green on the drawings, no grid lines, no text, no letters, no numbers, no labels, no watermark.
```

**Para darla por buena:** el globo no lleva cesta y la cesta no lleva globo; las dos llamas suben rectas; la guindilla se ve bien dentro del hielo.

## 3. Gatito, pegatinas y Noa soplando (`premios`)

Adjunta `gatito-pegatinas-y-dragoncita.png`. Formato horizontal 16:9. Cinco dibujos en una fila.

```text
Exactly FIVE separate drawings in ONE row, evenly spaced. The attached image shows three reference styles: a kitten on the left, three stickers in the middle and a girl in a red dragon costume on the right. Drawing 1 is the biggest and follows the KITTEN: same cute soft storybook style, same sitting pose, same proportions and same soft outline, but a NEW kitten: fluffy charcoal-grey fur with warm ember-orange ear tips, paws and tail tip, cream tummy, big golden eyes, happy open smile. It wears a small yellow knitted scarf with a tiny red chili pepper pendant, and it sits inside a small round wicker balloon basket, its front paws resting on the rim. Both ears visible, no hat. Drawings 2, 3 and 4 follow the STICKERS: chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat colors with at most two or three shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients. Everything original, nothing copied from any game. All three about the same size, with happy faces, and with NO white border: 2. a little hot-air balloon with red and cream stripes and a proud smile; 3. a red chili pepper with rosy cheeks, blowing a tiny flame; 4. a cute little blue dragon with a yellow scarf and a red nose, holding a tissue. Drawing 5 is the GIRL of the attached image, exactly the same character, costume, colors, size and pixel style, whole body, side view facing right, standing with her feet together and her head tilted far back, looking straight UP, cheeks puffed and lips round as if blowing fire to the sky, arms a little back; do NOT draw any fire. Every drawing is complete and fully separate, with clear empty space around it: nothing touches or overlaps a neighbor, nothing is cut by the edge of the image. Plain flat solid pure green background (#00FF00) behind and between all drawings, no floor, no cast shadow, no motion lines, no bright green on the drawings, no grid lines, no text, no letters, no numbers, no labels, no watermark.
```

**Para darla por buena:** el gatito se parece a los otros del mapa y se le ven las dos orejas; las tres pegatinas son del mismo tamaño; Noa es la misma y mira hacia arriba.
