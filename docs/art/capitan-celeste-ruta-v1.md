# La ruta del tesoro del Capitán Celeste

Dossier del arte del duelo del Capitán Celeste. Ticket: [Prompts del arte del duelo del Capitán Celeste](https://github.com/Mocheto/super-noa/issues/748), del mapa [Capitán Celeste: la ruta del tesoro](https://github.com/Mocheto/super-noa/issues/746). Reglas en [Cómo se juega](https://github.com/Mocheto/super-noa/issues/747): Noa dibuja con el dedo el camino de su barquito por el cielo, coge las monedas y llega al cofre mientras el Capitán dispara desde su barco.

## Estado

El juego funciona con dibujos que ya había: las poses del Capitán de siempre, el barco volador de su mundo (el suyo y el de Noa), el cofre de Don Aleta y el fondo del mundo 5 aclarado. Faltan las cuatro láminas.

## Qué hace falta

| # | Lámina | Archivo final |
|---|---|---|
| 1 | El Capitán Celeste: cuatro poses | `sprites/ruta-capitan-v1.webp` |
| 2 | Piezas: barco del Capitán, barquito de Noa y cofre cerrado y abierto | `sprites/ruta-barco-capitan-v1.webp`, `sprites/ruta-barquito-v1.webp`, `sprites/ruta-cofre-v1.webp` |
| 3 | Fondo vertical del cielo de la flota | `worlds/ruta-fondo-v1.webp` |
| 4 | Fondo apaisado del cielo de la flota | `worlds/ruta-fondo-apaisado-v1.webp` |

No hacen falta: Noa (sus hojas y las de sus trajes ya sirven), el nubarrón de la avioneta, la bala de cañón, ni las monedas, el camino y las dianas, que se hacen por código.

## Cómo trabajar

1. Copia el prompt entero y adjunta lo que dice.
2. Las láminas 1 y 2 van sobre verde plano `#00FF00`; los fondos van enteros.
3. Las poses o piezas, separadas, sin tocarse y sin nada suelto alrededor. Si no, repite.
4. Pásalas por el chat con cualquier nombre, o guárdalas como `capitan-poses`, `piezas`, `fondo` y `fondo-apaisado`.

## 1. El Capitán Celeste: cuatro poses (`capitan-poses`)

- **Adjuntar:** `public/assets/sprites/boss-capitan-celeste-0.webp`
- **Formato:** horizontal 16:9.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. The character is the SAME friendly sky pirate captain as in the attached image, keeping his design, colors and proportions: big fluffy orange beard, purple captain hat with golden trim, a smiling white star and turquoise and purple feathers, eye patch with a golden star, turquoise coat with golden buttons and shoulder pads, white ruffled shirt, purple trousers, brown boots with golden buckles. He is playful and kind, never scary: warm smile, no angry face, no frown. A sprite sheet with exactly FOUR full-body poses in ONE row, evenly spaced, each fully separate with generous empty space around it, all at exactly the same size and pixel scale, feet on the same baseline, facing the viewer: 1. standing calmly with both hands on his hips and a big smile; 2. mischievous, one arm stretched out pointing down and to the left of the image, the other hand shading his eye as if searching; 3. giggling with his eye closed and both hands covering his ears, as if waiting for a loud pop; 4. laughing happily, lifting his hat high above his head with one hand to salute, messy orange hair visible. No weapons, no sword, no cannon and no other objects. Plain flat solid pure green background (#00FF00) behind and between the items, no floor, no shadows, no motion lines, no sparkles, no text, no letters, no numbers, no watermark.
```

## 2. Piezas (`piezas`)

- **Adjuntar:** `public/assets/sprites/flying-ship-v1.webp` y `public/assets/sprites/boss-capitan-celeste-0.webp` (para el estilo y los colores)
- **Formato:** horizontal 16:9.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. A sheet with exactly FOUR separate items, each fully isolated with generous empty space around it, all seen exactly from the side at eye level. TOP ROW, one item: 1. a wide wooden flying pirate ship HULL in the same style as the attached ship, brown planks, golden trim, a turquoise and purple painted stripe, three round portholes, fluffy little white clouds under the keel, a friendly golden star on the bow at the LEFT end and one short round golden cannon poking out at the LEFT end aiming down-left. Its deck is completely flat and EMPTY from end to end, with NO mast, NO sails, NO ropes and NO railing, because a character stands on it. BOTTOM ROW, three items: 2. a small cute toy-like flying sailboat facing RIGHT: rounded wooden hull with a pink and white stripe, one short mast near the LEFT end with a small white sail and a tiny pink flag, and the right half of the deck low and EMPTY, because a little girl stands there; 3. a chunky closed wooden treasure chest with golden edges and a golden STAR lock, seen from the front; 4. the SAME chest at exactly the same size, lid open, full of shiny golden coins with a few colorful gems. All with a clear dark outline. Plain flat solid pure green background (#00FF00) behind and between the items, no floor, no shadows, no motion lines, no sparkles, no characters, no text, no letters, no numbers, no watermark.
```

## 3. Fondo vertical (`fondo`)

- **Adjuntar:** `public/assets/worlds/world-5-hd-v1.webp`
- **Formato:** vertical 2:3.
- En los dos fondos se dibuja encima el camino del barco: tiene que quedar casi vacío y claro.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. A vertical background high in the SAME sky of floating islands as in the attached image, same colors, like a calm open sea of sky. Almost the whole image is nearly empty, low-contrast pale turquoise blue sky with only a few very soft, very pale flat cloud streaks, because boats, coins, dark clouds and a drawn path go on top. One or two small floating islands with green trees and a thin waterfall sit only along the far left and right edges, partly cut by the border. The TOP 25 percent is plain slightly deeper blue sky with nothing in it. The BOTTOM 8 percent is a soft bank of fluffy white and pale turquoise clouds across the full width. Bright, cheerful daytime. Full-bleed image. NO ships, NO characters, NO animals, NO bridges, NO docks, NO dark clouds, NO coins. No text, no letters, no numbers, no watermark.
```

## 4. Fondo apaisado (`fondo-apaisado`)

- **Adjuntar:** la lámina 3 ya generada.
- **Formato:** horizontal 16:9.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. The SAME calm open sky as in the attached image, same colors and style, as a wide horizontal background. Almost the whole image is nearly empty, low-contrast pale turquoise blue sky with only a few very soft, very pale flat cloud streaks, because boats, coins, dark clouds and a drawn path go on top. One or two small floating islands with green trees sit only at the far right edge and in the bottom corners, partly cut by the border. The LEFT 25 percent is plain slightly deeper blue sky with nothing in it. The BOTTOM 8 percent is a soft bank of fluffy white and pale turquoise clouds across the full width. Bright daytime. Full-bleed image. NO ships, NO characters, NO animals, NO bridges, NO docks, NO dark clouds, NO coins. No text, no letters, no numbers, no watermark.
```
