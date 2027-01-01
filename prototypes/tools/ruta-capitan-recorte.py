"""Recorta y exporta el arte de «La ruta del tesoro» (docs/art/capitan-celeste-ruta-v1.md).

Entrada: una carpeta con `capitan-poses` (4 en fila) y `piezas` (arriba el barco del Capitán; abajo el barquito y el
cofre cerrado y abierto) sobre verde plano, y `fondo` y `fondo-apaisado` enteros, con cualquier extensión.

Salida en public/assets/: `sprites/ruta-capitan-v1.webp` (4 casillas, con los pies en el centro de abajo),
`sprites/ruta-barco-capitan-v1.webp`, `sprites/ruta-barquito-v1.webp`, `sprites/ruta-cofre-v1.webp` (2 casillas: cerrado y
abierto, con la misma base), `worlds/ruta-fondo-v1.webp` y `worlds/ruta-fondo-apaisado-v1.webp`.

Uso: uv run --with pillow --with numpy --with scipy python prototypes/tools/ruta-capitan-recorte.py CARPETA_ORIGEN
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
    """Quita el verde plano, también el encerrado. La joya verde del cofre se respeta: solo se limpia el halo del borde."""
    a = np.array(imagen).astype(int)
    exceso = a[..., 1] - np.maximum(a[..., 0], a[..., 2])
    alfa = exceso < 130
    borde = alfa & (ndimage.distance_transform_edt(alfa) < 4)
    sucio = borde & (exceso > 12)
    filas, columnas = ndimage.distance_transform_edt(~(alfa & ~sucio), return_distances=False, return_indices=True)
    a = np.where(sucio[..., None], a[filas, columnas], a)
    return np.dstack([a.astype(np.uint8), (alfa * 255).astype(np.uint8)])


def piezas(a, cuantas):
    """Las `cuantas` piezas más grandes, sin motas, con su esquina: (x, y, dibujo) de izquierda a derecha."""
    marcas, n = ndimage.label(a[..., 3] > 0, structure=np.ones((3, 3)))
    areas = ndimage.sum(a[..., 3] > 0, marcas, index=range(1, n + 1))
    salida = []
    for i in np.argsort(areas)[::-1][:cuantas] + 1:
        caja = ndimage.find_objects(marcas)[i - 1]
        trozo = a[caja].copy()
        trozo[..., 3][marcas[caja] != i] = 0
        salida.append((caja[1].start, caja[0].start, Image.fromarray(trozo, "RGBA")))
    return sorted(salida, key=lambda p: p[0])


def pies(dibujo):
    """El centro de las botas, para que los brazos y el sombrero no muevan el cuerpo."""
    alfa = np.array(dibujo)[..., 3] > 0
    columnas = np.flatnonzero(alfa[int(len(alfa) * 0.96):].any(axis=0))
    return int(columnas[0] + columnas[-1]) // 2


def hoja(dibujos, centros):
    """Una fila de casillas iguales, con la base abajo y el centro de cada dibujo en el de su casilla."""
    medio = max(max(c, i.width - c) for i, c in zip(dibujos, centros)) + 2
    alto = max(i.height for i in dibujos) + 2
    fila = Image.new("RGBA", (2 * medio * len(dibujos), alto))
    for n, (i, c) in enumerate(zip(dibujos, centros)):
        fila.alpha_composite(i, ((2 * n + 1) * medio - c, alto - i.height))
    return fila


def guardar(imagen, ruta, **ajustes):
    imagen.save(ASSETS / ruta, "WEBP", method=6, **ajustes)
    print(f"escrita {ruta} {imagen.size}")


def camino_barato(coste):
    """El corte vertical que menos se nota: una columna por fila, moviéndose como mucho una de fila en fila."""
    suma = coste.copy()
    for y in range(1, len(suma)):
        p = np.pad(suma[y - 1], 1, constant_values=np.inf)
        suma[y] += np.minimum(np.minimum(p[:-2], p[1:-1]), p[2:])
    x = int(suma[-1].argmin())
    total, corte = float(suma[-1].min()), [x]
    for y in range(len(suma) - 2, -1, -1):
        a = max(0, x - 1)
        x = a + int(suma[y][a:x + 2].argmin())
        corte.append(x)
    return total, corte[::-1]


def tapar_costuras(imagen, costuras=(448, 896), arriba=0.815, medio=80, sin_islas=(280, 1060)):
    """El fondo apaisado llegó con las nubes de abajo partidas en dos sitios: se tapa cada corte con otro trozo de nubes."""
    a = np.asarray(imagen.convert("RGB")).astype(float)
    alto = len(a)
    y0, original = int(alto * arriba), a.copy()
    for c in costuras:
        hueco, mejor = original[y0:, c - medio:c + medio], None
        for origen in range(*sin_islas, 2):
            if any(abs(origen - otra) < medio + 4 for otra in costuras):
                continue
            for paso in (1, -1):
                trozo = original[y0:, origen - medio:origen + medio][:, ::paso]
                dif = np.abs(trozo - hueco).sum(2)
                izq, der = camino_barato(dif[:, :medio - 6]), camino_barato(dif[:, medio + 6:])
                total = izq[0] + der[0]
                if mejor is None or total < mejor[0]:
                    mejor = (total, trozo, izq[1], der[1])
        _, trozo, izq, der = mejor
        for y in range(alto - y0):
            i, d = izq[y], medio + 6 + der[y]
            fuerza = min(1, y / 16)
            hueco_y = a[y0 + y, c - medio + i:c - medio + d]
            hueco_y[:] = trozo[y, i:d] * fuerza + hueco_y * (1 - fuerza)
    return Image.fromarray(a.round().astype("uint8"))


def main(carpeta):
    poses = [i for _, _, i in piezas(sin_verde(abrir(carpeta, "capitan-poses")), 4)]
    guardar(hoja(poses, [pies(i) for i in poses]), "sprites/ruta-capitan-v1.webp", quality=90)

    todas = piezas(sin_verde(abrir(carpeta, "piezas")), 4)
    barco = min(todas, key=lambda p: p[1])
    barquito, cerrado, abierto = [p[2] for p in todas if p is not barco]
    guardar(barco[2], "sprites/ruta-barco-capitan-v1.webp", quality=90)
    guardar(barquito, "sprites/ruta-barquito-v1.webp", lossless=True)
    guardar(hoja([cerrado, abierto], [cerrado.width // 2, abierto.width // 2]), "sprites/ruta-cofre-v1.webp", quality=90)

    guardar(abrir(carpeta, "fondo"), "worlds/ruta-fondo-v1.webp", quality=88)
    guardar(tapar_costuras(abrir(carpeta, "fondo-apaisado")), "worlds/ruta-fondo-apaisado-v1.webp", quality=88)


if __name__ == "__main__":
    main(Path(sys.argv[1]))
