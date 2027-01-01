"""Recorta el arte de las mejoras de la madriguera (docs/art/casa-madriguera-mejoras-v1.md).

Entrada: la carpeta con las láminas tal como salen del generador (tierra, cuevas-nuevas, escondites-nuevos, comidas,
canela-nuevas, algodon-nuevas, camas, estantes, juguetes y tesoros). Salida (public/assets/sprites, WebP sin pérdida),
con las medidas repetidas en `src/game/casaMadrigueraMejorasArte.ts`:

- casa-madriguera-tierra-v1: 2 celdas de 96 × 72 (tierra removida; con destellos), con el pie en la fila 68.
- casa-madriguera-cuevas-v1: 2 celdas de 208 × 168 (bodega de flores y cuarto de juguetes), fuera del óvalo, transparente.
- casa-conejo-escondites2-v1: 4 celdas de 200 × 140 (tarro, banco, tambor y balancín), apoyadas abajo.
- casa-comidas-conejo-v1: 3 celdas de 128 × 128 (lechuga, diente de león y trébol).
- casa-conejo-{canela,algodon}-nuevas-v1: 2 celdas de 180 × 200 (panza arriba y tamborilear), con el suelo en la fila 196
  y a la escala de los cuadros de siempre.
- casa-madriguera-camas-v1: 5 celdas de 150 × 130; casa-madriguera-estantes-v1: 5 celdas de 104 × 96;
  casa-madriguera-juguetes-v1: 5 celdas de 128 × 110; casa-madriguera-tesoros-v1: 5 celdas de 96 × 96.

La lámina de estantes trae seis (dos casi iguales, de tarros): se descarta la segunda de la fila de abajo.

Uso: uv run --with pillow --with numpy --with scipy python prototypes/tools/casa-madriguera-mejoras-recorte.py CARPETA
"""
import importlib.util
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

spec = importlib.util.spec_from_file_location("bosque", Path(__file__).with_name("casa-bosque-recorte.py"))
b = importlib.util.module_from_spec(spec)
spec.loader.exec_module(b)


def piezas(folder, nombre, fondo, total, min_area=900, por_filas=False):
    """Las `total` piezas mayores, con las motas cercanas pegadas; de izquierda a derecha (o por filas, si se pide)."""
    rgba = b.sin_fondo(b.load(folder, nombre), fondo)
    if por_filas:
        return b.piezas(rgba, total, min_area)
    labels, _ = ndimage.label(rgba[..., 3] > 0, structure=np.ones((3, 3)))
    cajas = ndimage.find_objects(labels)
    items = [(i + 1, int((labels[c] == i + 1).sum()), c[1].start, c[1].stop, c[0].start, c[0].stop) for i, c in enumerate(cajas)]
    grandes = sorted([it for it in items if it[1] >= min_area], key=lambda it: -it[1])[:total]
    if len(grandes) != total:
        raise SystemExit(f"{nombre}: se esperaban {total} piezas y hay {len(grandes)}")
    miembros = {g[0]: [g[0]] for g in grandes}
    for it in items:
        if it in grandes or it[1] < 12:
            continue
        cx, cy = (it[2] + it[3]) / 2, (it[4] + it[5]) / 2
        cerca = min(grandes, key=lambda g: np.hypot(max(g[2] - cx, 0, cx - g[3]), max(g[4] - cy, 0, cy - g[5])))
        if np.hypot(max(cerca[2] - cx, 0, cx - cerca[3]), max(cerca[4] - cy, 0, cy - cerca[5])) < 40:
            miembros[cerca[0]].append(it[0])
    return [b.recorte(rgba, np.isin(labels, miembros[g[0]])) for g in sorted(grandes, key=lambda g: g[2])]


def a_celda(d, ancho, alto, caja, pie):
    """Un dibujo ajustado a `caja` (ancho, alto), centrado y apoyado a `pie` px del borde de abajo."""
    f = min(caja[0] / d.width, caja[1] / d.height)
    d = b.escalar(d, f)
    out = Image.new("RGBA", (ancho, alto))
    out.alpha_composite(d, ((ancho - d.width) // 2, alto - pie - d.height))
    return out


def hoja(celdas):
    out = Image.new("RGBA", (sum(c.width for c in celdas), celdas[0].height))
    x = 0
    for c in celdas:
        out.alpha_composite(c, (x, 0))
        x += c.width
    return out


def main(folder):
    # Tierra removida: las dos a la misma escala.
    dibujos = piezas(folder, "tierra", "verde", 2)
    f = 84 / dibujos[0].width
    celdas = []
    for d in dibujos:
        d = b.escalar(d, f)
        c = Image.new("RGBA", (96, 72))
        c.alpha_composite(d, ((96 - d.width) // 2, 68 - d.height + (0 if d.height <= 68 else 0)) if d.height <= 68 else ((96 - d.width) // 2, 0))
        celdas.append(c)
    b.guardar(hoja(celdas), b.SPRITES / "casa-madriguera-tierra-v1.webp")

    # Las cuevas: el óvalo entero (fuera de él, transparente).
    ovalos = piezas(folder, "cuevas-nuevas", "verde", 2, 5000)
    b.guardar(hoja([a_celda(d, 208, 168, (204, 164), 2) for d in ovalos]), b.SPRITES / "casa-madriguera-cuevas-v1.webp")

    b.guardar(hoja([a_celda(d, 200, 140, (190, 125), 6) for d in piezas(folder, "escondites-nuevos", "magenta", 4)]), b.SPRITES / "casa-conejo-escondites2-v1.webp")
    b.guardar(hoja([a_celda(d, 128, 128, (120, 120), 4) for d in piezas(folder, "comidas", "magenta", 3)]), b.SPRITES / "casa-comidas-conejo-v1.webp")

    # Canela y Algodón: a la escala del cuadro de «sentado» de su hoja de siempre.
    for nombre in ("canela", "algodon"):
        sentado = Image.open(b.SPRITES / f"casa-conejo-{nombre}-v1.webp").convert("RGBA").crop((0, 0, 180, 200))
        alto = sentado.getbbox()[3] - sentado.getbbox()[1]
        # En las dos láminas, de izquierda a derecha: panza arriba y tamborilear.
        panza, tambor = piezas(folder, f"{nombre}-nuevas", "verde", 2)
        f = alto / tambor.height
        celdas = []
        for d in (panza, tambor):
            d = b.escalar(d, f)
            if d.width > 176 or d.height > 190:
                d = b.escalar(d, min(176 / d.width, 190 / d.height))
            c = Image.new("RGBA", (180, 200))
            c.alpha_composite(d, ((180 - d.width) // 2, 196 - d.height))
            celdas.append(c)
        b.guardar(hoja(celdas), b.SPRITES / f"casa-conejo-{nombre}-nuevas-v1.webp")

    b.guardar(hoja([a_celda(d, 150, 130, (140, 128), 2) for d in piezas(folder, "camas", "magenta", 5)]), b.SPRITES / "casa-madriguera-camas-v1.webp")
    estantes = piezas(folder, "estantes", "magenta", 6, por_filas=True)
    elegidos = [estantes[i] for i in (0, 1, 4, 2, 5)]
    b.guardar(hoja([a_celda(d, 104, 96, (100, 92), 2) for d in elegidos]), b.SPRITES / "casa-madriguera-estantes-v1.webp")
    b.guardar(hoja([a_celda(d, 128, 110, (122, 104), 2) for d in piezas(folder, "juguetes", "magenta", 5)]), b.SPRITES / "casa-madriguera-juguetes-v1.webp")
    b.guardar(hoja([a_celda(d, 96, 96, (88, 88), 4) for d in piezas(folder, "tesoros", "magenta", 5, 600)]), b.SPRITES / "casa-madriguera-tesoros-v1.webp")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
