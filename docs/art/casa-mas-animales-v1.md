# La casa: los animales nuevos y Noa

Dossier del arte de la ampliación de la casa. Ticket: [Prompts del arte de los animales nuevos y Noa](https://github.com/Mocheto/super-noa/issues/602), del mapa [Más animales y Noa dentro de la casa de los gatitos](https://github.com/Mocheto/super-noa/issues/583). Lo que hace cada cosa está en [`docs/casa/mas-animales.md`](../casa/mas-animales.md) y [`docs/casa/noa.md`](../casa/noa.md).

## Estado

- **Recortadas y montadas** (13-12-2026); el juego usa ya las de Noa (alcoba, cama y trajes); las de los animales, todavía no. Las originales están en `../super-noa-arte-original/casa-mas-animales-v1/` y las monta `prototypes/tools/casa-mas-animales-recorte.py`.
- No hay que generar: el tarrito de miel y la Reina Melisa (ya existen), los pañuelos, la lluvia, la nieve, las luciérnagas, las zetas y las estelas (van por código).

## Medidas

Todo en `public/assets/`, en WebP. Las celdas van en una fila, numeradas desde 0; los dibujos se apoyan cerca del borde de abajo.

### Fondos (`worlds/`)

| Archivo | Tamaño | Notas |
|---|---|---|
| `casa-bosque-claro-v2` | 1680 × 540 | El claro sin guaridas ni caminos a los lados, con el estanque de la `v1` en x 1280–1680. Huecos de ciervos y osos (54 × 54, apoyados en y = 376) centrados en x = 315 y 940. La `v1` sigue en el juego hasta construir las pantallas. |
| `casa-bosque-{lobitos,zorritos,ciervos,osos}-v1` | 1280 × 540 | Una pantalla cada uno. El de los osos lleva el panal pintado. |
| `casa-alcoba-v1` | 360 × 540 | Se pega a la derecha de la habitación: la pared y el suelo son los de `casa-habitacion-vacia-v3`, con la ventana, la lamparita y la estantería de la lámina. |

### Animales (`sprites/`, miran a la izquierda)

Diez celdas, en el orden de los lobitos: 0 sentado, 1–4 andar (el 4 repite el 2), 5 dormir, 6 comer, 7 jugar, 8 truco, 9 feliz. En los ciervos, 7 y 8 son el salto; en los osos, 7 es el abrazo y 8 el baile.

| Archivo | Celda | Sentado |
|---|---|---|
| `casa-bosque-castana-v1` | 200 × 192 | 165 px |
| `casa-bosque-trebol-v1` | 160 × 144 | 112 px |
| `casa-bosque-mora-v1` | 224 × 192 | 170 px |
| `casa-bosque-turron-v1` | 160 × 144 | 112 px |

### Juguetes, águila, tortugas, hiedra y cama (`sprites/`)

| Archivo | Tamaño o celda | Celdas |
|---|---|---|
| `casa-bosque-aguila-v1` | 192 × 136 | 0 alas rectas, 1 arriba, 2 abajo, 3 rizo, 4 posada (con su palo), 5 pluma |
| `casa-bosque-tortugas-v1` | 112 × 80 | orilla: 0 al sol, 1 andando, 2 escondida, 3 asomando; agua: 4 nadando, 5 buceando, 6 escondida. Con el borde derecho fijo (menos la 5, centrada) |
| `casa-bosque-aro-v1` | 182 × 220 | — |
| `casa-bosque-tronco-v1` | 220 × 74 | — |
| `casa-bosque-panal-v1` | 74 × 96 | — |
| `casa-bosque-abeja-v1` | 48 × 48 | 0 alas arriba, 1 alas abajo (miran a la izquierda) |
| `casa-bosque-hiedra-v1` | 128 × 200 | 0–1 cortinas altas (flechas), 2–3 en arco (huecos) |
| `casa-cama-noa-v1` | 248 × 136 | 0 hecha, 1 sin la manta |

### Noa (`sprites/casa-noa-<traje>-v1`, mira a la derecha)

Celdas de 208 × 224, con los pies a 6 px del borde de abajo y de pie a 190 px. Trajes `peto`, `exploradora`, `pirata`, `caballera` y `pijama`. La cabeza va centrada en las celdas 0–8.

0 quieta, 1–4 andar, 5 agachada, 6 saluda, 7 salta, 8 patada, 9 sentada, 10 lee, 11 pasa la página, 12 riega y, solo en el pijama, 13 dormida.

La quieta de los trajes es la de las referencias (el dibujo de la campaña). En la celda del salto no queda hueco bajo los pies: la altura la pone el juego.

## Cómo trabajar

1. Copia el prompt entero; ya lleva el estilo dentro.
2. Adjunta **solo** la imagen indicada (están en `docs/art/casa-mas-animales-refs/`). El generador copia su disposición.
3. Las láminas de sprites van sobre verde `#00FF00` o magenta `#FF00FF`. Los fondos van completos.
4. Si algo no sale bien tras tres intentos, cambia de modelo antes de insistir.
5. Guarda las originales fuera del repositorio, en `../super-noa-arte-original/casa-mas-animales-v1/`, con los nombres que se indican. Los recortes y el montaje son parte de construir.

## Ciervos y osos

Cada animal, dos láminas. Haz primero la de Castaña y la de Mora y da por buenas las dos antes de pedir las crías. En la segunda lámina de cada uno, si tu generador deja dos adjuntos, añade la primera ya generada; si solo deja uno, adjunta la primera ya generada.

### 1. Castaña, la cierva: sentarse y andar

- **Adjuntar:** [`ciervo-1.png`](casa-mas-animales-refs/ciervo-1.png) (solo esta imagen).
- **Formato:** horizontal 16:9.
- **Original:** guárdala como `ciervo-1.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. Use the attached image ONLY as a layout and pose guide: keep every item in the same position, at the same size, in the same pose and facing the same way, but redraw each one properly and in full detail, replacing the crude placeholder shapes. A sprite sheet with exactly four drawings of the SAME character in one row, all facing left and all at the same pixel scale: a friendly mother deer with a big round head, long ears with pink insides, big shiny eyes, long but sturdy legs and a tiny tail; warm chestnut-brown fur with a cream muzzle, belly and tail, three small cream spots on the back, no antlers. The same friendly style as the kittens of a children's pet game. 1. sitting and looking forward; 2. walking, first step; 3. walking, legs passing; 4. walking, second step. The character must be identical in colors, markings and proportions in all the drawings. Plain flat solid pure green background (#00FF00) behind and between all items, generous empty space between items, no floor, no cast shadow, no bright green anywhere in the items. No text, no letters, no numbers, no labels, no watermark.
```

### 2. Castaña, la cierva: dormir, comer y lo suyo

- **Adjuntar:** [`ciervo-2.png`](casa-mas-animales-refs/ciervo-2.png) (solo esta imagen).
- **Formato:** horizontal 16:9.
- **Original:** guárdala como `ciervo-2.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. Use the attached image ONLY as a layout and pose guide: keep every item in the same position, at the same size, in the same pose and facing the same way, but redraw each one properly and in full detail, replacing the crude placeholder shapes. A sprite sheet with exactly four drawings of the SAME character, three in the top row and the rest in the bottom row, all facing left and all at the same pixel scale: a friendly mother deer with a big round head, long ears with pink insides, big shiny eyes, long but sturdy legs and a tiny tail; warm chestnut-brown fur with a cream muzzle, belly and tail, three small cream spots on the back, no antlers. 1. curled up asleep with closed eyes and head resting; 2. head lowered to the ground, eating; 3. a high joyful leap, front legs tucked and back legs stretched behind, all four hooves off the ground; 4. very happy, standing, eyes closed in a smile, tail up. No letters Z, no food. The character must be identical in colors, markings and proportions in all the drawings. Plain flat solid pure green background (#00FF00) behind and between all items, generous empty space between items, no floor, no cast shadow, no bright green anywhere in the items. No text, no letters, no numbers, no labels, no watermark.
```

### 3. Trébol, el cervatillo: sentarse y andar

- **Adjuntar:** [`cervatillo-1.png`](casa-mas-animales-refs/cervatillo-1.png) (solo esta imagen).
- **Formato:** horizontal 16:9.
- **Original:** guárdala como `cervatillo-1.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. Use the attached image ONLY as a layout and pose guide: keep every item in the same position, at the same size, in the same pose and facing the same way, but redraw each one properly and in full detail, replacing the crude placeholder shapes. A sprite sheet with exactly four drawings of the SAME character in one row, all facing left and all at the same pixel scale: a tiny baby deer fawn with a very big round head, big ears with pink insides, huge shiny eyes, short legs and a tiny tail; light honey-brown fur with a cream muzzle and belly and many small cream spots on the back, no antlers, and a tiny green clover tucked behind one ear. The same friendly style as the kittens of a children's pet game. 1. sitting and looking forward; 2. walking, first step; 3. walking, legs passing; 4. walking, second step. The character must be identical in colors, markings and proportions in all the drawings. Plain flat solid pure green background (#00FF00) behind and between all items, generous empty space between items, no floor, no cast shadow, no bright green anywhere in the items. No text, no letters, no numbers, no labels, no watermark.
```

### 4. Trébol, el cervatillo: dormir, comer y lo suyo

- **Adjuntar:** [`cervatillo-2.png`](casa-mas-animales-refs/cervatillo-2.png) (solo esta imagen).
- **Formato:** horizontal 16:9.
- **Original:** guárdala como `cervatillo-2.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. Use the attached image ONLY as a layout and pose guide: keep every item in the same position, at the same size, in the same pose and facing the same way, but redraw each one properly and in full detail, replacing the crude placeholder shapes. A sprite sheet with exactly four drawings of the SAME character, three in the top row and the rest in the bottom row, all facing left and all at the same pixel scale: a tiny baby deer fawn with a very big round head, big ears with pink insides, huge shiny eyes, short legs and a tiny tail; light honey-brown fur with a cream muzzle and belly and many small cream spots on the back, no antlers, and a tiny green clover tucked behind one ear. 1. curled up asleep with closed eyes and head resting; 2. head lowered to the ground, eating; 3. a high joyful leap, front legs tucked and back legs stretched behind, all four hooves off the ground; 4. very happy, standing, eyes closed in a smile, tail up. No letters Z, no food. The character must be identical in colors, markings and proportions in all the drawings. Plain flat solid pure green background (#00FF00) behind and between all items, generous empty space between items, no floor, no cast shadow, no bright green anywhere in the items. No text, no letters, no numbers, no labels, no watermark.
```

### 5. Mora, la osa: sentarse y andar

- **Adjuntar:** [`osa-1.png`](casa-mas-animales-refs/osa-1.png) (solo esta imagen).
- **Formato:** horizontal 16:9.
- **Original:** guárdala como `osa-1.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. Use the attached image ONLY as a layout and pose guide: keep every item in the same position, at the same size, in the same pose and facing the same way, but redraw each one properly and in full detail, replacing the crude placeholder shapes. A sprite sheet with exactly four drawings of the SAME character in one row, all facing left and all at the same pixel scale: a friendly big mother bear with a very round body, a big round head, small round ears, short chunky legs and a tiny tail; dark warm brown fur with a light tan muzzle and chest, big shiny eyes and a soft gentle smile. The same friendly style as the kittens of a children's pet game. 1. sitting and looking forward; 2. walking, first step; 3. walking, legs passing; 4. walking, second step. The character must be identical in colors, markings and proportions in all the drawings. Plain flat solid pure green background (#00FF00) behind and between all items, generous empty space between items, no floor, no cast shadow, no bright green anywhere in the items. No text, no letters, no numbers, no labels, no watermark.
```

### 6. Mora, la osa: dormir, comer y lo suyo

- **Adjuntar:** [`osa-2.png`](casa-mas-animales-refs/osa-2.png) (solo esta imagen).
- **Formato:** horizontal 16:9.
- **Original:** guárdala como `osa-2.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. Use the attached image ONLY as a layout and pose guide: keep every item in the same position, at the same size, in the same pose and facing the same way, but redraw each one properly and in full detail, replacing the crude placeholder shapes. A sprite sheet with exactly five drawings of the SAME character, three in the top row and the rest in the bottom row, all facing left and all at the same pixel scale: a friendly big mother bear with a very round body, a big round head, small round ears, short chunky legs and a tiny tail; dark warm brown fur with a light tan muzzle and chest, big shiny eyes and a soft gentle smile. 1. curled up asleep with closed eyes; 2. head lowered, eating; 3. standing on the back legs, dancing, both front paws raised high; 4. standing on the back legs with both front paws opened wide to give a hug, facing left; 5. very happy on four legs, eyes closed in a smile. No letters Z, no food, no honey. The character must be identical in colors, markings and proportions in all the drawings. Plain flat solid pure green background (#00FF00) behind and between all items, generous empty space between items, no floor, no cast shadow, no bright green anywhere in the items. No text, no letters, no numbers, no labels, no watermark.
```

### 7. Turrón, el osezno: sentarse y andar

- **Adjuntar:** [`osezno-1.png`](casa-mas-animales-refs/osezno-1.png) (solo esta imagen).
- **Formato:** horizontal 16:9.
- **Original:** guárdala como `osezno-1.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. Use the attached image ONLY as a layout and pose guide: keep every item in the same position, at the same size, in the same pose and facing the same way, but redraw each one properly and in full detail, replacing the crude placeholder shapes. A sprite sheet with exactly four drawings of the SAME character in one row, all facing left and all at the same pixel scale: a tiny baby bear cub with a very big round head, small round ears, huge shiny eyes and very short chunky legs; light caramel fur with a cream muzzle and chest. The same friendly style as the kittens of a children's pet game. 1. sitting and looking forward; 2. walking, first step; 3. walking, legs passing; 4. walking, second step. The character must be identical in colors, markings and proportions in all the drawings. Plain flat solid pure green background (#00FF00) behind and between all items, generous empty space between items, no floor, no cast shadow, no bright green anywhere in the items. No text, no letters, no numbers, no labels, no watermark.
```

### 8. Turrón, el osezno: dormir, comer y lo suyo

- **Adjuntar:** [`osezno-2.png`](casa-mas-animales-refs/osezno-2.png) (solo esta imagen).
- **Formato:** horizontal 16:9.
- **Original:** guárdala como `osezno-2.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. Use the attached image ONLY as a layout and pose guide: keep every item in the same position, at the same size, in the same pose and facing the same way, but redraw each one properly and in full detail, replacing the crude placeholder shapes. A sprite sheet with exactly five drawings of the SAME character, three in the top row and the rest in the bottom row, all facing left and all at the same pixel scale: a tiny baby bear cub with a very big round head, small round ears, huge shiny eyes and very short chunky legs; light caramel fur with a cream muzzle and chest. 1. curled up asleep with closed eyes; 2. head lowered, eating; 3. standing on the back legs, dancing, both front paws raised high; 4. standing on the back legs with both front paws opened wide to give a hug, facing left; 5. very happy on four legs, eyes closed in a smile. No letters Z, no food, no honey. The character must be identical in colors, markings and proportions in all the drawings. Plain flat solid pure green background (#00FF00) behind and between all items, generous empty space between items, no floor, no cast shadow, no bright green anywhere in the items. No text, no letters, no numbers, no labels, no watermark.
```

## Juguetes, águila y tortugas

### 9. El aro de flores, el tronco rodante, el panal y las abejas

- **Adjuntar:** [`juguetes.png`](casa-mas-animales-refs/juguetes.png) (solo esta imagen).
- **Formato:** horizontal 16:9.
- **Original:** guárdala como `juguetes.png`.
- **Ojo:** el tarrito de miel ya existe (`tarro-miel-v1.webp`) y la Reina Melisa es la de «La abeja ninja»: no hace falta dibujarlos.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. Use the attached image ONLY as a layout and pose guide: keep every item in the same position, at the same size, in the same pose and facing the same way, but redraw each one properly and in full detail, replacing the crude placeholder shapes. A sprite sheet of separate items. Top row: 1. an upright hoop of braided green vine covered with little pink, yellow and white flowers, completely hollow in the middle; 2. a smooth thick round wooden log lying horizontally, with tree rings on its right end; 3. a hanging golden beehive made of rounded stacked rings with one round dark entrance hole. Bottom row: 4 and 5. the SAME tiny chubby friendly bee with big eyes, facing left, first with wings up and then with wings down. Nothing touching. Plain flat solid pure magenta background (#FF00FF) behind and between all items, generous empty space between items, no floor, no cast shadow, no magenta or purple-pink anywhere in the items. No text, no letters, no numbers, no labels, no watermark.
```

### 10. El águila

- **Adjuntar:** [`aguila.png`](casa-mas-animales-refs/aguila.png) (solo esta imagen).
- **Formato:** horizontal 16:9.
- **Original:** guárdala como `aguila.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. Use the attached image ONLY as a layout and pose guide: keep every item in the same position, at the same size, in the same pose and facing the same way, but redraw each one properly and in full detail, replacing the crude placeholder shapes. A sprite sheet of the SAME friendly young eagle with a round body, a white head, big kind eyes, a small yellow beak and warm brown wings, never fierce. Top row: flying seen from the front with wings 1. level; 2. raised high; 3. pushed down. Bottom row: 4. rolling joyfully in the air, body tilted sideways with wings open and eyes closed in a smile; 5. perched and resting with folded wings, yellow feet together; 6. a single long brown feather with a white tip, standing almost upright. No tree, no branch. Plain flat solid pure magenta background (#FF00FF) behind and between all items, generous empty space between items, no floor, no cast shadow, no magenta or purple-pink anywhere in the items. No text, no letters, no numbers, no labels, no watermark.
```

### 11. Las dos tortugas

- **Adjuntar:** [`tortugas.png`](casa-mas-animales-refs/tortugas.png) (solo esta imagen).
- **Formato:** horizontal 16:9.
- **Original:** guárdala como `tortugas.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. Use the attached image ONLY as a layout and pose guide: keep every item in the same position, at the same size, in the same pose and facing the same way, but redraw each one properly and in full detail, replacing the crude placeholder shapes. A sprite sheet of two friendly little turtles with round heads and big shiny eyes, all facing left, all at the same scale. Top row, the SAME olive-green turtle with a leaf-green domed shell: 1. stretching its long neck up, eyes closed, sunbathing; 2. walking slowly; 3. completely hidden inside its shell; 4. just peeking out, only eyes and nose showing. Bottom row, the SAME teal turtle with a blue-green domed shell: 5. swimming with all four flippers out; 6. diving, head down, tail up; 7. completely hidden inside its shell. No water, no bubbles. Plain flat solid pure magenta background (#FF00FF) behind and between all items, generous empty space between items, no floor, no cast shadow, no magenta or purple-pink anywhere in the items. No text, no letters, no numbers, no labels, no watermark.
```

### 12. La hiedra de las salidas

- **Adjuntar:** [`hiedra.png`](casa-mas-animales-refs/hiedra.png) (solo esta imagen).
- **Formato:** horizontal 16:9.
- **Original:** guárdala como `hiedra.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. Use the attached image ONLY as a layout and pose guide: keep every item in the same position, at the same size, in the same pose and facing the same way, but redraw each one properly and in full detail, replacing the crude placeholder shapes. Four separate thick curtains of dark and light green ivy leaves on twisting stems, each dense enough to completely hide what is behind it: two tall narrow ones on the left and two wider shorter ones with an arched top on the right. No wood, no door, no flowers. Plain flat solid pure magenta background (#FF00FF) behind and between all items, generous empty space between items, no floor, no cast shadow, no magenta or purple-pink anywhere in the items. No text, no letters, no numbers, no labels, no watermark.
```

## Fondos

Haz primero el claro: fija el estilo de las cuatro pantallas. En las pantallas, si tu generador deja dos adjuntos, añade el claro nuevo como segunda referencia.

### 13. El claro sin guaridas, con las salidas

- **Adjuntar:** [`claro-actual.png`](casa-mas-animales-refs/claro-actual.png) (solo esta imagen).
- **Formato:** horizontal muy ancho (21:9).
- **Original:** guárdala como `claro-centro.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. Edit the attached image. Keep absolutely everything identical (same composition, sky, hills, oak in the same place, pine trees, grass, colors, outlines and pixel size) and change only this: remove the rocky den on the left and the fallen hollow log with its leaf pile on the right, leaving clean grass and hills where they were. Then add four simple exits: at the far left edge a light brown dirt path leading off the picture to the left; at the far right edge a matching dirt path leading off to the right; in the distant tree line, one dark arched opening between the trees at about one third of the width and another at about two thirds, each with a short dirt path coming toward the viewer. The lower part of the ground must stay clear and uncluttered. A complete full-frame background: fill the whole image edge to edge, no border, no frame, no characters and no animals anywhere. No text, no letters, no numbers, no labels, no watermark.
```

### 14. Los lobitos

- **Adjuntar:** [`lobitos.png`](casa-mas-animales-refs/lobitos.png) (solo esta imagen).
- **Formato:** horizontal muy ancho (21:9).
- **Original:** guárdala como `fondo-lobitos.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. Use the attached image ONLY as a layout and pose guide: keep every item in the same position, at the same size, in the same pose and facing the same way, but redraw each one properly and in full detail, replacing the crude placeholder shapes. A friendly sunny forest corner seen from the front, in daylight: soft blue sky, a distant band of rounded tree tops, flat grassy ground; a cozy den made of big smooth grey boulders with a wide dark round entrance, in the center, a few pine trees at both sides and some soft grass tufts. Everything important stays in the middle half of the width. The lower part of the ground must stay clear and uncluttered (characters walk there). No sun face, no clouds with faces. A complete full-frame background: fill the whole image edge to edge, no border, no frame, no characters and no animals anywhere. No text, no letters, no numbers, no labels, no watermark.
```

### 15. Los zorritos

- **Adjuntar:** [`zorritos.png`](casa-mas-animales-refs/zorritos.png) (solo esta imagen).
- **Formato:** horizontal muy ancho (21:9).
- **Original:** guárdala como `fondo-zorritos.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. Use the attached image ONLY as a layout and pose guide: keep every item in the same position, at the same size, in the same pose and facing the same way, but redraw each one properly and in full detail, replacing the crude placeholder shapes. A friendly sunny forest corner seen from the front, in daylight: soft blue sky, a distant band of rounded tree tops, flat grassy ground; a large fallen hollow log in the center with a dark opening on its left end and tree rings on its right end, a heap of dry orange and red autumn leaves next to its right end, a few pine trees at both sides. Everything important stays in the middle half of the width. The lower part of the ground must stay clear and uncluttered (characters walk there). No sun face, no clouds with faces. A complete full-frame background: fill the whole image edge to edge, no border, no frame, no characters and no animals anywhere. No text, no letters, no numbers, no labels, no watermark.
```

### 16. Los ciervos

- **Adjuntar:** [`ciervos.png`](casa-mas-animales-refs/ciervos.png) (solo esta imagen).
- **Formato:** horizontal muy ancho (21:9).
- **Original:** guárdala como `fondo-ciervos.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. Use the attached image ONLY as a layout and pose guide: keep every item in the same position, at the same size, in the same pose and facing the same way, but redraw each one properly and in full detail, replacing the crude placeholder shapes. A friendly sunny forest corner seen from the front, in daylight: soft blue sky, a distant band of rounded tree tops, flat grassy ground; an open meadow full of small pink, yellow and lilac flowers, with a few pine trees at both sides and a wide clear grassy space in the middle. Everything important stays in the middle half of the width. The lower part of the ground must stay clear and uncluttered (characters walk there). No sun face, no clouds with faces. A complete full-frame background: fill the whole image edge to edge, no border, no frame, no characters and no animals anywhere. No text, no letters, no numbers, no labels, no watermark.
```

### 17. Los osos

- **Adjuntar:** [`osos.png`](casa-mas-animales-refs/osos.png) (solo esta imagen).
- **Formato:** horizontal muy ancho (21:9).
- **Original:** guárdala como `fondo-osos.png`.
- **Ojo:** el panal va pintado en el fondo de los osos para probar; si estorba, repite sin él: también sale en la lámina de juguetes.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. Use the attached image ONLY as a layout and pose guide: keep every item in the same position, at the same size, in the same pose and facing the same way, but redraw each one properly and in full detail, replacing the crude placeholder shapes. A friendly sunny forest corner seen from the front, in daylight: soft blue sky, a distant band of rounded tree tops, flat grassy ground; a big old leafy tree on the right half with a strong branch reaching to the left, from which a golden rounded beehive hangs near the center, a few pine trees at both sides. Everything important stays in the middle half of the width. The lower part of the ground must stay clear and uncluttered (characters walk there). No sun face, no clouds with faces. A complete full-frame background: fill the whole image edge to edge, no border, no frame, no characters and no animals anywhere. No text, no letters, no numbers, no labels, no watermark.
```

## La alcoba y la cama

### 18. La alcoba de Noa

- **Adjuntar:** [`alcoba.png`](casa-mas-animales-refs/alcoba.png) (solo esta imagen).
- **Formato:** vertical 2:3 (en el juego mide 360 × 540).
- **Original:** guárdala como `alcoba.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. Use the attached image ONLY as a layout and pose guide: keep every item in the same position, at the same size, in the same pose and facing the same way, but redraw each one properly and in full detail, replacing the crude placeholder shapes. A narrow piece of a cozy bedroom that continues an existing room to the left: the same cream wall with soft vertical stripes and the same warm wooden plank floor, at exactly the same heights. A tall wooden bookshelf full of colorful books on the right, a small slim floor lamp beside it, and a small window showing a night-blue sky with one star on the left. No bathtub, no bed, no rug: the floor in front stays completely clear. The wall and floor bands must be flat and horizontal at the left edge so the piece joins the other picture. A complete full-frame background: fill the whole image edge to edge, no border, no frame, no characters and no animals anywhere. No text, no letters, no numbers, no labels, no watermark.
```

### 19. La cama de Noa

- **Adjuntar:** [`cama.png`](casa-mas-animales-refs/cama.png) (solo esta imagen).
- **Formato:** horizontal 16:9.
- **Original:** guárdala como `cama.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. Use the attached image ONLY as a layout and pose guide: keep every item in the same position, at the same size, in the same pose and facing the same way, but redraw each one properly and in full detail, replacing the crude placeholder shapes. Two drawings of the SAME small child's wooden bed seen from the front-side, headboard on the left, same size: 1. made, with a white sheet, a pale blue pillow and a soft lilac blanket with small yellow stars folded over it; 2. the same bed without the blanket, only the white sheet and the pillow. No child, no toys. Plain flat solid pure green background (#00FF00) behind and between all items, generous empty space between items, no floor, no cast shadow, no bright green anywhere in the items. No text, no letters, no numbers, no labels, no watermark.
```

## Noa en la casa: pijama

Primero se aprueba la quieta en pijama y las otras dos láminas se piden adjuntando solo ese dibujo, recompuesto sobre verde en el formato de salida, como en los [trajes](trajes-v1.md). Si el generador rechaza una petición, quita «little girl» y «16-bit game» y di «the cartoon character».

### 20. Pijama: quieta

- **Adjuntar:** [`noa-peto.png`](casa-mas-animales-refs/noa-peto.png) (solo esta imagen).
- **Formato:** vertical 3:4.
- **Original:** guárdala como `pijama-quieta.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. Redraw the little girl in the attached image wearing a new outfit. Keep her EXACTLY the same in every drawing: same face, big brown eyes, rosy cheeks, loose wavy brown hair, small red apple hair clip with a green leaf, same skin tone, head-to-body proportions and drawing style. Same standing pose and three-quarter view facing right. Change only her clothes: a cozy sky-blue pyjama set (long sleeves and long trousers) with small yellow stars and a white collar, and soft cream slippers. Only one drawing, the whole body, large and centered. Plain flat solid pure green background (#00FF00), no floor, no cast shadow, no bright green on the character. No text, no letters, no numbers, no labels, no watermark.
```

### 21. Pijama: andar, agacharse, saludar y patada

- **Adjuntar:** la `pijama-quieta.png` aprobada, recompuesta sobre verde en este formato.
- **Formato:** horizontal 16:9.
- **Original:** guárdala como `pijama-andar.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. The character in the attached image. Keep her EXACTLY the same in every drawing: same face, big brown eyes, rosy cheeks, loose wavy brown hair, small red apple hair clip with a green leaf, same skin tone, head-to-body proportions and drawing style. Same pyjama and slippers. A sprite sheet with exactly eight drawings in two rows of four, same size, feet on the same line in each row. Top row, a slow gentle walk, side three-quarter view facing right: 1. left foot forward; 2. feet passing, standing tall; 3. right foot forward; 4. feet passing, other knee slightly bent. Bottom row: 5. crouching down, one hand reaching forward gently as if petting a small animal; 6. waving hello with one raised hand; 7. a happy jump with both fists raised; 8. a gentle little kick forward with one foot. No ball, no animal. Plain flat solid pure green background (#00FF00) behind and between all items, generous empty space between items, no floor, no cast shadow, no bright green anywhere in the items. No text, no letters, no numbers, no labels, no watermark.
```

### 22. Pijama: sentada, leyendo, regando y dormida

- **Adjuntar:** la `pijama-quieta.png` aprobada, recompuesta sobre verde en este formato.
- **Formato:** horizontal 16:9.
- **Original:** guárdala como `pijama-cosas.png`.
- **Ojo:** las páginas del libro van en blanco; los dibujos del cuento los pone el juego.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. The character in the attached image. Keep her EXACTLY the same in every drawing: same face, big brown eyes, rosy cheeks, loose wavy brown hair, small red apple hair clip with a green leaf, same skin tone, head-to-body proportions and drawing style. Same pyjama and slippers. A sprite sheet with exactly five drawings, same scale, facing right: 1. sitting on the ground with legs folded to one side, smiling; 2. sitting holding a big open picture book facing the viewer; 3. the same, turning a page; 4. standing, tilting a small blue watering can held with both hands; 5. only her head and shoulders lying asleep on her side with closed eyes, as seen on a pillow. No pillow, no plants. Plain flat solid pure green background (#00FF00) behind and between all items, generous empty space between items, no floor, no cast shadow, no bright green anywhere in the items. No text, no letters, no numbers, no labels, no watermark.
```

## Noa en la casa: los trajes

Dos láminas por traje, adjuntando la quieta de ese traje. No hacen falta las dormidas: a la hora de dormir va siempre en pijama.

### 23. Peto: andar, agacharse, saludar y patada

- **Adjuntar:** [`noa-peto.png`](casa-mas-animales-refs/noa-peto.png) (solo esta imagen).
- **Formato:** horizontal 16:9.
- **Original:** guárdala como `peto-andar.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. The character in the attached image. Keep her EXACTLY the same in every drawing: same face, big brown eyes, rosy cheeks, loose wavy brown hair, small red apple hair clip with a green leaf, same skin tone, head-to-body proportions and drawing style. Same outfit: lilac overalls dress, pink T-shirt and lilac sneakers. A sprite sheet with exactly eight drawings in two rows of four, same size, feet on the same line in each row. Top row, a slow gentle walk, side three-quarter view facing right: 1. left foot forward; 2. feet passing, standing tall; 3. right foot forward; 4. feet passing, other knee slightly bent. Bottom row: 5. crouching down, one hand reaching forward gently as if petting a small animal; 6. waving hello with one raised hand; 7. a happy jump with both fists raised; 8. a gentle little kick forward with one foot. No ball, no animal. Plain flat solid pure green background (#00FF00) behind and between all items, generous empty space between items, no floor, no cast shadow, no bright green anywhere in the items. No text, no letters, no numbers, no labels, no watermark.
```

### 24. Peto: sentada, leyendo y regando

- **Adjuntar:** [`noa-peto.png`](casa-mas-animales-refs/noa-peto.png) (solo esta imagen).
- **Formato:** horizontal 16:9.
- **Original:** guárdala como `peto-cosas.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. The character in the attached image. Keep her EXACTLY the same in every drawing: same face, big brown eyes, rosy cheeks, loose wavy brown hair, small red apple hair clip with a green leaf, same skin tone, head-to-body proportions and drawing style. Same outfit: lilac overalls dress, pink T-shirt and lilac sneakers. A sprite sheet with exactly four drawings in one row, same scale, facing right: 1. sitting on the ground with legs folded to one side, smiling; 2. sitting holding a big open picture book facing the viewer; 3. the same, turning a page; 4. standing, tilting a small blue watering can held with both hands. No plants. Plain flat solid pure green background (#00FF00) behind and between all items, generous empty space between items, no floor, no cast shadow, no bright green anywhere in the items. No text, no letters, no numbers, no labels, no watermark.
```

### 25. Exploradora: andar, agacharse, saludar y patada

- **Adjuntar:** [`noa-exploradora.png`](casa-mas-animales-refs/noa-exploradora.png) (solo esta imagen).
- **Formato:** horizontal 16:9.
- **Original:** guárdala como `exploradora-andar.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. The character in the attached image. Keep her EXACTLY the same in every drawing: same face, big brown eyes, rosy cheeks, loose wavy brown hair, small red apple hair clip with a green leaf, same skin tone, head-to-body proportions and drawing style. Same outfit: explorer outfit, hat and boots. A sprite sheet with exactly eight drawings in two rows of four, same size, feet on the same line in each row. Top row, a slow gentle walk, side three-quarter view facing right: 1. left foot forward; 2. feet passing, standing tall; 3. right foot forward; 4. feet passing, other knee slightly bent. Bottom row: 5. crouching down, one hand reaching forward gently as if petting a small animal; 6. waving hello with one raised hand; 7. a happy jump with both fists raised; 8. a gentle little kick forward with one foot. No ball, no animal. Plain flat solid pure green background (#00FF00) behind and between all items, generous empty space between items, no floor, no cast shadow, no bright green anywhere in the items. No text, no letters, no numbers, no labels, no watermark.
```

### 26. Exploradora: sentada, leyendo y regando

- **Adjuntar:** [`noa-exploradora.png`](casa-mas-animales-refs/noa-exploradora.png) (solo esta imagen).
- **Formato:** horizontal 16:9.
- **Original:** guárdala como `exploradora-cosas.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. The character in the attached image. Keep her EXACTLY the same in every drawing: same face, big brown eyes, rosy cheeks, loose wavy brown hair, small red apple hair clip with a green leaf, same skin tone, head-to-body proportions and drawing style. Same outfit: explorer outfit, hat and boots. A sprite sheet with exactly four drawings in one row, same scale, facing right: 1. sitting on the ground with legs folded to one side, smiling; 2. sitting holding a big open picture book facing the viewer; 3. the same, turning a page; 4. standing, tilting a small blue watering can held with both hands. No plants. Plain flat solid pure green background (#00FF00) behind and between all items, generous empty space between items, no floor, no cast shadow, no bright green anywhere in the items. No text, no letters, no numbers, no labels, no watermark.
```

### 27. Pirata: andar, agacharse, saludar y patada

- **Adjuntar:** [`noa-pirata.png`](casa-mas-animales-refs/noa-pirata.png) (solo esta imagen).
- **Formato:** horizontal 16:9.
- **Original:** guárdala como `pirata-andar.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. The character in the attached image. Keep her EXACTLY the same in every drawing: same face, big brown eyes, rosy cheeks, loose wavy brown hair, small red apple hair clip with a green leaf, same skin tone, head-to-body proportions and drawing style. Same outfit: pirate outfit, red headscarf and boots. A sprite sheet with exactly eight drawings in two rows of four, same size, feet on the same line in each row. Top row, a slow gentle walk, side three-quarter view facing right: 1. left foot forward; 2. feet passing, standing tall; 3. right foot forward; 4. feet passing, other knee slightly bent. Bottom row: 5. crouching down, one hand reaching forward gently as if petting a small animal; 6. waving hello with one raised hand; 7. a happy jump with both fists raised; 8. a gentle little kick forward with one foot. No ball, no animal. Plain flat solid pure green background (#00FF00) behind and between all items, generous empty space between items, no floor, no cast shadow, no bright green anywhere in the items. No text, no letters, no numbers, no labels, no watermark.
```

### 28. Pirata: sentada, leyendo y regando

- **Adjuntar:** [`noa-pirata.png`](casa-mas-animales-refs/noa-pirata.png) (solo esta imagen).
- **Formato:** horizontal 16:9.
- **Original:** guárdala como `pirata-cosas.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. The character in the attached image. Keep her EXACTLY the same in every drawing: same face, big brown eyes, rosy cheeks, loose wavy brown hair, small red apple hair clip with a green leaf, same skin tone, head-to-body proportions and drawing style. Same outfit: pirate outfit, red headscarf and boots. A sprite sheet with exactly four drawings in one row, same scale, facing right: 1. sitting on the ground with legs folded to one side, smiling; 2. sitting holding a big open picture book facing the viewer; 3. the same, turning a page; 4. standing, tilting a small blue watering can held with both hands. No plants. Plain flat solid pure green background (#00FF00) behind and between all items, generous empty space between items, no floor, no cast shadow, no bright green anywhere in the items. No text, no letters, no numbers, no labels, no watermark.
```

### 29. Caballera: andar, agacharse, saludar y patada

- **Adjuntar:** [`noa-caballera.png`](casa-mas-animales-refs/noa-caballera.png) (solo esta imagen).
- **Formato:** horizontal 16:9.
- **Original:** guárdala como `caballera-andar.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. The character in the attached image. Keep her EXACTLY the same in every drawing: same face, big brown eyes, rosy cheeks, loose wavy brown hair, small red apple hair clip with a green leaf, same skin tone, head-to-body proportions and drawing style. Same outfit: silver knight armor with a small blue heart, blue skirt and silver boots (no gold anywhere). A sprite sheet with exactly eight drawings in two rows of four, same size, feet on the same line in each row. Top row, a slow gentle walk, side three-quarter view facing right: 1. left foot forward; 2. feet passing, standing tall; 3. right foot forward; 4. feet passing, other knee slightly bent. Bottom row: 5. crouching down, one hand reaching forward gently as if petting a small animal; 6. waving hello with one raised hand; 7. a happy jump with both fists raised; 8. a gentle little kick forward with one foot. No ball, no animal. Plain flat solid pure green background (#00FF00) behind and between all items, generous empty space between items, no floor, no cast shadow, no bright green anywhere in the items. No text, no letters, no numbers, no labels, no watermark.
```

### 30. Caballera: sentada, leyendo y regando

- **Adjuntar:** [`noa-caballera.png`](casa-mas-animales-refs/noa-caballera.png) (solo esta imagen).
- **Formato:** horizontal 16:9.
- **Original:** guárdala como `caballera-cosas.png`.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat warm colors with at most two shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients inside shapes. Everything original, simple and friendly, nothing copied from any game. The character in the attached image. Keep her EXACTLY the same in every drawing: same face, big brown eyes, rosy cheeks, loose wavy brown hair, small red apple hair clip with a green leaf, same skin tone, head-to-body proportions and drawing style. Same outfit: silver knight armor with a small blue heart, blue skirt and silver boots (no gold anywhere). A sprite sheet with exactly four drawings in one row, same scale, facing right: 1. sitting on the ground with legs folded to one side, smiling; 2. sitting holding a big open picture book facing the viewer; 3. the same, turning a page; 4. standing, tilting a small blue watering can held with both hands. No plants. Plain flat solid pure green background (#00FF00) behind and between all items, generous empty space between items, no floor, no cast shadow, no bright green anywhere in the items. No text, no letters, no numbers, no labels, no watermark.
```
