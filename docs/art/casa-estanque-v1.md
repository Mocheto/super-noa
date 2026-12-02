# La casa: el estanque del bosque

Dossier del arte del estanque. Ticket: [Prompts del arte del estanque](https://github.com/Mocheto/super-noa/issues/553), del mapa [Idea: estanque con ranas en el bosque](https://github.com/Mocheto/super-noa/issues/520). Lo que hace cada cosa está en [`docs/casa/bosque.md`](../casa/bosque.md#estanque).

## Estado

- **Montado** (02-12-2026). Las originales están en `../super-noa-arte-original/casa-estanque-v1/` y las monta `prototypes/tools/casa-estanque-recorte.py` (tras `casa-bosque-recorte.py`): el fondo se pega al claro a la derecha, con las colinas a su altura, el cielo fundido y el último pino completado por reflejo; la rana sale en `casa-bosque-rana-v1.webp`.
- Por código van las ondas, los reflejos de la luna, las estrellas y el arcoíris, el hielo, los copos, las moscas, las luciérnagas, la salpicadura y las otras dos ranas (que son la misma con otros tonos de verde y manchas).

## Cómo trabajar

1. Copia el prompt entero; ya lleva el estilo dentro.
2. Adjunta **solo** la imagen indicada (está en `docs/art/casa-estanque-refs/`).
3. Si algo no sale bien tras tres intentos, cambia de modelo antes de insistir.
4. Guarda las originales fuera del repositorio, en `../super-noa-arte-original/casa-estanque-v1/`, con los nombres que se indican.

## 1. El fondo del estanque

- **Adjuntar:** [`borde-claro.png`](casa-estanque-refs/borde-claro.png) (solo esta imagen: es el borde derecho del claro, para que no se note la junta).
- **Formato:** vertical 3:4 (en el juego mide 400 × 540).
- **Original:** guárdala como `estanque.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. The attached image is the right end of a sunny forest clearing and only defines the style, the colors and the exact heights of its bands: draw the NEXT piece of the same clearing, joining its right edge. Keep, at the very same heights, the pale blue sky on top, the three bands of rounded green hills (dark, medium, light) and the light green grass line; the left edge of your picture must match the right edge of the attached one, so the second pine tree, which is cut by that edge, continues here with its right half, and then a gap with no more trees on the right except one small pine at the far right edge. In the lower part of the picture, on the grass, a small friendly pond about 260 pixels wide (in the scale of the attached image): calm light blue water with a dark-plum outline, a border of round grey stones on the left, tall green reeds and cattails on the right and four round green lily pads on the water (one with a small pink flower). The water must be a flat calm surface with no ripples and no reflections, since those are added later. Keep the strip of ground in front of the pond (the bottom 80 pixels) free and uncluttered. No frogs, no insects, no animals, no characters, no sun, no stars. A complete full-frame background: fill the whole image edge to edge, no border and no frame. No text, no letters, no numbers, no labels, no watermark.
```

## 2. La rana del estanque

- **Adjuntar:** [`rana.png`](casa-estanque-refs/rana.png) (solo esta imagen).
- **Formato:** horizontal muy ancho (21:9).
- **Original:** guárdala como `rana-estanque.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. The attached image shows ONE drawing of a little green frog, only to define its look: keep exactly the same frog, colors, proportions, outline thickness and pixel size, but draw it in the new poses described below (do not copy the pose of the attached drawing). A sprite sheet with exactly five drawings of this frog, in one row, all facing left, same pixel scale, same size, with the feet on the same line: 1. sitting calmly, eyes open, mouth closed; 2. croaking, with the round throat puffed out like a balloon and the mouth slightly open, eyes squeezed a bit; 3. crouched, ready to jump, with the back legs folded and the body low; 4. jumping in the air, with the back legs stretched out behind and the front legs forward; 5. catching an insect, sitting, with the mouth open and a long pink tongue stretched forward to the left, ending in a small round tip (no insect). Plain flat solid pure magenta background (#FF00FF) behind and between all items, generous empty space between items, no floor, no cast shadow, no pink or magenta anywhere in the frog (the tongue is a warm coral red). No text, no letters, no numbers, no labels, no watermark.
```
