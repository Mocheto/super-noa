# El Taller de las Pociones

Dossier del arte del mundo 18. Ticket: [Dibujos del Taller de las Pociones](https://github.com/Mocheto/super-noa/issues/715), del mapa [Transformaciones, encargos de los amigos y puesto de manzanas](https://github.com/Mocheto/super-noa/issues/685). Las salas se pintan en `src/game/taller/`.

## Estado

Generadas y montadas las catorce. Se recortan con `prototypes/tools/taller-pociones-recorte.py`.

## Qué hace falta

| # | Lámina | Guardar como | Archivo final |
|---|---|---|---|
| 1 | La ratoncita: seis poses | `raton` | `sprites/taller-raton-v1.webp` |
| 2 | La abeja: seis poses | `abeja` | `sprites/taller-abeja-v1.webp` |
| 3 | La pingüina: seis poses | `pinguina` | `sprites/taller-pinguina-v1.webp` |
| 4 | La dragoncita: seis poses | `dragona` | `sprites/taller-dragona-v1.webp` |
| 5 | El Mago Puf: cinco poses | `mago` | `sprites/taller-mago-v1.webp` y `sprites/boss-mago-puf-v1-0.webp` |
| 6 | Los calderos y las cuatro caras | `calderos` | `sprites/taller-calderos-v1.webp` |
| 7 | Las piezas de las salas | `piezas` | `sprites/taller-piezas-v1.webp` |
| 8 | Suelo, paredes y repisas | `terreno` | `atlases/taller-terreno-v1.webp` |
| 9 | Fondo vertical de la torre | `fondo` | `worlds/taller-fondo-v1.webp` |
| 10 | Fondo apaisado de la torre | `fondo-apaisado` | `worlds/taller-fondo-apaisado-v1.webp` |
| 11 | Las seis pegatinas | `pegatinas` | `stickers/world-18-v1.webp` y `stickers/world-18b-v1.webp` |
| 12 | El gatito Burbuja | `gatito` | `sprites/world-cat-18-v1.webp` |
| 13 | La torre del mapa | `torre-mapa` | `sprites/mapa-taller-v1.webp` |
| 14 | Las tres pegatinas del segundo piso | `pegatinas-2` | `stickers/world-18c-v1.webp` |

No hacen falta: las llamas, las burbujas, las chispas, las luces de la puerta, el mapa pequeño ni los medallones de las paredes (usan las caras de la lámina 6), que se hacen por código. Tampoco los trajes: cada forma se ve igual con cualquiera.

## Cómo trabajar

1. **Empieza por la lámina 1.** Si la ratoncita sigue siendo Noa, las otras tres formas saldrán igual.
2. Copia el prompt entero y adjunta solo lo que dice.
3. Las láminas van sobre verde plano `#00FF00`; los dos fondos van enteros.
4. Los dibujos, separados, sin tocarse y sin nada suelto alrededor. Si no, repite.
5. En las cuatro formas, comprueba que las piernas cambian en las poses 2, 3 y 4, y que todas miran a la derecha.
6. Guarda las originales en `../super-noa-arte-original/taller-pociones-v1/` con el nombre de la tabla. También valen pasadas por el chat.

Las cuatro formas son Noa disfrazada, como la abeja que ya existe. En el boceto la pingüina era un pingüino entero; así se la reconoce mejor y va con las demás.

## 1. La ratoncita: seis poses (`raton`)

- **Adjuntar:** `noa-16x9.png`
- **Formato:** horizontal 16:9.
- Se ve muy pequeña en el juego: orejas grandes y pocos detalles.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat colors with at most two or three shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. Use the cartoon girl from the attached image and keep her EXACTLY the same in every drawing: same face, big brown eyes, rosy cheeks, loose wavy brown hair, small red apple hair clip with a green leaf, same skin tone, same head-to-body proportions and drawing style. Change only her outfit: she is dressed as a little mouse, with a soft lilac hooded onesie (#C9B8FF, shadow #9A86D6), the hood down so that all her hair is visible, two very BIG round lilac mouse ears with pink insides (#FFB7D5) on a headband, a paler lilac tummy, a long curled lilac tail and little lilac boots. No whiskers, no mouse nose, empty hands. Draw exactly SIX separate drawings of the SAME character in TWO rows of THREE, evenly spaced, all at exactly the same size and pixel scale, whole body, side three-quarter view facing right, feet on the same baseline in each row. 1. standing still, soft smile, arms relaxed; 2. running, legs wide apart like an open pair of scissors, front foot touching the ground far ahead; 3. running, one straight leg right under the body and the other knee bent with the foot raised high behind; 4. running, both feet off the ground, front knee raised high and back leg stretched behind; 5. happy jump in mid-air, both fists raised, one knee forward, tail flying; 6. tiptoeing, crouched low, one finger raised next to her smile, as if squeezing through a tiny hole. Plain flat solid pure green background (#00FF00) behind and between the items, very generous empty space so none of them touch, no floor, no cast shadows, no motion lines, no sparkles, no bright green on the drawings, no text, no letters, no numbers, no labels, no grid lines, no watermark.
```

## 2. La abeja: seis poses (`abeja`)

- **Adjuntar:** `abeja-16x9.png`
- **Formato:** horizontal 16:9.
- Es el mismo disfraz de «La abeja ninja», pero sin la paleta dorada. En los dos vuelos, las alas bien abiertas y separadas del pelo.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat colors with at most two or three shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. The SAME little girl in the bee costume from the attached image. Keep her EXACTLY the same in every drawing: face, brown wavy hair, red apple hair clip, black headband with two yellow ball antennae, yellow and dark brown striped dress with a bow at the back, pale blue wings, yellow shoes, same proportions and drawing style. But now her hands are EMPTY: no golden tool, no weapon, no sparkles. Draw exactly SIX separate drawings of the SAME character in TWO rows of THREE, evenly spaced, all at exactly the same size and pixel scale, whole body, side three-quarter view facing right, feet on the same baseline in each row. 1. standing still, soft smile, arms relaxed; 2. running, legs wide apart like an open pair of scissors, front foot touching the ground far ahead; 3. running, one straight leg right under the body and the other knee bent with the foot raised high behind; 4. running, both feet off the ground, front knee raised high and back leg stretched behind; 5. gliding in the air, wings wide open and stretched UP, arms open to the sides, legs together and slightly bent, happy face; 6. gliding in the air exactly as in drawing 5, same size and same body, but with the wings stretched DOWN. Plain flat solid pure green background (#00FF00) behind and between the items, very generous empty space so none of them touch, no floor, no cast shadows, no motion lines, no sparkles, no bright green on the drawings, no text, no letters, no numbers, no labels, no grid lines, no watermark.
```

## 3. La pingüina: seis poses (`pinguina`)

- **Adjuntar:** `noa-16x9.png`
- **Formato:** horizontal 16:9.
- La sexta va tumbada: la cara tiene que mirar hacia delante.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat colors with at most two or three shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. Use the cartoon girl from the attached image and keep her EXACTLY the same in every drawing: same face, big brown eyes, rosy cheeks, loose wavy brown hair, small red apple hair clip with a green leaf, same skin tone, same head-to-body proportions and drawing style. Change only her outfit: she is dressed as a little penguin, with a chubby navy-blue hooded onesie (#30405F, light tone #4F678F) with a big white tummy, the hood up with a small orange beak and two dots for eyes on top of it, her face, fringe and apple hair clip fully visible inside the hood, sleeves shaped like short flippers, a pale blue scarf (#6FD0FF) and chunky orange webbed boots (#FF9D2E). Draw exactly SIX separate drawings of the SAME character in TWO rows of THREE, evenly spaced, all at exactly the same size and pixel scale, whole body, side three-quarter view facing right, feet on the same baseline in each row. 1. standing still, soft smile, arms relaxed; 2. running, legs wide apart like an open pair of scissors, front foot touching the ground far ahead; 3. running, one straight leg right under the body and the other knee bent with the foot raised high behind; 4. running, both feet off the ground, front knee raised high and back leg stretched behind; 5. happy jump in mid-air, both flippers raised, feet together; 6. sliding on her tummy: the body lying completely HORIZONTAL, belly down, head at the right looking forward with a big smile, flippers stretched back along the body, boots at the left. Plain flat solid pure green background (#00FF00) behind and between the items, very generous empty space so none of them touch, no floor, no cast shadows, no motion lines, no sparkles, no bright green on the drawings, no text, no letters, no numbers, no labels, no grid lines, no watermark.
```

## 4. La dragoncita: seis poses (`dragona`)

- **Adjuntar:** `noa-16x9.png`
- **Formato:** horizontal 16:9.
- Las llamas las pone el juego: en la sexta no debe salir fuego.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat colors with at most two or three shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. Use the cartoon girl from the attached image and keep her EXACTLY the same in every drawing: same face, big brown eyes, rosy cheeks, loose wavy brown hair, small red apple hair clip with a green leaf, same skin tone, same head-to-body proportions and drawing style. Change only her outfit: she is dressed as a friendly baby dragon, with a coral red onesie (#E8503A, shadow #B2332A) with a cream striped tummy (#FFD9A8), the hood down so that all her hair is visible, a headband with two small golden horns (#FFD76A), two small coral bat-like wings with golden insides on her back, a thick coral tail with golden triangular spikes and chunky coral boots. Cute, never scary, no claws, no fangs, empty hands. Draw exactly SIX separate drawings of the SAME character in TWO rows of THREE, evenly spaced, all at exactly the same size and pixel scale, whole body, side three-quarter view facing right, feet on the same baseline in each row. 1. standing still, soft smile, arms relaxed; 2. running, legs wide apart like an open pair of scissors, front foot touching the ground far ahead; 3. running, one straight leg right under the body and the other knee bent with the foot raised high behind; 4. running, both feet off the ground, front knee raised high and back leg stretched behind; 5. happy jump in mid-air, both fists raised, one knee forward, wings open; 6. blowing: legs apart, leaning forward to the right, cheeks puffed, lips rounded in a small O, both arms stretched back. NO fire, NO smoke, nothing coming out of her mouth. Plain flat solid pure green background (#00FF00) behind and between the items, very generous empty space so none of them touch, no floor, no cast shadows, no motion lines, no sparkles, no bright green on the drawings, no text, no letters, no numbers, no labels, no grid lines, no watermark.
```

## 5. El Mago Puf: cinco poses (`mago`)

- **Adjuntar:** nada
- **Formato:** horizontal 16:9.
- Es el guardián: travieso y simpático, un abuelito que juega al escondite. No se adjunta nada.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat colors with at most two or three shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. One original character: Puf, a tiny, round, funny grandpa wizard who loves playing hide and seek, for five-year-old children. He is about three heads tall, with a very tall floppy purple pointed hat (#5B48B8, shadow #3E2F8A) with three golden stars and a bent tip, a fluffy white beard down to his tummy, bushy white eyebrows, a round pink nose, rosy cheeks, warm twinkly eyes, a purple robe with a golden hem and curly teal slippers. Playful and kind, never scary, no staff, no wand, no skulls. A sprite sheet with exactly FIVE full-body poses in ONE row, evenly spaced, all at exactly the same size and pixel scale, feet on the same baseline, facing the viewer: 1. standing, humming happily with eyes closed, mouth in a small whistle, hands behind his back; 2. crouched down as if hiding, one finger on his lips, sly playful smile; 3. caught by surprise: both arms up, eyes and mouth wide open, hat jumping off his head; 4. running away on tiptoe to the right, holding his hat with one hand, looking back with a giggle; 5. laughing out loud with eyes shut, both hands on his tummy. Plain flat solid pure green background (#00FF00) behind and between the items, very generous empty space so none of them touch, no floor, no cast shadows, no motion lines, no sparkles, no bright green on the drawings, no text, no letters, no numbers, no labels, no grid lines, no watermark.
```

## 6. Los calderos y las cuatro caras (`calderos`)

- **Adjuntar:** nada
- **Formato:** horizontal 16:9.
- Los cuatro calderos, iguales salvo el color y el orden que dice el prompt. Las burbujas las pone el juego.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat colors with at most two or three shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. A sheet with exactly EIGHT separate items in TWO rows of FOUR, evenly spaced. TOP ROW: four animal heads seen from the front, simple, cute, big enough to be recognized when tiny, all the same size: 1. a lilac mouse (#C9B8FF) with very big round ears with pink insides; 2. a yellow bee (#FFD23D) with two antennae and one dark brown stripe; 3. a navy-blue penguin (#30405F) with a white face and an orange beak; 4. a coral red baby dragon (#E8503A) with two small golden horns, smiling with closed mouth. BOTTOM ROW: four IDENTICAL round witch cauldrons seen from the front, wide and low, dark plum-gray iron with a thick rim, two small round handles and three short feet, each full to the brim with a glowing potion that only changes color, one small rounded drip over the rim: 1. lilac potion (#C9B8FF); 2. yellow potion (#FFD23D); 3. sky-blue potion (#6FD0FF); 4. coral orange potion (#FF7A5C). No bubbles, no steam, no fire, no spoon. Plain flat solid pure green background (#00FF00) behind and between the items, very generous empty space so none of them touch, no floor, no cast shadows, no motion lines, no sparkles, no bright green on the drawings, no text, no letters, no numbers, no labels, no grid lines, no watermark.
```

## 7. Las piezas de las salas (`piezas`)

- **Adjuntar:** `piezas-de-salas.png`
- **Formato:** horizontal 16:9.
- Cada pieza que cambia va por parejas (antes y después), del mismo tamaño. El fuego de la antorcha lo pone el juego. Los tallos, verde azulado oscuro para no confundirse con el fondo.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat colors with at most two or three shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. Same drawing style as the attached image, but these are NEW items for a wizard's potion workshop. A sheet with exactly TEN separate items in TWO rows of FIVE, evenly spaced, all seen exactly from the front. TOP ROW: 1. a CLOSED arched wooden door in a purple stone frame, with one big golden padlock in the middle; 2. the SAME door and frame at the same size, OPEN, showing warm golden light inside and no padlock; 3. a round pink floor button on a low purple stone base, raised; 4. the SAME button at the same size, pressed down flat and now mint colored (#8FE3C8); 5. a perfect SQUARE block of pale blue ice with rounded corners and a tiny white snowflake inside. BOTTOM ROW: 1. a tall magic flower with a dark teal stem (#1F6F6B), two leaves and a CLOSED drooping pink bud; 2. the SAME flower at the same height, OPEN, with six pink petals, a golden center and a happy face; 3. a standing torch: a dark wooden post with a wide golden bowl on top, unlit, no fire; 4. a fluffy ball of golden pollen with two tiny pale leaves, about as big as the flower's center; 5. a very low, wide, flat pale blue stone plate for the floor with a snowflake carved in the middle. Plain flat solid pure green background (#00FF00) behind and between the items, very generous empty space so none of them touch, no floor, no cast shadows, no motion lines, no sparkles, no bright green on the drawings, no text, no letters, no numbers, no labels, no grid lines, no watermark.
```

## 8. Suelo, paredes y repisas (`terreno`)

- **Adjuntar:** nada
- **Formato:** horizontal 16:9.
- El juego repite el centro de cada pieza, así que tiene que ser recta, lisa y pareja de lado a lado.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat colors with at most two or three shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. Building pieces for the inside of a wizard's potion tower in a side-view platform game, seen exactly from the front, with perfectly straight horizontal and vertical edges, no perspective. A sheet with exactly FIVE separate items: 1. TOP, almost as wide as the image: a long floor strip, about six times wider than tall, warm honey-colored wooden planks (#C58B52) on top with a clean straight light edge to walk on, and purple stone bricks below, the pattern even and repeating from left to right; 2. MIDDLE LEFT: a big square wall of rounded purple stone bricks (#8D6CB8, shadow #6A4C94) with a lighter border on all four sides, even pattern; 3. MIDDLE RIGHT: a big square wall of pale blue ice (#BFF0FF, outline #4A9FD0) with a few soft white cracks and a border on all four sides, even pattern; 4. BOTTOM LEFT: a long thin wooden shelf, about seven times wider than tall, with a rounded golden cap at each end and a plain even center; 5. BOTTOM RIGHT: the SAME shelf at the same size made of glowing mint-colored magic glass (#8FE3C8) with golden caps. Nothing on top of the shelves, no bottles, no plants, no cobwebs. Plain flat solid pure green background (#00FF00) behind and between the items, very generous empty space so none of them touch, no floor, no cast shadows, no motion lines, no sparkles, no bright green on the drawings, no text, no letters, no numbers, no labels, no grid lines, no watermark.
```

## 9. Fondo vertical de la torre (`fondo`)

- **Adjuntar:** nada
- **Formato:** vertical 2:3.
- Encima van Noa, los calderos y las repisas de verdad: tiene que quedar oscuro, tranquilo y sin nada que parezca una repisa para subirse.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat colors with at most two or three shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. A tall vertical background of the inside of a cozy wizard's potion tower, seen exactly from the front, for a game where characters climb in front of it. A curved wall of soft deep violet stone (#4A3978) at the top slowly becoming plum pink (#7A4F86) at the bottom. Along the LEFT and RIGHT edges only, tall bookcases with sleepy glass bottles in muted colors, old books and hanging dried herbs; in the CENTER, a wide calm wall with one round window with stars and a crescent moon near the top and one smaller window lower down, and a few faint painted stars. Everything is dim, low contrast and slightly bluish, as if far away, so that bright characters stand out in front. No ledges, no platforms and no stairs in the center. Cozy, magical, never scary. Full-bleed image. NO characters, NO animals, NO cauldrons, NO doors, NO floor, NO fire, NO skulls, NO spider webs. No text, no letters, no numbers, no watermark.
```

## 10. Fondo apaisado de la torre (`fondo-apaisado`)

- **Adjuntar:** la lámina 9 ya generada
- **Formato:** horizontal 16:9.
- Sirve también para la ventana del mundo en el mapa.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat colors with at most two or three shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. The SAME inside of the wizard's potion tower as in the attached image, same colors, same dim light and same style, as a wide horizontal background seen exactly from the front. Bookcases with sleepy glass bottles in muted colors, old books and hanging dried herbs only near the LEFT and RIGHT edges; in the CENTER, a wide calm violet stone wall with one big round window with stars and a crescent moon, and a few faint painted stars. Dim, low contrast and slightly bluish, so that bright characters stand out in front. No ledges, no platforms and no stairs in the center. Full-bleed image. NO characters, NO animals, NO cauldrons, NO doors, NO floor, NO fire, NO skulls, NO spider webs. No text, no letters, no numbers, no watermark.
```

## 11. Las seis pegatinas (`pegatinas`)

- **Adjuntar:** `pegatinas-17.png`
- **Formato:** horizontal 3:2.
- En el orden de las pantallas: alas de abeja, llamita, frasco azul, queso, antorcha y sombrero.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat colors with at most two or three shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. Same sticker style as the attached image: cute chunky pixel art drawings, each with a thick clean white sticker border around its silhouette. NEW drawings. A sheet with exactly SIX separate stickers in TWO rows of THREE, evenly spaced, all about the same size. TOP ROW: 1. a pair of open pale blue bee wings joined by a small yellow and brown striped heart; 2. a small smiling orange and yellow flame with rosy cheeks; 3. a round glass flask with a cork, full of sky-blue potion, with a sleepy happy face. BOTTOM ROW: 4. a triangular piece of yellow cheese with round holes and a happy face; 5. a golden torch with a merry flame; 6. a tall floppy purple wizard hat (#5B48B8) with three golden stars and a bent tip. Plain flat solid pure green background (#00FF00) behind and between the items, very generous empty space so none of them touch, no floor, no cast shadows, no motion lines, no sparkles, no bright green on the drawings, no text, no letters, no numbers, no labels, no grid lines, no watermark.
```

## 12. El gatito Burbuja (`gatito`)

- **Adjuntar:** `gatito-17.png`
- **Formato:** cuadrado 1:1.
- Es el gatito que se rescata en este mundo. Sigue el estilo de los otros gatitos del mapa, más suave que el resto.

```text
Same cute storybook style, same pose, same size and same soft outline as the kitten in the attached image, but a NEW kitten: fluffy lilac-gray fur with a cream tummy, cream paws and a cream tail tip, big teal eyes, happy open smile. It wears a tiny purple wizard hat with one golden star, tilted over one ear, and a purple ribbon with a very small round glass flask of pink potion as a pendant. It sits on a small round purple velvet cushion with golden tassels. Both ears visible. One single drawing, whole body, large and centered. Plain flat solid pure green background (#00FF00) behind and between the items, very generous empty space so none of them touch, no floor, no cast shadows, no motion lines, no sparkles, no bright green on the drawings, no text, no letters, no numbers, no labels, no grid lines, no watermark.
```

## 13. La torre del mapa (`torre-mapa`)

- **Adjuntar:** `mapa-recorte.png`
- **Formato:** cuadrado 1:1.
- Se pone encima del mapa, junto al marcador 18, sin tocar la ilustración grande. Por eso va en una isla que flota.

```text
In the SAME illustration style, light and level of detail as the attached image, which is part of a storybook game map: ONE isolated landmark. A small floating grassy island with rocks underneath, and on it a tall, slightly crooked, cozy purple stone wizard's tower with a very tall pointed violet roof with golden stars, round windows with warm light, a big arched wooden door, and a chimney with three round potion bubbles, lilac, yellow and sky blue. Around it, two oversized potion bottles and a small cauldron. Seen slightly from above, like the rest of the map. One single drawing, large and centered, fully inside the image. Use only dark teal or olive tones for the grass, never bright green. NO characters, NO animals, NO path, NO sign. Plain flat solid pure green background (#00FF00) behind and between the items, very generous empty space so none of them touch, no floor, no cast shadows, no motion lines, no sparkles, no bright green on the drawings, no text, no letters, no numbers, no labels, no grid lines, no watermark.
```

## 14. Las tres pegatinas del segundo piso (`pegatinas-2`)

- **Adjuntar:** `public/assets/stickers/world-18b-v1.webp`
- **Formato:** horizontal 3:2.
- En el orden de las pantallas: pompa, caldero y varita.

```text
Chunky, readable pixel art for a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat colors with at most two or three shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painterly brush strokes. Everything original, nothing copied from any game. Same sticker style as the attached image: cute chunky pixel art drawings, each with a thick clean white sticker border around its silhouette. NEW drawings. A sheet with exactly THREE separate stickers in ONE row, evenly spaced, all about the same size. 1. a big round light-blue soap bubble with a happy sleepy face, a white shine and one tiny bubble attached to its side; 2. a small round dark-purple cauldron with a happy face, full of bubbling sky-blue potion; 3. a purple magic wand (#5B48B8) with a big smiling golden star on its tip, tilted to the right. Plain flat solid pure green background (#00FF00) behind and between the items, very generous empty space so none of them touch, no floor, no cast shadows, no motion lines, no sparkles, no green on the drawings, no text, no letters, no numbers, no labels, no grid lines, no watermark.
```

## Las pegatinas del tercer piso (sin lámina)

Las cuatro de la 18-10 a la 18-13 (flor, bandeja, hielo y mago) se montan con dibujos que ya están en el juego: `prototypes/tools/taller-pegatinas-montaje.py`. Ninguna va en una sala donde se confunda con una pieza. Salen en `stickers/world-18d-v1.webp` y `stickers/world-18e-v1.webp`.

## Los adjuntos

Van fuera del repositorio, en `../super-noa-arte-original/taller-pociones-v1/para-adjuntar/`: `noa-16x9` (la quieta del peto), `abeja-16x9` (primera pose de `noa-abeja-v1`), `piezas-de-salas` (`puzzle-pieces-v1`), `pegatinas-17` (`world-17-v1`), `gatito-17` (`world-cat-17-v1`) y `mapa-recorte` (la zona del castillo de `noa-adventure-map-v2`).
