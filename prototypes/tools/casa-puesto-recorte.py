"""Recorta y exporta el arte del puesto de manzanas (docs/art/puesto-manzanas-v1.md).

Entrada: una carpeta con `puesto`, `comidas` (5 en fila), `castillo` y `juguetes` (máquina, vagón y proyector) sobre
verde plano, con cualquier extensión.

Salida en public/assets/sprites/, al tamaño de la escena de la casa: `casa-puesto-v1.webp`, `casa-especiales-v1.webp`
(5 celdas de 96), `casa-castillo-v1.webp`, `casa-tren-v1.webp` (2 celdas de 116 × 84) y `casa-proyector-v1.webp`. Las
medidas van en `src/game/casa/casaPuesto.ts`.

Uso: uv run --with pillow --with numpy --with scipy python prototypes/tools/casa-puesto-recorte.py CARPETA_ORIGEN
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

SPRITES = Path(__file__).resolve().parents[2] / "public" / "assets" / "sprites"


def sin_verde(ruta, distancia=105):
    """Quita el verde plano, también el encerrado (entre los postes del puesto), y el halo verde de la orilla."""
    a = np.array(Image.open(ruta).convert("RGB")).astype(int)
    fondo = np.median(np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]), axis=0)
    alfa = ndimage.binary_erosion(np.sqrt(((a - fondo) ** 2).sum(axis=2)) >= distancia)
    orilla = alfa & ~ndimage.binary_erosion(alfa, iterations=2)
    tope = np.maximum(a[..., 0], a[..., 2])
    a[..., 1] = np.where(orilla & (a[..., 1] > tope), tope, a[..., 1])
    return np.dstack([a, alfa * 255]).astype(np.uint8)


def piezas(rgba, cuantas):
    """Las `cuantas` piezas más grandes, de izquierda a derecha, cada una recortada a su caja."""
    marcas, n = ndimage.label(rgba[..., 3] > 0, structure=np.ones((3, 3)))
    areas = ndimage.sum(np.ones(marcas.shape), marcas, index=range(1, n + 1))
    cajas = ndimage.find_objects(marcas)
    salida = []
    for i in sorted(np.argsort(areas)[::-1][:cuantas], key=lambda i: cajas[i][1].start):
        trozo = rgba[cajas[i]].copy()
        trozo[..., 3][marcas[cajas[i]] != i + 1] = 0
        salida.append(Image.fromarray(trozo, "RGBA"))
    return salida


def reducir(imagen, escala):
    """Reduce con el color multiplicado por el alfa (sin orla) y deja el borde duro."""
    a = np.array(imagen).astype(float)
    a[..., :3] *= a[..., 3:] / 255
    medida = (round(imagen.width * escala), round(imagen.height * escala))
    canales = [np.array(Image.fromarray(a[..., c].astype(np.float32), "F").resize(medida, Image.BOX)) for c in range(4)]
    alfa = np.maximum(canales[3], 1)
    rgb = [np.clip(c * 255 / alfa, 0, 255) for c in canales[:3]]
    return Image.fromarray(np.dstack([*rgb, (canales[3] >= 128) * 255]).astype(np.uint8), "RGBA")


def hoja(imagenes, ancho, alto, nombre):
    lienzo = Image.new("RGBA", (ancho * len(imagenes), alto))
    for n, imagen in enumerate(imagenes):
        assert imagen.width <= ancho and imagen.height <= alto, (nombre, n, imagen.size)
        lienzo.alpha_composite(imagen, (n * ancho + (ancho - imagen.width) // 2, alto - imagen.height))
    lienzo.save(SPRITES / nombre, "WEBP", lossless=True, method=6)
    print(f"escrita {nombre} {lienzo.size}")


def main(carpeta):
    lamina = lambda nombre, cuantas: piezas(sin_verde(next(carpeta.glob(f"{nombre}.*"))), cuantas)
    [puesto] = lamina("puesto", 1)
    hoja([reducir(puesto, 232 / puesto.height)], 236, 232, "casa-puesto-v1.webp")
    comidas = lamina("comidas", 5)
    hoja([reducir(c, 94 / max(c.width for c in comidas)) for c in comidas], 96, 96, "casa-especiales-v1.webp")
    [castillo] = lamina("castillo", 1)
    hoja([reducir(castillo, 270 / castillo.width)], 270, round(castillo.height * 270 / castillo.width), "casa-castillo-v1.webp")
    maquina, vagon, proyector = lamina("juguetes", 3)
    hoja([reducir(p, 114 / vagon.width) for p in (maquina, vagon)], 116, 84, "casa-tren-v1.webp")
    hoja([reducir(proyector, 72 / proyector.width)], 72, round(proyector.height * 72 / proyector.width), "casa-proyector-v1.webp")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
