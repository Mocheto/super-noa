# Los cofres de Don Aleta

Dossier del arte del duelo de buceo. Ticket: [Prompts del arte del duelo de Don Aleta](https://github.com/Mocheto/super-noa/issues/639), del mapa [Don Aleta](https://github.com/Mocheto/super-noa/issues/637). Reglas decididas en [Cómo se juega](https://github.com/Mocheto/super-noa/issues/638): Noa nada hacia el dedo, sube seis cofres al barco de uno en uno y, cada dos, Don Aleta mueve el barco y manda otro bicho.

## Estado

Las cinco láminas están generadas y montadas ([Montar el arte del duelo de Don Aleta](https://github.com/Mocheto/super-noa/issues/643)) con `prototypes/tools/cofres-aleta-recorte.py`.

## Qué hacía falta

| # | Lámina | Archivo final |
|---|---|---|
| 1 | Don Aleta: cuatro poses | `sprites/cofres-aleta-v1.webp` |
| 2 | El barco | `sprites/cofres-barco-v1.webp` |
| 3 | Bichos del mar: pez, calamar y erizo | `sprites/cofres-bichos-v1.webp` |
| 4 | Cofre cerrado y cofre abierto | `sprites/cofres-cofre-v1.webp` |
| 5 | Fondo submarino vertical | `worlds/cofres-aleta-fondo-v1.webp` |

No hacían falta: Noa nadando (`noa-swim-v1.webp` y las de sus trajes ya sirven) ni el fondo apaisado (`worlds/world-8.webp`). Las burbujas, los brillos y el balanceo del barco se hacen por código.

## Cómo trabajar

1. Copia el prompt entero y adjunta lo que dice.
2. Las láminas 1 a 4 van sobre magenta plano `#FF00FF`, porque aquí hay algas y chaleco verdes; el fondo va entero.
3. Las poses o piezas, separadas, sin tocarse y sin nada suelto alrededor. Si no, repite.
4. Guarda las originales en `../super-noa-arte-original/don-aleta-cofres-v1/` como `aleta-poses`, `barco`, `bichos`, `cofre` y `fondo`. También valen pasadas por el chat.

## 1. Don Aleta: cuatro poses (`aleta-poses`)

- **Adjuntar:** `public/assets/sprites/boss-don-aleta-0.webp`
- **Formato:** horizontal 16:9.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. The character is the SAME friendly shark captain as in the attached image, keeping his design, colors and proportions: blue shark standing on two legs, cream belly, teal waistcoat with gold trim and buttons, white ruffled neck scarf with a golden shell brooch, orange coral belt buckle, big tail fin. He is jolly and playful, never scary: warm friendly eyes, no angry face, only a few small rounded teeth. A sprite sheet with exactly FOUR full-body poses in ONE row, evenly spaced, each fully separate with generous empty space around it, all at exactly the same size and pixel scale, feet on the same baseline: 1. standing calm with hands on hips and a friendly smile; 2. a mischievous wink with one finger raised, about to play a trick; 3. turning an invisible ship's wheel with both hands stretched forward, leaning to one side; 4. cheering with both arms up and a big happy open smile. Plain flat solid pure magenta background (#FF00FF) behind and between the items, no boat, no wheel, no floor, no shadows, no motion lines, no sparkles, no text, no letters, no numbers, no watermark.
```

## 2. El barco (`barco`)

- **Adjuntar:** `public/assets/sprites/boss-don-aleta-0.webp` (solo para el estilo)
- **Formato:** horizontal 16:9.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. ONE single small wooden treasure boat seen exactly from the side, short and chubby, about twice as wide as tall, left-right symmetrical hull: warm brown planks, a thick golden rim along a straight, flat, perfectly horizontal top edge, a big cream seashell emblem in the middle of the hull, a thin teal stripe and a small orange coral ornament at each end. The top edge is completely empty and flat, because a character and treasure chests are drawn standing on it. NO mast, NO sail, NO oars, NO rope, NO passengers, NO water, NO waves. Fully isolated with generous empty space. Plain flat solid pure magenta background (#FF00FF), no floor, no shadows, no motion lines, no sparkles, no text, no letters, no numbers, no watermark.
```

## 3. Bichos del mar (`bichos`)

- **Adjuntar:** `public/assets/atlases/water-enemies-v1.webp`
- **Formato:** horizontal 16:9.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. A sprite sheet with exactly SIX separate items in a grid of THREE columns and TWO rows, each fully isolated with generous empty space, all the same size. Each column is one sea creature and each row is one animation frame of it, same creature, same size, same position, only the described part changes. Column 1: the SAME round orange fish with turquoise-blue fins as in the attached image, side view facing right; top: tail swept up, bottom: tail swept down. Column 2: a chubby pink baby squid, front view, big round friendly eyes and a tiny smile, short thick tentacles; top: tentacles spread open like a skirt, bottom: tentacles gathered together pointing down. Column 3: the SAME purple sea urchin with a cute sleepy face as in the attached image, front view, sitting flat; top: eyes open, bottom: eyes closed. All of them cute, a bit clumsy, never scary, no teeth. Plain flat solid pure magenta background (#FF00FF) behind and between the items, no floor, no shadows, no bubbles, no motion lines, no text, no letters, no numbers, no watermark.
```

## 4. Los cofres (`cofre`)

- **Adjuntar:** `public/assets/sprites/boss-don-aleta-0.webp` (solo para el estilo)
- **Formato:** horizontal 16:9.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. A sprite sheet with exactly TWO separate treasure chests side by side, front view, the same chest at the same size: small and chubby, rounded lid, warm reddish-brown wood, thick golden bands and corners, and a golden lock shaped like a seashell. 1. closed; 2. open, with the lid up and full of round golden coins, two pearls and a pink shell. Very easy to recognise at a small size over yellow sand. Each chest fully isolated with generous empty space. Plain flat solid pure magenta background (#FF00FF) behind and between the items, no floor, no sand, no seaweed, no shadows, no rays of light, no sparkles, no text, no letters, no numbers, no watermark.
```

## 5. Fondo submarino vertical (`fondo`)

- **Adjuntar:** `public/assets/worlds/world-8.webp`
- **Formato:** vertical 9:16.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. A tall vertical background of the SAME sunny lagoon as in the attached image, cut in half by the water surface. The top quarter is bright sky with soft clouds and small distant palm islands, calm in the middle because a boat is drawn there. The water surface is one perfectly straight horizontal line across the whole image, exactly one quarter of the way down. Below it, clear blue water that gets slightly deeper in color towards the bottom: soft sun rays, faint distant rock arches and coral ruins, with the colorful corals and seaweed only along the left and right edges. The large central area is calm, low contrast and nearly empty, because a swimming girl and sea creatures are drawn on top. The bottom eighth is flat pale golden sand, almost empty, because treasure chests are drawn on it. NO characters, NO fish, NO animals, NO boats, NO treasure chests, NO platforms. Full-bleed image. No text, no letters, no numbers, no watermark.
```
