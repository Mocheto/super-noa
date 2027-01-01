"""Recorta y exporta lo que han perdido los amigos (docs/art/encargos-amigos-v1.md).

Entrada: una carpeta con `objetos`, dos filas de cinco sobre verde plano. Salida: `encargos-objetos-v1.webp`, 5 × 2
celdas de 128, cada objeto apoyado abajo, en el orden de `ENCARGOS` (`src/game/progreso/encargos.ts`).

Uso: uv run --with pillow --with numpy --with scipy python prototypes/tools/encargos-recorte.py CARPETA_ORIGEN
"""
import sys
from importlib import import_module
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
puesto = import_module("casa-puesto-recorte")
CELDA, LADO = 128, 120


def main(carpeta):
    lamina = puesto.sin_verde(next(carpeta.glob("objetos.*")))
    medio = lamina.shape[0] // 2
    lienzo = Image.new("RGBA", (CELDA * 5, CELDA * 2))
    for fila, mitad in enumerate((lamina[:medio], lamina[medio:])):
        for columna, objeto in enumerate(puesto.piezas(np.ascontiguousarray(mitad), 5)):
            pieza = puesto.reducir(objeto, LADO / max(objeto.size))
            lienzo.alpha_composite(pieza, (columna * CELDA + (CELDA - pieza.width) // 2, (fila + 1) * CELDA - 4 - pieza.height))
    lienzo.save(puesto.SPRITES / "encargos-objetos-v1.webp", "WEBP", lossless=True, method=6)


if __name__ == "__main__":
    main(Path(sys.argv[1]))
