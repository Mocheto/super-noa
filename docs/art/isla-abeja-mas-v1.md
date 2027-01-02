# Más pantallas en la isla de la abeja

Dossier del arte de las pantallas B-4 a B-6, del mapa [Más pantallas en la isla de la abeja](https://github.com/Mocheto/super-noa/issues/891). Lo pintan `src/game/partida/extra/extraRendering.ts` (la miel y la noche) y `src/game/partida/jardinRendering.ts` (el cuenco y las mezclas).

## Estado

Hecho (2-1-2027): la lámina está montada. Se recorta con `uv run --with pillow --with numpy --with scipy python prototypes/tools/isla-abeja-mas-recorte.py CARPETA_ORIGEN`.

El cuenco sale vacío y con cada polen dentro; las mezclas tiñen las flores azul y rosa al cargar (`jardinRendering.ts`).

## La lámina

| # | Lámina | Adjuntar | Formato | Dibujos |
|---|---|---|---|---|
| 1 | La miel, el cuenco y la noche (`miel`) | `abeja.png` | cuadrado o 4:3 | 12 |

1. Usa la **resolución más alta** que deje el generador.
2. Cuenta los dibujos y mira que no se toquen. Si solo falla uno, se pide ese suelto con el mismo adjunto.
3. Las flores verde, naranja y morada salen de las que ya hay. El color de dentro del cuenco, la oscuridad, el brillo de las luces y el borde blanco de las pegatinas los pone el juego.
4. Si el generador rechaza una petición, quita «16-bit game».

## 1. La miel, el cuenco y la noche (`miel`)

Adjunta `abeja.png`. Formato cuadrado o 4:3. Doce dibujos en tres filas de cuatro.

```text
Chunky, readable pixel art in the style of a charming 16-bit game for young children: bold dark-plum outlines (#2f1d33), flat colors with at most two or three shading tones, rounded cute shapes, crisp hard pixel edges, no blur, no anti-aliasing, no gradients. Everything original, nothing copied from any game. The attached image shows the heroine of the game: use it ONLY as the reference for drawing style, outline thickness and pixel size, and do NOT draw her. These are the objects of her giant garden, where she is a bee who climbs on sticky honey, mixes pollen and explores at night. Exactly TWELVE drawings in three rows of four, same style and pixel size. TOP ROW: 1. a vertical strip of thick sticky honey stuck to a wall, twice as tall as wide, seen from the front: golden honey (#FFB52E, shadow #E08A12, light #FFE08A), the LEFT edge perfectly straight, the RIGHT edge wavy and bulging, and the top and bottom edges cut straight and matching so that copies stacked look like one long strip; 2. a horizontal strip of the same honey hanging from a ceiling, twice as wide as tall: the TOP edge perfectly straight, the BOTTOM edge wavy with a few short rounded drips, and the left and right edges cut straight and matching so that copies in a row look like one long strip; 3. one single fat falling drop of honey, no face; 4. a big flower shaped like a WIDE OPEN BOWL on a short stem with two leaves, purple petals (#B98CF0, shadow #8C5FD0), seen from the side and slightly from above so that we see the inside of the bowl as a wide oval, EMPTY and plain light cream (#FFF3DC), no face. MIDDLE ROW: 5. a cute chubby little firefly seen from the front, smiling, round purple head with two tiny antennae, big round glowing plain yellow belly (#FFF27A), small pale-blue wings UP; 6. the same firefly, same size, wings DOWN; 7. a tall night flower fast asleep, petals closed and drooping a little, bluish purple (#8F86C9), with a cute sleeping face, curved stem; 8. the same flower, same size and same stem, wide awake, big open pale-yellow petals (#FFF3B0), golden center (#FFD23D) with a happy face. BOTTOM ROW: 9. a small floating step made of one thick leaf with tiny pale-yellow flowers, seen from the side, flat on top, twice as wide as tall; then three cute stickers, all about the same size, with happy faces and NO white border: 10. a smiling golden honeycomb cell dripping honey; 11. a purple bowl flower with rosy cheeks, full of green pollen balls; 12. a smiling firefly sitting on a small crescent moon. Use olive or bluish greens, never pure green. Every drawing is complete and fully separate, with clear empty space around it: nothing touches or overlaps a neighbor, nothing is cut by the edge of the image. Plain flat solid pure green background (#00FF00) behind and between all drawings, no floor, no cast shadow, no glow, no motion lines, no bright green on the drawings, no grid lines, no text, no letters, no numbers, no labels, no watermark.
```

**Para darla por buena:** las dos tiras de miel tienen un borde recto y los cortes rectos; el cuenco está vacío y se le ve el interior; las dos luciérnagas son la misma y del mismo tamaño, igual que las dos flores de noche; el escalón es plano por arriba.
