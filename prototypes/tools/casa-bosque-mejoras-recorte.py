"""Recorta el arte de las mejoras del bosque (docs/art/casa-bosque-mejoras-v1.md).

Entrada: la carpeta con las láminas tal como salen del generador (buho-vuelo, lobo-pata, zorro-escondido,
lobo-escondido, animalitos y linterna). Salida (public/assets/sprites, WebP sin pérdida), con las medidas repetidas en
`src/game/bosque/casaBosqueArte.ts`:

- ulu-vuelo: cinco celdas de 200 × 264 (alas arriba, a medias, extendidas, abajo y planeando), mirando a la izquierda,
  con el pico en la columna 10 y las patas en la fila 226.
- nube-pata y carbon-pata: dos celdas de 200 × 160 (pata a medias y arriba), con los pies en la fila 152.
- escondido: ocho celdas de 120 × 100 (cola y orejas de Nube, Carbón, Chispa y Mandarina), apoyadas abajo.
- animalitos: seis celdas de 96 × 80 (erizo, rana y ratón: quietos y saludando).
- linterna: una celda de 96 × 96.

Uso: uv run --with pillow --with numpy --with scipy python prototypes/tools/casa-bosque-mejoras-recorte.py CARPETA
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

GRIS = lambda img: b.recolorear(img, 180, 280, (0.05, 0.45), 0, 0.62)  # Nube → Carbón
ZORRO = lambda img: b.recolorear(img, 15, 45, (0.45, 1.0), -9, 0.84)  # Chispa → Mandarina


def vuelo(folder):
    """Las cinco poses comparten escala y sitio: el pico siempre en la misma columna y el cuerpo a la misma altura."""
    rgba = b.sin_fondo(b.load(folder, "buho-vuelo"), "verde")
    labels, _ = ndimage.label(rgba[..., 3] > 0, structure=np.ones((3, 3)))
    cajas = ndimage.find_objects(labels)
    grandes = sorted(((i + 1, c) for i, c in enumerate(cajas) if (labels[c] == i + 1).sum() > 2000), key=lambda g: g[1][1].start)
    if len(grandes) != 5:
        raise SystemExit(f"Se esperaban 5 búhos y hay {len(grandes)}")
    factor = 0.62 * rgba.shape[1] / 1584
    arriba = min(c[0].start for _, c in grandes)
    # Las patas de la primera pose marcan la fila de apoyo.
    patas = grandes[0][1][0].stop
    hoja = Image.new("RGBA", (200 * 5, 264))
    for i, (n, c) in enumerate(grandes):
        d = b.escalar(b.recorte(rgba, labels == n), factor)
        y = 226 - round((patas - arriba) * factor) + round((c[0].start - arriba) * factor)
        hoja.alpha_composite(d.crop((0, 0, min(d.width, 190), d.height)), (i * 200 + 10, max(0, y)))
    b.guardar(hoja, b.SPRITES / "casa-bosque-ulu-vuelo-v1.webp")


def pata(folder):
    sentado = Image.open(b.SPRITES / "casa-bosque-nube-v1.webp").convert("RGBA").crop((0, 0, 200, 160))
    alto = sentado.getbbox()[3] - sentado.getbbox()[1]
    dibujos = b.piezas(b.sin_fondo(b.load(folder, "lobo-pata"), "verde"), 2)
    factor = alto / dibujos[0].height
    base = b.hoja([b.escalar(d, factor) for d in dibujos], 200, 160)
    b.guardar(base, b.SPRITES / "casa-bosque-nube-pata-v1.webp")
    b.guardar(GRIS(base), b.SPRITES / "casa-bosque-carbon-pata-v1.webp")


def escondido(folder):
    celdas = {}
    for origen, ids, paleta in (("lobo-escondido", ("nube", "carbon"), GRIS), ("zorro-escondido", ("chispa", "mandarina"), ZORRO)):
        cola, orejas = b.piezas(b.sin_fondo(b.load(folder, origen), "verde"), 2)
        cola = b.escalar(cola, 70 / cola.height)
        orejas = b.escalar(orejas, 84 / orejas.width)
        base = b.hoja([cola, orejas], 120, 100, pie=0)
        celdas[ids[0]], celdas[ids[1]] = base, paleta(base)
    hoja = Image.new("RGBA", (240 * 4, 100))
    for i, id_ in enumerate(("nube", "carbon", "chispa", "mandarina")):
        hoja.alpha_composite(celdas[id_], (i * 240, 0))
    b.guardar(hoja, b.SPRITES / "casa-bosque-escondido-v1.webp")


def animalitos(folder):
    dibujos = b.piezas(b.sin_fondo(b.load(folder, "animalitos"), "magenta"), 6)
    factor = 70 / max(d.height for d in dibujos)
    b.guardar(b.hoja([b.escalar(d, factor) for d in dibujos], 96, 80, pie=4), b.SPRITES / "casa-bosque-animalitos-v1.webp")


def linterna(folder):
    rgba = b.sin_fondo(b.load(folder, "linterna"), "magenta")
    d = b.recorte(rgba, rgba[..., 3] > 0)
    b.guardar(b.hoja([b.escalar(d, 92 / max(d.size))], 96, 96, False), b.SPRITES / "casa-bosque-linterna-v1.webp")


if __name__ == "__main__":
    carpeta = Path(sys.argv[1])
    for paso in (vuelo, pata, escondido, animalitos, linterna):
        paso(carpeta)
