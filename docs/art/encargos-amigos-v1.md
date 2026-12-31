# Los encargos de los amigos

Dossier del arte de los encargos. Ticket: [Los encargos de los amigos, jugables](https://github.com/Mocheto/super-noa/issues/723), del mapa [Transformaciones, encargos de los amigos y puesto de manzanas](https://github.com/Mocheto/super-noa/issues/685).

## Estado

Falta la única lámina. Mientras tanto se ven dibujos provisionales (`sprites/encargos-objetos-v0.webp`, de `prototypes/tools/encargos-provisional.mjs`) y los encargos están apagados: se prueban con `?funciones=encargos`.

## Qué hace falta

| # | Lámina | Archivo final | Tamaño |
|---|---|---|---|
| 1 | Lo que han perdido los amigos (`objetos`) | `sprites/encargos-objetos-v1.webp` | 10 celdas de 128 (5 × 2) |

Los amigos ya tienen su dibujo. La estantería de la casa, los bocadillos, la flecha y los brillos se hacen por código.

## Cómo trabajar

1. Copia el prompt entero y adjunta lo que dice.
2. La lámina va sobre verde plano `#00FF00`.
3. Los diez objetos, separados, sin tocarse y en el orden pedido. Si no, repite.

## 1. Lo que han perdido los amigos (`objetos`)

- **Adjuntar:** `public/assets/sprites/casa-especiales-v1.webp` (solo para el estilo)
- **Formato:** horizontal 16:9.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark outlines, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. A sheet with exactly ten separate small objects in two rows of five, evenly spaced, all about the same size, each one complete, centered in its own space and not touching the others. Each object must be easy to recognize at a very small size: simple silhouette, few details. Top row, from left to right: (1) a red knitted winter hat with a white brim and a white pom-pom; (2) a brass and brown wooden pirate spyglass, extended, pointing diagonally up; (3) a big cream toy dinosaur egg with sky-blue spots, standing upright; (4) a small folded periwinkle-blue blanket with yellow stripes; (5) an open pink umbrella with a curved wooden handle. Bottom row, from left to right: (6) one orange maraca with yellow zigzag stripes and a wooden handle, tilted; (7) one sheet of cream paper with a few big purple music notes on five plain lines, one corner folded; (8) a round golden jingle bell with a small red bow on top; (9) a round teal water canteen with a brown leather strap and a blue water drop on the front; (10) a blue and yellow whistle with a small ring. No green objects. NO characters, NO animals, NO hands, NO faces. Plain flat solid pure green background (#00FF00) behind and between the objects, no floor, no shadows, no motion lines, no sparkles, no text, no letters, no numbers, no watermark.
```
