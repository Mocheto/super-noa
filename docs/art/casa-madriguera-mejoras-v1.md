# La casa: mejoras de la madriguera

Dossier del arte de las mejoras de la madriguera. Tickets: [Prompts del arte de las mejoras de la madriguera](https://github.com/Mocheto/super-noa/issues/562), del mapa [Mejoras de la madriguera](https://github.com/Mocheto/super-noa/issues/555). Lo que hace cada cosa está en [`docs/casa/madriguera.md`](../casa/madriguera.md#mejoras). Mismo estilo que [la madriguera](casa-madriguera-v1.md).

## Estado

- **Montado** (02-12-2026). Las originales están en `../super-noa-arte-original/casa-madriguera-v2/` y las recorta `prototypes/tools/casa-madriguera-mejoras-recorte.py` (los sprites son `casa-madriguera-{tierra,cuevas,camas,estantes,juguetes,tesoros}-v1`, `casa-conejo-escondites2-v1`, `casa-comidas-conejo-v1` y `casa-conejo-{canela,algodon}-nuevas-v1`; sus medidas, en `src/game/casa/casaMadrigueraArte.ts`).
- Por código van la tierra que vuela al cavar, los destellos, las semillitas del diente de león, las zetas, el confeti, los corazones y la salpicadura de polvo.
- Lo que hoy tiene el corte (cuevas de siempre, túneles, piedras y raíces) no cambia.

## Cómo trabajar

1. Copia el prompt entero; ya lleva el estilo dentro.
2. Adjunta **solo** la imagen indicada (está en `docs/art/casa-madriguera-mejoras-refs/`): es un único dibujo, nunca una hoja.
3. Las láminas van sobre **verde `#00FF00`** o, si llevan verde dentro, sobre **magenta `#FF00FF`**; el prompt ya lo dice.
4. Si algo no sale bien tras tres intentos, cambia de modelo antes de insistir.
5. Guarda las originales fuera del repositorio, en `../super-noa-arte-original/casa-madriguera-v2/`, con los nombres que se indican.

## 1. Tierra removida (el sitio sin excavar)

- **Adjuntar:** [`tierra.png`](casa-madriguera-mejoras-refs/tierra.png) (solo esta imagen).
- **Formato:** horizontal 4:3.
- **Original:** guárdala como `tierra.png`.
- **Ojo:** Es lo que se ve donde todavía no se ha cavado; sustituye a los dos círculos de puntos del corte. El destello se repite por código.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. The attached image is only a style reference (outline, shading and pixel size): do not draw the thing shown in it. A sprite sheet with exactly two drawings of the same thing, side by side: a small loose mound of freshly turned dark-brown earth with three or four small pebbles on it, seen from the front, about as wide as a rabbit; the second one is the same mound with two tiny golden sparkles floating above it. Plain flat solid pure green background (#00FF00), generous empty space, no floor, no cast shadow. No rabbits, no text, no letters, no numbers, no watermark.
```

## 2. Las dos cuevas nuevas por dentro

- **Adjuntar:** [`cueva.png`](casa-madriguera-mejoras-refs/cueva.png) (solo esta imagen).
- **Formato:** horizontal 16:9.
- **Original:** guárdala como `cuevas-nuevas.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. The attached image is only a style reference (outline, shading and pixel size): do not draw the thing shown in it. A sprite sheet with exactly two separate big oval underground chambers seen from the side, side by side, each with the same outline, rim and sandy floor as the attached chamber but WITHOUT the lantern and roots, and each about 230 pixels wide in the scale of the attached image. Left chamber, a flower cellar: wooden shelves on the back wall with glass jars full of colorful flowers (red, yellow, blue), a small wooden bench in front, a few petals on the floor. Right chamber, a toy room: a small striped drum, a little ball and a small wooden see-saw on the floor, and a string of tiny lights on the back wall. Keep the lower center of each chamber EMPTY (rabbits stand there). Each chamber is surrounded by flat solid pure green background (#00FF00) outside its oval rim. No rabbits, no tunnels, no text, no letters, no numbers, no watermark.
```

## 3. Los cuatro escondites nuevos

- **Adjuntar:** [`escondite.png`](casa-madriguera-mejoras-refs/escondite.png) (solo esta imagen).
- **Formato:** horizontal muy ancho (21:9).
- **Original:** guárdala como `escondites-nuevos.png`.
- **Ojo:** Orden de las celdas: tarro, banco, tambor, balancín. Con las orejas asomando por detrás, como los seis de siempre.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. The attached image is only a style reference (outline, shading and pixel size): do not draw the thing shown in it. A sprite sheet with exactly four separate items in one row, evenly spaced, each centered in its own cell, all at the same pixel scale, front view, all resting on the same baseline, each wide and tall enough for a small rabbit to hide behind: 1. a big glass jar full of colorful flowers; 2. a small wooden bench with a folded cloth on it; 3. a big striped drum with two drumsticks leaning on it; 4. a small wooden see-saw (a plank on a round log). Plain flat solid pure magenta background (#FF00FF) behind and between all items, generous empty space between items, no floor, no cast shadow, no pink or magenta anywhere in the items. No rabbits, no text, no letters, no numbers, no labels, no watermark.
```

## 4. Las tres comidas nuevas

- **Adjuntar:** [`comida.png`](casa-madriguera-mejoras-refs/comida.png) (solo esta imagen).
- **Formato:** horizontal 4:3.
- **Original:** guárdala como `comidas.png`.
- **Ojo:** Orden: lechuga, diente de león, trébol. Se usan en el abanico de la bandeja y en los bocadillos.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. The attached image is only a style reference (outline, shading and pixel size): do not draw the thing shown in it. A sprite sheet with exactly three separate food items in one row, evenly spaced, each centered in its own cell, all at the same pixel scale and about the size of the attached carrot: 1. a fresh round lettuce leaf head; 2. a bright yellow dandelion flower with a short green stem; 3. a little clover sprig with three round leaves. Plain flat solid pure magenta background (#FF00FF) behind and between all items, generous empty space between items, no floor, no cast shadow, no pink or magenta anywhere in the items. No rabbits, no text, no letters, no numbers, no labels, no watermark.
```

## 5. Canela: panza arriba y tamborilear

- **Adjuntar:** [`canela.png`](casa-madriguera-mejoras-refs/canela.png) (solo esta imagen).
- **Formato:** horizontal 4:3.
- **Original:** guárdala como `canela-nuevas.png`.
- **Ojo:** El de panza arriba es el «¡UF!» de la tripa llena; el tamborileo, la escena de los dos conejos.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. The attached image shows ONE drawing of the rabbit, only to define its look: keep exactly the same rabbit, colors, markings, proportions, outline thickness and pixel size, but draw it in the new poses described below (do not copy the pose of the attached drawing). A sprite sheet with exactly two drawings of this rabbit, side by side, same pixel scale, both facing left: 1. lying on its back with its belly up, all four paws relaxed in the air, eyes closed in a big happy smile; 2. sitting and drumming the ground with one back foot: the body leaning a bit back, one back foot lifted and a small motion mark next to it, ears pointing up and an alert face. Plain flat solid pure green background (#00FF00) behind and between all items, generous empty space between items, no floor, no cast shadow, no bright green anywhere in the items. No rabbits, no text, no letters, no numbers, no labels, no watermark.
```

## 6. Algodón: panza arriba y tamborilear

- **Adjuntar:** [`algodon.png`](casa-madriguera-mejoras-refs/algodon.png) (solo esta imagen).
- **Formato:** horizontal 4:3.
- **Original:** guárdala como `algodon-nuevas.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. The attached image shows ONE drawing of the rabbit, only to define its look: keep exactly the same rabbit, colors, markings, proportions, outline thickness and pixel size, but draw it in the new poses described below (do not copy the pose of the attached drawing). Keep the one drooping ear. A sprite sheet with exactly two drawings of this white rabbit, side by side, same pixel scale, both facing left: 1. lying on its back with its belly up, all four paws relaxed in the air, eyes closed in a big happy smile; 2. sitting and drumming the ground with one back foot: the body leaning a bit back, one back foot lifted and a small motion mark next to it, an alert face. Plain flat solid pure green background (#00FF00) behind and between all items, generous empty space between items, no floor, no cast shadow, no bright green anywhere in the items. No rabbits, no text, no letters, no numbers, no labels, no watermark.
```

## 7. Las cinco camas del dormitorio

- **Adjuntar:** [`manta.png`](casa-madriguera-mejoras-refs/manta.png) (solo esta imagen).
- **Formato:** horizontal muy ancho (21:9).
- **Original:** guárdala como `camas.png`.
- **Ojo:** La primera (paja) es la de siempre.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. The attached image is only a style reference (outline, shading and pixel size): do not draw the thing shown in it. A sprite sheet with exactly five separate rabbit beds in one row, evenly spaced, each centered in its own cell, all at the same pixel scale and about as wide as two rabbits, front view, all resting on the same baseline, each a low round nest to curl up in: 1. a plain heap of golden straw; 2. a bed of orange and red autumn leaves; 3. a thick green moss cushion; 4. a fluffy nest of white and blue feathers; 5. a soft bed of pink and white flowers. Plain flat solid pure magenta background (#FF00FF) behind and between all items, generous empty space between items, no floor, no cast shadow, no pink or magenta anywhere in the items. No rabbits, no text, no letters, no numbers, no labels, no watermark.
```

## 8. Los cinco estantes de la despensa

- **Adjuntar:** [`estante.png`](casa-madriguera-mejoras-refs/estante.png) (solo esta imagen).
- **Formato:** horizontal muy ancho (21:9).
- **Original:** guárdala como `estantes.png`.
- **Ojo:** La primera es la de siempre (tarros).

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. The attached image is only a style reference (outline, shading and pixel size): do not draw the thing shown in it. A sprite sheet with exactly five separate small wall shelves in one row, evenly spaced, each centered in its own cell, all at the same pixel scale and as wide as the attached shelf, front view, each holding something different: 1. a wooden shelf with a wicker basket and two jars; 2. a wooden shelf with five jars of honey and jam; 3. a rustic shelf made of a branch with little pots of herbs; 4. a wooden shelf with a small bird nest holding three speckled eggs; 5. a dark blue shelf with little yellow stars and a glowing star jar. Plain flat solid pure magenta background (#FF00FF) behind and between all items, generous empty space between items, no floor, no cast shadow, no pink or magenta anywhere in the items. No rabbits, no text, no letters, no numbers, no labels, no watermark.
```

## 9. Los cinco juguetes grandes de la cueva de juegos

- **Adjuntar:** [`pelota.png`](casa-madriguera-mejoras-refs/pelota.png) (solo esta imagen).
- **Formato:** horizontal muy ancho (21:9).
- **Original:** guárdala como `juguetes.png`.
- **Ojo:** El primero (pelota) es el de siempre.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. The attached image is only a style reference (outline, shading and pixel size): do not draw the thing shown in it. A sprite sheet with exactly five separate toys in one row, evenly spaced, each centered in its own cell, all at the same pixel scale and about as big as the attached ball or a bit bigger, front view, all resting on the same baseline: 1. a big red ball with a cream stripe; 2. an open cardboard box with its flaps out; 3. a wooden barrel on its side; 4. a little toy train with two wagons; 5. a kite lying on its side with a tail of colored bows. Plain flat solid pure magenta background (#FF00FF) behind and between all items, generous empty space between items, no floor, no cast shadow, no pink or magenta anywhere in the items. No rabbits, no text, no letters, no numbers, no labels, no watermark.
```

## 10. Los cinco tesoros

- **Adjuntar:** [`tesoro.png`](casa-madriguera-mejoras-refs/tesoro.png) (solo esta imagen).
- **Formato:** horizontal 21:9.
- **Original:** guárdala como `tesoros.png`.
- **Ojo:** Se usan grandes al encontrarlos y pequeños de adorno en la pradera.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. The attached image is only a style reference (outline, shading and pixel size): do not draw the thing shown in it. A sprite sheet with exactly five separate treasures in one row, evenly spaced, each centered in its own cell, all at the same pixel scale and about the size of the attached acorn, front view: 1. a glowing golden seed with a tiny sparkle; 2. a rare blue flower with seven petals and a golden center; 3. a rainbow-colored round stone; 4. a feather with rainbow colors; 5. a big shiny gold coin with a star in its middle. Plain flat solid pure magenta background (#FF00FF) behind and between all items, generous empty space between items, no floor, no cast shadow, no pink or magenta anywhere in the items. No rabbits, no text, no letters, no numbers, no labels, no watermark.
```
