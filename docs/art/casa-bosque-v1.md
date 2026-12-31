# La casa: el bosque

Dossier del arte del bosque de la casa. Ticket: [Prompts del arte del bosque](https://github.com/Mocheto/super-noa/issues/535), del mapa [El bosque de la casa](https://github.com/Mocheto/super-noa/issues/519). La especificación está en [`docs/casa/bosque.md`](../casa/bosque.md).

## Estado

- **Montado** en [Montar el arte del bosque](https://github.com/Mocheto/super-noa/issues/537). Las originales están en `../super-noa-arte-original/casa-bosque-v1/`.
- `prototypes/tools/casa-bosque-recorte.py` las recorta en `worlds/casa-bosque-{claro,copas,portillo}-v1.webp` y `sprites/casa-bosque-*-v1.webp`; las medidas de cada hoja se repiten en `src/game/bosque/casaBosqueArte.ts`.
- Retoques del recorte: el fondo del portillo es el propio jardín seguido a la derecha (de las láminas solo van los pinos, la puerta o su hiedra, el camino y el bosque de detrás, con hojas del roble del claro), y la noche y el clima del jardín caen igual sobre él; al claro se le quita el sol (el sol y la luna los pone el juego); el cuarto paso de los cachorros repite el segundo; Carbón y Mandarina son Nube y Chispa con otra paleta; las alas de Ulu se separan por tramos.
- La noche, la lluvia, la nieve, las luciérnagas, la luna, las zetas y el revuelo de hojas van por código.

## Cómo trabajar

1. Copia el prompt entero; ya lleva el estilo dentro.
2. Adjunta **solo** la imagen de referencia indicada (está en `docs/art/casa-bosque-refs/`). El generador copia su disposición; por eso cada referencia tiene ya la forma y las posiciones que queremos.
3. Las láminas de sprites van sobre verde `#00FF00` o, si llevan verde dentro, sobre magenta `#FF00FF`. Los fondos van completos.
4. Haz primero la 3 (el claro) y la 5 (el lobito): fijan el estilo. Si una lámina sale de otro estilo, adjunta esas como segunda referencia si tu generador lo permite.
5. Si algo no sale bien tras tres intentos, cambia de modelo antes de insistir.
6. Guarda las originales fuera del repositorio, en `../super-noa-arte-original/casa-bosque-v1/`, con los nombres que se indican. Yo las recorto y las monto.

## 1. El portillo del jardín (abierto)

- **Adjuntar:** [`portillo.png`](casa-bosque-refs/portillo.png) (solo esta imagen).
- **Formato:** vertical 2:3.
- **Original:** guárdala como `portillo-abierto.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. Use the attached image ONLY as a layout and pose guide: keep every item in the same position, at the same size, in the same pose and facing the same way, but redraw each one properly and in full detail, replacing the crude placeholder shapes. A tall narrow piece of a cozy back garden that continues a garden scene to the right: pale blue sky on top, a low cream-colored wall, a white picket fence, soft sage-green grass. In the middle, an open little wooden gate in the fence, with two round wooden posts, framed by two friendly dark-green pine trees; behind the gate, a glimpse of a deep green forest, and a light brown dirt path going through the gate toward the viewer. The sky, wall and grass bands must be completely flat and horizontal at the left edge so the piece joins another picture. A complete full-frame background: fill the whole image edge to edge, no border, no frame, no characters and no animals anywhere. No text, no letters, no numbers, no labels, no watermark.
```

## 2. El portillo cerrado con hiedra

- **Adjuntar:** la imagen que has obtenido en el 1 (solo esa).
- **Formato:** vertical 2:3.
- **Original:** guárdala como `portillo-cerrado.png`.

```text
Edit the attached image and change only one thing: the little wooden gate is now closed (two wooden door leaves meeting in the middle) and completely overgrown with a thick tangle of dark-green ivy leaves covering the gate and the posts, so it clearly cannot be opened. Keep absolutely everything else identical: same composition, same sky, wall, fence, pine trees, path, colors, outlines and pixel size. No text, no letters, no numbers, no labels, no watermark.
```

## 3. El claro del bosque

- **Adjuntar:** [`claro.png`](casa-bosque-refs/claro.png) (solo esta imagen).
- **Formato:** horizontal muy ancho (21:9).
- **Original:** guárdala como `claro.png`.
- **Ojo:** el montón de hojas, las bellotas, las setas y las piñas van aparte; si salen pintados, repite.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. Use the attached image ONLY as a layout and pose guide: keep every item in the same position, at the same size, in the same pose and facing the same way, but redraw each one properly and in full detail, replacing the crude placeholder shapes. A friendly sunny forest clearing seen from the front, in daylight: soft blue sky, a distant band of rounded tree tops, a flat grassy ground. In the center, a tall sturdy old oak with a thick trunk and a full rounded crown. On the left, a cozy den made of big smooth grey boulders with a dark round entrance. On the right, a large fallen hollow log lying on the grass with a dark opening on its left end and tree rings on its right end. A few pine trees at both sides. The lower part of the ground must stay clear and uncluttered (characters walk there). No sun face, no mushrooms, no acorns, no pine cones, no leaf pile. A complete full-frame background: fill the whole image edge to edge, no border, no frame, no characters and no animals anywhere. No text, no letters, no numbers, no labels, no watermark.
```

## 4. Las copas del roble

- **Adjuntar:** [`copas.png`](casa-bosque-refs/copas.png) (solo esta imagen).
- **Formato:** horizontal muy ancho (21:9).
- **Original:** guárdala como `copas.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. Use the attached image ONLY as a layout and pose guide: keep every item in the same position, at the same size, in the same pose and facing the same way, but redraw each one properly and in full detail, replacing the crude placeholder shapes. High up among the leaves of the same big old oak, in daylight: soft blue sky, big rounded clumps of leaves around the edges, the thick trunk in the exact center with two branches forking upward like a cradle, and a long horizontal branch across the lower part. The fork of the trunk at the center must stay empty (a nest will be placed there). No nest, no birds, no owl, no squirrel, no acorns. A complete full-frame background: fill the whole image edge to edge, no border, no frame, no characters and no animals anywhere. No text, no letters, no numbers, no labels, no watermark.
```

## 5. El lobito: sentado y andando

- **Adjuntar:** [`lobito-1.png`](casa-bosque-refs/lobito-1.png) (solo esta imagen).
- **Formato:** horizontal 16:9.
- **Original:** guárdala como `lobito-1.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. Use the attached image ONLY as a layout and pose guide: keep every item in the same position, at the same size, in the same pose and facing the same way, but redraw each one properly and in full detail, replacing the crude placeholder shapes. A sprite sheet with exactly four drawings of the SAME character in one row, all facing left and all at the same pixel scale: a cute baby wolf cub with a big round head, small pointed ears with pink insides, short chunky legs and a bushy tail; light grey fur with a pale cream-white muzzle and belly, big shiny eyes. The same size and friendly style as the kittens of a children's pet game. 1. sitting and looking forward; 2. walking, first step; 3. walking, legs passing; 4. walking, second step. The character must be identical in colors, markings and proportions in the four drawings. Plain flat solid pure green background (#00FF00) behind and between all items, generous empty space between items, no floor, no cast shadow, no bright green anywhere in the items. No text, no letters, no numbers, no labels, no watermark.
```

## 6. El lobito: dormir, comer, saltar, aullar y feliz

- **Adjuntar:** [`lobito-2.png`](casa-bosque-refs/lobito-2.png) (solo esta imagen). Adjunta además, si tu generador deja dos, la lámina anterior ya generada.
- **Formato:** horizontal 16:9.
- **Original:** guárdala como `lobito-2.png`.
- **Ojo:** si el generador solo deja un adjunto, adjunta la lámina anterior ya generada y describe las poses; la forma importa menos que que el personaje sea el mismo.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. Use the attached image ONLY as a layout and pose guide: keep every item in the same position, at the same size, in the same pose and facing the same way, but redraw each one properly and in full detail, replacing the crude placeholder shapes. A sprite sheet with exactly five drawings of the SAME character, three in the top row and two in the bottom row, all facing left and all at the same pixel scale: a cute baby wolf cub with a big round head, small pointed ears with pink insides, short chunky legs and a bushy tail; light grey fur with a pale cream-white muzzle and belly, big shiny eyes. The same size and friendly style as the kittens of a children's pet game. 1. curled up asleep with closed eyes; 2. head lowered, eating; 3. jumping happily with all paws off the ground; 4. head raised high, howling with closed eyes and an open round mouth (the neck joined to the body); 5. very happy, eyes closed in a smile, tail wagging. No letters Z, no food, no sticks. Plain flat solid pure green background (#00FF00) behind and between all items, generous empty space between items, no floor, no cast shadow, no bright green anywhere in the items. No text, no letters, no numbers, no labels, no watermark.
```

## 7. El zorrito: sentado y andando

- **Adjuntar:** [`zorrito-1.png`](casa-bosque-refs/zorrito-1.png) (solo esta imagen).
- **Formato:** horizontal 16:9.
- **Original:** guárdala como `zorrito-1.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. Use the attached image ONLY as a layout and pose guide: keep every item in the same position, at the same size, in the same pose and facing the same way, but redraw each one properly and in full detail, replacing the crude placeholder shapes. A sprite sheet with exactly four drawings of the SAME character in one row, all facing left and all at the same pixel scale: a cute baby fox cub with a big round head, large pointed ears with pink insides, short chunky legs and a very big fluffy tail with a white tip; warm orange fur with a cream muzzle and chest, big shiny eyes. The same size and friendly style as the kittens of a children's pet game. 1. sitting and looking forward; 2. walking, first step; 3. walking, legs passing; 4. walking, second step. The character must be identical in colors, markings and proportions in the four drawings. Plain flat solid pure green background (#00FF00) behind and between all items, generous empty space between items, no floor, no cast shadow, no bright green anywhere in the items. No text, no letters, no numbers, no labels, no watermark.
```

## 8. El zorrito: dormir, comer, saltar, aullar y feliz

- **Adjuntar:** [`zorrito-2.png`](casa-bosque-refs/zorrito-2.png) (solo esta imagen). Adjunta además, si tu generador deja dos, la lámina anterior ya generada.
- **Formato:** horizontal 16:9.
- **Original:** guárdala como `zorrito-2.png`.
- **Ojo:** si el generador solo deja un adjunto, adjunta la lámina anterior ya generada y describe las poses; la forma importa menos que que el personaje sea el mismo.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. Use the attached image ONLY as a layout and pose guide: keep every item in the same position, at the same size, in the same pose and facing the same way, but redraw each one properly and in full detail, replacing the crude placeholder shapes. A sprite sheet with exactly five drawings of the SAME character, three in the top row and two in the bottom row, all facing left and all at the same pixel scale: a cute baby fox cub with a big round head, large pointed ears with pink insides, short chunky legs and a very big fluffy tail with a white tip; warm orange fur with a cream muzzle and chest, big shiny eyes. The same size and friendly style as the kittens of a children's pet game. 1. curled up asleep with closed eyes; 2. head lowered, eating; 3. jumping happily with all paws off the ground; 4. head raised high, howling with closed eyes and an open round mouth (the neck joined to the body); 5. very happy, eyes closed in a smile, tail wagging. No letters Z, no food, no sticks. Plain flat solid pure green background (#00FF00) behind and between all items, generous empty space between items, no floor, no cast shadow, no bright green anywhere in the items. No text, no letters, no numbers, no labels, no watermark.
```

## 9. Ulu, el autillo

- **Adjuntar:** [`ulu.png`](casa-bosque-refs/ulu.png) (solo esta imagen).
- **Formato:** horizontal 16:9.
- **Original:** guárdala como `ulu.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. Use the attached image ONLY as a layout and pose guide: keep every item in the same position, at the same size, in the same pose and facing the same way, but redraw each one properly and in full detail, replacing the crude placeholder shapes. A sprite sheet with exactly six drawings of the SAME small baby scops owl in one row, all at the same pixel scale: a round fluffy brown body with a cream speckled belly, two little feather ear tufts, very big eyes, a tiny yellow beak and yellow feet. 1. asleep, eyes closed; 2. awake, looking forward with wide eyes; 3. body facing forward but head turned far to one side; 4. very happy, eyes closed, wings spread a little; 5. eating, beak down holding an acorn; 6. flapping both wings wide. Plain flat solid pure green background (#00FF00) behind and between all items, generous empty space between items, no floor, no cast shadow, no bright green anywhere in the items. No text, no letters, no numbers, no labels, no watermark.
```

## 10. Avellana y los pajaritos

- **Adjuntar:** [`ardilla-pajaritos.png`](casa-bosque-refs/ardilla-pajaritos.png) (solo esta imagen).
- **Formato:** horizontal 16:9.
- **Original:** guárdala como `ardilla-pajaritos.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. Use the attached image ONLY as a layout and pose guide: keep every item in the same position, at the same size, in the same pose and facing the same way, but redraw each one properly and in full detail, replacing the crude placeholder shapes. A sprite sheet. Top row: the SAME mischievous reddish-brown squirrel with a huge fluffy tail, facing right, twice: 1. running with empty paws; 2. running hugging an acorn. Bottom row: three tiny round songbirds facing right, one blue, one pink and one yellow, each drawn twice (wings up, then wings down), six birds in total. Plain flat solid pure green background (#00FF00) behind and between all items, generous empty space between items, no floor, no cast shadow, no bright green anywhere in the items. No text, no letters, no numbers, no labels, no watermark.
```

## 11. El lecho del nido (cinco versiones)

- **Adjuntar:** [`nido-lecho.png`](casa-bosque-refs/nido-lecho.png) (solo esta imagen).
- **Formato:** horizontal 16:9.
- **Original:** guárdala como `nido-lecho.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. Use the attached image ONLY as a layout and pose guide: keep every item in the same position, at the same size, in the same pose and facing the same way, but redraw each one properly and in full detail, replacing the crude placeholder shapes. Exactly five bird nests seen from the front, in one row, all the same shape and size (wide shallow oval cup, seen slightly from above), each made of a different material: 1. brown twigs; 2. golden straw; 3. soft green moss; 4. white and pale blue feathers; 5. orange and red autumn leaves. Empty nests, nothing inside. Plain flat solid pure magenta background (#FF00FF) behind and between all items, generous empty space between items, no floor, no cast shadow, no magenta or purple-pink anywhere in the items. No text, no letters, no numbers, no labels, no watermark.
```

## 12. El adorno del nido (cinco versiones)

- **Adjuntar:** [`nido-adorno.png`](casa-bosque-refs/nido-adorno.png) (solo esta imagen).
- **Formato:** horizontal 16:9.
- **Original:** guárdala como `nido-adorno.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. Use the attached image ONLY as a layout and pose guide: keep every item in the same position, at the same size, in the same pose and facing the same way, but redraw each one properly and in full detail, replacing the crude placeholder shapes. Exactly five small hanging garlands in one row, each a shallow curved chain of five little decorations meant to go along the front edge of a nest, all the same width: 1. pink flowers; 2. red berries; 3. blue ribbon bows; 4. tiny pine cones; 5. yellow stars. Only the garlands, no nest. Plain flat solid pure magenta background (#FF00FF) behind and between all items, generous empty space between items, no floor, no cast shadow, no magenta or purple-pink anywhere in the items. No text, no letters, no numbers, no labels, no watermark.
```

## 13. Cosas para recoger y juguetes

- **Adjuntar:** [`cosas.png`](casa-bosque-refs/cosas.png) (solo esta imagen).
- **Formato:** horizontal 16:9.
- **Original:** guárdala como `cosas.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. Use the attached image ONLY as a layout and pose guide: keep every item in the same position, at the same size, in the same pose and facing the same way, but redraw each one properly and in full detail, replacing the crude placeholder shapes. A sprite sheet of separate items. Top row: 1. one acorn with its cap; 2. one red mushroom with white dots; 3. one brown pine cone; 4. a tiny two-leaf sprout. Bottom row: 5. a small forked wooden stick lying diagonally; 6. a low heap of dry autumn leaves in orange, red and gold; 7. one soft blue feather, diagonal. Each item centered in its own place, nothing touching. Plain flat solid pure magenta background (#FF00FF) behind and between all items, generous empty space between items, no floor, no cast shadow, no magenta or purple-pink anywhere in the items. No text, no letters, no numbers, no labels, no watermark.
```
