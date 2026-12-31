# La rueda de la Reina Arcoíris

Dossier del arte del duelo de la rueda de colores. Ticket: [Prompts del arte del duelo de la Reina Arcoíris](https://github.com/Mocheto/super-noa/issues/728), del mapa [Reina Arcoíris: la rueda de colores](https://github.com/Mocheto/super-noa/issues/726). Reglas en [Cómo se juega](https://github.com/Mocheto/super-noa/issues/727): de una nube caen gotas de color y Noa gira una rueda para que cada una caiga en el suyo; cada acierto pinta una franja del arcoíris.

## Estado

Las cuatro láminas están generadas y montadas ([Montar el arte del duelo de la Reina Arcoíris](https://github.com/Mocheto/super-noa/issues/732)) con `prototypes/tools/rueda-reina-recorte.py`. De la nube sale otra sin joya ni pico (`sprites/rueda-nubecita-v1.webp`), para los pies del arcoíris.

## Qué hace falta

| # | Lámina | Archivo final |
|---|---|---|
| 1 | La Reina Arcoíris: cuatro poses | `sprites/rueda-reina-v1.webp` |
| 2 | Piezas: nube de las gotas, aro de la rueda y pie | `sprites/rueda-nube-v1.webp`, `sprites/rueda-aro-v1.webp`, `sprites/rueda-pie-v1.webp` |
| 3 | Fondo vertical del reino de las nubes | `worlds/rueda-fondo-v1.webp` |
| 4 | Fondo apaisado del reino de las nubes | `worlds/rueda-fondo-apaisado-v1.webp` |

No hacen falta: Noa (sus hojas y las de sus trajes ya sirven), el arcoíris, los gajos de color con sus dibujos ni las gotas, que se hacen por código porque cada ronda tiene otros colores.

## Cómo trabajar

1. Copia el prompt entero y adjunta lo que dice.
2. Las láminas 1 y 2 van sobre verde plano `#00FF00`; los fondos van enteros.
3. Las poses o piezas, separadas, sin tocarse y sin nada suelto alrededor. Si no, repite.
4. Pásalas por el chat con cualquier nombre, o guárdalas como `reina-poses`, `piezas`, `fondo` y `fondo-apaisado`.

## 1. La Reina Arcoíris: cuatro poses (`reina-poses`)

- **Adjuntar:** `public/assets/sprites/boss-reina-arcoiris-v2-0.webp`
- **Formato:** horizontal 16:9.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. The character is the SAME friendly unicorn queen as in the attached image, keeping her design, colors and proportions: white fur, purple, blue and pink wavy mane, golden crown, golden and turquoise striped horn, rainbow cape with fluffy white cloud trim, golden collar with a purple gem, golden shoes. She is playful and kind, never scary: big warm eyes, no angry face, no frown. A sprite sheet with exactly FOUR full-body poses in ONE row, evenly spaced, each fully separate with generous empty space around it, all at exactly the same size and pixel scale, feet on the same baseline, facing the viewer: 1. standing calmly with a sweet smile, looking down toward the viewer; 2. playful, cheeks puffed and lips rounded, blowing air downward toward the viewer, eyes mischievous, with NO visible wind; 3. proud and excited, one front leg raised high, mouth open in a big smile; 4. laughing happily with eyes closed and both front hooves together as if clapping. No rainbow, no wand and no objects in her hooves. Plain flat solid pure green background (#00FF00) behind and between the items, no floor, no shadows, no motion lines, no sparkles, no text, no letters, no numbers, no watermark.
```

## 2. Piezas (`piezas`)

- **Adjuntar:** `public/assets/sprites/boss-reina-arcoiris-v2-0.webp` (solo para el estilo y el dorado)
- **Formato:** horizontal 16:9.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. A sheet with exactly THREE separate items, each fully isolated with generous empty space around it, in ONE row, all seen exactly from the front and left-right symmetrical. 1. On the left: one big fluffy white cloud with pale blue shading, about twice as wide as tall, wearing a small golden trim with a purple gem in the middle, and a short round golden spout pointing straight down at the center of its underside. No face. 2. In the middle, the biggest: one perfectly round golden wheel RIM, a thin ring only, with small evenly spaced golden studs, and its whole inside completely EMPTY showing the flat green background: no spokes, no hub, no colors inside. 3. On the right: one sturdy wooden wheel stand shaped like a wide triangle, warm brown planks with golden edges and a fluffy little white cloud at each foot, with a flat bottom. All with a clear dark outline. Plain flat solid pure green background (#00FF00) behind and between the items, no floor, no shadows, no motion lines, no sparkles, no text, no letters, no numbers, no watermark.
```

## 3. Fondo vertical (`fondo`)

- **Adjuntar:** `public/assets/worlds/world-7.webp`
- **Formato:** vertical 2:3.
- En los dos fondos, el arcoíris, la Reina y la rueda van encima: el centro tiene que quedar casi vacío.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. A vertical background high in the SAME kingdom of clouds as in the attached image, same colors: soft blue sky with pink and lilac clouds. The whole CENTER of the image, from top to bottom, is calm, almost empty, low-contrast pale blue sky, because a rainbow, a character and a big wheel are drawn on top. Fluffy pink, lilac and white clouds and one or two tiny floating islands with green leaves and white flowers sit only along the far left and right edges. The BOTTOM 14 percent is a smooth wide floor of soft white and pale pink clouds going across the full width, nearly flat on top, for characters to stand on. Cozy, magical and bright daytime. Full-bleed image. NO characters, NO animals, NO castle, NO rainbow, NO wheel, NO raindrops. No text, no letters, no numbers, no watermark.
```

## 4. Fondo apaisado (`fondo-apaisado`)

- **Adjuntar:** la lámina 3 ya generada.
- **Formato:** horizontal 16:9.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. The SAME sky kingdom of clouds as in the attached image, same colors and style, as a wide horizontal background. Almost the whole image is calm, nearly empty, low-contrast pale blue sky, because a rainbow, a character and a big wheel are drawn on top. Fluffy pink, lilac and white clouds and one or two tiny floating islands sit only near the far left and right edges and along the top corners. The BOTTOM 14 percent is a smooth wide floor of soft white and pale pink clouds going across the full width, nearly flat on top, for characters to stand on. Bright daytime. Full-bleed image. NO characters, NO animals, NO castle, NO rainbow, NO wheel, NO raindrops. No text, no letters, no numbers, no watermark.
```
