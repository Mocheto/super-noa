"""Recorta y exporta el arte de las pantallas B-4 a B-6 (docs/art/isla-abeja-mas-v1.md).

Entrada: una carpeta con la lámina del dossier (`miel`).

Salida en public/assets/:
  atlases/isla-miel-v1.webp     la miel, el cuenco (vacío y con cada polen), la luciérnaga, la flor de luz y su escalón, en los recortes de `MIEL` (`extra/extraArte.ts`)
  stickers/world-21b-v1.webp

Uso: uv run --with pillow --with numpy --with scipy python prototypes/tools/isla-abeja-mas-recorte.py CARPETA_ORIGEN
"""
import importlib.util
import sys
from pathlib import Path

import numpy as np
from PIL import Image

_spec = importlib.util.spec_from_file_location("mas", Path(__file__).with_name("islas-mas-recorte.py"))
mas = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(mas)


def lleno(cuenco, color):
    """La crema de dentro del cuenco, del color del polen."""
    a = np.array(cuenco).astype(float)
    crema = (a[..., 0] > 205) & (a[..., 1] > 170) & (a[..., 2] > 115) & (a[..., 0] > a[..., 2] + 12) & (a[..., 3] > 0)
    a[crema, :3] = np.clip(a[crema, :3].mean(axis=1)[:, None] * np.array(color) / 232, 0, 255)
    return Image.fromarray(a.astype(np.uint8), "RGBA")


if __name__ == "__main__":
    (pared, techo, gota, cuenco), (arriba, abajo, dormida, despierta), (escalon, *suyas) = mas.rejilla(mas.sin_verde(mas.abrir(Path(sys.argv[1]), "miel")), 3, 4)
    piezas = {"pared": pared, "techo": techo, "gota": mas.al(gota, 60), "cuenco": cuenco}
    piezas |= {f"cuenco_{nombre}": lleno(cuenco, color) for nombre, color in mas.abeja.POLEN.items()}
    piezas |= {"luzArriba": mas.al(arriba, 120), "luzAbajo": mas.al(abajo, 120), "dormida": dormida, "despierta": despierta, "escalon": escalon}
    mas.empaquetar(piezas, "atlases/isla-miel-v1.webp")
    mas.pegatinas(suyas, "stickers/world-21b-v1.webp")
