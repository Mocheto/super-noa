# Enemigos en pixel art: aldea, taller, almacén, desierto y tren

Los atlas de enemigos de los mundos de Papá Noel (aldea, taller y almacén), del desierto y del tren son los únicos que salieron **pintados**. Todos los demás (`enemies-v1`, castillo, dinosaurios, agua, volcán, valle, hielo, música y cielo) son pixel art con contorno oscuro, igual que Noa y que los jefes corregidos (Papá Noel, Siroco y Don Silbato).

## Estado

- **Montados** (2-12-2026). Las cinco láminas originales están en `../super-noa-arte-original/enemigos-mundo-v2/` (`aldea`, `taller`, `almacen`, `desierto` y `tren`). `prototypes/tools/enemigos-mundo-recorte.py` las deja en `atlases/<atlas>-v2.webp`: tres casillas de 256 px, una criatura por casilla, centrada, con los pies a 248 px, sin el verde del fondo y escalada sin suavizar. `rendering.ts` deja ese hueco bajo los pies (`MARGEN_PIES_CASILLA`). Las v1 pintadas se han borrado.
- Antes de esto el juego cortaba cada atlas pintado en tercios exactos y los dibujos no cabían en sus tercios: al escarabajo le entraba el hocico del fénec, y salían motas sueltas del fondo.

## Cómo trabajar

1. Copia el prompt entero; ya lleva el estilo dentro.
2. Adjunta **solo** su referencia de `docs/art/enemigos-mundo-v2-refs/`: son las tres criaturas de hoy sobre verde, en una tira 3:1. El generador copia la forma de lo que se adjunta, y aquí eso es lo que queremos: las mismas criaturas y la misma tira, redibujadas en pixel art.
3. Va sobre **verde plano `#00FF00`**. Yo la recorto y la monto.
4. Lo más delicado: que las tres queden **separadas**, sin tocarse, sin nada suelto alrededor (sin chispas, notas ni nieve) y mirando a la derecha. Si una se sale de su sitio o toca a otra, repite. Tras tres intentos fallidos, cambia de modelo.
5. Guarda las originales fuera del repositorio, en `../super-noa-arte-original/enemigos-mundo-v2/`, con los nombres `aldea`, `taller`, `almacen`, `desierto` y `tren` (cualquier extensión).
6. Montaje: `uv run --with pillow --with numpy --with scipy python prototypes/tools/enemigos-mundo-recorte.py ../super-noa-arte-original/enemigos-mundo-v2`. Escribe `atlases/<atlas>-v2.webp` de las que estén.

| # | Lámina | Adjuntar | Archivo final |
|---|---|---|---|
| 1 | Aldea: muñeco de nieve, reno de cuerda, petirrojo | `enemigos-mundo-v2-refs/aldea.png` | `atlases/winter-village-enemies-v2.webp` |
| 2 | Taller: duende, robot de cuerda, pájaro de juguete | `enemigos-mundo-v2-refs/taller.png` | `atlases/toy-factory-enemies-v2.webp` |
| 3 | Almacén: regalo andarín, gnomo cartero, farolillo estrella | `enemigos-mundo-v2-refs/almacen.png` | `atlases/gift-warehouse-enemies-v2.webp` |
| 4 | Desierto: escarabajo, fénec, planta rodadora | `enemigos-mundo-v2-refs/desierto.png` | `atlases/desert-enemies-v2.webp` |
| 5 | Tren: maleta con ruedas, paloma revisora, ratón de cuerda | `enemigos-mundo-v2-refs/tren.png` | `atlases/train-enemies-v2.webp` |

## 1. Aldea

- **Adjuntar:** `enemigos-mundo-v2-refs/aldea.png`.
- **Formato:** horizontal 3:1.

```text
Redraw the three characters of the attached image as chunky, readable pixel art for a charming 16-bit platform game for young children: big visible square pixels, bold dark outline around each character, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painted texture. Keep each character's design, colors, pose and order exactly as in the attached image, all facing right, at the same scale, standing on the same baseline. LEFT: a round friendly snowman with a carrot nose, burgundy knitted hat with a pompom, teal scarf, twig arms and little brown boots, walking. MIDDLE: a small wooden wind-up reindeer toy on four wheels, gold key on its back, jade harness with golden bells, red nose, smiling. RIGHT: a cute round robin with a red-orange chest, brown wings spread in flight and a tiny gold bell on its collar. A single horizontal row of three equal square areas, one character centered in each, every character fully isolated with generous empty space around it; nothing touches, nothing overlaps, no snowflakes, sparkles or loose bits around them. Plain flat solid pure green background (#00FF00) behind and between them, no floor, no cast shadows, no bright green anywhere in the characters. Everything original, nothing copied from any game. No text, no letters, no numbers, no labels, no watermark.
```

## 2. Taller

- **Adjuntar:** `enemigos-mundo-v2-refs/taller.png`.
- **Formato:** horizontal 3:1.

```text
Redraw the three characters of the attached image as chunky, readable pixel art for a charming 16-bit platform game for young children: big visible square pixels, bold dark outline around each character, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painted texture. Keep each character's design, colors, pose and order exactly as in the attached image, all facing right, at the same scale, standing on the same baseline. LEFT: a cheerful little toy-workshop elf with a green pointed hat with a gold bell, red collar, green dungarees, brown boots with bells, running and holding a small grey wrench. MIDDLE: a round red wind-up toy robot with a gold face plate, big round eyes, a gold key on its side, a gold star on its belly, springy grey arms and red claw hands, walking. RIGHT: a wooden toy bird with red, blue and yellow wings spread in flight, cream body, brass screws at the joints, open yellow beak. A single horizontal row of three equal square areas, one character centered in each, every character fully isolated with generous empty space around it; nothing touches, nothing overlaps, no sparkles or loose bits around them. Plain flat solid pure green background (#00FF00) behind and between them, no floor, no cast shadows, no bright green anywhere in the characters except the elf's dark green clothes. Everything original, nothing copied from any game. No text, no letters, no numbers, no labels, no watermark.
```

## 3. Almacén

- **Adjuntar:** `enemigos-mundo-v2-refs/almacen.png`.
- **Formato:** horizontal 3:1.

```text
Redraw the three characters of the attached image as chunky, readable pixel art for a charming 16-bit platform game for young children: big visible square pixels, bold dark outline around each character, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painted texture. Keep each character's design, colors, pose and order exactly as in the attached image, all facing right, at the same scale, standing on the same baseline. LEFT: a walking gift box with a happy face, dark green wrapping paper with small yellow stars, a big red ribbon and bow on top, and little brown boots. MIDDLE: a friendly bearded gnome with a tall red hat with holly, green coat, brown satchel, carrying a small brown parcel tied with red and white string, walking. RIGHT: a floating golden star-shaped paper lantern with a happy face, a brass ring on top and four tiny stars hugging its edges, touching its body. A single horizontal row of three equal square areas, one character centered in each, every character fully isolated with generous empty space around it; nothing touches, nothing overlaps, no loose sparkles or glow around them, no halo. Plain flat solid pure green background (#00FF00) behind and between them, no floor, no cast shadows, no bright green anywhere in the characters; the gift box and the gnome's coat are a dark forest green. Everything original, nothing copied from any game. No text, no letters, no numbers, no labels, no watermark.
```

## 4. Desierto

- **Adjuntar:** `enemigos-mundo-v2-refs/desierto.png`.
- **Formato:** horizontal 3:1.

```text
Redraw the three characters of the attached image as chunky, readable pixel art for a charming 16-bit platform game for young children: big visible square pixels, bold dark outline around each character, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painted texture. Keep each character's design, colors, pose and order exactly as in the attached image, all facing right, at the same scale, standing on the same baseline. LEFT: a friendly round scarab beetle with a shiny deep blue shell with gold trim and gold swirls, big eye, gold antennae tips and six little legs, walking. MIDDLE: a small fennec fox with very big ears, sandy orange fur, cream chest and a fluffy tail with a brown tip, trotting. RIGHT: a smiling tumbleweed, a round ball of tangled golden-brown twigs with big eyes, a happy open mouth and two tiny twig feet, rolling along. A single horizontal row of three equal square areas, one character centered in each, every character fully isolated with generous empty space around it; nothing touches, nothing overlaps, no sand, dust or loose bits around them. Plain flat solid pure green background (#00FF00) behind and between them, no floor, no cast shadows, no bright green anywhere in the characters. Everything original, nothing copied from any game. No text, no letters, no numbers, no labels, no watermark.
```

## 5. Tren

- **Adjuntar:** `enemigos-mundo-v2-refs/tren.png`.
- **Formato:** horizontal 3:1.

```text
Redraw the three characters of the attached image as chunky, readable pixel art for a charming 16-bit platform game for young children: big visible square pixels, bold dark outline around each character, flat colors with at most two shading tones, crisp hard pixel edges, no blur, no anti-aliasing, no gradients, no painted texture. Keep each character's design, colors, pose and order exactly as in the attached image, all facing right, at the same scale, standing on the same baseline. LEFT: a happy old-fashioned brown leather suitcase with a face, brass corners, two buckled straps, a handle on top, three picture stickers without any writing, rolling on four small black wheels. MIDDLE: a grey pigeon train conductor with an iridescent teal and purple neck, a navy conductor cap with a gold band, walking. RIGHT: a brass wind-up toy mouse with pink ears, a cream belly, a gold winding key on its back and a long pink tail, scurrying. A single horizontal row of three equal square areas, one character centered in each, every character fully isolated with generous empty space around it; nothing touches, nothing overlaps, no steam or loose bits around them. Plain flat solid pure green background (#00FF00) behind and between them, no floor, no cast shadows, no bright green anywhere in the characters. Everything original, nothing copied from any game. No text, no letters, no numbers, no labels, no watermark.
```
