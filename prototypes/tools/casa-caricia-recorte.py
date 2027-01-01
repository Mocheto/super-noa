"""Recorta el icono de la caricia (docs/art/casa-caricia-v1.md) de su lámina sobre verde a una celda de 128 × 128.

Uso: uv run --with pillow --with numpy --with scipy python prototypes/tools/casa-caricia-recorte.py ../super-noa-arte-original/casa-caricia-v1/caricia.webp
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

CELDA, HUECO = 128, 124
SALIDA = Path(__file__).resolve().parents[2] / "public" / "assets" / "sprites" / "casa-caricia-v1.webp"

rgba = np.array(Image.open(sys.argv[1]).convert("RGBA"))
r, g, b = (rgba[..., i].astype(int) for i in range(3))
rgba[(g > 140) & (g - r > 50) & (g - b > 50), 3] = 0
dibujo = Image.fromarray(rgba, "RGBA")
dibujo = dibujo.crop(dibujo.getchannel("A").getbbox())
escala = HUECO / max(dibujo.size)
dibujo = dibujo.resize((round(dibujo.width * escala), round(dibujo.height * escala)), Image.LANCZOS)
pixeles = np.array(dibujo)
# Bordes duros de pixel art, y sin el halo verde que deja el reescalado.
pixeles[..., 3] = np.where(pixeles[..., 3] > 127, 255, 0)
tope = np.maximum(pixeles[..., 0], pixeles[..., 2])
pixeles[..., 1] = np.minimum(pixeles[..., 1], np.maximum(tope, pixeles[..., 1] * (pixeles[..., 0] > 120)))
celda = Image.new("RGBA", (CELDA, CELDA))
celda.paste(Image.fromarray(pixeles, "RGBA"), ((CELDA - dibujo.width) // 2, (CELDA - dibujo.height) // 2))
celda.save(SALIDA, "WEBP", lossless=True, quality=100, method=6)
print(SALIDA.name, celda.size)
