"""Monta el estanque del bosque (docs/art/casa-estanque-v1.md).

Entrada: la carpeta con las láminas tal como salen del generador (`estanque` y `rana-estanque`). Salida (public/assets):

- worlds/casa-bosque-claro-v1.webp: el claro alargado a 1680 × 540. Toma el claro de siempre (sus primeros 1280 px; si ya
  está alargado, recorta de nuevo, así que se puede repetir) y le pega a la derecha 400 px con el estanque, a la escala
  del claro y con sus bandas (cielo, tres filas de colinas y hierba) a las mismas alturas.
- sprites/casa-bosque-rana-v1.webp: cinco celdas de 112 × 96 (sentada, croando, agachada, en el aire y con la lengua),
  mirando a la izquierda, con los pies en la fila 90 y centradas.

Ejecutar después de `casa-bosque-recorte.py` (que escribe el claro de 1280).
Uso: uv run --with pillow --with numpy --with scipy python prototypes/tools/casa-estanque-recorte.py CARPETA
"""
import importlib.util
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

spec = importlib.util.spec_from_file_location("bosque", Path(__file__).with_name("casa-bosque-recorte.py"))
b = importlib.util.module_from_spec(spec)
spec.loader.exec_module(b)

ANCHO_TIRA = 400
ESCALA = 0.42          # de la lámina a la escena (las colinas miden lo mismo que las del claro)
SUELO_LAMINA = 540     # fila de la lámina donde empieza la hierba
SUELO_CLARO = 375      # fila del claro donde empieza la hierba
DESDE = 143            # columna de la lámina donde empieza la tira


def tira(laminas):
    """
    Tres tramos de la lámina, cada uno a su altura: el cielo, las colinas (algo más altas que en la lámina, como las del
    claro) y el suelo con el estanque, a la escala del claro. Todo a ESCALA a lo ancho.
    """
    ancho = round(laminas.width * ESCALA)
    colinas = (280, SUELO_LAMINA)  # filas de la lámina
    alturas = (228, SUELO_CLARO - 228, round((laminas.height - SUELO_LAMINA) * ESCALA))
    trozos = (laminas.crop((0, 0, laminas.width, colinas[0])), laminas.crop((0, colinas[0], laminas.width, colinas[1])),
              laminas.crop((0, SUELO_LAMINA, laminas.width, laminas.height)))
    lienzo = Image.new("RGB", (ancho, 540))
    y = 0
    for trozo, alto in zip(trozos, alturas):
        lienzo.paste(trozo.resize((ancho, alto), Image.LANCZOS), (0, y))
        y += alto
    a = np.array(lienzo).astype(int)
    out = np.zeros((540, ANCHO_TIRA, 3), int)
    x0 = round(DESDE * ESCALA)
    for fila in range(540):
        out[fila] = a[min(fila, y - 1), x0:x0 + ANCHO_TIRA]
    return out.astype(np.uint8)


def completar_pino(todo):
    """
    El último pino del claro lo cortaba el borde derecho (su eje está en x = 1260). Se completa su mitad derecha
    reflejando la izquierda sobre ese eje: solo lo que está dentro de su contorno (se rellena desde el eje hasta el trazo
    oscuro) y su trazo; las colinas y el pino de al lado no se copian.
    """
    px = np.array(todo).astype(int)
    eje, arriba, abajo = 1260, 205, 429
    oscuro = (px[..., 0] < 85) & (px[..., 1] < 65) & (px[..., 2] < 95)
    caja = np.zeros(oscuro.shape, bool)
    caja[arriba:abajo, 1190:eje + 3] = True
    libre = caja & ~oscuro
    semillas = np.zeros_like(libre)
    semillas[arriba + 1:abajo, eje - 2] = True
    semillas &= libre
    etiquetas, _ = ndimage.label(libre)
    dentro = np.isin(etiquetas, np.unique(etiquetas[semillas])) & (etiquetas > 0)
    contorno = ndimage.binary_dilation(dentro, iterations=4) & oscuro & caja
    mascara = dentro | contorno
    ys, xs = np.nonzero(mascara)
    for y, x in zip(ys, xs):
        destino = 2 * eje - x
        if 1280 <= destino < 1360:
            todo.putpixel((int(destino), int(y)), tuple(int(v) for v in px[y, x]))
    # También su sombra en la hierba (más oscura), que el borde cortaba en seco.
    for y in range(412, 447):
        for x in range(1190, eje + 1):
            r, g, b_ = px[y, x]
            destino = 2 * eje - x
            if 80 < r < 115 and 125 < g < 150 and 70 < b_ < 115 and 1280 <= destino < 1340 and todo.getpixel((int(destino), int(y)))[1] > 170:
                todo.putpixel((int(destino), int(y)), (int(r), int(g), int(b_)))


def rana(folder):
    dibujos = b.piezas(b.sin_fondo(b.load(folder, "rana-estanque"), "magenta"), 5)
    factor = 40 / dibujos[0].height
    grandes = [b.escalar(d, factor) for d in dibujos]
    celdas = Image.new("RGBA", (112 * 5, 96))
    for i, d in enumerate(grandes):
        if d.width > 112 or d.height > 90:
            d = b.escalar(d, min(112 / d.width, 90 / d.height))
        celdas.alpha_composite(d, (i * 112 + (112 - d.width) // 2, 90 - d.height))
    b.guardar(celdas, b.SPRITES / "casa-bosque-rana-v1.webp")


def main(folder):
    claro = Image.open(b.WORLDS / "casa-bosque-claro-v1.webp").convert("RGB").crop((0, 0, 1280, 540))
    pegada = Image.fromarray(tira(b.load(folder, "estanque")), "RGB")
    todo = Image.new("RGB", (1280 + ANCHO_TIRA, 540))
    todo.paste(claro, (0, 0))
    todo.paste(pegada, (1280, 0))
    # La lámina trae la punta de un pino cortado en sus primeras columnas: se tapa con colinas de 80 px más allá.
    todo.paste(todo.crop((1360, 0, 1377, 380)), (1280, 0))
    completar_pino(todo)
    # El cielo de la tira se funde con el del claro en sus primeros 40 px (el tono difiere un par de puntos).
    px = todo.load()
    for y in range(222):
        izquierda = np.array(px[1279, y])
        for x in range(40):
            k = 1 - x / 40
            derecha = np.array(px[1280 + x, y])
            px[1280 + x, y] = tuple(int(v) for v in (izquierda * k + derecha * (1 - k)))
    b.guardar(todo, b.WORLDS / "casa-bosque-claro-v1.webp", False)
    rana(folder)


if __name__ == "__main__":
    main(Path(sys.argv[1]))
