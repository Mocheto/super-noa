# La casa: corona, arroyo y «¡Ven!» de los ciervos

Dossier del arte de las acciones nuevas de Castaña y Trébol. Ticket: [Prompts y arte de las poses y piezas nuevas de los ciervos](https://github.com/Mocheto/super-noa/issues/615), del mapa [Más acciones para los ciervos del bosque](https://github.com/Mocheto/super-noa/issues/610). El boceto elegido es la variante A de la rama `boceto/ciervos-acciones`.

## Estado

- **Recortadas y montadas** (13-12-2026); las usa el prado de los ciervos (`casaBosqueArte.ts`; reglas en `src/game/bosque/casaPrado.ts`). Las originales están en `../super-noa-arte-original/casa-ciervos-acciones-v1/` y las monta `prototypes/tools/casa-ciervos-acciones-recorte.py`.

| Archivo en `public/assets/` | Celda | Celdas |
|---|---|---|
| `worlds/casa-bosque-ciervos-v2` | 1280 × 540 | el prado con el arroyo (y ≈ 388–430), piedras en x ≈ 425 y paso entre juncos en x ≈ 870 |
| `sprites/casa-bosque-castana-acciones-v1` | 200 × 192, pies a 6 px | 0–1 chapotear, 2 resbalar, 3 sacudirse, 4 ladear la cabeza, 5 empujar con el hocico |
| `sprites/casa-bosque-trebol-acciones-v1` | 160 × 160, pies a 6 px (más alta que su hoja de siempre) | las mismas |
| `sprites/casa-bosque-margaritas-v1` | 64 × 80 | 0 abierta, 1 capullo |
| `sprites/casa-bosque-corona-v1` | 72 × 38 | — |

- Van por código: el brillo y las ondas del agua, las gotas, el hielo, la noche, los pétalos, la corona puesta, ladeada o resbalada y el saltito al parar.
- Se reutiliza de la hoja actual: beber (comer, celda 6), saltar el arroyo (celdas 7 y 8) y andar en fila (1 a 4).

## Cómo trabajar

1. Copia el prompt entero; ya lleva el estilo dentro.
2. Adjunta **solo** la imagen indicada (están en `docs/art/casa-ciervos-acciones-refs/`).
3. Las láminas van sobre magenta `#FF00FF`. El fondo va completo.
4. Si algo no sale bien tras tres intentos, cambia de modelo antes de insistir.
5. Guarda las originales en `../super-noa-arte-original/casa-ciervos-acciones-v1/`, con los nombres que se indican.

### 1. El prado con arroyo

- **Adjuntar:** [`arroyo.png`](casa-ciervos-acciones-refs/arroyo.png).
- **Formato:** horizontal muy ancho (21:9).
- **Original:** `fondo-arroyo.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. Edit the attached image. Keep absolutely everything identical (same composition, sky, clouds, hedge, pine trees, grass, flower meadow, colors, outlines and pixel size) and change only the crude placeholder shapes of the stream: redraw the straight horizontal stream crossing the whole picture, at exactly the same height and width, as a lovely shallow clear blue brook with small sandy banks; redraw the three grey shapes on its near bank, left of center, as three big smooth flat stones; redraw the two pairs of brown shapes right of center as two small clumps of reeds with cattails, leaving a clear narrow gap of water between the two clumps. The stream stays perfectly straight and horizontal. No ice, no splashes. A complete full-frame background: fill the whole image edge to edge, no border, no frame, no characters and no animals anywhere. No text, no letters, no numbers, no labels, no watermark.
```

### 2. Castaña: poses nuevas

- **Adjuntar:** [`castana.png`](casa-ciervos-acciones-refs/castana.png).
- **Formato:** horizontal 16:9.
- **Original:** `castana-poses.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. The doe in the attached image. Keep her EXACTLY the same in every drawing: same face, big dark eyes, ears, cream chest, white spots, short tail, dark hooves, colors, head-to-body proportions and drawing style. A sprite sheet with exactly six drawings in two rows of three, same size, side three-quarter view facing left, hooves on the same line in each row. Top row: 1. playing in shallow water, both front legs raised high, happy; 2. the same, front hooves stamping down, legs spread, laughing; 3. slipping on ice without falling, all four legs spread wide, surprised funny face. Bottom row: 4. shaking herself dry, body twisted, head turned, eyes closed, ears flopping; 5. standing, head tilted to one side, eyes closed, very happy; 6. standing, neck stretched forward and low, gently nudging something with her nose. No water, no ice, no drops, no flowers. Plain flat solid pure magenta background (#FF00FF) behind and between all items, generous empty space between items, no floor, no cast shadow, no magenta anywhere in the items. No text, no letters, no numbers, no labels, no watermark.
```

### 3. Trébol: poses nuevas

- **Adjuntar:** [`trebol.png`](casa-ciervos-acciones-refs/trebol.png).
- **Formato:** horizontal 16:9.
- **Original:** `trebol-poses.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. The baby fawn in the attached image. Keep it EXACTLY the same in every drawing: same face, big dark eyes, ears, small green clover between the ears, cream chest, white spots, short tail, dark hooves, colors, head-to-body proportions and drawing style. A sprite sheet with exactly six drawings in two rows of three, same size, side three-quarter view facing left, hooves on the same line in each row. Top row: 1. playing in shallow water, both front legs raised high, happy; 2. the same, front hooves stamping down, legs spread, laughing; 3. slipping on ice without falling, all four legs spread wide, surprised funny face. Bottom row: 4. shaking itself dry, body twisted, head turned, eyes closed, ears flopping; 5. standing, head tilted to one side, eyes closed, very happy; 6. standing, neck stretched forward and low, gently nudging something with its nose. No water, no ice, no drops, no flowers. Plain flat solid pure magenta background (#FF00FF) behind and between all items, generous empty space between items, no floor, no cast shadow, no magenta anywhere in the items. No text, no letters, no numbers, no labels, no watermark.
```

### 4. Margaritas y corona

- **Adjuntar:** nada.
- **Formato:** horizontal 16:9.
- **Original:** `piezas.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. Exactly three separate items in one row: 1. one big white daisy with a yellow center on a short green stem with two leaves; 2. the same stem and leaves with only a small closed bud instead of the flower; 3. a small flower crown made of white daisies with yellow centers and little green leaves, seen from the front and slightly above, a low open ring wider than tall, made to sit on an animal's head. No pink, no ribbons. Plain flat solid pure magenta background (#FF00FF) behind and between all items, generous empty space between items, no floor, no cast shadow, no magenta anywhere in the items. No text, no letters, no numbers, no labels, no watermark.
```
