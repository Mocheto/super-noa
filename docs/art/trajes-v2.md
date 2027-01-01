# Trajes nuevos de Noa: astronauta, bombera y maga

Dossier del arte. Ticket: [Prompts del arte de los tres trajes](https://github.com/Mocheto/super-noa/issues/766), del mapa [Más trajes para Noa: astronauta, bombera y maga](https://github.com/Mocheto/super-noa/issues/762). Cómo es cada uno: [Cómo es cada traje nuevo](https://github.com/Mocheto/super-noa/issues/763). La receta es la de [los primeros trajes](trajes-v1.md).

## Estado

La ventana TRAJES ya los vende, pero no los enseña hasta que tengan su arte. No hay ninguna lámina hecha.

## Cómo trabajar

1. **Primero, las tres quietas.** Cada una se pide adjuntando a Noa quieta. Se repite hasta que guste: todo lo demás sale de ella.
2. Con la quieta aprobada se preparan sus adjuntos, `<traje>-16x9.png` y `<traje>-1x1.png`, con `prototypes/tools/trajes-referencia.py`.
3. Las otras siete láminas se piden adjuntando **solo** la imagen indicada, en este orden de trajes: astronauta, bombera y maga. El prompt se copia entero.
4. La astronauta y la bombera van sobre verde `#00FF00`. **La maga va sobre magenta `#FF00FF`**, para que su verde no se borre con el fondo.
5. Los dibujos, separados y sin tocarse. Si un gesto sale hacia el otro lado, se repite solo ese.
6. Si el generador rechaza una petición, quita «little girl» y «16-bit game» y di «the cartoon character».

Las láminas se pasan por el chat con cualquier nombre, o se guardan como `<traje>-<paso>` (por ejemplo, `bombera-correr`).

| Paso | Lámina | Adjuntar | Formato |
|---|---|---|---|
| 1 | Quieta | `noa-quieta.png` (maga: `noa-quieta-magenta.png`) | vertical 3:4 |
| 2 | Corriendo | `<traje>-16x9.png` | horizontal 16:9 |
| 3 | Salto | `<traje>-1x1.png` | cuadrado |
| 4 | Con el poder de gata | `<traje>-16x9.png` | horizontal 16:9 |
| 5 | Nadando | `<traje>-1x1.png` | cuadrado |
| 6 | Gestos del duelo | `<traje>-16x9.png` | horizontal 16:9 |
| 7 | En la casa: andar, agacharse, saludar y patada | `<traje>-16x9.png` | horizontal 16:9 |
| 8 | En la casa: sentada, leyendo y regando | `<traje>-16x9.png` | horizontal 16:9 |

---

# Astronauta

## Astronauta 1. Quieta (`astronauta-quieta`)

Adjunta `noa-quieta.png`. Formato vertical 3:4. Un solo dibujo.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat colors with at most two or three shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients. Redraw the little girl in the attached image wearing a new outfit. Keep her EXACTLY the same: same face, big brown eyes, rosy cheeks, loose wavy brown hair, the small red apple hair clip with a green leaf on the same side, same skin tone, same head-to-body proportions, same size, same standing pose, same three-quarter view facing right, same drawing style and outline thickness. Change only her clothes. New outfit: a friendly child astronaut outfit: a soft WHITE spacesuit jumpsuit with short sleeves and long legs, with one wide orange stripe down each side and orange cuffs, a round white collar ring at the neck with an orange edge, a small rounded white backpack with an orange panel, chunky white boots with orange soles, and a thin white headband with two short springy antennae ending in small orange balls. Bare forearms and hands. Colors: white #F7F7FB with shadows #CDD2E0 and #9AA2BA; orange #FF8A2B with shadow #C4561A. NO helmet, NO glass visor, NO gloves, NO flag, NO blue on the clothes, NO silver armor. Only one drawing, the whole body, large and centered. Plain flat solid pure green background (#00FF00), no floor, no cast shadow, no bright green on the character, no text, no letters, no numbers, no watermark.
```

**Para darla por buena:** es Noa, no lleva casco ni visera, se ven la cara, el pelo y la manzana, y el mono es blanco y naranja, no plateado (para no confundirla con la caballera).

## Astronauta 2. Corriendo (`astronauta-correr`)

Adjunta `astronauta-16x9.png`. Formato horizontal 16:9. Cuatro dibujos en una fila.

```text
Pixel art sprite sheet with thick dark-plum outlines (#2f1d33), flat colors, two or three shading tones, crisp hard pixel edges. Use the cartoon character from the attached image and keep the same face, hair, red apple hair clip, white spacesuit jumpsuit with short sleeves and orange side stripes, round white collar ring, small white backpack with an orange panel, chunky white boots with orange soles and thin white headband with two short antennae ending in orange balls, proportions and drawing style. NO helmet, NO visor, NO gloves, NO flag. A run cycle. Exactly four drawings of the SAME character in one horizontal row, all the same size, facing right: the legs must look clearly different from one drawing to the next: 1. long stride, legs wide apart, front boot touching the ground far ahead; 2. standing on one straight leg, the other knee bent with its boot raised high behind; 3. long stride in the air, both boots off the ground; 4. knees close together and bent, one knee coming forward. The arms swing opposite to the legs. Plain flat solid pure green background (#00FF00), generous empty space between drawings, no scenery, no text, no watermark.
```

## Astronauta 3. Salto (`astronauta-salto`)

Adjunta `astronauta-1x1.png`. Formato cuadrado. Un solo dibujo.

```text
Pixel art sprite sheet with thick dark-plum outlines (#2f1d33), flat colors, two or three shading tones, crisp hard pixel edges. Use the cartoon character from the attached image and keep the same face, hair, red apple hair clip, white spacesuit jumpsuit with short sleeves and orange side stripes, round white collar ring, small white backpack with an orange panel, chunky white boots with orange soles and thin white headband with two short antennae ending in orange balls, proportions and drawing style. NO helmet, NO visor, NO gloves, NO flag. Only one drawing, large and centered, facing right: a happy jump in mid-air, both fists raised high beside the head, one knee forward and the other leg kicked back, joyful open mouth, hair flying. Plain flat solid pure green background (#00FF00), generous empty space between drawings, no scenery, no text, no watermark.
```

## Astronauta 4. Con el poder de gata (`astronauta-gata`)

Adjunta `astronauta-16x9.png`. Formato horizontal 16:9. Cuatro dibujos en una fila.

```text
Pixel art sprite sheet with thick dark-plum outlines (#2f1d33), flat colors, two or three shading tones, crisp hard pixel edges. Use the cartoon character from the attached image and keep the same face, hair, red apple hair clip, white spacesuit jumpsuit with short sleeves and orange side stripes, round white collar ring, small white backpack with an orange panel, chunky white boots with orange soles and thin white headband with two short antennae ending in orange balls, proportions and drawing style. NO helmet, NO visor, NO gloves, NO flag. In every drawing the character also wears two pointed orange (#FF8A2B) cat ears with cream insides (#FFE3C2) on top of the head INSTEAD of the two antennae (the white headband stays, without antennae), and a long curled orange (#FF8A2B) cat tail with a white tip. Exactly four drawings of the SAME character in one horizontal row, all the same size, facing right: 1. standing still, hugging a big lilac ball of yarn (#B57BE0) with both arms; 2. running, tail streaming behind; 3. jumping with both fists raised and a joyful open mouth; 4. legs apart in a lunge, both arms stretched forward with open hands, a small lilac ball of yarn flying just in front of them. Plain flat solid pure green background (#00FF00), generous empty space between drawings, no scenery, no text, no watermark.
```

## Astronauta 5. Nadando (`astronauta-nadar`)

Adjunta `astronauta-1x1.png`. Formato cuadrado. Dos filas de dos.

```text
Pixel art sprite sheet with thick dark-plum outlines (#2f1d33), flat colors, two or three shading tones, crisp hard pixel edges. Use the cartoon character from the attached image and keep the same face, hair, red apple hair clip, white spacesuit jumpsuit with short sleeves and orange side stripes, round white collar ring, small white backpack with an orange panel, chunky white boots with orange soles and thin white headband with two short antennae ending in orange balls, proportions and drawing style. NO helmet, NO visor, NO gloves, NO flag. Four drawings in two rows of two, all the same size. In each one the character is floating horizontally, seen from the side, head to the right and boots to the left, as if gliding forward, cheerful open smile, hair flowing back. Top row: 1. both arms stretched forward; 2. one arm stretched forward, the other bent back beside the body. Bottom row: 3 and 4 repeat the two top poses, adding two pointed orange (#FF8A2B) cat ears with cream insides (#FFE3C2) on top of the head INSTEAD of the two antennae (the white headband stays, without antennae), and a long curled orange (#FF8A2B) cat tail with a white tip. Plain flat solid pure green background (#00FF00), generous empty space between drawings, no scenery, no text, no watermark.
```

## Astronauta 6. Gestos del duelo (`astronauta-gestos`)

Adjunta `astronauta-16x9.png`. Formato horizontal 16:9. Cuatro dibujos en una fila.

```text
Pixel art sprite sheet with thick dark-plum outlines (#2f1d33), flat colors, two or three shading tones, crisp hard pixel edges. Use the cartoon character from the attached image and keep the same face, hair, red apple hair clip, white spacesuit jumpsuit with short sleeves and orange side stripes, round white collar ring, small white backpack with an orange panel, chunky white boots with orange soles and thin white headband with two short antennae ending in orange balls, proportions and drawing style. NO helmet, NO visor, NO gloves, NO flag. Exactly four drawings of the SAME character in one horizontal row, all the same size, facing right: playing rock, paper, scissors, three-quarter view, the playing hand always on the RIGHT side of the drawing, big and very clear: 1. feet apart, a closed fist held out to the right, confident smile; 2. same stance, an open hand with five fingers spread held out to the right, happy open mouth; 3. same stance, two fingers in a V held out to the right, one eye winking; 4. victory: jumping with both fists raised, eyes closed laughing, two small yellow stars beside the head. Plain flat solid pure green background (#00FF00), generous empty space between drawings, no scenery, no text, no watermark.
```

## Astronauta 7. En la casa: andar, agacharse, saludar y patada (`astronauta-andar`)

Adjunta `astronauta-16x9.png`. Formato horizontal 16:9. Dos filas de cuatro.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. The character in the attached image. Keep her EXACTLY the same in every drawing: same face, big brown eyes, rosy cheeks, loose wavy brown hair, small red apple hair clip with a green leaf, same skin tone, head-to-body proportions and drawing style. Same outfit: white spacesuit jumpsuit with orange stripes, round collar ring, small white backpack, white boots with orange soles and white headband with two short antennae ending in orange balls; no helmet. A sprite sheet with exactly eight drawings in two rows of four, same size, feet on the same line in each row. Top row, a slow gentle walk, side three-quarter view facing right: 1. left foot forward; 2. feet passing, standing tall; 3. right foot forward; 4. feet passing, other knee slightly bent. Bottom row: 5. crouching down, one hand reaching forward gently as if petting a small animal; 6. waving hello with one raised hand; 7. a happy jump with both fists raised; 8. a gentle little kick forward with one foot. No ball, no animal. Plain flat solid pure green background (#00FF00) behind and between all items, generous empty space between items, no floor, no cast shadow, no bright green on the character. No text, no letters, no numbers, no labels, no watermark.
```

## Astronauta 8. En la casa: sentada, leyendo y regando (`astronauta-cosas`)

Adjunta `astronauta-16x9.png`. Formato horizontal 16:9. Cuatro dibujos en una fila.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. The character in the attached image. Keep her EXACTLY the same in every drawing: same face, big brown eyes, rosy cheeks, loose wavy brown hair, small red apple hair clip with a green leaf, same skin tone, head-to-body proportions and drawing style. Same outfit: white spacesuit jumpsuit with orange stripes, round collar ring, small white backpack, white boots with orange soles and white headband with two short antennae ending in orange balls; no helmet. A sprite sheet with exactly four drawings in one row, same scale, facing right: 1. sitting on the ground with legs folded to one side, smiling; 2. sitting holding a big open picture book facing the viewer; 3. the same, turning a page; 4. standing, tilting a small blue watering can held with both hands. No plants. Plain flat solid pure green background (#00FF00) behind and between all items, generous empty space between items, no floor, no cast shadow, no bright green on the character. No text, no letters, no numbers, no labels, no watermark.
```

---

# Bombera

## Bombera 1. Quieta (`bombera-quieta`)

Adjunta `noa-quieta.png`. Formato vertical 3:4. Un solo dibujo.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat colors with at most two or three shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients. Redraw the little girl in the attached image wearing a new outfit. Keep her EXACTLY the same: same face, big brown eyes, rosy cheeks, loose wavy brown hair, the small red apple hair clip with a green leaf on the same side, same skin tone, same head-to-body proportions, same size, same standing pose, same three-quarter view facing right, same drawing style and outline thickness. Change only her clothes. New outfit: a friendly child firefighter outfit: a bright YELLOW short firefighter coat with short sleeves, two wide pale reflective bands (one around the waist, one around the hem) and big dark buckles, navy-blue trousers, chunky black boots with a yellow rim, and a rounded RED firefighter helmet with a short brim and a plain golden shield shape on the front, pushed far back on her head so that her fringe, her face and the apple clip stay fully visible. Bare forearms and hands. Colors: yellow #F6C433 with shadow #BF8A1B; pale bands #F4F1DC; navy #2C3A66 with shadow #1B2444; red #D63A34 with shadow #8E1F2C. NO axe, NO hose, NO fire, NO smoke, NO oxygen mask, NO letters or numbers on the helmet. Only one drawing, the whole body, large and centered. Plain flat solid pure green background (#00FF00), no floor, no cast shadow, no bright green on the character, no text, no letters, no numbers, no watermark.
```

**Para darla por buena:** es Noa, el casco no tapa la manzana ni el flequillo, el amarillo es vivo (no el arena de la exploradora) y no hay hacha, manguera ni fuego.

## Bombera 2. Corriendo (`bombera-correr`)

Adjunta `bombera-16x9.png`. Formato horizontal 16:9. Cuatro dibujos en una fila.

```text
Pixel art sprite sheet with thick dark-plum outlines (#2f1d33), flat colors, two or three shading tones, crisp hard pixel edges. Use the cartoon character from the attached image and keep the same face, hair, red apple hair clip, red rounded helmet with a plain golden shield pushed far back on the head, short yellow coat with short sleeves and pale reflective bands, navy-blue trousers and chunky black boots with a yellow rim, proportions and drawing style. NO axe, NO hose, NO fire, NO smoke, NO letters on the helmet. A run cycle. Exactly four drawings of the SAME character in one horizontal row, all the same size, facing right: the legs must look clearly different from one drawing to the next: 1. long stride, legs wide apart, front boot touching the ground far ahead; 2. standing on one straight leg, the other knee bent with its boot raised high behind; 3. long stride in the air, both boots off the ground; 4. knees close together and bent, one knee coming forward. The arms swing opposite to the legs. Plain flat solid pure green background (#00FF00), generous empty space between drawings, no scenery, no text, no watermark.
```

## Bombera 3. Salto (`bombera-salto`)

Adjunta `bombera-1x1.png`. Formato cuadrado. Un solo dibujo.

```text
Pixel art sprite sheet with thick dark-plum outlines (#2f1d33), flat colors, two or three shading tones, crisp hard pixel edges. Use the cartoon character from the attached image and keep the same face, hair, red apple hair clip, red rounded helmet with a plain golden shield pushed far back on the head, short yellow coat with short sleeves and pale reflective bands, navy-blue trousers and chunky black boots with a yellow rim, proportions and drawing style. NO axe, NO hose, NO fire, NO smoke, NO letters on the helmet. Only one drawing, large and centered, facing right: a happy jump in mid-air, both fists raised high beside the head, one knee forward and the other leg kicked back, joyful open mouth, hair flying. Plain flat solid pure green background (#00FF00), generous empty space between drawings, no scenery, no text, no watermark.
```

## Bombera 4. Con el poder de gata (`bombera-gata`)

Adjunta `bombera-16x9.png`. Formato horizontal 16:9. Cuatro dibujos en una fila.

```text
Pixel art sprite sheet with thick dark-plum outlines (#2f1d33), flat colors, two or three shading tones, crisp hard pixel edges. Use the cartoon character from the attached image and keep the same face, hair, red apple hair clip, red rounded helmet with a plain golden shield pushed far back on the head, short yellow coat with short sleeves and pale reflective bands, navy-blue trousers and chunky black boots with a yellow rim, proportions and drawing style. NO axe, NO hose, NO fire, NO smoke, NO letters on the helmet. In every drawing the character also wears two pointed yellow (#F6C433) cat ears with cream insides (#FFF3C4), poking up beside the helmet, and a long curled yellow (#F6C433) cat tail with a cream tip. Exactly four drawings of the SAME character in one horizontal row, all the same size, facing right: 1. standing still, hugging a big lilac ball of yarn (#B57BE0) with both arms; 2. running, tail streaming behind; 3. jumping with both fists raised and a joyful open mouth; 4. legs apart in a lunge, both arms stretched forward with open hands, a small lilac ball of yarn flying just in front of them. Plain flat solid pure green background (#00FF00), generous empty space between drawings, no scenery, no text, no watermark.
```

## Bombera 5. Nadando (`bombera-nadar`)

Adjunta `bombera-1x1.png`. Formato cuadrado. Dos filas de dos.

```text
Pixel art sprite sheet with thick dark-plum outlines (#2f1d33), flat colors, two or three shading tones, crisp hard pixel edges. Use the cartoon character from the attached image and keep the same face, hair, red apple hair clip, red rounded helmet with a plain golden shield pushed far back on the head, short yellow coat with short sleeves and pale reflective bands, navy-blue trousers and chunky black boots with a yellow rim, proportions and drawing style. NO axe, NO hose, NO fire, NO smoke, NO letters on the helmet. Four drawings in two rows of two, all the same size. In each one the character is floating horizontally, seen from the side, head to the right and boots to the left, as if gliding forward, cheerful open smile, hair flowing back. Top row: 1. both arms stretched forward; 2. one arm stretched forward, the other bent back beside the body. Bottom row: 3 and 4 repeat the two top poses, adding two pointed yellow (#F6C433) cat ears with cream insides (#FFF3C4), poking up beside the helmet, and a long curled yellow (#F6C433) cat tail with a cream tip. Plain flat solid pure green background (#00FF00), generous empty space between drawings, no scenery, no text, no watermark.
```

## Bombera 6. Gestos del duelo (`bombera-gestos`)

Adjunta `bombera-16x9.png`. Formato horizontal 16:9. Cuatro dibujos en una fila.

```text
Pixel art sprite sheet with thick dark-plum outlines (#2f1d33), flat colors, two or three shading tones, crisp hard pixel edges. Use the cartoon character from the attached image and keep the same face, hair, red apple hair clip, red rounded helmet with a plain golden shield pushed far back on the head, short yellow coat with short sleeves and pale reflective bands, navy-blue trousers and chunky black boots with a yellow rim, proportions and drawing style. NO axe, NO hose, NO fire, NO smoke, NO letters on the helmet. Exactly four drawings of the SAME character in one horizontal row, all the same size, facing right: playing rock, paper, scissors, three-quarter view, the playing hand always on the RIGHT side of the drawing, big and very clear: 1. feet apart, a closed fist held out to the right, confident smile; 2. same stance, an open hand with five fingers spread held out to the right, happy open mouth; 3. same stance, two fingers in a V held out to the right, one eye winking; 4. victory: jumping with both fists raised, eyes closed laughing, two small yellow stars beside the head. Plain flat solid pure green background (#00FF00), generous empty space between drawings, no scenery, no text, no watermark.
```

## Bombera 7. En la casa: andar, agacharse, saludar y patada (`bombera-andar`)

Adjunta `bombera-16x9.png`. Formato horizontal 16:9. Dos filas de cuatro.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. The character in the attached image. Keep her EXACTLY the same in every drawing: same face, big brown eyes, rosy cheeks, loose wavy brown hair, small red apple hair clip with a green leaf, same skin tone, head-to-body proportions and drawing style. Same outfit: red rounded helmet pushed far back, short yellow coat with pale reflective bands, navy-blue trousers and chunky black boots; no axe and no hose. A sprite sheet with exactly eight drawings in two rows of four, same size, feet on the same line in each row. Top row, a slow gentle walk, side three-quarter view facing right: 1. left foot forward; 2. feet passing, standing tall; 3. right foot forward; 4. feet passing, other knee slightly bent. Bottom row: 5. crouching down, one hand reaching forward gently as if petting a small animal; 6. waving hello with one raised hand; 7. a happy jump with both fists raised; 8. a gentle little kick forward with one foot. No ball, no animal. Plain flat solid pure green background (#00FF00) behind and between all items, generous empty space between items, no floor, no cast shadow, no bright green on the character. No text, no letters, no numbers, no labels, no watermark.
```

## Bombera 8. En la casa: sentada, leyendo y regando (`bombera-cosas`)

Adjunta `bombera-16x9.png`. Formato horizontal 16:9. Cuatro dibujos en una fila.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. The character in the attached image. Keep her EXACTLY the same in every drawing: same face, big brown eyes, rosy cheeks, loose wavy brown hair, small red apple hair clip with a green leaf, same skin tone, head-to-body proportions and drawing style. Same outfit: red rounded helmet pushed far back, short yellow coat with pale reflective bands, navy-blue trousers and chunky black boots; no axe and no hose. A sprite sheet with exactly four drawings in one row, same scale, facing right: 1. sitting on the ground with legs folded to one side, smiling; 2. sitting holding a big open picture book facing the viewer; 3. the same, turning a page; 4. standing, tilting a small blue watering can held with both hands. No plants. Plain flat solid pure green background (#00FF00) behind and between all items, generous empty space between items, no floor, no cast shadow, no bright green on the character. No text, no letters, no numbers, no labels, no watermark.
```

---

# Maga

## Maga 1. Quieta (`maga-quieta`)

Adjunta `noa-quieta-magenta.png`. Formato vertical 3:4. Un solo dibujo.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat colors with at most two or three shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients. Redraw the little girl in the attached image wearing a new outfit. Keep her EXACTLY the same: same face, big brown eyes, rosy cheeks, loose wavy brown hair, the small red apple hair clip with a green leaf on the same side, same skin tone, same head-to-body proportions, same size, same standing pose, same three-quarter view facing right, same drawing style and outline thickness. Change only her clothes. New outfit: a friendly child wizard outfit: a short EMERALD-GREEN tunic dress with short loose sleeves and a few small golden five-pointed stars, a golden belt with a round buckle, emerald leggings, small brown ankle boots with a golden edge, and a soft pointed emerald wizard hat with a golden band, its tip bent, pushed far back on her head so that her fringe, her face and the apple clip stay fully visible. Bare forearms and hands. Colors: emerald #1F9468 with shadow #126247 and light #4FBF90; gold #FFD45F with shadow #C4912A; brown #8A5A34. NO wand, NO staff, NO cape, NO potion, NO book, NO broom, NO purple on the clothes. Only one drawing, the whole body, large and centered. Plain flat solid magenta background (#FF00FF), no floor, no cast shadow, no magenta or hot pink on the character, no text, no letters, no numbers, no watermark.
```

**Para darla por buena:** es Noa, el gorro no tapa la manzana ni el flequillo, el verde es oscuro y no lleva varita ni capa.

## Maga 2. Corriendo (`maga-correr`)

Adjunta `maga-16x9.png`. Formato horizontal 16:9. Cuatro dibujos en una fila.

```text
Pixel art sprite sheet with thick dark-plum outlines (#2f1d33), flat colors, two or three shading tones, crisp hard pixel edges. Use the cartoon character from the attached image and keep the same face, hair, red apple hair clip, pointed emerald-green hat with a golden band and a bent tip pushed far back on the head, short emerald-green tunic with short loose sleeves and small golden stars, golden belt, emerald leggings and brown ankle boots with a golden edge, proportions and drawing style. NO wand, NO staff, NO cape. A run cycle. Exactly four drawings of the SAME character in one horizontal row, all the same size, facing right: the legs must look clearly different from one drawing to the next: 1. long stride, legs wide apart, front boot touching the ground far ahead; 2. standing on one straight leg, the other knee bent with its boot raised high behind; 3. long stride in the air, both boots off the ground; 4. knees close together and bent, one knee coming forward. The arms swing opposite to the legs. Plain flat solid magenta background (#FF00FF), generous empty space between drawings, no scenery, no text, no watermark.
```

## Maga 3. Salto (`maga-salto`)

Adjunta `maga-1x1.png`. Formato cuadrado. Un solo dibujo.

```text
Pixel art sprite sheet with thick dark-plum outlines (#2f1d33), flat colors, two or three shading tones, crisp hard pixel edges. Use the cartoon character from the attached image and keep the same face, hair, red apple hair clip, pointed emerald-green hat with a golden band and a bent tip pushed far back on the head, short emerald-green tunic with short loose sleeves and small golden stars, golden belt, emerald leggings and brown ankle boots with a golden edge, proportions and drawing style. NO wand, NO staff, NO cape. Only one drawing, large and centered, facing right: a happy jump in mid-air, both fists raised high beside the head, one knee forward and the other leg kicked back, joyful open mouth, hair flying. Plain flat solid magenta background (#FF00FF), generous empty space between drawings, no scenery, no text, no watermark.
```

## Maga 4. Con el poder de gata (`maga-gata`)

Adjunta `maga-16x9.png`. Formato horizontal 16:9. Cuatro dibujos en una fila.

```text
Pixel art sprite sheet with thick dark-plum outlines (#2f1d33), flat colors, two or three shading tones, crisp hard pixel edges. Use the cartoon character from the attached image and keep the same face, hair, red apple hair clip, pointed emerald-green hat with a golden band and a bent tip pushed far back on the head, short emerald-green tunic with short loose sleeves and small golden stars, golden belt, emerald leggings and brown ankle boots with a golden edge, proportions and drawing style. NO wand, NO staff, NO cape. In every drawing the character also wears two pointed emerald-green (#1F9468) cat ears with pale mint insides (#C9F2DC), poking up beside the hat, and a long curled emerald-green (#1F9468) cat tail with a pale mint tip. Exactly four drawings of the SAME character in one horizontal row, all the same size, facing right: 1. standing still, hugging a big lilac ball of yarn (#B57BE0) with both arms; 2. running, tail streaming behind; 3. jumping with both fists raised and a joyful open mouth; 4. legs apart in a lunge, both arms stretched forward with open hands, a small lilac ball of yarn flying just in front of them. Plain flat solid magenta background (#FF00FF), generous empty space between drawings, no scenery, no text, no watermark.
```

## Maga 5. Nadando (`maga-nadar`)

Adjunta `maga-1x1.png`. Formato cuadrado. Dos filas de dos.

```text
Pixel art sprite sheet with thick dark-plum outlines (#2f1d33), flat colors, two or three shading tones, crisp hard pixel edges. Use the cartoon character from the attached image and keep the same face, hair, red apple hair clip, pointed emerald-green hat with a golden band and a bent tip pushed far back on the head, short emerald-green tunic with short loose sleeves and small golden stars, golden belt, emerald leggings and brown ankle boots with a golden edge, proportions and drawing style. NO wand, NO staff, NO cape. Four drawings in two rows of two, all the same size. In each one the character is floating horizontally, seen from the side, head to the right and boots to the left, as if gliding forward, cheerful open smile, hair flowing back. Top row: 1. both arms stretched forward; 2. one arm stretched forward, the other bent back beside the body. Bottom row: 3 and 4 repeat the two top poses, adding two pointed emerald-green (#1F9468) cat ears with pale mint insides (#C9F2DC), poking up beside the hat, and a long curled emerald-green (#1F9468) cat tail with a pale mint tip. Plain flat solid magenta background (#FF00FF), generous empty space between drawings, no scenery, no text, no watermark.
```

## Maga 6. Gestos del duelo (`maga-gestos`)

Adjunta `maga-16x9.png`. Formato horizontal 16:9. Cuatro dibujos en una fila.

```text
Pixel art sprite sheet with thick dark-plum outlines (#2f1d33), flat colors, two or three shading tones, crisp hard pixel edges. Use the cartoon character from the attached image and keep the same face, hair, red apple hair clip, pointed emerald-green hat with a golden band and a bent tip pushed far back on the head, short emerald-green tunic with short loose sleeves and small golden stars, golden belt, emerald leggings and brown ankle boots with a golden edge, proportions and drawing style. NO wand, NO staff, NO cape. Exactly four drawings of the SAME character in one horizontal row, all the same size, facing right: playing rock, paper, scissors, three-quarter view, the playing hand always on the RIGHT side of the drawing, big and very clear: 1. feet apart, a closed fist held out to the right, confident smile; 2. same stance, an open hand with five fingers spread held out to the right, happy open mouth; 3. same stance, two fingers in a V held out to the right, one eye winking; 4. victory: jumping with both fists raised, eyes closed laughing, two small yellow stars beside the head. Plain flat solid magenta background (#FF00FF), generous empty space between drawings, no scenery, no text, no watermark.
```

## Maga 7. En la casa: andar, agacharse, saludar y patada (`maga-andar`)

Adjunta `maga-16x9.png`. Formato horizontal 16:9. Dos filas de cuatro.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. The character in the attached image. Keep her EXACTLY the same in every drawing: same face, big brown eyes, rosy cheeks, loose wavy brown hair, small red apple hair clip with a green leaf, same skin tone, head-to-body proportions and drawing style. Same outfit: pointed emerald-green hat with a golden band pushed far back, short emerald-green tunic with small golden stars, golden belt, emerald leggings and brown ankle boots; no wand. A sprite sheet with exactly eight drawings in two rows of four, same size, feet on the same line in each row. Top row, a slow gentle walk, side three-quarter view facing right: 1. left foot forward; 2. feet passing, standing tall; 3. right foot forward; 4. feet passing, other knee slightly bent. Bottom row: 5. crouching down, one hand reaching forward gently as if petting a small animal; 6. waving hello with one raised hand; 7. a happy jump with both fists raised; 8. a gentle little kick forward with one foot. No ball, no animal. Plain flat solid magenta background (#FF00FF) behind and between all items, generous empty space between items, no floor, no cast shadow, no magenta or hot pink on the character. No text, no letters, no numbers, no labels, no watermark.
```

## Maga 8. En la casa: sentada, leyendo y regando (`maga-cosas`)

Adjunta `maga-16x9.png`. Formato horizontal 16:9. Cuatro dibujos en una fila.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. The character in the attached image. Keep her EXACTLY the same in every drawing: same face, big brown eyes, rosy cheeks, loose wavy brown hair, small red apple hair clip with a green leaf, same skin tone, head-to-body proportions and drawing style. Same outfit: pointed emerald-green hat with a golden band pushed far back, short emerald-green tunic with small golden stars, golden belt, emerald leggings and brown ankle boots; no wand. A sprite sheet with exactly four drawings in one row, same scale, facing right: 1. sitting on the ground with legs folded to one side, smiling; 2. sitting holding a big open picture book facing the viewer; 3. the same, turning a page; 4. standing, tilting a small blue watering can held with both hands. No plants. Plain flat solid magenta background (#FF00FF) behind and between all items, generous empty space between items, no floor, no cast shadow, no magenta or hot pink on the character. No text, no letters, no numbers, no labels, no watermark.
```
