"""Recorta y exporta el arte de «La nieve de la Osa Boreal» (docs/art/osa-boreal-nieve-v1.md).

Entrada: una carpeta con `osa-poses` (5 en fila), `amigos` (el pingüino arriba y el zorro abajo, 4 poses de cada uno) y
`piezas` (muro, bola y bolón) sobre verde plano, y `fondo` y `fondo-apaisado` enteros, con cualquier extensión.

Salida en public/assets/: `sprites/nieve-osa-v1.webp` (5 casillas) y `sprites/nieve-amigos-v1.webp` (4 × 2), con los pies
en el centro de abajo, `sprites/nieve-muro-v1.webp`, `sprites/nieve-bola-v1.webp` y `sprites/nieve-bolon-v1.webp`
(cuadradas) y `worlds/nieve-fondo-v1.webp` y `worlds/nieve-fondo-apaisado-v1.webp`.

Uso: uv run --with pillow --with numpy --with scipy python prototypes/tools/nieve-osa-recorte.py CARPETA_ORIGEN
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ASSETS = Path(__file__).resolve().parents[2] / "public" / "assets"
# Cielo que sobra en el fondo apaisado: así el horizonte queda por encima de los muros.
CIELO_DE_MAS = 90


def abrir(carpeta, nombre):
    return Image.open(next(carpeta.glob(f"{nombre}.*"))).convert("RGB")


def sin_verde(imagen):
    """Quita el verde plano, también el encerrado; el halo del borde toma el color del píxel limpio más cercano."""
    a = np.array(imagen).astype(int)
    exceso = a[..., 1] - np.maximum(a[..., 0], a[..., 2])
    alfa = exceso < 90
    sucio = alfa & (exceso > 12)
    filas, columnas = ndimage.distance_transform_edt(~(alfa & ~sucio), return_distances=False, return_indices=True)
    a = np.where(sucio[..., None], a[filas, columnas], a)
    # Los contornos azules del borde también cogen algo de verde.
    borde = alfa & (ndimage.distance_transform_edt(alfa) < 7)
    a[..., 1] = np.where(borde, np.minimum(a[..., 1], (a[..., 0] + a[..., 2]) // 2 + 6), a[..., 1])
    return np.dstack([a.astype(np.uint8), (alfa * 255).astype(np.uint8)])


def piezas(a, cuantas):
    """Las `cuantas` piezas más grandes, cada una con los copos sueltos que tiene cerca: (dibujo, x, y)."""
    alfa = a[..., 3] > 0
    marcas, n = ndimage.label(alfa, structure=np.ones((3, 3)))
    areas = ndimage.sum(alfa, marcas, index=range(1, n + 1))
    grandes = np.argsort(areas)[::-1][:cuantas] + 1
    # Cada copo suelto va con la pieza grande más cercana; las motas del fondo, fuera.
    filas, columnas = ndimage.distance_transform_edt(~np.isin(marcas, grandes), return_distances=False, return_indices=True)
    duena = marcas[filas, columnas]
    vale = alfa & np.isin(marcas, np.flatnonzero(areas >= 12) + 1)
    salida = []
    for i in grandes:
        suya = vale & (duena == i)
        caja = ndimage.find_objects(suya.astype(int))[0]
        trozo = a[caja].copy()
        trozo[..., 3][~suya[caja]] = 0
        salida.append((Image.fromarray(trozo, "RGBA"), caja[1].start, caja[0].start))
    return salida


def pies(dibujo):
    """El centro de los pies, para que la capa, la cola o un brazo no muevan el cuerpo."""
    alfa = np.array(dibujo)[..., 3] > 0
    columnas = np.flatnonzero(alfa[int(len(alfa) * 0.93):].any(axis=0))
    return int(columnas[0] + columnas[-1]) // 2


def guardar(imagen, ruta, quality=92):
    imagen.save(ASSETS / ruta, "WEBP", method=6, quality=quality)
    print(f"escrita {ruta} {imagen.size}")


def hoja(filas, ruta):
    """Casillas iguales, con los pies en el centro de abajo."""
    todas = [d for fila in filas for d in fila]
    medio = max(max(pies(i), i.width - pies(i)) for i in todas) + 2
    alto = max(i.height for i in todas) + 2
    lienzo = Image.new("RGBA", (2 * medio * len(filas[0]), alto * len(filas)))
    for f, fila in enumerate(filas):
        for c, i in enumerate(fila):
            lienzo.alpha_composite(i, ((2 * c + 1) * medio - pies(i), (f + 1) * alto - i.height))
        print(ruta, "fila", f, "cuerpo", round(fila[0].height / alto, 3))
    guardar(lienzo, ruta)


def cuadrada(dibujo, ruta):
    lado = max(dibujo.size)
    lienzo = Image.new("RGBA", (lado, lado))
    lienzo.alpha_composite(dibujo, ((lado - dibujo.width) // 2, (lado - dibujo.height) // 2))
    guardar(lienzo, ruta)


def main(carpeta):
    por_x = lambda lista: [i for i, _, _ in sorted(lista, key=lambda p: p[1])]
    hoja([por_x(piezas(sin_verde(abrir(carpeta, "osa-poses")), 5))], "sprites/nieve-osa-v1.webp")

    amigos = sorted(piezas(sin_verde(abrir(carpeta, "amigos")), 8), key=lambda p: p[2] + p[0].height)
    hoja([por_x(amigos[:4]), por_x(amigos[4:])], "sprites/nieve-amigos-v1.webp")

    muro, bola, bolon = por_x(piezas(sin_verde(abrir(carpeta, "piezas")), 3))
    guardar(muro, "sprites/nieve-muro-v1.webp")
    cuadrada(bola, "sprites/nieve-bola-v1.webp")
    cuadrada(bolon, "sprites/nieve-bolon-v1.webp")

    guardar(abrir(carpeta, "fondo"), "worlds/nieve-fondo-v1.webp", 86)
    apaisado = abrir(carpeta, "fondo-apaisado")
    guardar(apaisado.crop((0, CIELO_DE_MAS, apaisado.width, apaisado.height)), "worlds/nieve-fondo-apaisado-v1.webp", 86)


if __name__ == "__main__":
    main(Path(sys.argv[1]))
