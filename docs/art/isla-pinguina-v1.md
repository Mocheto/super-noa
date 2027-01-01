# La isla de la pingüina

Dossier del arte de la isla, del mapa [La isla de la pingüina](https://github.com/Mocheto/super-noa/issues/808). Lo pintan `marRendering.ts` y `focaPelotaPintura.ts`.

## Estado

Hecho (1-1-2027): las tres láminas están montadas. Se recortan con `uv run --with pillow --with numpy --with scipy python prototypes/tools/isla-pinguina-recorte.py CARPETA_ORIGEN`.

Se arregló con los propios dibujos: el hielo se repite por dentro de su marco y el borde lo pone el juego; la roca, la nieve, el hielo fino y la arena se repiten con su reflejo; el verde que se veía a través de la burbuja es transparente; y el cuerpo de la foca ya trae las aletas, así que la suelta no se usa. La bufanda de la gatita Escarcha en la casa sale de la de Estrella.

## Las tres láminas

| # | Lámina | Adjuntar | Formato | Dibujos |
|---|---|---|---|---|
| 1 | La Foca Pelotera (`foca`) | `pinguina.png` | horizontal 16:9 | 8 |
| 2 | Cosas del mar helado (`mar`) | `pinguina.png` | cuadrado o 4:3 | 12 |
| 3 | Gatita y pegatinas (`premios`) | `gatito-y-pegatinas.png` | horizontal 16:9 | 4 |

1. Usa la **resolución más alta** que deje el generador.
2. Cuenta los dibujos y mira que no se toquen. Si solo falla uno, se pide ese suelto con el mismo adjunto.
3. Las pupilas de la foca, las flechas de las corrientes y el borde blanco de las pegatinas los pone el juego.
4. Si el generador rechaza una petición, quita «16-bit game».

## 1. La Foca Pelotera (`foca`)

Adjunta `pinguina.png`. Formato horizontal 16:9. Ocho dibujos en dos filas de cuatro. Las aletas aplauden en el juego, por eso el cuerpo, las cabezas y la aleta van sueltos.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat colors with at most two or three shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients. Everything original, nothing copied from any game. The attached image shows the heroine of the game: use it ONLY as the reference for drawing style, outline thickness and pixel size, and do NOT draw her. All the drawings belong to ONE sprite sheet and show the SAME character: a big, chubby, funny and friendly seal who loves playing ball. Blue-grey skin (#8FA6C8, shadow #6F86A8, light #B4C6E0), pale muzzle and belly (#E3EDF8), small dark nose, short whiskers, a soft pink scarf (#FF8B9D); cute, playful, never scary. Exactly EIGHT drawings in two rows of four. TOP ROW, four drawings of ONLY her head, WITHOUT neck and WITHOUT scarf, seen exactly from the front, all the same size: 1. curious and happy, big round plain white eyes WITHOUT pupils (the game adds the pupils), closed smile; 2. laughing out loud, eyes closed like happy arcs, mouth wide open; 3. blowing air very hard, cheeks puffed up, lips like a small round o, eyes half closed; 4. surprised and a little sad, eyebrows up, tiny open mouth. BOTTOM ROW: 5. ONLY her body, sitting upright, seen exactly from the front, big round pale belly, the tail with its two fins curling out to the RIGHT, the pink scarf at the top, WITHOUT head and WITHOUT front flippers: the scarf is the top end of the drawing; 6. ONLY one of her front flippers, hanging straight down, simple rounded shape, no body; 7. a big round beach ball with six segments, pink, yellow and sky blue between cream ones, seen from the front; 8. a flat golden hoop floating on water, seen in perspective as a wide flat oval, with a smaller golden oval inside, like a target. Every drawing is complete and fully separate, with clear empty space around it: nothing touches or overlaps a neighbor, nothing is cut by the edge of the image. Plain flat solid pure green background (#00FF00) behind and between all drawings, no floor, no cast shadow, no motion lines, no bright green on the drawings, no grid lines, no text, no letters, no numbers, no labels, no watermark.
```

**Para darla por buena:** es la misma foca en todo y da risa; las cuatro cabezas son del mismo tamaño y miran de frente; el cuerpo no tiene cabeza ni aletas delanteras; la pelota es redonda.

## 2. Cosas del mar helado (`mar`)

Adjunta `pinguina.png`. Formato cuadrado o 4:3. Doce dibujos en tres filas de cuatro.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat colors with at most two or three shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients. Everything original, nothing copied from any game. The attached image shows the heroine of the game: use it ONLY as the reference for drawing style, outline thickness and pixel size, and do NOT draw her. These are the objects of her frozen sea, where she is a penguin who dives under the ice and shoots out of the holes. Exactly TWELVE drawings in three rows of four, same style and pixel size. TOP ROW, ice: 1. one SQUARE block of solid light-blue ice (#9FDCF5, shadow #69B4DE, light #D9F4FF) with a few diagonal shines, completely filled, whose four edges match so that copies look like one big wall of ice; 2. one straight horizontal strip of fluffy white snow, seen from the side, flat on top, with soft scallops hanging at the bottom, whose left and right edges match so that copies in a row look like one long snowy floor; 3. one straight horizontal piece of THIN fragile ice, pale and glassy, full of blue cracks, flat on top and bottom, whose left and right edges match; 4. three loose broken shards of that thin ice, close together but not touching. MIDDLE ROW, the sea floor: 5. one straight horizontal strip of pale sand with two tiny pebbles, seen from the side, flat on top, whose left and right edges match; 6. one SQUARE block of dark blue underwater rock (#4A5F9A, shadow #33477C, light #5870AE), completely filled, whose four edges match so that copies look like one big wall; 7. one tall wavy piece of teal seaweed (#3FA98A) growing straight up; 8. one short rounded pink coral. BOTTOM ROW: 9. a round purple sea urchin (#8B3F9E) with many short thick spikes all around and a grumpy but cute face, seen from the front; 10. one small shiny orange fish (#FFB765), seen from the side, facing RIGHT, appetizing, happy eye; 11. one round transparent air bubble, pale blue with a white shine; 12. a small splash of water, seen from the side, drops jumping up like a crown. Use teal or bluish greens, never pure green. Every drawing is complete and fully separate, with clear empty space around it: nothing touches or overlaps a neighbor, nothing is cut by the edge of the image. Plain flat solid pure green background (#00FF00) behind and between all drawings, no floor, no cast shadow, no motion lines, no bright green on the drawings, no grid lines, no text, no letters, no numbers, no labels, no watermark.
```

**Para darla por buena:** el hielo y la roca son cuadrados llenos hasta el borde; la nieve, el hielo fino y la arena son tiras rectas; el pez mira a la derecha; el erizo tiene pinchos por todo el borde.

## 3. Gatita y pegatinas (`premios`)

Adjunta `gatito-y-pegatinas.png`. Formato horizontal 16:9. Cuatro dibujos en una fila.

```text
Exactly FOUR separate drawings in ONE row, evenly spaced. The attached image shows two reference styles: a kitten and some stickers. Drawing 1 is the biggest and follows the KITTEN: same cute soft storybook style, same sitting pose, same proportions and same soft outline, but a NEW kitten: fluffy silver-blue and white fur, darker blue-grey ears, paws and tail tip, white tummy, big icy-blue eyes, happy open smile. It wears a small red knitted scarf with a tiny snowflake pendant, and it sits inside a small round nest made of snow and blue ice, its front paws resting on the rim. Both ears visible, no hat. Drawings 2, 3 and 4 follow the STICKERS: chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat colors with at most two or three shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients. Everything original, nothing copied from any game. All three about the same size, with happy faces, and with NO white border: 2. a round smiling orange fish with a tiny blue scarf; 3. a smiling beach ball, pink, yellow and sky blue, with rosy cheeks; 4. a cute little blue-grey seal with a pink scarf, laughing out loud. Every drawing is complete and fully separate, with clear empty space around it: nothing touches or overlaps a neighbor, nothing is cut by the edge of the image. Plain flat solid pure green background (#00FF00) behind and between all drawings, no floor, no cast shadow, no motion lines, no bright green on the drawings, no grid lines, no text, no letters, no numbers, no labels, no watermark.
```

**Para darla por buena:** la gatita se parece a los otros del mapa y se le ven las dos orejas; las tres pegatinas son del mismo tamaño y no llevan borde.
