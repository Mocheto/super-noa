# Casa de los gatitos: el cepillado de dientes

Dossier del arte del cepillado. Ticket: [Prompts del arte del cepillado](https://github.com/Mocheto/super-noa/issues/595), del mapa [El cepillado de dientes de los gatitos](https://github.com/Mocheto/super-noa/issues/593). Cómo se juega está decidido en [Cómo se juega el cepillado](https://github.com/Mocheto/super-noa/issues/594) y se ve en `prototypes/cepillado-prototipo.html`. Mismo estilo que el [gato base](casa-gato-base-v1.md) y el [baño](casa-bano-v1.md).

## Estado

- **Montado** ([Montar el arte del cepillado](https://github.com/Mocheto/super-noa/issues/599)): las originales están en `../super-noa-arte-original/casa-cepillado-v1/` y se recortan con `uv run --with pillow --with numpy --with scipy python prototypes/tools/casa-cepillado-recorte.py ../super-noa-arte-original/casa-cepillado-v1`.
- La cara salió con la boca más pequeña que en el prototipo: el juego junta más los dientes (abajo, más que arriba) y el gordo pasea menos.
- El bichito verde oliva se confundía con el fondo: la lámina de bichitos se recorta por cercanía al verde del fondo, no por tono.
- El recorte añade a los dientes una fila amarillenta (antes de cepillar).

## Qué hace falta

- **Una sola boca para todos los gatitos**, pintada con los colores clave del gato base: el juego la tiñe con la paleta de cada uno.
- **Los dientes van aparte** y en blanco: el juego los amarillea antes de cepillar y los coloca donde saltan los bichitos.
- **Los bichitos** saltan de un diente a otro y el gordo pasea por la boca, así que cada uno lleva poses de quieto, salto y frotado.
- La espuma y los brillos son los del baño (`casa-bano-efectos-v1.webp`); no se generan otra vez.

| # | Lámina | Adjuntar | Archivo final |
|---|---|---|---|
| 1 | Cara con la boca abierta, sin dientes | La lámina 0 del gato elegida. | `sprites/casa-cepillado-cara-v1.webp` (dos celdas: ojos abiertos y ojos felices) |
| 2 | Dientes | La cara elegida. | `sprites/casa-cepillado-dientes-v1.webp` |
| 3 | Bichitos | La cara elegida. | `sprites/casa-cepillado-bichitos-v1.webp` (cuatro filas de cuatro celdas) |
| 4 | El bichito gordo | Los bichitos elegidos. | `sprites/casa-cepillado-gordo-v1.webp` (cuatro celdas) |
| 5 | Cepillo y pasta | La lámina 0 del gato elegida. | `sprites/casa-cepillado-utensilios-v1.webp` (tres celdas) |

## Cómo trabajar

1. Copia cada prompt entero; ya lleva el estilo dentro.
2. Adjunta lo que diga cada lámina.
3. Todas van sobre **verde plano `#00FF00`**.
4. Si algo no sale bien tras tres intentos, cambia de modelo antes de insistir.
5. Guarda las originales fuera del repositorio, en `../super-noa-arte-original/casa-cepillado-v1/`, con los nombres `cara`, `dientes`, `bichitos`, `gordo` y `utensilios`.

## 1. Cara con la boca abierta

- **Formato:** Horizontal 16:9

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients. Everything original, simple and friendly, nothing copied from any game. Two versions of the same big kitten face seen straight from the front, side by side, same size and same position in their halves. The face fills almost the whole height, with two pointed ears and short whiskers. The mouth is opened VERY wide and takes up more than half of the face: a wide rounded shape with a dark raspberry inside (#7A2B45), a smooth pink gum band along the top (#E9869E), another along the bottom, and a soft pink tongue (#F4718F) low in the middle. The mouth has NO teeth at all. Left version: big round open eyes. Right version: happy closed eyes shaped like upward arcs. Paint the face ONLY with these exact flat colors: fur #FF8A00, light fur #FFC266, fur shadow #C2410C, tabby stripes #7C2D12 (a small M on the forehead), muzzle #FFF1D6, inner ears and nose #F9A8D4, eyes #1D4ED8 with a white highlight. No neckerchief, no bow, no body. Plain flat solid pure green background (#00FF00) behind and between the two faces, no cast shadow, no text, no letters, no numbers, no watermark.
```

## 2. Dientes

- **Formato:** Horizontal 16:9

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients. A sprite sheet with exactly four separate kitten teeth in one row, each centered in its own cell, same pixel scale, pure white (#FFFFFF) with a very light cool grey shade (#D9DCEB): 1. a short square upper tooth with a rounded bottom edge; 2. a longer upper fang with a soft rounded tip pointing down; 3. a short square lower tooth with a rounded top edge; 4. a longer lower fang with a soft rounded tip pointing up. Friendly and chubby, never sharp or scary, no gums, no faces. Plain flat solid pure green background (#00FF00), generous empty space between items, no cast shadow, no text, no letters, no numbers, no watermark.
```

## 3. Bichitos

- **Formato:** Cuadrado 1:1

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients. Everything original, nothing copied from any game. A sprite sheet with a regular grid of four rows and four columns, same pixel scale, each figure centered in its own cell. Each row is one little round mischievous tooth bug with two antennae, tiny feet, big eyes, cheeky eyebrows and a one-tooth grin, cute and funny, never scary. Row 1 is lime green, row 2 lilac, row 3 turquoise, row 4 pink. The four columns of every row: 1. standing and grinning; 2. the same standing with antennae swaying and a wink; 3. jumping in the air with legs tucked and arms up, laughing; 4. being tickled, eyes squeezed shut, mouth open laughing, with a few white foam bubbles around. Plain flat solid pure green background (#00FF00), generous empty space between cells, no floor, no cast shadow, no bright green on the green bug (use an olive-lime #9BC53D), no text, no letters, no numbers, no watermark.
```

## 4. El bichito gordo

- **Formato:** Horizontal 16:9

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients. A sprite sheet with exactly four poses in one row of one big chubby orange-yellow tooth bug, the boss of the little bugs in the attached image, same style: round belly, two antennae, tiny feet, cheeky eyebrows, one-tooth grin and a tiny crooked party hat, funny and never scary. 1. waddling to the left; 2. waddling to the right; 3. being tickled, eyes squeezed shut, laughing, with white foam bubbles around; 4. running away to the right, looking back with a surprised funny face. Plain flat solid pure green background (#00FF00), generous empty space between poses, no floor, no cast shadow, no text, no letters, no numbers, no watermark.
```

## 5. Cepillo y pasta

- **Formato:** Horizontal 16:9

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients. A sprite sheet with exactly three separate items in one row, each centered in its own cell, same pixel scale: 1. a chunky blue toothbrush lying almost horizontal, head on the left with white bristles pointing up, no toothpaste; 2. exactly the same toothbrush with a swirl of mint-turquoise toothpaste (#7FE0D0) on the bristles; 3. a cheerful coral-red toothpaste tube tilted, with its cap off and a little dab of the same mint paste coming out. Plain flat solid pure green background (#00FF00), generous empty space between items, no cast shadow, no bright green in the items, no text, no letters, no numbers, no watermark.
```
