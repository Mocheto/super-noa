"""Recorta y exporta el arte de la corona, el arroyo y «¡Ven!» (docs/art/casa-ciervos-acciones-v1.md).

Entrada: la carpeta con fondo-arroyo, castana-poses, trebol-poses y piezas tal como salen del generador.
Salida (public/assets, WebP): worlds/casa-bosque-ciervos-v2 (la `v1`, sin arroyo, sigue en el juego hasta construir las
acciones), sprites/casa-bosque-{castana,trebol}-acciones-v1, sprites/casa-bosque-margaritas-v1 y
sprites/casa-bosque-corona-v1.

Uso: uv run --with pillow --with numpy --with scipy python prototypes/tools/casa-ciervos-acciones-recorte.py CARPETA_ORIGEN
"""
import importlib.util
import sys
from pathlib import Path

from PIL import Image

_spec = importlib.util.spec_from_file_location("bosque", Path(__file__).with_name("casa-bosque-recorte.py"))
b = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(b)

# (id, alto de la contenta de la hoja de siempre, celda), con los pies a 6 px. La de Trébol es más alta: de manos no cabe.
CIERVOS = (("castana", 166, (200, 192)), ("trebol", 136, (160, 160)))


def laminas(folder, nombre, cuantas, alto_fila):
    return b.piezas(b.sin_fondo(b.load(folder, nombre), "magenta"), cuantas, alto_fila=alto_fila)


def poses(folder):
    """0 y 1 chapotear, 2 resbalar, 3 sacudirse, 4 ladear la cabeza, 5 empujar con el hocico."""
    for nombre, alto, celda in CIERVOS:
        dibujos = laminas(folder, f"{nombre}-poses", 6, 200)
        factor = alto / dibujos[4].height
        cuadros = [b.escalar(d, factor) for d in dibujos]
        for i, d in enumerate(cuadros):
            if d.width > celda[0] or d.height > celda[1] - 6:
                raise SystemExit(f"{nombre} {i} ({d.width} × {d.height}) no cabe en {celda[0]} × {celda[1]}")
        b.guardar(b.hoja(cuadros, *celda, pie=6), b.SPRITES / f"casa-bosque-{nombre}-acciones-v1.webp")


def piezas(folder):
    margarita, capullo, corona = laminas(folder, "piezas", 3, 300)
    factor = 76 / margarita.height
    b.guardar(b.hoja([b.escalar(margarita, factor), b.escalar(capullo, factor)], 64, 80, pie=2), b.SPRITES / "casa-bosque-margaritas-v1.webp")
    b.guardar(b.escalar(corona, 72 / corona.width), b.SPRITES / "casa-bosque-corona-v1.webp")


def fondo(folder):
    img = b.load(folder, "fondo-arroyo").resize((1280, 540), Image.LANCZOS)
    b.guardar(img, b.WORLDS / "casa-bosque-ciervos-v2.webp", False)


def main(folder):
    fondo(folder)
    poses(folder)
    piezas(folder)


if __name__ == "__main__":
    main(Path(sys.argv[1]))
