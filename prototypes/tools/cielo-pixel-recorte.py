"""Mete el arte en pixel art del mundo del cielo en sus láminas (docs/art/cielo-pixel-v2.md).

Entrada: carpeta con las imágenes del generador sobre verde, llamadas pajarito-1…5, aurora-1…5, nube-1…3 y
pegatina-1…3. Cada dibujo ocupa la caja que ocupa hoy el suyo, así el juego no cambia: las nubes la llenan entera (su
borde superior es donde se pisa) y las demás figuras la respetan sin deformarse, apoyadas abajo.

Uso (desde la raíz): uv run --with pillow --with numpy --with scipy python prototypes/tools/cielo-pixel-recorte.py CARPETA
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ORIGEN = Path(sys.argv[1])


def sin_verde(nombre):
    pixeles = np.array(Image.open(next(ORIGEN.glob(f"{nombre}.*"))).convert("RGB")).astype(int)
    r, g, b = pixeles[..., 0], pixeles[..., 1], pixeles[..., 2]
    fondo = g - np.maximum(r, b) > 70
    # El borde mezclado con el verde pierde el tinte (dos píxeles alrededor del fondo).
    orilla = ndimage.binary_dilation(fondo, iterations=3) & ~fondo
    pixeles[..., 1] = np.where(orilla, np.minimum(g, np.maximum(r, b)), g)
    imagen = Image.fromarray(np.dstack([pixeles, np.where(fondo, 0, 255)]).astype(np.uint8))
    etiquetas, total = ndimage.label(~fondo)
    areas = ndimage.sum_labels(np.ones_like(etiquetas), etiquetas, range(1, total + 1))
    motas = np.isin(etiquetas, np.where(areas < 200)[0] + 1)
    limpia = np.array(imagen)
    limpia[fondo | motas] = 0
    imagen = Image.fromarray(limpia)
    return imagen.crop(imagen.getbbox())


def reducir(imagen, medidas):
    """Reduce con el alfa premultiplicado, para que el borde no se manche, y deja el contorno duro."""
    pequena = np.array(imagen.convert("RGBa").resize(medidas, Image.BOX).convert("RGBA"))
    pequena[..., 3] = np.where(pequena[..., 3] >= 128, 255, 0)
    pequena[pequena[..., 3] == 0] = 0
    return Image.fromarray(pequena)


def cambiar(ruta, celdas, llenar=False, **opciones):
    """`celdas`: lista de (nombre, caja de la celda). Sustituye el dibujo de cada celda."""
    lamina = Image.open(ruta).convert("RGBA")
    for nombre, celda in celdas:
        actual = lamina.crop(celda).getchannel("A").point(lambda a: 255 if a > 16 else 0).getbbox()
        ancho, alto = actual[2] - actual[0], actual[3] - actual[1]
        nuevo = sin_verde(nombre)
        if not llenar:
            escala = min(ancho / nuevo.width, alto / nuevo.height)
            ancho_nuevo, alto_nuevo = round(nuevo.width * escala), round(nuevo.height * escala)
        else:
            ancho_nuevo, alto_nuevo = ancho, alto
        lamina.paste((0, 0, 0, 0), celda)
        lamina.alpha_composite(reducir(nuevo, (ancho_nuevo, alto_nuevo)),
                               (celda[0] + actual[0] + (ancho - ancho_nuevo) // 2, celda[1] + actual[3] - alto_nuevo))
    lamina.save(ruta, "WEBP", method=6, **opciones)


sin_perdida = {"lossless": True, "quality": 100}
cambiar("public/assets/atlases/sky-kingdom-characters-v1.webp",
        [(f"{quien}-{k + 1}", (round(k * 1536 / 5), fila * 307, round((k + 1) * 1536 / 5), (fila + 1) * 307))
         for fila, quien in enumerate(("pajarito", "aurora")) for k in range(5)], **sin_perdida)
cambiar("public/assets/atlases/sky-kingdom-terrain-v1.webp",
        [("nube-1", (0, 0, 822, 527)), ("nube-2", (822, 0, 1275, 527)), ("nube-3", (1275, 0, 1536, 527))],
        llenar=True, **sin_perdida)
cambiar("public/assets/stickers/world-17-v1.webp",
        [(f"pegatina-{k + 1}", (k * 724, 0, (k + 1) * 724, 724)) for k in range(3)], **sin_perdida)
