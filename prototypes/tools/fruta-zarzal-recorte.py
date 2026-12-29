"""Recorta y exporta el arte de «La fruta del Rey Zarzal» (docs/art/rey-zarzal-fruta-v1.md).

Entrada: una carpeta con `rey-poses` (4 en fila), `cestas` (3 en fila), `piezas` (manzana, pera, naranja y un tramo de
cinta) sobre verde plano, y `fondo` (vertical), con cualquier extensión.

Salida en public/assets/: `sprites/fruta-rey-v1.webp`, `sprites/fruta-cestas-v1.webp` y `sprites/fruta-frutas-v1.webp`
(casillas iguales en una fila, apoyadas abajo), `sprites/fruta-cinta-v1.webp` (las tablillas y el rodillo, sin patas,
de junta a junta para repetirlo) y `worlds/fruta-zarzal-fondo-v1.webp`.

Uso: uv run --with pillow --with numpy --with scipy python prototypes/tools/fruta-zarzal-recorte.py CARPETA_ORIGEN
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ASSETS = Path(__file__).resolve().parents[2] / "public" / "assets"


def abrir(carpeta, nombre):
    return Image.open(next(carpeta.glob(f"{nombre}.*"))).convert("RGB")


def sin_verde(imagen, distancia=105):
    """Quita el verde plano, también el encerrado (el asa de las cestas), sin tocar las hojas ni el lazo verde."""
    a = np.array(imagen).astype(int)
    borde = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    fondo = np.median(borde, axis=0)
    alfa = np.sqrt(((a - fondo) ** 2).sum(axis=2)) >= distancia
    alfa = ndimage.binary_erosion(alfa)
    # El halo verde del borde: en los píxeles pegados al fondo, el verde no pasa del mayor de rojo y azul.
    orilla = alfa & ~ndimage.binary_erosion(alfa, iterations=2)
    tope = np.maximum(a[..., 0], a[..., 2])
    a[..., 1] = np.where(orilla & (a[..., 1] > tope), tope, a[..., 1])
    return Image.fromarray(np.dstack([a.astype(np.uint8), (alfa * 255).astype(np.uint8)]), "RGBA")


def piezas(rgba, cuantas):
    """Las `cuantas` piezas más grandes, de izquierda a derecha, cada una recortada a su caja."""
    marcas, n = ndimage.label(np.array(rgba)[..., 3] > 0, structure=np.ones((3, 3)))
    areas = ndimage.sum(np.ones(marcas.shape), marcas, index=range(1, n + 1))
    grandes = sorted(np.argsort(areas)[::-1][:cuantas] + 1, key=lambda i: ndimage.find_objects((marcas == i).astype(int))[0][1].start)
    salida = []
    for i in grandes:
        filas, columnas = ndimage.find_objects((marcas == i).astype(int))[0]
        trozo = np.array(rgba)[filas, columnas].copy()
        trozo[..., 3][marcas[filas, columnas] != i] = 0
        salida.append(Image.fromarray(trozo, "RGBA"))
    return salida


def guardar(imagen, ruta, **opciones):
    imagen.save(ASSETS / ruta, "WEBP", method=6, **opciones)
    print(f"escrita {ruta} {imagen.size}")


def hoja(imagenes, ruta):
    ancho = max(i.width for i in imagenes) + 8
    alto = max(i.height for i in imagenes) + 8
    lienzo = Image.new("RGBA", (ancho * len(imagenes), alto))
    for n, i in enumerate(imagenes):
        lienzo.alpha_composite(i, (n * ancho + (ancho - i.width) // 2, alto - 4 - i.height))
    guardar(lienzo, ruta, lossless=True)


def main(carpeta):
    hoja(piezas(sin_verde(abrir(carpeta, "rey-poses")), 4), "sprites/fruta-rey-v1.webp")
    hoja(piezas(sin_verde(abrir(carpeta, "cestas")), 3), "sprites/fruta-cestas-v1.webp")
    *frutas, cinta = piezas(sin_verde(abrir(carpeta, "piezas")), 4)
    hoja(frutas, "sprites/fruta-frutas-v1.webp")
    # Las juntas entre tablillas son las columnas más oscuras de la parte de arriba.
    gris = np.array(cinta.convert("L")).astype(float)
    perfil = gris[5:int(cinta.height * .45)].mean(axis=0)
    juntas = []
    for x in np.argsort(perfil):
        if 3 < x < cinta.width - 3 and all(abs(x - j) > 25 for j in juntas):
            juntas.append(int(x))
        if len(juntas) == 6:
            break
    juntas.sort()
    print("juntas", juntas)
    guardar(cinta.crop((juntas[0], 0, juntas[-1], int(cinta.height * .8))), "sprites/fruta-cinta-v1.webp", lossless=True)
    guardar(abrir(carpeta, "fondo"), "worlds/fruta-zarzal-fondo-v1.webp", quality=82)


if __name__ == "__main__":
    main(Path(sys.argv[1]))
