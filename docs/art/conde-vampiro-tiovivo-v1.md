# El tiovivo del Conde Vampiro

Dossier del arte del duelo de saltos. Ticket: [Prompts del arte del duelo del Conde Vampiro](https://github.com/Mocheto/super-noa/issues/647), del mapa [Conde Vampiro](https://github.com/Mocheto/super-noa/issues/645). Reglas en [Cómo se juega](https://github.com/Mocheto/super-noa/issues/646): el tiovivo gira, Noa salta calabazas, libros y fantasmas con un solo botón, cada salto llena un cuarto de luna y con cada luna llena el Conde hace una travesura.

## Estado

Las cinco láminas están generadas y montadas ([Montar el arte del duelo del Conde Vampiro](https://github.com/Mocheto/super-noa/issues/651)) con `prototypes/tools/tiovivo-conde-recorte.py`.

## Qué hacía falta

| # | Lámina | Archivo final |
|---|---|---|
| 1 | El Conde Vampiro: cuatro poses | `sprites/tiovivo-conde-v1.webp` |
| 2 | Piezas del tiovivo: techo, tarima y murciélago de madera | `sprites/tiovivo-techo-v1.webp`, `sprites/tiovivo-tarima-v1.webp`, `sprites/tiovivo-montura-v1.webp` |
| 3 | Lo que se salta: calabaza, libros y fantasma | `sprites/tiovivo-cosas-v1.webp` |
| 4 | Fondo vertical del patio del castillo | `worlds/tiovivo-fondo-v1.webp` |
| 5 | Fondo apaisado del patio del castillo | `worlds/tiovivo-fondo-apaisado-v1.webp` |

No hacen falta: Noa (sus hojas y las de sus trajes ya sirven), el suelo que gira con sus bombillas, las barras ni las lunas del marcador, que se hacen por código porque se mueven.

## Cómo trabajar

1. Copia el prompt entero y adjunta lo que dice.
2. Las láminas 1 a 3 van sobre verde plano `#00FF00`, porque aquí todo es morado, granate y rosa; los fondos van enteros.
3. Las poses o piezas, separadas, sin tocarse y sin nada suelto alrededor. Si no, repite.
4. Guarda las originales en `../super-noa-arte-original/conde-vampiro-tiovivo-v1/` como `conde-poses`, `tiovivo`, `cosas`, `fondo` y `fondo-apaisado`. También valen pasadas por el chat.

## 1. El Conde Vampiro: cuatro poses (`conde-poses`)

- **Adjuntar:** `public/assets/sprites/boss-conde-vampiro-0.webp`
- **Formato:** horizontal 16:9.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. The character is the SAME friendly little vampire count as in the attached image, keeping his design, colors and proportions: big head, lilac skin, pointed ears, wavy dark blue hair with a tiny golden crown, amber eyes, purple suit with gold trim, white ruffled neck scarf with a golden bat brooch, dark cape with crimson lining, black shoes. He is playful and elegant, never scary: warm friendly eyes, no angry face, no fangs, no blood. A sprite sheet with exactly FOUR full-body standing poses in ONE row, evenly spaced, each fully separate with generous empty space around it, all at exactly the same size and pixel scale, feet on the same baseline: 1. standing calm, one hand on his chest and the other open in a welcoming gesture, soft smile; 2. a mischievous wink with one finger raised, about to play a trick; 3. spreading his cape wide open with both arms, delighted; 4. laughing happily with eyes closed and both hands clapping. Plain flat solid pure green background (#00FF00) behind and between the items, no floor, no podium, no shadows, no bats, no motion lines, no sparkles, no text, no letters, no numbers, no watermark.
```

## 2. Piezas del tiovivo (`tiovivo`)

- **Adjuntar:** `public/assets/sprites/boss-conde-vampiro-0.webp` (solo para el estilo y los colores)
- **Formato:** horizontal 16:9.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. A sheet with exactly THREE separate parts of a small enchanted castle carousel, each fully isolated with generous empty space around it. 1. At the top, very wide, taking most of the image width: ONLY the carousel roof seen exactly from the side, left-right symmetrical, about four times as wide as tall: a low pointed tent with alternating plum purple and pale lilac stripes, a scalloped lower edge with golden trim and small round golden light bulbs, and a golden crescent moon on the tip. Its lower edge is perfectly horizontal. No poles, no floor, nothing hanging. 2. Bottom left: a round low podium seen slightly from above, about two and a half times as wide as tall, dark violet sides with a golden rim and a crescent moon emblem on the front, a flat pale lilac top that is completely empty because a character is drawn standing on it. 3. Bottom right: a carousel mount shaped like a chubby friendly wooden bat with a little purple saddle, side view facing right, wings half open, big round kind eyes and a smile, no pole. Plain flat solid pure green background (#00FF00) behind and between the items, no characters, no floor, no shadows, no motion lines, no sparkles, no text, no letters, no numbers, no watermark.
```

## 3. Lo que se salta (`cosas`)

- **Adjuntar:** `public/assets/atlases/castle-enemies-v1.webp`
- **Formato:** horizontal 16:9.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. A sprite sheet with exactly SIX separate items in a grid of THREE columns and TWO rows, each fully isolated with generous empty space, all about the same size. Each column is one thing and each row is one animation frame of it, same thing, same size, same position, only the described part changes. Column 1: a small round smiling orange pumpkin with a short stem and friendly dot eyes, not a scary jack-o'-lantern; top: eyes open, bottom: eyes closed in a happy squint. Column 2: a low pile of three chubby closed spell books, crimson, teal and gold, with a sleepy smiling face on the spine of the middle one; top: books stacked straight, bottom: the top book tilted as if hopping. Column 3: the SAME cute little lilac ghost as in the attached image, with big amber eyes and a smile, floating, side view facing right, without the star; top: tail curled to the left, bottom: tail curled to the right and tongue out playfully. All of them cute, never scary. Plain flat solid pure green background (#00FF00) behind and between the items, no floor, no shadows, no motion lines, no sparkles, no text, no letters, no numbers, no watermark.
```

## 4. Fondo vertical (`fondo`)

- **Adjuntar:** `public/assets/worlds/world-6.webp`
- **Formato:** vertical 9:16.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. A tall vertical background: the courtyard of the SAME enchanted castle as in the attached image, on a cozy magical night. The top third is deep blue and violet sky with a huge friendly full moon in the upper center, a few soft clouds and small stars. In the middle, purple castle towers and walls with warm glowing windows, ivy and small festive lantern garlands, mostly towards the left and right edges. The bottom third is a wide flat courtyard of violet cobblestones seen slightly from above, almost empty, because a big carousel is drawn on it. The large central area is calm and low contrast, because the carousel and its characters are drawn on top. Welcoming like a night fair, not scary: NO characters, NO animals, NO ghosts, NO carousel, NO fair stalls, NO graves, NO skulls. Full-bleed image. No text, no letters, no numbers, no watermark.
```

## 5. Fondo apaisado (`fondo-apaisado`)

- **Adjuntar:** la lámina 4 ya generada.
- **Formato:** horizontal 16:9.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. A wide horizontal version of the SAME enchanted castle courtyard at night as in the attached image, same colors, same moon, same lanterns. Deep violet sky with the big friendly full moon in the upper right, castle towers and walls with warm glowing windows towards the left and right edges, and a wide flat courtyard of violet cobblestones across the bottom third, almost empty. The large central area is calm and low contrast, because a big carousel and its characters are drawn on top. Welcoming like a night fair, not scary: NO characters, NO animals, NO ghosts, NO carousel, NO fair stalls, NO graves, NO skulls. Full-bleed image. No text, no letters, no numbers, no watermark.
```
