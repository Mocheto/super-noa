"""Recorta y exporta el arte de «La rueda de la Reina Arcoíris» (docs/art/reina-arcoiris-rueda-v1.md).

Entrada: una carpeta con `reina-poses` (4 en fila) y `piezas` (nube, aro y pie) sobre verde plano, y `fondo` y
`fondo-apaisado` enteros, con cualquier extensión.

Salida en public/assets/: `sprites/rueda-reina-v1.webp` (4 casillas, con los pies en el centro de abajo),
`sprites/rueda-nube-v1.webp`, `sprites/rueda-nubecita-v1.webp` (la misma, sin joya ni pico), `sprites/rueda-aro-v1.webp` (cuadrada), `sprites/rueda-pie-v1.webp`,
`worlds/rueda-fondo-v1.webp` y `worlds/rueda-fondo-apaisado-v1.webp`.

Uso: uv run --with pillow --with numpy --with scipy python prototypes/tools/rueda-reina-recorte.py CARPETA_ORIGEN
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ASSETS = Path(__file__).resolve().parents[2] / "public" / "assets"


def abrir(carpeta, nombre):
    return Image.open(next(carpeta.glob(f"{nombre}.*"))).convert("RGB")


def sin_verde(imagen):
    """Quita el verde plano, también el encerrado. El verde de la capa se respeta: solo se limpia el halo del borde."""
    a = np.array(imagen).astype(int)
    exceso = a[..., 1] - np.maximum(a[..., 0], a[..., 2])
    alfa = exceso < 130
    borde = alfa & (ndimage.distance_transform_edt(alfa) < 4)
    sucio = borde & (exceso > 12)
    filas, columnas = ndimage.distance_transform_edt(~(alfa & ~sucio), return_distances=False, return_indices=True)
    a = np.where(sucio[..., None], a[filas, columnas], a)
    # Los contornos azules también cogen algo de verde.
    azul = borde & (a[..., 2] > a[..., 0])
    a[..., 1] = np.where(azul, np.minimum(a[..., 1], (a[..., 0] + a[..., 2]) // 2 + 6), a[..., 1])
    return np.dstack([a.astype(np.uint8), (alfa * 255).astype(np.uint8)])


def piezas(a, cuantas):
    """Las `cuantas` piezas más grandes, de izquierda a derecha y sin motas."""
    marcas, n = ndimage.label(a[..., 3] > 0, structure=np.ones((3, 3)))
    areas = ndimage.sum(a[..., 3] > 0, marcas, index=range(1, n + 1))
    salida = []
    for i in np.argsort(areas)[::-1][:cuantas] + 1:
        caja = ndimage.find_objects(marcas)[i - 1]
        trozo = a[caja].copy()
        trozo[..., 3][marcas[caja] != i] = 0
        salida.append((caja[1].start, Image.fromarray(trozo, "RGBA")))
    return [dibujo for _, dibujo in sorted(salida, key=lambda p: p[0])]


def pies(dibujo):
    """El centro de los cascos, para que la capa y la cola no muevan el cuerpo."""
    alfa = np.array(dibujo)[..., 3] > 0
    columnas = np.flatnonzero(alfa[int(len(alfa) * 0.96):].any(axis=0))
    return int(columnas[0] + columnas[-1]) // 2


def sin_adornos(nube):
    """La misma nube sin la joya ni el pico, para los pies del arcoíris."""
    a = np.array(nube).astype(int)
    alfa = a[..., 3] > 0
    adorno = ndimage.binary_dilation(alfa & (a[..., 0] > a[..., 2] + 8) | alfa & (a[..., 0] > a[..., 1] + 8), iterations=5)
    a[adorno & alfa] = np.median(a[alfa & ~adorno], axis=0)
    # Donde estaba el pico, la nube se cierra a la altura de los lados, con su contorno.
    pico = np.flatnonzero(alfa[-8:].any(axis=0))
    izquierda, derecha = pico[0] - 8, pico[-1] + 9
    fondo = max(np.flatnonzero(alfa[:, izquierda])[-1], np.flatnonzero(alfa[:, derecha])[-1])
    a[fondo + 1:, :, 3] = 0
    a[fondo - 3:fondo + 1, izquierda:derecha] = a[fondo - 1, izquierda]
    return Image.fromarray(a.astype(np.uint8), "RGBA").crop((0, 0, nube.width, fondo + 1))


def guardar(imagen, ruta, **ajustes):
    imagen.save(ASSETS / ruta, "WEBP", method=6, **ajustes)
    print(f"escrita {ruta} {imagen.size}")


def main(carpeta):
    poses = piezas(sin_verde(abrir(carpeta, "reina-poses")), 4)
    medio = max(max(pies(i), i.width - pies(i)) for i in poses) + 2
    alto = max(i.height for i in poses) + 2
    hoja = Image.new("RGBA", (2 * medio * len(poses), alto))
    for c, i in enumerate(poses):
        hoja.alpha_composite(i, ((2 * c + 1) * medio - pies(i), alto - i.height))
    guardar(hoja, "sprites/rueda-reina-v1.webp", quality=90)

    nube, aro, pie = piezas(sin_verde(abrir(carpeta, "piezas")), 3)
    guardar(nube, "sprites/rueda-nube-v1.webp", lossless=True)
    guardar(sin_adornos(nube), "sprites/rueda-nubecita-v1.webp", lossless=True)
    guardar(aro.resize((max(aro.size),) * 2, Image.NEAREST), "sprites/rueda-aro-v1.webp", lossless=True)
    guardar(pie, "sprites/rueda-pie-v1.webp", lossless=True)

    guardar(abrir(carpeta, "fondo"), "worlds/rueda-fondo-v1.webp", quality=88)
    guardar(abrir(carpeta, "fondo-apaisado"), "worlds/rueda-fondo-apaisado-v1.webp", quality=88)


if __name__ == "__main__":
    main(Path(sys.argv[1]))
