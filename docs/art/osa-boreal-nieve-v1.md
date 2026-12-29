# La nieve de la Osa Boreal

Dossier del arte del duelo de bolas de nieve. Ticket: [Prompts del arte del duelo de la Osa Boreal](https://github.com/Mocheto/super-noa/issues/678), del mapa [Osa Boreal](https://github.com/Mocheto/super-noa/issues/676). Reglas en [Cómo se juega](https://github.com/Mocheto/super-noa/issues/677): la Osa y sus dos amigos asoman detrás de tres muros de nieve, Noa les lanza bolas y se aparta de las suyas, cada acierto pone una pieza de un muñeco de nieve y con cada muñeco la Osa hace una travesura.

## Estado

Las cinco láminas están generadas y montadas ([Montar el arte del duelo de la Osa Boreal](https://github.com/Mocheto/super-noa/issues/682)) con `prototypes/tools/nieve-osa-recorte.py`. Al fondo apaisado se le quita algo de cielo, para que los muros queden sobre la nieve.

## Qué hacía falta

| # | Lámina | Archivo final |
|---|---|---|
| 1 | La Osa Boreal: cinco poses | `sprites/nieve-osa-v1.webp` |
| 2 | El pingüino y el zorro: cuatro poses de cada uno | `sprites/nieve-amigos-v1.webp` |
| 3 | Piezas: muro de nieve, bola y bolón | `sprites/nieve-muro-v1.webp`, `sprites/nieve-bola-v1.webp`, `sprites/nieve-bolon-v1.webp` |
| 4 | Fondo vertical de la cima | `worlds/nieve-fondo-v1.webp` |
| 5 | Fondo apaisado de la cima | `worlds/nieve-fondo-apaisado-v1.webp` |

No hacen falta: Noa (sus hojas y las de sus trajes ya sirven), los muñecos del marcador, los copos, las marcas del suelo ni las salpicaduras, que se hacen por código.

## Cómo trabajar

1. Copia el prompt entero y adjunta lo que dice.
2. Las láminas 1 a 3 van sobre verde plano `#00FF00`, porque aquí todo es blanco y azul; los fondos van enteros.
3. Las poses o piezas, separadas, sin tocarse y sin nada suelto alrededor. Si no, repite.
4. Guarda las originales en `../super-noa-arte-original/osa-boreal-nieve-v1/` como `osa-poses`, `amigos`, `piezas`, `fondo` y `fondo-apaisado`. También valen pasadas por el chat.

## 1. La Osa Boreal: cinco poses (`osa-poses`)

- **Adjuntar:** `public/assets/atlases/ice-mountain-characters-v1.webp`
- **Formato:** horizontal 16:9.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. The character is the SAME big friendly polar bear as in the bottom row of the attached image, keeping her design, colors and proportions: fluffy white fur, round ears, dark navy paw pads, royal blue cape with snowflakes and white fur trim, golden snowflake brooch. She is playful and motherly, never scary: warm friendly eyes, no angry face, no frown, no bared teeth, no claws. A sprite sheet with exactly FIVE full-body standing poses in ONE row, evenly spaced, each fully separate with generous empty space around it, all at exactly the same size and pixel scale, feet on the same baseline, facing the viewer: 1. standing with a sly playful smile, both paws at chest height, as if peeking over something; 2. holding ONE round white snowball high above her head with both paws, excited, mouth open in a smile; 3. just after throwing, leaning forward with one arm stretched toward the viewer, paw empty; 4. surprised and giggling with eyes shut, with a heap of white snow on top of her head and splats of snow on her face and cape; 5. laughing happily with eyes closed and both paws raised. The snow and the snowball have a clear blue outline and pale blue shading so they stand out from her fur. Plain flat solid pure green background (#00FF00) behind and between the items, no floor, no shadows, no motion lines, no sparkles, no loose snowflakes, no text, no letters, no numbers, no watermark.
```

## 2. El pingüino y el zorro (`amigos`)

- **Adjuntar:** `public/assets/atlases/ice-mountain-characters-v1.webp`
- **Formato:** horizontal 16:9.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. Two characters, the SAME little penguin with a pale blue scarf and the SAME white snow fox with a blue neckerchief and golden snowflake as in the top row of the attached image, keeping their designs and colors, but now STANDING UPRIGHT on two feet and facing the viewer. Cute, cheerful, never scary. A sprite sheet with exactly EIGHT full-body poses in TWO rows of FOUR, evenly spaced, each fully separate with generous empty space around it, all at the same pixel scale and about the same height, feet on the same baseline in each row. Top row, the penguin; bottom row, the fox; the same four poses for both: 1. standing with a mischievous smile, as if peeking over something; 2. holding ONE round white snowball high above the head with both flippers or paws, excited; 3. just after throwing, leaning forward with one arm stretched toward the viewer, empty; 4. surprised and giggling with eyes shut, with a heap of white snow on top of the head and splats of snow on the face and body. The snow and the snowballs have a clear blue outline and pale blue shading. Plain flat solid pure green background (#00FF00) behind and between the items, no floor, no shadows, no motion lines, no sparkles, no loose snowflakes, no text, no letters, no numbers, no watermark.
```

## 3. Piezas (`piezas`)

- **Adjuntar:** `public/assets/atlases/ice-mountain-terrain-v1.webp` (solo para el estilo y los colores de la nieve)
- **Formato:** horizontal 16:9.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. A sheet with exactly THREE separate items, each fully isolated with generous empty space around it, in ONE row. 1. On the left, the widest: a low snow fort wall seen exactly from the front, left-right symmetrical, about twice as wide as tall, built from big rounded blocks of packed snow with a soft bumpy snowy top edge and a few pale blue ice bricks, solid with no holes and no windows, with a flat bottom. 2. In the middle: one small perfectly round snowball, white with pale blue shading. 3. On the right: one giant perfectly round snowball, rough packed snow with a few bumps and rolled snow lines, much bigger than the small one. All with a clear dark blue outline. Plain flat solid pure green background (#00FF00) behind and between the items, no floor, no shadows, no motion lines, no sparkles, no loose snowflakes, no text, no letters, no numbers, no watermark.
```

## 4. Fondo vertical de la cima (`fondo`)

- **Adjuntar:** `public/assets/worlds/world-12.webp`
- **Formato:** vertical 2:3.
- En los dos fondos, los muros y Noa van encima de la nieve, que tiene que quedar lisa.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. A vertical background of a wide snowy clearing on the summit of the SAME ice mountain as in the attached image, same colors: deep blue and violet dusk sky with pink clouds, green and purple aurora and a few stars. The sky and distant snowy peaks fill only the TOP 38 percent of the image, with small snow-covered pine trees and a few pale blue ice crystals along the horizon at the left and right. Everything below, the BOTTOM 62 percent, is one large smooth open field of clean snow seen slightly from above, very pale blue-white, calm, low contrast and almost empty, with only a few soft pale blue snow ripples, because characters and snow walls are drawn on top. Cozy and welcoming. Full-bleed image. NO characters, NO animals, NO snowmen, NO snow walls, NO snowballs, NO footprints, NO path, NO fences. No text, no letters, no numbers, no watermark.
```

## 5. Fondo apaisado de la cima (`fondo-apaisado`)

- **Adjuntar:** la lámina 4 ya generada.
- **Formato:** horizontal 16:9.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. The SAME snowy summit clearing as in the attached image, same colors and style, as a wide horizontal background. The dusk sky with aurora and the distant snowy peaks fill only the TOP 36 percent of the image, with small snow-covered pine trees and a few pale blue ice crystals along the horizon near the left and right edges. Everything below, the BOTTOM 64 percent, is one large smooth open field of clean snow seen slightly from above, very pale blue-white, calm, low contrast and almost empty, with only a few soft pale blue snow ripples, because characters and snow walls are drawn on top. Full-bleed image. NO characters, NO animals, NO snowmen, NO snow walls, NO snowballs, NO footprints, NO path, NO fences. No text, no letters, no numbers, no watermark.
```
