"""Recorta y exporta el arte del Taller de las Pociones (docs/art/taller-pociones-v1.md).

Entrada: una carpeta con las láminas de la tabla del dossier (`raton`, `abeja`, `pinguina`, `dragona`, `mago`, `calderos`,
`piezas`, `terreno`, `fondo`, `fondo-apaisado`, `pegatinas`, `pegatinas-2`, `gatito` y `torre-mapa`), con cualquier extensión.

Salida en public/assets/: las cuatro formas de Noa y el mago en casillas iguales en fila, con los pies abajo y la cabeza
en el mismo sitio; `taller-calderos-v1` (caras arriba, calderos abajo); `taller-piezas-v1`, en casillas de 232 por 300 con el pie abajo; `taller-terreno-v1`, con las piezas en los
recortes de `TERRENO` (`tallerArte.ts`); los fondos, las pegatinas, el gatito y la torre del mapa. Además
pone el sombrero del mago en los complementos de la casa, para el gatito Burbuja.

Uso: uv run --with pillow --with numpy --with scipy python prototypes/tools/taller-pociones-recorte.py CARPETA_ORIGEN
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ASSETS = Path(__file__).resolve().parents[2] / "public" / "assets"


def abrir(carpeta, nombre):
    return Image.open(next(carpeta.glob(f"{nombre}.*"))).convert("RGB")


def sin_verde(imagen):
    """Quita el verde plano, también el encerrado, y el reflejo verde del borde."""
    a = np.array(imagen).astype(int)
    exceso = a[..., 1] - np.maximum(a[..., 0], a[..., 2])
    alfa = exceso < 90
    borde = alfa & (ndimage.distance_transform_edt(alfa) < 4)
    sucio = borde & (exceso > 12)
    filas, columnas = ndimage.distance_transform_edt(~(alfa & ~sucio), return_distances=False, return_indices=True)
    a = np.where(sucio[..., None], a[filas, columnas], a)
    return np.dstack([a.astype(np.uint8), (alfa * 255).astype(np.uint8)])


def sin_verde_suave(imagen):
    """Para los dibujos de borde suave (pelo, bigotes, pompas): el verde que se mezcla pasa a transparencia."""
    a = np.array(imagen).astype(float)
    exceso = a[..., 1] - np.maximum(a[..., 0], a[..., 2])
    cerca = ndimage.distance_transform_edt(exceso < 200) < 14
    alfa = np.where(cerca, 1 - np.clip((exceso - 14) / 226, 0, 1), 1)
    alfa[alfa < .06] = 0
    verde = np.array([0, 254, 0])
    a = np.where(alfa[..., None] > 0, (a - (1 - alfa[..., None]) * verde) / np.maximum(alfa[..., None], .06), 0)
    a[..., 1] = np.where(cerca, np.minimum(a[..., 1], np.maximum(a[..., 0], a[..., 2]) + 6), a[..., 1])
    return Image.fromarray(np.dstack([np.clip(a, 0, 255), alfa * 255]).astype(np.uint8), "RGBA")


def rejilla(a, filas, columnas):
    """Las piezas más grandes, por filas y de izquierda a derecha."""
    alfa = a[..., 3] > 0
    marcas, n = ndimage.label(alfa, structure=np.ones((3, 3)))
    areas = ndimage.sum(alfa, marcas, index=range(1, n + 1))
    grandes = np.argsort(areas)[::-1][:filas * columnas] + 1
    # Lo suelto (el sombrero que salta) va con la pieza más cercana; las motas, fuera.
    f, c = ndimage.distance_transform_edt(~np.isin(marcas, grandes), return_distances=False, return_indices=True)
    duena, vale = marcas[f, c], alfa & np.isin(marcas, np.flatnonzero(areas >= 40) + 1)
    piezas = []
    for i in grandes:
        suya = vale & (duena == i)
        caja = ndimage.find_objects(suya.astype(int))[0]
        trozo = a[caja].copy()
        trozo[..., 3][~suya[caja]] = 0
        piezas.append((Image.fromarray(trozo, "RGBA"), caja[1].start, caja[0].stop))
    piezas.sort(key=lambda p: p[2])
    return [[d for d, _, _ in sorted(piezas[i * columnas:(i + 1) * columnas], key=lambda p: p[1])] for i in range(filas)]


def cabeza(dibujo):
    """El centro de la cabeza: así el pelo, la cola y las piernas no mueven el cuerpo de una pose a otra."""
    alfa = np.array(dibujo)[..., 3] > 0
    columnas = np.flatnonzero(alfa[:int(len(alfa) * .28)].any(axis=0))
    return int(columnas[0] + columnas[-1]) // 2


def guardar(imagen, ruta):
    """Sin pérdida lo pequeño y calidad 90 lo de más de 150 kB, como `scripts/webp.mjs`."""
    destino = ASSETS / ruta
    imagen.save(destino, "WEBP", lossless=True, quality=60, method=4)
    if destino.stat().st_size > 150_000:
        imagen.save(destino, "WEBP", quality=90, alpha_quality=100, method=6)
    print(f"{ruta} {imagen.size} {destino.stat().st_size // 1000} kB")


def hoja(dibujos, ruta, centros=None):
    centros = centros or [cabeza(d) for d in dibujos]
    medio = max(max(c, d.width - c) for d, c in zip(dibujos, centros)) + 2
    alto = max(d.height for d in dibujos) + 2
    lienzo = Image.new("RGBA", (2 * medio * len(dibujos), alto))
    for i, (d, c) in enumerate(zip(dibujos, centros)):
        lienzo.alpha_composite(d, ((2 * i + 1) * medio - c, alto - d.height))
    guardar(lienzo, ruta)
    print("   de pie:", dibujos[0].height, "tumbada:", dibujos[-1].size)


def encajar(dibujo, ancho, alto):
    escala = min(ancho / dibujo.width, alto / dibujo.height)
    dibujo = dibujo.resize((round(dibujo.width * escala), round(dibujo.height * escala)), Image.LANCZOS)
    lienzo = Image.new("RGBA", (ancho, alto))
    lienzo.alpha_composite(dibujo, ((ancho - dibujo.width) // 2, (alto - dibujo.height) // 2))
    return lienzo


def sombrero_de_burbuja(mago):
    """El sombrero del mago, solo, en la celda 16 de los complementos de la casa: lo lleva el gatito del mundo 18."""
    a = np.array(mago)
    r, g, b, alfa = (a[..., i].astype(int) for i in range(4))
    morado = (alfa > 0) & (b > r + 25) & (b > g + 45)
    # Con sus estrellas, que están en la mitad de arriba.
    dorado = (alfa > 0) & (r > 190) & (g > 165) & (b < 125)
    dorado[len(a) // 3:] = False
    marcas, _ = ndimage.label(ndimage.binary_closing(morado | dorado, iterations=3))
    suyo = ndimage.binary_fill_holes(marcas == np.bincount(marcas[:len(a) // 3][marcas[:len(a) // 3] > 0]).argmax())
    # El contorno oscuro que lo rodea, sin la cara ni el pelo.
    suyo |= ndimage.binary_dilation(suyo, iterations=5) & (alfa > 0) & (r + g + b < 260) & (r < b + 10)
    a[..., 3] = suyo * 255
    sombrero = Image.fromarray(a, "RGBA")
    sombrero = sombrero.crop(sombrero.getbbox())
    sombrero = sombrero.resize((136, round(sombrero.height * 136 / sombrero.width)), Image.NEAREST)
    ruta = "sprites/casa-complementos-v1.webp"
    lienzo = Image.new("RGBA", (16 * 200, 170))
    lienzo.paste(Image.open(ASSETS / ruta).convert("RGBA").crop((0, 0, 3000, 170)), (0, 0))
    lienzo.alpha_composite(sombrero, (15 * 200 + 32, 170 - sombrero.height))
    guardar(lienzo, ruta)


def pegatinas(carpeta):
    """Tres por lámina: las seis primeras y las del segundo piso."""
    filas = [*rejilla(sin_verde(abrir(carpeta, "pegatinas")), 2, 3), *rejilla(sin_verde(abrir(carpeta, "pegatinas-2")), 1, 3)]
    for fila, nombre in zip(filas, ("world-18-v1", "world-18b-v1", "world-18c-v1")):
        lienzo = Image.new("RGBA", (3 * 400, 400))
        for i, pegatina in enumerate(fila):
            lienzo.alpha_composite(encajar(pegatina, 368, 368), (i * 400 + 16, 16))
        guardar(lienzo, f"stickers/{nombre}.webp")


def main(carpeta):
    for forma in ("raton", "abeja", "pinguina", "dragona"):
        poses = sum(rejilla(sin_verde(abrir(carpeta, forma)), 2, 3), [])
        centros = [cabeza(d) for d in poses]
        if forma == "pinguina":
            centros[5] = poses[5].width // 2
        hoja(poses, f"sprites/taller-{forma}-v1.webp", centros)

    mago = rejilla(sin_verde(abrir(carpeta, "mago")), 1, 5)[0]
    hoja(mago, "sprites/taller-mago-v1.webp", [d.width // 2 for d in mago])
    guardar(mago[0], "sprites/boss-mago-puf-v1-0.webp")
    guardar(mago[4], "sprites/boss-mago-puf-v1-1.webp")
    sombrero_de_burbuja(mago[0])

    caras, calderos = rejilla(sin_verde(abrir(carpeta, "calderos")), 2, 4)
    lienzo = Image.new("RGBA", (4 * 288, 480))
    for i, (cara, caldero) in enumerate(zip(caras, calderos)):
        lienzo.alpha_composite(encajar(cara, 240, 240), (i * 288 + 24, 0))
        lienzo.alpha_composite(caldero, (i * 288 + (288 - caldero.width) // 2, 480 - caldero.height))
    guardar(lienzo, "sprites/taller-calderos-v1.webp")

    lienzo = Image.new("RGBA", (5 * 232, 2 * 300))
    for j, fila in enumerate(rejilla(sin_verde(abrir(carpeta, "piezas")), 2, 5)):
        for i, pieza in enumerate(fila):
            print("   pieza", i, j, pieza.size)
            lienzo.alpha_composite(pieza, (i * 232 + (232 - pieza.width) // 2, (j + 1) * 300 - pieza.height))
    guardar(lienzo, "sprites/taller-piezas-v1.webp")

    terreno = Image.fromarray(sin_verde(abrir(carpeta, "terreno")), "RGBA")
    lienzo = Image.new("RGBA", (1000, 480))
    # Dos tablas (la segunda, del revés) y los tramos que se repiten sin que se note la junta.
    tabla = terreno.crop((672, 63, 709, 127))
    lienzo.paste(tabla, (640, 0))
    lienzo.paste(tabla.transpose(Image.FLIP_LEFT_RIGHT), (677, 0))
    for caja, sitio in (((228, 251, 545, 569), (0, 0)), ((799, 251, 1116, 569), (320, 0)), ((313, 312, 430, 377), (640, 70)),
                        ((307, 251, 386, 285), (640, 140)), ((307, 535, 386, 569), (640, 180)), ((228, 333, 262, 410), (640, 220)), ((511, 333, 545, 410), (680, 220)),
                        ((136, 626, 631, 687), (0, 325)), ((714, 626, 1209, 687), (0, 390))):
        lienzo.paste(terreno.crop(caja), sitio)
    guardar(lienzo.crop((0, 0, 760, 455)), "atlases/taller-terreno-v1.webp")

    guardar(abrir(carpeta, "fondo"), "worlds/taller-fondo-v1.webp")
    guardar(abrir(carpeta, "fondo-apaisado"), "worlds/taller-fondo-apaisado-v1.webp")

    pegatinas(carpeta)

    for nombre, ruta in (("gatito", "sprites/world-cat-18-v1.webp"), ("torre-mapa", "sprites/mapa-taller-v1.webp")):
        dibujo = sin_verde_suave(abrir(carpeta, nombre))
        guardar(encajar(dibujo.crop(dibujo.getchannel("A").getbbox()), 512, 512), ruta)


if __name__ == "__main__":
    main(Path(sys.argv[1]))
