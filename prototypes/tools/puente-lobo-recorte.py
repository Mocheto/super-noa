"""Recorta y exporta el arte de «El puente del Gran Lobo» (docs/art/gran-lobo-puente-v1.md).

Entrada: una carpeta con `lobo-poses` (4 en fila) y `piezas` (dos tablas arriba; farol apagado, farol encendido y
madriguera abajo) sobre cian plano, y `rio` entera, con cualquier extensión.

Salida en public/assets/: `sprites/puente-lobo-v1.webp` (4 casillas iguales, con los pies en el centro de abajo),
`sprites/puente-tabla-v1.webp` y `puente-tabla-paso-v1.webp` (sin las cuerdas, que cortarían el camino entre tablas),
`sprites/puente-balsa-v1.webp` (la tabla clara alargada), `sprites/puente-farol-v1.webp` (apagado y encendido),
`sprites/puente-madriguera-v1.webp`, `sprites/puente-pino-v1.webp` y `sprites/puente-borde-v1.webp` (un pino y el borde
del río, sacados de `rio`, para los prados de la salida y la llegada) y `worlds/puente-rio-v1.webp`, que casa consigo
misma de arriba abajo.

Uso: uv run --with pillow --with numpy --with scipy python prototypes/tools/puente-lobo-recorte.py CARPETA_ORIGEN
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps
from scipy import ndimage

ASSETS = Path(__file__).resolve().parents[2] / "public" / "assets"
# Lo que se solapan el principio y el final del río para buscarles la costura.
SOLAPE = 200


def abrir(carpeta, nombre):
    return Image.open(next(carpeta.glob(f"{nombre}.*"))).convert("RGB")


def sin_cian(imagen, distancia=110):
    """Quita el cian plano, también el encerrado; el halo del borde toma el color del píxel limpio más cercano."""
    a = np.array(imagen).astype(int)
    borde = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    lejos = np.sqrt(((a - np.median(borde, axis=0)) ** 2).sum(axis=2))
    alfa = ndimage.binary_erosion(lejos >= distancia)
    dentro = ndimage.binary_erosion(alfa, iterations=2)
    exceso = np.minimum(a[..., 1], a[..., 2]) - a[..., 0]
    sucio = alfa & ~dentro & (exceso > 35)
    filas, columnas = ndimage.distance_transform_edt(~(alfa & ~sucio), return_distances=False, return_indices=True)
    a = np.where(sucio[..., None], a[filas, columnas], a)
    return Image.fromarray(np.dstack([a.astype(np.uint8), (alfa * 255).astype(np.uint8)]), "RGBA")


def piezas(rgba, cuantas):
    """Las `cuantas` piezas más grandes: (dibujo, x, y)."""
    alfa = np.array(rgba)[..., 3] > 0
    marcas, n = ndimage.label(ndimage.binary_dilation(alfa, iterations=3))
    areas = ndimage.sum(alfa, marcas, index=range(1, n + 1))
    salida = []
    for i in np.argsort(areas)[::-1][:cuantas]:
        suya = alfa & (marcas == i + 1)
        caja = ndimage.find_objects(suya.astype(int))[0]
        trozo = np.array(rgba)[caja].copy()
        trozo[..., 3][~suya[caja]] = 0
        salida.append((Image.fromarray(trozo, "RGBA"), caja[1].start, caja[0].start))
    return salida


def guardar(imagen, ruta, quality=92):
    imagen.save(ASSETS / ruta, "WEBP", method=6, quality=quality)
    print(f"escrita {ruta} {imagen.size}")


def hoja(dibujos, ruta, suelo, centro):
    """Casillas iguales, cada dibujo a su altura sobre el suelo común y con `centro` en medio."""
    medio = max(max(centro(i), i.width - centro(i)) for i, _, _ in dibujos) + 2
    arriba = min(y for _, _, y in dibujos)
    alto = suelo - arriba + 4
    lienzo = Image.new("RGBA", (2 * medio * len(dibujos), alto))
    for c, (i, _, y) in enumerate(dibujos):
        lienzo.alpha_composite(i, ((2 * c + 1) * medio - centro(i), y - arriba + 2))
    guardar(lienzo, ruta)


def tabla(pieza, tramos=1):
    """Solo la madera: los dos cantos y el centro entre los postes; el tercer tablón es el segundo dado la vuelta, sin la cuerda."""
    w = pieza.width
    canto, poste = 17, 54
    dentro = w - 2 * poste
    tablones = [pieza.crop((0, y, w, y + 66)) for y in (51, 117)]
    tablones.append(ImageOps.mirror(tablones[1]))
    lienzo = Image.new("RGBA", (2 * canto + dentro * tramos, 66 * 3))
    for f, t in enumerate(tablones):
        lienzo.paste(t.crop((0, 0, canto, 66)), (0, f * 66))
        for k in range(tramos):
            lienzo.paste(t.crop((poste, 0, w - poste, 66)), (canto + k * dentro, f * 66))
        lienzo.paste(t.crop((w - canto, 0, w, 66)), (canto + dentro * tramos, f * 66))
    return lienzo


def en_bucle(imagen):
    """Une el final con el principio por la costura que menos se nota, columna a columna."""
    a = np.array(imagen).astype(float)
    alto = a.shape[0] - SOLAPE
    arriba, abajo = a[:SOLAPE], a[alto:]
    coste = ((arriba - abajo) ** 2).sum(axis=2) + 1
    suma = coste.copy()
    for x in range(1, suma.shape[1]):
        antes = suma[:, x - 1]
        suma[:, x] += np.minimum(antes, np.minimum(np.r_[np.inf, antes[:-1]], np.r_[antes[1:], np.inf]))
    y = int(suma[:, -1].argmin())
    costura = [y]
    for x in range(suma.shape[1] - 1, 0, -1):
        desde = max(0, y - 1)
        y = desde + int(suma[desde:y + 2, x - 1].argmin())
        costura.append(y)
    costura = np.array(costura[::-1])
    salida = a[:alto].copy()
    # Por encima de la costura sigue el final de la lámina; por debajo empieza la de siempre.
    encima = np.arange(SOLAPE)[:, None] < costura[None, :]
    salida[:SOLAPE][encima] = abajo[encima]
    return Image.fromarray(salida.astype(np.uint8))


def pino(rio, caja):
    """Un pino suelto sobre la hierba lisa: fuera lo que se parece a la hierba y toca el borde de la caja."""
    a = np.array(rio.crop(caja)).astype(int)
    hierba = np.median(np.concatenate([a[0], a[:, 0], a[:, -1]]), axis=0)
    parecido = ndimage.binary_opening(np.sqrt(((a - hierba) ** 2).sum(axis=2)) < 26)
    marcas, _ = ndimage.label(parecido)
    fondo = np.isin(marcas, np.setdiff1d(np.unique(np.r_[marcas[0], marcas[-1], marcas[:, 0], marcas[:, -1]]), [0]))
    marcas, n = ndimage.label(ndimage.binary_opening(~fondo, iterations=2))
    alfa = marcas == 1 + int(np.argmax(ndimage.sum(np.ones_like(marcas), marcas, index=range(1, n + 1))))
    # Junto al tronco queda un trozo de sombra.
    alfa[78:, :22] = alfa[78:, 48:] = False
    return Image.fromarray(np.dstack([a.astype(np.uint8), (alfa * 255).astype(np.uint8)]), "RGBA")


def main(carpeta):
    poses = sorted(piezas(sin_cian(abrir(carpeta, "lobo-poses")), 4), key=lambda p: p[1])
    # Todas miran a la izquierda, con la cola a la derecha: el cuerpo queda algo antes de la mitad.
    hoja(poses, "sprites/puente-lobo-v1.webp", max(y + i.height for i, _, y in poses), lambda i: round(i.width * 0.47))

    todas = sorted(piezas(sin_cian(abrir(carpeta, "piezas")), 5), key=lambda p: p[2])
    clara, oscura = (i for i, _, _ in sorted(todas[:2], key=lambda p: p[1]))
    apagado, encendido, madriguera = sorted(todas[2:], key=lambda p: p[1])
    guardar(tabla(clara), "sprites/puente-tabla-v1.webp")
    guardar(tabla(oscura), "sprites/puente-tabla-paso-v1.webp")
    guardar(tabla(clara, 5), "sprites/puente-balsa-v1.webp")
    hoja([apagado, encendido], "sprites/puente-farol-v1.webp", apagado[2] + apagado[0].height, lambda i: i.width // 2)
    guardar(madriguera[0], "sprites/puente-madriguera-v1.webp")

    rio = abrir(carpeta, "rio")
    guardar(pino(rio, (306, 470, 372, 566)), "sprites/puente-pino-v1.webp")
    # La orilla izquierda, tumbada: el agua arriba y la hierba abajo.
    guardar(rio.crop((444, 100, 484, 520)).rotate(90, expand=True), "sprites/puente-borde-v1.webp")
    guardar(en_bucle(rio), "worlds/puente-rio-v1.webp", 86)


if __name__ == "__main__":
    main(Path(sys.argv[1]))
