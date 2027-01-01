"""Recorta y exporta el arte de «Los cofres de Don Aleta» (docs/art/don-aleta-cofres-v1.md).

Entrada: una carpeta con `aleta-poses` (4 en fila), `barco`, `bichos` (pez, calamar y erizo en columnas, dos cuadros en
filas) y `cofre` (cerrado y abierto) sobre magenta plano, y `fondo` (vertical), con cualquier extensión.

Salida en public/assets/: `sprites/cofres-aleta-v1.webp` (casillas iguales, con los pies en el centro de abajo),
`sprites/cofres-barco-v1.webp`, `sprites/cofres-bichos-v1.webp` (3 × 2 casillas), `sprites/cofres-cofre-v1.webp`
(2 casillas, apoyados abajo) y `worlds/cofres-aleta-fondo-v1.webp`.

Uso: uv run --with pillow --with numpy --with scipy python prototypes/tools/cofres-aleta-recorte.py CARPETA_ORIGEN
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ASSETS = Path(__file__).resolve().parents[2] / "public" / "assets"


def abrir(carpeta, nombre):
    return Image.open(next(carpeta.glob(f"{nombre}.*"))).convert("RGB")


def sin_magenta(imagen, distancia=110):
    """Quita el magenta plano, también el encerrado; el halo del borde toma el color del píxel limpio más cercano."""
    a = np.array(imagen).astype(int)
    borde = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    lejos = np.sqrt(((a - np.median(borde, axis=0)) ** 2).sum(axis=2))
    alfa = ndimage.binary_erosion(lejos >= distancia)
    dentro = ndimage.binary_erosion(alfa, iterations=2)
    exceso = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]
    sucio = alfa & ~dentro & (exceso > 45)
    filas, columnas = ndimage.distance_transform_edt(~(alfa & ~sucio), return_distances=False, return_indices=True)
    a = np.where(sucio[..., None], a[filas, columnas], a)
    return Image.fromarray(np.dstack([a.astype(np.uint8), (alfa * 255).astype(np.uint8)]), "RGBA")


def piezas(rgba, cuantas):
    """Las `cuantas` piezas más grandes, de izquierda a derecha, cada una recortada a su caja, con su altura en la lámina."""
    marcas, n = ndimage.label(np.array(rgba)[..., 3] > 0, structure=np.ones((3, 3)))
    cajas = ndimage.find_objects(marcas)
    areas = ndimage.sum(np.ones(marcas.shape), marcas, index=range(1, n + 1))
    grandes = sorted(np.argsort(areas)[::-1][:cuantas], key=lambda i: cajas[i][1].start)
    salida = []
    for i in grandes:
        trozo = np.array(rgba)[cajas[i]].copy()
        trozo[..., 3][marcas[cajas[i]] != i + 1] = 0
        salida.append((Image.fromarray(trozo, "RGBA"), cajas[i][0].start))
    return salida


def guardar(imagen, ruta, **opciones):
    imagen.save(ASSETS / ruta, "WEBP", method=6, **opciones)
    print(f"escrita {ruta} {imagen.size}")


def pies(imagen):
    """El centro de lo que toca el suelo, para que el cuerpo no salte de una pose a otra."""
    abajo = np.array(imagen)[-max(1, imagen.height // 12):, :, 3] > 0
    return int(round(np.nonzero(abajo)[1].mean()))


def hoja(imagenes, ruta, ancla=lambda imagen: imagen.width // 2):
    """Una fila de casillas iguales, con el ancla de cada pieza en el centro y apoyadas abajo."""
    medio = max(max(ancla(i), i.width - ancla(i)) for i in imagenes) + 2
    alto = max(i.height for i in imagenes) + 4
    lienzo = Image.new("RGBA", (2 * medio * len(imagenes), alto))
    for n, i in enumerate(imagenes):
        lienzo.alpha_composite(i, ((2 * n + 1) * medio - ancla(i), alto - i.height))
    guardar(lienzo, ruta, quality=92)


def main(carpeta):
    hoja([i for i, _ in piezas(sin_magenta(abrir(carpeta, "aleta-poses")), 4)], "sprites/cofres-aleta-v1.webp", pies)
    guardar(piezas(sin_magenta(abrir(carpeta, "barco")), 1)[0][0], "sprites/cofres-barco-v1.webp", quality=92)
    hoja([i for i, _ in piezas(sin_magenta(abrir(carpeta, "cofre")), 2)], "sprites/cofres-cofre-v1.webp")

    bichos = piezas(sin_magenta(abrir(carpeta, "bichos")), 6)
    columnas = [[i for i, _ in sorted(bichos[n:n + 2], key=lambda pieza: pieza[1])] for n in (0, 2, 4)]
    lado = max(max(i.size) for i, _ in bichos) + 4
    lienzo = Image.new("RGBA", (lado * 3, lado * 2))
    for c, cuadros in enumerate(columnas):
        arriba = (lado - max(i.height for i in cuadros)) // 2
        for f, i in enumerate(cuadros):
            lienzo.alpha_composite(i, (c * lado + (lado - i.width) // 2, f * lado + arriba))
    guardar(lienzo, "sprites/cofres-bichos-v1.webp", quality=92)
    guardar(abrir(carpeta, "fondo"), "worlds/cofres-aleta-fondo-v1.webp", quality=82)


if __name__ == "__main__":
    main(Path(sys.argv[1]))
