"""Recorta y exporta el arte de «Las piedras de lava» (docs/art/dragona-rubi-lava-v1.md).

Entrada: una carpeta con `dragona-poses` (4 en fila) y `piezas` (piedra, piedra ancha e isla) sobre verde plano, y `fondo`
y `fondo-apaisado` enteros, con cualquier extensión. El recorte del verde es el de `nieve-osa-recorte.py`.

Salida en public/assets/: `sprites/lava-dragona-v1.webp` (4 casillas, con los pies en el centro de abajo),
`sprites/lava-piedra-v1.webp`, `sprites/lava-piedra-rubi-v1.webp`, `sprites/lava-isla-v1.webp` y
`worlds/lava-fondo-v1.webp` y `worlds/lava-fondo-apaisado-v1.webp`.

Uso: uv run --with pillow --with numpy --with scipy python prototypes/tools/lava-rubi-recorte.py CARPETA_ORIGEN
"""
import importlib.util
import sys
from pathlib import Path

ruta = Path(__file__).with_name("nieve-osa-recorte.py")
spec = importlib.util.spec_from_file_location("nieve", ruta)
nieve = importlib.util.module_from_spec(spec)
spec.loader.exec_module(nieve)


def en_fila(carpeta, nombre, cuantas):
    trozos = nieve.piezas(nieve.sin_verde(nieve.abrir(carpeta, nombre)), cuantas)
    return [dibujo for dibujo, _, _ in sorted(trozos, key=lambda p: p[1])]


def main(carpeta):
    nieve.hoja([en_fila(carpeta, "dragona-poses", 4)], "sprites/lava-dragona-v1.webp")
    for dibujo, nombre in zip(en_fila(carpeta, "piezas", 3), ("piedra", "piedra-rubi", "isla")):
        nieve.guardar(dibujo, f"sprites/lava-{nombre}-v1.webp")
    nieve.guardar(nieve.abrir(carpeta, "fondo"), "worlds/lava-fondo-v1.webp", 86)
    nieve.guardar(nieve.abrir(carpeta, "fondo-apaisado"), "worlds/lava-fondo-apaisado-v1.webp", 86)


if __name__ == "__main__":
    main(Path(sys.argv[1]))
