"""Recorta y exporta el arte de «El tiovivo del Conde Vampiro» (docs/art/conde-vampiro-tiovivo-v1.md).

Entrada: una carpeta con `conde-poses` (4 en fila), `tiovivo` (techo arriba; tarima y murciélago abajo) y `cosas`
(calabaza, libros y fantasma en columnas, dos cuadros en filas) sobre verde plano, y `fondo` (vertical) y
`fondo-apaisado`, con cualquier extensión.

Salida en public/assets/: `sprites/tiovivo-conde-v1.webp` (4 casillas iguales, con los pies en el centro de abajo),
`sprites/tiovivo-techo-v1.webp`, `sprites/tiovivo-tarima-v1.webp`, `sprites/tiovivo-montura-v1.webp`,
`sprites/tiovivo-cosas-v1.webp` (3 × 2 casillas, apoyadas abajo; los dos fantasmas van hacia la izquierda),
`worlds/tiovivo-fondo-v1.webp` y `worlds/tiovivo-fondo-apaisado-v1.webp`.

Uso: uv run --with pillow --with numpy --with scipy python prototypes/tools/tiovivo-conde-recorte.py CARPETA_ORIGEN
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps
from scipy import ndimage

ASSETS = Path(__file__).resolve().parents[2] / "public" / "assets"


def abrir(carpeta, nombre):
    return Image.open(next(carpeta.glob(f"{nombre}.*"))).convert("RGB")


def sin_verde(imagen, distancia=110):
    """Quita el verde plano, también el encerrado; el halo del borde toma el color del píxel limpio más cercano."""
    a = np.array(imagen).astype(int)
    borde = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    lejos = np.sqrt(((a - np.median(borde, axis=0)) ** 2).sum(axis=2))
    alfa = ndimage.binary_erosion(lejos >= distancia)
    dentro = ndimage.binary_erosion(alfa, iterations=2)
    exceso = a[..., 1] - np.maximum(a[..., 0], a[..., 2])
    sucio = alfa & ~dentro & (exceso > 45)
    filas, columnas = ndimage.distance_transform_edt(~(alfa & ~sucio), return_distances=False, return_indices=True)
    a = np.where(sucio[..., None], a[filas, columnas], a)
    return Image.fromarray(np.dstack([a.astype(np.uint8), (alfa * 255).astype(np.uint8)]), "RGBA")


def piezas(rgba, cuantas):
    """Las `cuantas` piezas más grandes, cada una con lo que casi la toca (las bombillas del techo): (dibujo, x, y)."""
    alfa = np.array(rgba)[..., 3] > 0
    marcas, n = ndimage.label(ndimage.binary_dilation(alfa, iterations=4))
    areas = ndimage.sum(alfa, marcas, index=range(1, n + 1))
    salida = []
    for i in np.argsort(areas)[::-1][:cuantas]:
        suya = alfa & (marcas == i + 1)
        caja = ndimage.find_objects(suya.astype(int))[0]
        trozo = np.array(rgba)[caja].copy()
        trozo[..., 3][~suya[caja]] = 0
        salida.append((Image.fromarray(trozo, "RGBA"), caja[1].start, caja[0].start))
    return salida


def guardar(imagen, ruta, quality=92):
    imagen.save(ASSETS / ruta, "WEBP", method=6, quality=quality)
    print(f"escrita {ruta} {imagen.size}")


def pies(imagen):
    """El centro de lo que toca el suelo, para que el cuerpo no salte de una pose a otra."""
    abajo = np.array(imagen)[-max(1, imagen.height // 12):, :, 3] > 0
    return int(round(np.nonzero(abajo)[1].mean()))


def hoja(filas, ruta, ancla):
    """Casillas iguales, con el ancla de cada pieza en el centro y apoyadas abajo."""
    todas = [i for fila in filas for i in fila]
    medio = max(max(ancla(i), i.width - ancla(i)) for i in todas) + 2
    alto = max(i.height for i in todas) + 4
    lienzo = Image.new("RGBA", (2 * medio * len(filas[0]), alto * len(filas)))
    for f, fila in enumerate(filas):
        for c, i in enumerate(fila):
            lienzo.alpha_composite(i, ((2 * c + 1) * medio - ancla(i), (f + 1) * alto - i.height))
    guardar(lienzo, ruta)


def main(carpeta):
    poses = sorted(piezas(sin_verde(abrir(carpeta, "conde-poses")), 4), key=lambda p: p[1])
    hoja([[i for i, _, _ in poses]], "sprites/tiovivo-conde-v1.webp", pies)

    techo, *abajo = sorted(piezas(sin_verde(abrir(carpeta, "tiovivo")), 3), key=lambda p: p[2])
    tarima, montura = sorted(abajo, key=lambda p: p[1])
    for (imagen, _, _), nombre in ((techo, "techo"), (tarima, "tarima"), (montura, "montura")):
        guardar(imagen, f"sprites/tiovivo-{nombre}-v1.webp")

    cosas = sorted(piezas(sin_verde(abrir(carpeta, "cosas")), 6), key=lambda p: p[2])
    filas = [[i for i, _, _ in sorted(fila, key=lambda p: p[1])] for fila in (cosas[:3], cosas[3:])]
    # El primer fantasma viene mirando al otro lado.
    filas[0][2] = ImageOps.mirror(filas[0][2])
    hoja(filas, "sprites/tiovivo-cosas-v1.webp", lambda i: i.width // 2)

    guardar(abrir(carpeta, "fondo"), "worlds/tiovivo-fondo-v1.webp", 82)
    guardar(abrir(carpeta, "fondo-apaisado"), "worlds/tiovivo-fondo-apaisado-v1.webp", 82)


if __name__ == "__main__":
    main(Path(sys.argv[1]))
