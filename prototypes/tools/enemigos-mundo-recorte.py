"""Recorta los atlas de enemigos de la aldea, el taller, el almacén, el desierto y el tren (docs/art/enemigos-mundo-v2.md).

Cada atlas sale con tres casillas cuadradas de 256 px en una fila, una criatura por casilla, centrada, con los pies a
248 px y sin nada de las vecinas: `rendering.ts` dibuja cada casilla entera (un tercio del atlas).

Entrada: las láminas en pixel art tal como salen del generador sobre verde plano (`<nombre>.*` en CARPETA_ORIGEN, con
`<nombre>` = aldea, taller, almacen, desierto o tren). Salida: `<atlas>-v2.webp`, escalado sin suavizar.

Uso: uv run --with pillow --with numpy --with scipy python prototypes/tools/enemigos-mundo-recorte.py CARPETA_ORIGEN
"""
import importlib.util
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

_spec = importlib.util.spec_from_file_location("casa_recorte", Path(__file__).with_name("casa-recorte.py"))
casa = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(casa)

ATLASES = casa.ROOT / "public/assets/atlases"
CELDA = 256
PIES = 248  # fila de los pies dentro de la casilla (rendering.ts: MARGEN_PIES_CASILLA)
CABE = 236  # lado más largo de cada criatura

# nombre del original → atlas; las criaturas van de izquierda a derecha como en rendering.ts.
LAMINAS = {
    "aldea": "winter-village-enemies",   # muñeco de nieve, reno de cuerda, petirrojo
    "taller": "toy-factory-enemies",     # duende, robot de cuerda, pájaro de juguete
    "almacen": "gift-warehouse-enemies",  # regalo andarín, gnomo cartero, farolillo estrella
    "desierto": "desert-enemies",        # escarabajo, fénec, planta rodadora
    "tren": "train-enemies",             # maleta con ruedas, paloma revisora, ratón de cuerda
}


def atlas(rgba):
    piezas = sorted(casa.poses(rgba, 3, min_area=4000), key=lambda p: p["cuerpo"][0])
    hoja = Image.new("RGBA", (CELDA * 3, CELDA))
    for i, pieza in enumerate(piezas):
        img = casa.recorte(rgba, pieza)
        factor = CABE / max(img.width, img.height)
        size = (max(1, round(img.width * factor)), max(1, round(img.height * factor)))
        img = img.resize(size, Image.NEAREST)
        hoja.alpha_composite(img, (i * CELDA + (CELDA - img.width) // 2, PIES - img.height))
    return hoja


def guardar(hoja, salida):
    hoja.save(salida, "WEBP", lossless=True, method=6)
    print(f"escrita {salida.relative_to(casa.ROOT)} {hoja.size}")


def main():
    folder = Path(sys.argv[1])
    for stem, nombre in LAMINAS.items():
        if not any(folder.glob(f"{stem}.*")):
            print(f"sin {stem}: no se toca {nombre}-v2")
            continue
        rgba = casa.key_out(casa.load(folder, stem))
        r, g, b = (rgba[..., i].astype(int) for i in range(3))
        verde = (g > 150) & (g > r + 60) & (g > b + 60)  # restos del fondo pegados al contorno
        rgba[..., 3] = ndimage.binary_opening((rgba[..., 3] > 0) & ~verde, iterations=1) * 255
        guardar(atlas(rgba), ATLASES / f"{nombre}-v2.webp")


if __name__ == "__main__":
    main()
