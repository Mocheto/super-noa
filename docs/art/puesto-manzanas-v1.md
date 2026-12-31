# El puesto de manzanas

Dossier del arte del puesto de manzanas de la casa. Ticket: [El puesto de manzanas, jugable en el jardín](https://github.com/Mocheto/super-noa/issues/708), del mapa [Transformaciones, encargos de los amigos y puesto de manzanas](https://github.com/Mocheto/super-noa/issues/685).

## Estado

Pendiente de generar. El puesto ya se juega, apagado, con dibujos provisionales de `prototypes/tools/casa-puesto-provisional.py` (`?funciones=puesto`).

## Qué hace falta

| # | Lámina | Archivo final | Tamaño en la escena |
|---|---|---|---|
| 1 | El puestecito (`puesto`) | `sprites/casa-puesto-v1.webp` | 216 × 232 |
| 2 | Las comidas especiales (`comidas`) | `sprites/casa-especiales-v1.webp` | 5 celdas de 96 |
| 3 | El castillo de cartón (`castillo`) | `sprites/casa-castillo-v1.webp` | 200 × 176 |
| 4 | El trenecito y el proyector (`juguetes`) | `sprites/casa-tren-v1.webp` y `sprites/casa-proyector-v1.webp` | 2 celdas de 96 × 84 y 72 × 66 |

La vía del tren, las estrellas de la pared, los brillos, las volteretas y los colores del gatito se hacen por código.

## Cómo trabajar

1. Copia el prompt entero y adjunta lo que dice.
2. Las cuatro láminas van sobre verde plano `#00FF00`.
3. Las piezas, separadas, sin tocarse y sin nada suelto alrededor. Si no, repite.

## 1. El puestecito (`puesto`)

- **Adjuntar:** `public/assets/worlds/casa-jardin-v1.webp` (solo para el estilo)
- **Formato:** cuadrado 1:1.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. One single small wooden market stall, front view, seen straight on: a red and cream striped awning with a scalloped edge, two wooden posts, a shelf with a row of shiny red apples, a small crate full of apples on the counter, and a wooden counter front decorated with one big red apple. Cozy, handmade, sized for a child. Flat bottom edge so it stands on grass. Nobody behind the counter, NO characters, NO animals. Plain flat solid pure green background (#00FF00) behind and between the items, no floor, no shadows, no motion lines, no sparkles, no text, no letters, no numbers, no watermark.
```

## 2. Las comidas especiales (`comidas`)

- **Adjuntar:** `public/assets/sprites/casa-comidas-v1.webp` (solo para el estilo)
- **Formato:** horizontal 16:9.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. A sprite sheet with exactly FIVE separate items in ONE row, evenly spaced, each fully isolated with generous empty space, all at the same pixel scale and with their bases on the same baseline: 1. a round whole apple cake on a pale blue plate, cream filling, red apple slices on top and one small apple as a topper; 2. a waffle cone with three scoops of rainbow ice cream, pink, yellow and blue; 3. a big golden star-shaped cookie with rounded points and tiny colorful sprinkles; 4. the SAME apple cake on the SAME plate, half eaten, with bite marks; 5. the SAME plate, empty, with only a few crumbs. No faces on the food. Plain flat solid pure green background (#00FF00) behind and between the items, no floor, no shadows, no motion lines, no sparkles, no text, no letters, no numbers, no watermark.
```

## 3. El castillo de cartón (`castillo`)

- **Adjuntar:** `public/assets/worlds/casa-habitacion-vacia-v3.webp` (solo para el estilo)
- **Formato:** cuadrado 1:1.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. One single toy castle made of brown corrugated cardboard for house cats, front view: two square towers with battlements, one on the left with a small red paper flag and one on the right with a small blue paper flag, joined by a LOWER central wall with battlements and a drawn arched door. The central wall reaches only about half the height of the towers and the space above it, between the two towers, is completely EMPTY and shows the plain background, because a kitten will peek over it. Visible cardboard folds and a few strips of tape, homemade and cozy. Flat bottom edge. NO characters, NO animals. Plain flat solid pure green background (#00FF00) behind and between the items, no floor, no shadows, no motion lines, no sparkles, no text, no letters, no numbers, no watermark.
```

## 4. El trenecito y el proyector (`juguetes`)

- **Adjuntar:** `public/assets/worlds/casa-habitacion-vacia-v3.webp` (solo para el estilo)
- **Formato:** horizontal 16:9.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. A sprite sheet with exactly THREE separate toys in ONE row, each fully isolated with generous empty space: 1. a small wooden toy steam engine in strict side view facing RIGHT, red cabin, blue boiler, yellow roof, small black chimney, round wooden wheels, no smoke; 2. a small open green wooden toy wagon in strict side view at the same scale, with a white star on its side, an EMPTY open top where a kitten will sit, round wooden wheels, the same height of wheels as the engine; 3. a round night-light star projector: a deep blue glass dome with yellow star-shaped holes on a small wooden base, front view. No faces, NO characters, NO animals, no tracks, no light beams. Plain flat solid pure green background (#00FF00) behind and between the items, no floor, no shadows, no motion lines, no sparkles, no text, no letters, no numbers, no watermark.
```
