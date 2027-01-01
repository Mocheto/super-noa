"""Devuelve a su celda los dibujos que invaden la de al lado en láminas ya publicadas.

Pegatinas (tres celdas en fila) de los mundos 2, 4, 6, 9, 14 y 15, y personajes del cielo y de la música (5 × 2: las
coronas de Aurora Celeste y los sombreros de Armonía asomaban bajo los enemigos). Cada dibujo se separa por componentes conexas, se encoge solo si no cabe y
se vuelve a pegar dentro de su celda. Repetirlo sobre una lámina ya corregida no la cambia.

Uso (desde la raíz): uv run --with pillow --with numpy --with scipy python prototypes/tools/recolocar-celdas.py
"""
import numpy as np
from PIL import Image
from scipy import ndimage

MARGEN = 4


def dibujos(imagen, cuantos):
    """Los `cuantos` componentes grandes, cada uno con los destellos y el borde suave que le quedan más cerca."""
    pixeles = np.array(imagen)
    pixeles[pixeles[..., 3] <= 8] = 0  # velo casi invisible del generador, que falsearía las cajas
    etiquetas, total = ndimage.label(pixeles[..., 3] > 16, structure=np.ones((3, 3)))
    areas = ndimage.sum_labels(np.ones_like(etiquetas), etiquetas, range(1, total + 1))
    grandes = np.argsort(areas)[::-1][:cuantos] + 1
    semillas = np.where(np.isin(etiquetas, grandes), etiquetas, 0)
    _, (filas, columnas) = ndimage.distance_transform_edt(semillas == 0, return_indices=True)
    duenos = semillas[filas, columnas]
    # Las piezas sueltas van enteras con un solo dueño.
    for suelta in set(range(1, total + 1)) - set(grandes):
        zona = etiquetas == suelta
        duenos[zona] = np.bincount(duenos[zona]).argmax()
    salida = []
    for grande in grandes:
        solo = pixeles.copy()
        solo[(duenos != grande) | (pixeles[..., 3] == 0)] = 0
        pieza = Image.fromarray(solo)
        caja = pieza.getchannel("A").getbbox()
        salida.append((caja, pieza.crop(caja)))
    return salida


def guardar(imagen, ruta, **opciones):
    imagen.save(ruta, "WEBP", method=6, **(opciones or {"lossless": True, "quality": 100}))


def pegatinas(mundo):
    ruta = f"public/assets/stickers/world-{mundo}-v1.webp"
    original = Image.open(ruta).convert("RGBA")
    celda = original.width // 3
    piezas = sorted(dibujos(original, 3), key=lambda d: d[0][0])
    if all(k * celda <= c[0] and c[2] <= (k + 1) * celda for k, (c, _) in enumerate(piezas)):
        return
    nueva = Image.new("RGBA", original.size)
    for k, (caja, pieza) in enumerate(piezas):
        escala = min(1, (celda - 2 * MARGEN) / pieza.width)
        if escala < 1:
            pieza = pieza.resize((round(pieza.width * escala), round(pieza.height * escala)), Image.LANCZOS)
        y = round((caja[1] + caja[3] - pieza.height) / 2)
        nueva.alpha_composite(pieza, (k * celda + (celda - pieza.width) // 2, y))
    guardar(nueva, ruta, quality=90, alpha_quality=100)  # las pegatinas se publican con pérdida


def personajes(nombre, cuantos):
    """Atlas de 5 × 2: enemigos arriba y las cinco poses del jefe abajo."""
    ruta = f"public/assets/atlases/{nombre}.webp"
    original = Image.open(ruta).convert("RGBA")
    ancho, alto = original.width / 5, original.height // 2
    piezas = dibujos(original, cuantos)
    filas = [sorted((d for d in piezas if (d[0][1] + d[0][3] > original.height) == abajo), key=lambda d: d[0][0])
             for abajo in (False, True)]
    reina = filas[1]
    if min(c[1] for c, _ in reina) >= alto:
        return
    # La misma escala para las cinco poses de la reina, con los pies en la misma línea.
    escala = min(1, (alto - 2 * MARGEN) / max(p.height for _, p in reina), (int(ancho) - 2 * MARGEN) / max(p.width for _, p in reina))
    suelo = max(c[3] for c, _ in reina)
    nueva = Image.new("RGBA", original.size)
    for fila, grupo in enumerate(filas):
        for k, (caja, pieza) in enumerate(grupo):
            y = caja[1]
            if fila == 1:
                pieza = pieza.resize((round(pieza.width * escala), round(pieza.height * escala)), Image.LANCZOS)
                y = max(alto + MARGEN, original.height - MARGEN - round((suelo - caja[3]) * escala) - pieza.height)
            izquierda = round(k * ancho) + MARGEN
            derecha = round((k + 1) * ancho) - MARGEN - pieza.width
            x = min(max(caja[0], izquierda), derecha)
            nueva.alpha_composite(pieza, (x, y))
    guardar(nueva, ruta)


for mundo in (2, 4, 6, 9, 14, 15):
    pegatinas(mundo)
personajes("sky-kingdom-characters-v1", 10)
personajes("music-characters-v1", 8)
