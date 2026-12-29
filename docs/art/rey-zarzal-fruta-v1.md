# La fruta del Rey Zarzal

Dossier del arte del minijuego de clasificar fruta. Ticket: [Prompts del arte del duelo del Rey Zarzal](https://github.com/Mocheto/super-noa/issues/631), del mapa [Rey Zarzal](https://github.com/Mocheto/super-noa/issues/629). Reglas decididas en [Cómo se juega](https://github.com/Mocheto/super-noa/issues/630): 2 cintas, 3 cestas (manzana, pera, naranja), 4 frutas por cesta y el Rey cambia cestas cada 2 aciertos.

## Estado

Las cuatro láminas están generadas y montadas ([Montar el arte del duelo del Rey Zarzal](https://github.com/Mocheto/super-noa/issues/635)) con `prototypes/tools/fruta-zarzal-recorte.py`. La hoja de frutas publicada es `sprites/fruta-frutas-v1.webp` y el tramo de cinta, `sprites/fruta-cinta-v1.webp`.

## Qué hacía falta

| # | Lámina | Archivo final |
|---|---|---|
| 1 | El Rey Zarzal: cuatro poses | `sprites/fruta-rey-v1.webp` |
| 2 | Tres cestas | `sprites/fruta-cestas-v1.webp` |
| 3 | Tres frutas y un tramo de cinta | `sprites/fruta-piezas-v1.webp` |
| 4 | Fondo vertical del huerto | `worlds/fruta-zarzal-fondo-v1.webp` |

El Rey sentado y mareado del final ya existe (`boss-rey-zarzal-4.webp`). Los puntos de cada cesta, los brillos y el movimiento de la cinta se hacen por código.

## Cómo trabajar

1. Copia el prompt entero y adjunta lo que dice.
2. Las láminas 1 a 3 van sobre verde plano `#00FF00`; el fondo va entero.
3. Las poses o piezas, separadas, sin tocarse y sin nada suelto alrededor. Si no, repite.
4. Guarda las originales en `../super-noa-arte-original/rey-zarzal-fruta-v1/` como `rey-poses`, `cestas`, `piezas` y `fondo`.

## 1. El Rey Zarzal: cuatro poses (`rey-poses`)

- **Adjuntar:** `public/assets/sprites/boss-rey-zarzal-0.webp`
- **Formato:** horizontal 16:9.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. The character is the SAME bramble king as in the attached image, keeping his design, colors and proportions: brown wooden body, leafy green beard and skirt, small red apples, cream face, cream thorns on the shoulders, twig crown with a red apple. He is playful and cheeky, never scary: warm friendly eyes, no angry face, no bared teeth. A sprite sheet with exactly FOUR full-body front-view poses in ONE row, evenly spaced, each fully separate with generous empty space around it, all at exactly the same size and pixel scale, feet on the same baseline: 1. standing calm with a friendly smile; 2. rubbing his hands together with a mischievous grin, about to play a trick; 3. both arms stretched forward and crossed over each other, as if swapping two things; 4. laughing happily and clapping. Plain flat solid pure green background (#00FF00) behind and between the items, no floor, no shadows, no motion lines, no sparkles, no text, no letters, no numbers, no watermark.
```

## 2. Tres cestas (`cestas`)

- **Adjuntar:** `public/assets/sprites/boss-rey-zarzal-0.webp` (solo para el estilo)
- **Formato:** horizontal 16:9.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. A sprite sheet with exactly THREE empty wicker fruit baskets in ONE row, front view, identical in shape and size: wide, sturdy, with a thick rim and a big empty oval label on the front. They differ only in the ribbon color tied to the rim and in the picture painted big on the label: 1. red ribbon with one red apple; 2. green ribbon with one yellow-green pear; 3. orange ribbon with one orange. Each basket fully separate with generous empty space. Plain flat solid pure green background (#00FF00) behind and between the items, no floor, no shadows, no motion lines, no sparkles, no text, no letters, no numbers, no watermark.
```

## 3. Frutas y cinta (`piezas`)

- **Adjuntar:** `public/assets/sprites/boss-rey-zarzal-0.webp` (solo para el estilo)
- **Formato:** horizontal 16:9.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. A sprite sheet with exactly FOUR separate items in ONE row, each fully isolated with generous empty space: 1. a big round shiny red apple with a leaf; 2. a big yellow-green pear with a leaf, clearly pear-shaped; 3. a big round orange with dimpled skin and a leaf; 4. a short straight horizontal segment of a wooden conveyor belt seen from the front, rounded wooden slats, with left and right ends cut perfectly straight so copies can be placed side by side seamlessly. The three fruits are the same size and very different in shape and color so a five-year-old tells them apart at a glance. No faces on the fruit. Plain flat solid pure green background (#00FF00) behind and between the items, no floor, no shadows, no motion lines, no sparkles, no text, no letters, no numbers, no watermark.
```

## 4. Fondo del huerto (`fondo`)

- **Adjuntar:** `public/assets/worlds/world-1-hd-v1.webp`
- **Formato:** vertical 9:16.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. A vertical background in the same mood as the attached image: a sunny apple orchard at sunset. Top third: warm sky with soft clouds and apple trees framing the left and right edges, with a calm open space in the middle where a big character stands. Middle third: very calm and soft distant meadow with low detail, because conveyor belts are drawn on top. Bottom third: flat grassy ground with a few small flowers, calm, because baskets are drawn on top. NO characters, NO animals, NO baskets, NO loose fruit on the ground, NO platforms. Full-bleed image. No text, no letters, no numbers, no watermark.
```
