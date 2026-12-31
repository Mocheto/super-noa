#!/usr/bin/env python3
"""Dibujos provisionales del puesto de manzanas (v0), hechos con formas a baja resolución, hasta que llegue su arte.

Uso: python3 prototypes/tools/casa-puesto-provisional.py   (necesita Pillow)
Escribe en public/assets/sprites: casa-puesto, casa-especiales, casa-castillo, casa-tren y casa-proyector.
"""
from math import cos, pi, sin
from pathlib import Path
from PIL import Image, ImageDraw

SALIDA = Path(__file__).resolve().parents[2] / "public/assets/sprites"
LINEA = (47, 29, 51, 255)
MADERA, MADERA2, MADERA3 = "#c9783f", "#a85a2c", "#e09a5a"
CARTON, CARTON2, CARTON3 = "#d9a567", "#b98147", "#edc38c"


def lienzo(ancho, alto):
    imagen = Image.new("RGBA", (ancho, alto))
    return imagen, ImageDraw.Draw(imagen)


def contorno(imagen):
    """Un píxel de contorno oscuro alrededor de lo pintado."""
    ancho, alto = imagen.size
    origen = imagen.copy().load()
    destino = imagen.load()
    for y in range(alto):
        for x in range(ancho):
            if origen[x, y][3]:
                continue
            if any(0 <= x + dx < ancho and 0 <= y + dy < alto and origen[x + dx, y + dy][3] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                destino[x, y] = LINEA
    return imagen


def guardar(imagen, nombre, escala):
    imagen.resize((imagen.width * escala, imagen.height * escala), Image.NEAREST).save(SALIDA / f"{nombre}.webp", lossless=True, quality=100, method=6)


def manzana(d, x, y, r=3):
    d.ellipse((x - r, y - r, x + r, y + r), fill="#e5484d", outline=LINEA)
    d.point((x - 1, y - 1), fill="#ffb3a8")
    d.line((x, y - r, x + 1, y - r - 2), fill="#5a8f3c")


def estrella(d, cx, cy, r, color, linea=None):
    puntos = [(cx + cos(-pi / 2 + i * pi / 5) * (r if i % 2 == 0 else r * .52), cy + sin(-pi / 2 + i * pi / 5) * (r if i % 2 == 0 else r * .52)) for i in range(10)]
    d.polygon(puntos, fill=color, outline=linea)


def puesto():
    imagen, d = lienzo(54, 58)
    # Postes, trastienda y mostrador.
    d.rectangle((6, 16, 47, 40), fill="#7a4a34")
    for x in (4, 46):
        d.rectangle((x, 12, x + 3, 55), fill=MADERA, outline=LINEA)
    # Balda con manzanas.
    d.rectangle((9, 27, 44, 29), fill=MADERA3, outline=LINEA)
    for x in (14, 22, 30, 38):
        manzana(d, x, 23)
    d.rectangle((2, 38, 51, 42), fill=MADERA3, outline=LINEA)
    d.rectangle((4, 42, 49, 55), fill=MADERA, outline=LINEA)
    for x in (13, 22, 31, 40):
        d.line((x, 43, x, 54), fill=MADERA2)
    # Cesta sobre el mostrador y manzana grande del cartel.
    for x in (33, 38, 43):
        manzana(d, x, 34)
    d.rectangle((29, 35, 46, 39), fill="#e0b060", outline=LINEA)
    manzana(d, 26, 49, 4)
    # Toldo de rayas con ondas.
    for i in range(6):
        color = "#e5484d" if i % 2 == 0 else "#fff3dc"
        x = 1 + i * 9 - (1 if i > 3 else 0)
        d.polygon([(x + 2 if i == 0 else x, 3), (min(x + 8, 50), 3), (min(x + 8, 52), 13), (x, 13)], fill=color)
        d.ellipse((x, 9, min(x + 8, 52), 17), fill=color)
        d.arc((x, 9, min(x + 8, 52), 17), 0, 180, fill=LINEA)
    d.line((2, 2, 51, 2), fill=LINEA)
    guardar(contorno(imagen), "casa-puesto-v0", 4)


def especiales():
    lado = 32
    hoja = Image.new("RGBA", (lado * 5, lado))

    def tarta(bocados):
        imagen, d = lienzo(lado, lado)
        d.ellipse((2, 21, 29, 29), fill="#cfe3f2")
        if bocados < 2:
            d.rectangle((6, 14, 25, 23), fill="#e8b46a")
            d.ellipse((6, 19, 25, 26), fill="#e8b46a")
            d.line((7, 20, 24, 20), fill="#fff3dc")
            d.ellipse((6, 9, 25, 18), fill="#fff3dc")
            for x in (9, 15, 21):
                d.pieslice((x - 2, 10, x + 3, 16), 0, 360, fill="#e5484d")
            manzana(d, 16, 7)
        if bocados == 1:
            d.rectangle((17, 0, 31, 20), fill=(0, 0, 0, 0))
            d.rectangle((17, 14, 18, 23), fill="#c98a48")
            d.rectangle((19, 21, 25, 23), fill="#cfe3f2")
            d.rectangle((19, 24, 26, 26), fill="#cfe3f2")
        if bocados == 2:
            for x, y in ((9, 23), (15, 25), (20, 23), (13, 22)):
                d.rectangle((x, y, x + 1, y + 1), fill="#c98a48")
        return contorno(imagen)

    def helado():
        imagen, d = lienzo(lado, lado)
        d.polygon([(9, 16), (22, 16), (16, 30), (15, 30)], fill="#e0a452")
        d.line((12, 17, 17, 27), fill="#b9772f")
        d.line((19, 17, 14, 27), fill="#b9772f")
        for i, color in enumerate(("#f28cc0", "#ffd76a", "#8be0a4", "#7cc0f2")):
            d.pieslice((6 + i // 2, 3 + i * 4, 25 - i // 2, 17 + i * 3), 180, 360, fill=color)
        d.rectangle((7, 14, 24, 17), fill="#c79bf2")
        d.point([(12, 7), (18, 6), (14, 11)], fill="#ffffff")
        return contorno(imagen)

    def galleta():
        imagen, d = lienzo(lado, lado)
        estrella(d, 15.5, 16.5, 14, "#c98a48")
        estrella(d, 15.5, 16, 11, "#ffd76a")
        for x, y, color in ((15, 9, "#e5484d"), (11, 15, "#5aa9e6"), (20, 15, "#7fcf6a"), (16, 17, "#f28cc0"), (13, 21, "#c79bf2"), (19, 21, "#e5484d")):
            d.rectangle((x, y, x + 1, y + 1), fill=color)
        return contorno(imagen)

    for i, dibujo in enumerate((tarta(0), helado(), galleta(), tarta(1), tarta(2))):
        hoja.paste(dibujo, (lado * i, 0))
    guardar(hoja, "casa-especiales-v0", 3)


def castillo():
    """Castillo de cartón: dos torres y, en medio, el muro bajo por el que asoma el gatito."""
    imagen, d = lienzo(50, 44)
    d.rectangle((11, 22, 38, 42), fill=CARTON)
    for x in range(11, 39, 8):
        d.rectangle((x, 18, x + 3, 22), fill=CARTON)
    d.line((11, 24, 38, 24), fill=CARTON3)
    # Puerta pintada.
    d.pieslice((18, 27, 31, 42), 180, 360, fill=CARTON2, outline=LINEA)
    d.rectangle((18, 34, 31, 42), fill=CARTON2)
    d.line((18, 34, 18, 42), fill=LINEA)
    d.line((31, 34, 31, 42), fill=LINEA)
    d.line((24, 29, 24, 42), fill=CARTON)
    for x in (1, 37):
        d.rectangle((x, 11, x + 11, 42), fill=CARTON, outline=LINEA)
        for i in range(3):
            d.rectangle((x + i * 4, 7, x + 2 + i * 4 + (i == 2), 11), fill=CARTON3)
        d.line((x + 1, 13, x + 10, 13), fill=CARTON3)
        d.rectangle((x + 4, 18, x + 7, 24), fill="#7a4a34", outline=LINEA)
        d.line((x + 2, 38, x + 5, 38), fill=CARTON2)
        d.line((x + 7, 30, x + 9, 30), fill=CARTON2)
        d.line((x + 5, 1, x + 5, 7), fill=LINEA)
        d.polygon([(x + 6, 1), (x + 10, 3), (x + 6, 5)], fill="#e5484d" if x == 1 else "#5aa9e6")
    guardar(contorno(imagen), "casa-castillo-v0", 4)


def tren():
    """Máquina y vagón, mirando a la derecha."""
    hoja = Image.new("RGBA", (64, 28))
    imagen, d = lienzo(32, 28)
    d.rectangle((4, 7, 13, 20), fill="#e5484d")
    d.rectangle((2, 4, 15, 7), fill="#ffd76a")
    d.rectangle((6, 9, 11, 14), fill="#bfe6fa", outline=LINEA)
    d.rectangle((14, 12, 27, 20), fill="#5aa9e6")
    d.rectangle((26, 11, 28, 21), fill="#ffd76a")
    d.rectangle((20, 5, 23, 12), fill="#7a4a34")
    d.rectangle((19, 3, 24, 5), fill="#ffd76a")
    d.rectangle((3, 20, 28, 22), fill="#7a4a34")
    for x in (5, 14, 22):
        d.ellipse((x, 19, x + 6, 25), fill="#fff3dc", outline=LINEA)
        d.point((x + 3, 22), fill=LINEA)
    hoja.paste(contorno(imagen), (0, 0))
    imagen, d = lienzo(32, 28)
    d.rectangle((3, 11, 28, 20), fill="#7fcf6a")
    d.rectangle((2, 9, 29, 11), fill="#ffd76a")
    d.rectangle((3, 20, 28, 22), fill="#7a4a34")
    estrella(d, 15.5, 16, 4, "#fff3dc")
    for x in (5, 20):
        d.ellipse((x, 19, x + 6, 25), fill="#fff3dc", outline=LINEA)
        d.point((x + 3, 22), fill=LINEA)
    hoja.paste(contorno(imagen), (32, 0))
    guardar(hoja, "casa-tren-v0", 3)


def proyector():
    imagen, d = lienzo(24, 22)
    d.rectangle((6, 17, 17, 20), fill="#7a4a34")
    d.ellipse((2, 2, 21, 18), fill="#5b5bd6")
    d.arc((3, 3, 20, 17), 180, 270, fill="#9d9df2")
    for x, y in ((7, 8), (13, 6), (16, 11), (10, 13)):
        d.point([(x, y), (x + 1, y), (x - 1, y), (x, y - 1), (x, y + 1)], fill="#ffe96a")
    guardar(contorno(imagen), "casa-proyector-v0", 3)


for dibujar in (puesto, especiales, castillo, tren, proyector):
    dibujar()
