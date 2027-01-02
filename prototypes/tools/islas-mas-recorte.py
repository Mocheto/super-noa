"""Recorta y exporta el arte de las pantallas R-4 a R-6 y H-4 a H-6 (docs/art/islas-mas-v1.md).

Entrada: una carpeta con las dos láminas del dossier (`gato` y `ballena`).

Salida en public/assets/:
  atlases/isla-gato-v1.webp      el gato por piezas, el cascabel, el nudo, la llave y las ratoneras, una por color, en los recortes de `GATO`
  atlases/isla-ballena-v1.webp   la ballena, su cola y su chorro, el muñeco, los pingüinitos y el nido, en los de `BALLENA`
                                 (los dos en `extra/extraArte.ts`)
  stickers/world-19b-v1 y stickers/world-22b-v1

Uso: uv run --with pillow --with numpy --with scipy python prototypes/tools/islas-mas-recorte.py CARPETA_ORIGEN
"""
import importlib.util
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps

_spec = importlib.util.spec_from_file_location("abeja", Path(__file__).with_name("isla-abeja-recorte.py"))
abeja = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(abeja)
taller, con_borde, empaquetar = abeja.taller, abeja.con_borde, abeja.empaquetar
abrir, guardar, sin_verde, rejilla = taller.abrir, taller.guardar, taller.sin_verde, taller.rejilla
# Los de `COLORES` en `extraRendering.ts`.
COLORES = ["#ff6f7d", "#58b8ff", "#6fd06a", "#ffd23d", "#c58bff", "#ff9d4d", "#f4f4ff", "#ff8fd0"]


def al(dibujo, alto):
    """Al doble de como se ve en el juego, para que no viajen píxeles de más."""
    return dibujo.resize((round(dibujo.width * alto / dibujo.height), alto), Image.LANCZOS)


def tenida(puerta, color):
    """El marco claro, multiplicado por el color de su pareja; el hueco y el contorno se quedan."""
    a = np.array(puerta).astype(float)
    rgb = np.array([int(color[i:i + 2], 16) for i in (1, 3, 5)])
    luz = a[..., :3].mean(axis=2)
    claro = luz > 105
    a[claro, :3] = np.clip(luz[claro][:, None] * rgb / 232, 0, 255)
    return Image.fromarray(a.astype(np.uint8), "RGBA")


def pegatinas(dibujos, ruta):
    hoja = Image.new("RGBA", (1200, 400))
    for i, dibujo in enumerate(dibujos):
        hoja.alpha_composite(con_borde(dibujo), (i * 400 + 16, 16))
    guardar(hoja, ruta)


def gato(carpeta):
    (duerme, guina, mira, cuerpo), (pata, cascabel, nudo, puerta), (llave, *suyas) = rejilla(sin_verde(abrir(carpeta, "gato")), 3, 4)
    piezas = {"duerme": duerme, "avisa": guina, "mira": mira, "cuerpo": cuerpo, "pata": pata, "cascabel": al(cascabel, 96), "nudo": al(nudo, 88), "llave": al(llave, 120)}
    piezas |= {f"puerta{i}": al(tenida(puerta, color), 172) for i, color in enumerate(COLORES)}
    empaquetar(piezas, "atlases/isla-gato-v1.webp")
    pegatinas(suyas, "stickers/world-19b-v1.webp")


def ballena(carpeta):
    (cuerpo, cola, chorro, muneco), (anda, triste, contento, nada), (nido, *suyas) = rejilla(sin_verde(abrir(carpeta, "ballena")), 3, 4)
    # Vino mirando a la izquierda; en el juego, todo mira a la derecha y se le da la vuelta.
    empaquetar({
        "cuerpo": ImageOps.mirror(cuerpo), "cola": cola, "chorro": chorro, "muneco": al(muneco, 170),
        "anda": al(anda, 108), "triste": al(triste, 104), "contento": al(contento, 108), "nada": al(nada, 70), "nido": nido,
    }, "atlases/isla-ballena-v1.webp")
    pegatinas(suyas, "stickers/world-22b-v1.webp")


if __name__ == "__main__":
    origen = Path(sys.argv[1])
    gato(origen)
    ballena(origen)
