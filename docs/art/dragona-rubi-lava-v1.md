# Las piedras de lava de la Dragona Rubí

Dossier del arte del duelo de las piedras de lava. Ticket: [Prompts del arte del duelo de la Dragona Rubí](https://github.com/Mocheto/super-noa/issues/738), del mapa [Dragona Rubí: las piedras de lava](https://github.com/Mocheto/super-noa/issues/736). Reglas en [Cómo se juega](https://github.com/Mocheto/super-noa/issues/737): Noa cruza la lava de piedra en piedra; aprieta, una marca se aleja, y al soltar salta hasta ella. La Dragona mira desde su isla.

## Estado

Las cuatro láminas están generadas y montadas ([Montar el arte del duelo de la Dragona Rubí](https://github.com/Mocheto/super-noa/issues/742)) con `prototypes/tools/lava-rubi-recorte.py`.

## Qué hacía falta

| # | Lámina | Archivo final |
|---|---|---|
| 1 | La Dragona Rubí: cuatro poses | `sprites/lava-dragona-v1.webp` |
| 2 | Piezas: piedra, piedra ancha e isla de la Dragona | `sprites/lava-piedra-v1.webp`, `sprites/lava-piedra-rubi-v1.webp`, `sprites/lava-isla-v1.webp` |
| 3 | Fondo vertical del volcán | `worlds/lava-fondo-v1.webp` |
| 4 | Fondo apaisado del volcán | `worlds/lava-fondo-apaisado-v1.webp` |

No hacen falta: Noa (sus hojas y las de sus trajes ya sirven), los chorros y la superficie de la lava (los del volcán), ni los rubíes, la marca y la pompa, que se hacen por código.

## Cómo trabajar

1. Copia el prompt entero y adjunta lo que dice.
2. Las láminas 1 y 2 van sobre verde plano `#00FF00`; los fondos van enteros.
3. Las poses o piezas, separadas, sin tocarse y sin nada suelto alrededor. Si no, repite.
4. Pásalas por el chat con cualquier nombre, o guárdalas como `dragona-poses`, `piezas`, `fondo` y `fondo-apaisado`.

## 1. La Dragona Rubí: cuatro poses (`dragona-poses`)

- **Adjuntar:** `dragona.png` (es la fila de abajo de `public/assets/atlases/volcano-characters-v1.webp`)
- **Formato:** horizontal 16:9.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. The character is the SAME friendly ruby dragon queen as in the attached image, keeping her design, colors and proportions: red scales, cream belly, big orange wings, golden horns, golden crown with a ruby, golden necklace with a ruby heart. She is playful and kind, never scary: big warm eyes, no angry face, no frown, no sharp teeth, NO fire. A sprite sheet with exactly FOUR full-body poses in ONE row, evenly spaced, each fully separate with generous empty space around it, all at exactly the same size and pixel scale, feet on the same baseline, body turned slightly toward the LEFT: 1. sitting calmly with a sweet curious smile, wings half folded, looking down to the left; 2. playful and mischievous, standing with both wings raised high and wide open as if flapping, one eyebrow up, cheeky smile; 3. surprised and caring, front paws on her cheeks, mouth in a small round "oh", wings folded; 4. laughing happily with eyes closed, clapping her front paws, wings open. Plain flat solid pure green background (#00FF00) behind and between the items, no floor, no shadows, no motion lines, no sparkles, no text, no letters, no numbers, no watermark.
```

## 2. Piezas (`piezas`)

- **Adjuntar:** `terreno.png` (es `public/assets/atlases/volcano-terrain-v1.webp`)
- **Formato:** horizontal 16:9.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. Same volcanic rock style and colors as in the attached image: dark charcoal boulders with thin glowing orange cracks. A sheet with exactly THREE separate items, each fully isolated with generous empty space around it, in ONE row, all seen exactly from the side, with a perfectly FLAT horizontal top for a character to stand on. 1. On the left: one stepping stone, as wide as tall, a sturdy column of dark rock with a thick smooth red stone slab on top and straight vertical sides. 2. In the middle: a wider stepping stone, about one and a half times as wide as tall, the same dark rock and red slab, with a thin golden trim along the front edge of the slab and two small pink ruby crystals low on its sides. 3. On the right: one floating rock island, twice as wide as tall, flat red slab on top, pointed rock below with a few orange and pink crystals, cozy like a throne balcony, with a golden trim along the slab. All with a clear dark outline. NO lava pool, NO flames, NO characters. Plain flat solid pure green background (#00FF00) behind and between the items, no floor, no shadows, no motion lines, no sparkles, no text, no letters, no numbers, no watermark.
```

## 3. Fondo vertical (`fondo`)

- **Adjuntar:** `mundo-10.png` (es `public/assets/worlds/world-10.webp`)
- **Formato:** vertical 2:3.
- En los dos fondos, la lava de delante, las piedras y la Dragona van encima: el dibujo tiene que ser tranquilo y más apagado que ellas.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. A vertical background in the SAME volcano land as in the attached image, same style, but calmer, darker and low-contrast, because bright stones and characters are drawn on top. Top half: a warm sunset sky of muted purple, plum and dusty orange with a few soft flat clouds and one distant friendly volcano with a thin glowing stream, slightly to the left. Lower half: far away layers of dark violet rock silhouettes and a wide, calm, distant lake of dim orange lava, simple and almost empty, with no big shapes in the center. A few small pink ruby crystals only near the far left and right edges. Cozy and magical, never scary. Full-bleed image. NO characters, NO dragons, NO animals, NO path, NO bridge, NO castle, NO platforms, NO big flames. No text, no letters, no numbers, no watermark.
```

## 4. Fondo apaisado (`fondo-apaisado`)

- **Adjuntar:** la lámina 3 ya generada.
- **Formato:** horizontal 16:9.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. The SAME calm volcano sunset as in the attached image, same colors and style, as a wide horizontal background, dark and low-contrast because bright stones and characters are drawn on top. Muted purple and dusty orange sky with a few soft flat clouds, one distant friendly volcano with a thin glowing stream, slightly to the left, layers of dark violet rock silhouettes and a wide, calm, distant lake of dim orange lava along the lower part, simple and almost empty. A few small pink ruby crystals only near the far left and right edges. Full-bleed image. NO characters, NO dragons, NO animals, NO path, NO bridge, NO castle, NO platforms, NO big flames. No text, no letters, no numbers, no watermark.
```
