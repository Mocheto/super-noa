# El puente del Gran Lobo

Dossier del arte del duelo del puente. Ticket: [Prompts del arte del duelo del Gran Lobo](https://github.com/Mocheto/super-noa/issues/669), del mapa [Gran Lobo](https://github.com/Mocheto/super-noa/issues/667). Reglas en [Cómo se juega](https://github.com/Mocheto/super-noa/issues/668): el puente da vueltas río arriba, los lobitos lo cruzan de lado montados en troncos, Noa pasa cuando no viene nadie y enciende tres faroles; con cada farol el Gran Lobo aúlla y hace una travesura.

## Estado

Las tres láminas están generadas y montadas ([Montar el arte del duelo del Gran Lobo](https://github.com/Mocheto/super-noa/issues/673)) con `prototypes/tools/puente-lobo-recorte.py`. Dos arreglos en el recorte: las tablas van sin las cuerdas, que cortaban el camino de una a otra, y el río se une consigo mismo por una costura en lugar de darle la vuelta, para que los pinos no salgan del revés.

## Qué hacía falta

| # | Lámina | Archivo final |
|---|---|---|
| 1 | El Gran Lobo: cuatro poses | `sprites/puente-lobo-v1.webp` |
| 2 | Piezas: dos tablas, farol apagado y encendido, y madriguera | `sprites/puente-tabla-v1.webp`, `-tabla-paso-`, `-balsa-`, `-farol-` y `-madriguera-` |
| 3 | El río y sus dos orillas, visto desde arriba | `worlds/puente-rio-v1.webp`, `sprites/puente-pino-v1.webp` y `-borde-` |

No hacen falta: Noa (sus hojas y las de sus trajes ya sirven), los lobitos (son Carbón y Nube, los del bosque de la casa), el tronco (el del bosque de la casa) ni las salpicaduras, el brillo del farol y los rizos del agua, que se hacen por código porque se mueven.

## Cómo trabajar

1. Copia el prompt entero y adjunta lo que dice.
2. Las láminas 1 y 2 van sobre cian plano `#00FFFF`, porque el Gran Lobo y la madriguera llevan verde y morado; la 3 va entera.
3. Las poses o piezas, separadas, sin tocarse y sin nada suelto alrededor. Si no, repite.
4. Guarda las originales en `../super-noa-arte-original/gran-lobo-puente-v1/` como `lobo-poses`, `piezas` y `rio`. También valen pasadas por el chat.

## 1. El Gran Lobo: cuatro poses (`lobo-poses`)

- **Adjuntar:** `public/assets/sprites/boss-gran-lobo-0.webp`
- **Formato:** horizontal 16:9.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. The character is the SAME big friendly wolf king as in the attached image, keeping his design, colors and proportions: dark gray fur with cream muzzle and belly, golden pine cone crown, amber eyes, purple neck scarf, bark and green leaf armor with golden crescent moons, big paws, bushy tail with a cream tip. He is playful and proud, never scary: warm friendly eyes, no angry face, no bared teeth, no claws out. A sprite sheet with exactly FOUR full-body standing poses in ONE row, evenly spaced, each fully separate with generous empty space around it, all at exactly the same size and pixel scale, feet on the same baseline, body turned slightly to the left: 1. standing calm with paws on his hips, soft smile, looking to the left; 2. howling happily at the moon, head tilted back, eyes closed, mouth in a small round "o"; 3. leaping forward to the left in a cheerful jump, all paws off the ground, scarf flying; 4. laughing with eyes closed and clapping his big paws. Plain flat solid pure cyan background (#00FFFF) behind and between the items, no floor, no shadows, no moon, no motion lines, no sparkles, no text, no letters, no numbers, no watermark.
```

## 2. Piezas (`piezas`)

- **Adjuntar:** `public/assets/sprites/casa-bosque-tronco-v1.webp` (solo para el estilo y los colores de la madera)
- **Formato:** horizontal 16:9.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. A sheet with exactly FIVE separate items, each fully isolated with generous empty space around it, in TWO rows. Top row, two pieces of a rope and wood bridge seen from above, slightly tilted, both exactly the same size, about four units wide and three units deep, perfectly rectangular and straight, not in perspective: 1. a light honey-colored section made of three horizontal planks with small dark nails at the ends; 2. the SAME section but in dark brown worn wood with a few scratches and bits of bark, clearly darker. Bottom row: 3. a wooden lantern post standing upright, front view, with a small square lantern on top, turned OFF, gray-blue glass; 4. the SAME lantern post, same size and position, turned ON, warm yellow glass with a tiny flame, no glow around it; 5. a cozy round wolf den seen from the front: a low mound of dark green pine branches, moss and stones with a wide dark entrance in the middle, small mushrooms at the sides, about twice as wide as tall, empty inside. Plain flat solid pure cyan background (#00FFFF) behind and between the items, no floor, no shadows, no motion lines, no sparkles, no text, no letters, no numbers, no watermark.
```

## 3. El río y sus orillas (`rio`)

- **Adjuntar:** `public/assets/worlds/world-3-hd-v1.webp`
- **Formato:** horizontal 16:9.
- El juego la repite río arriba; en vertical solo se ve el centro.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. A top-down background, seen from directly above and slightly tilted, of a calm river at night in the SAME moonlit pine forest as in the attached image, same colors. The river runs perfectly straight from the bottom edge to the top edge, exactly centered, and takes the middle 46 percent of the image width, with straight vertical banks. The water is plain deep blue, calm and low contrast, almost empty, with only a few short lighter ripples, because a bridge and characters are drawn on top. On the left and on the right, two grassy forest banks in dark blue-green, with rounded stones and little white flowers along the water, and dense pine trees seen from above at a slight angle filling the rest up to the outer edges. The trees near the water are small and sparse. Everything keeps the same brightness from top to bottom, with no horizon and no sky. Welcoming, not scary: NO moon, NO moon reflection, NO bridge, NO logs, NO characters, NO animals, NO paw prints, NO path. Full-bleed image. No text, no letters, no numbers, no watermark.
```
