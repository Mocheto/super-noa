"""Monta los cuatro pasos de Noa gata con cada traje (docs/art/trajes-v1.md, «Los pasos de la gata»).

De la gata corriendo solo hay un dibujo por traje, así que con el poder de gata las piernas no se movían. Los cuatro
pasos salen de los de Noa sin transformar (fila 2 de su hoja) con las orejas y la cola de ese dibujo: las orejas se
colocan buscando la misma cara en cada paso y la cola va detrás, saliendo de la cadera.

Entrada: la hoja de cada traje (public/assets/sprites/) y su gata corriendo (prototypes/assets/gata-corriendo/).
Salida (WebP sin pérdida): noa-cat-walk-v1.webp y noa-<traje>-cat-walk-v1.webp, cuatro celdas de 360 × 360 con los pies en 350.

Uso: uv run --with pillow --with numpy --with scipy --with opencv-python-headless python prototypes/tools/gata-pasos.py [TRAJE...]
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

RAIZ = Path(__file__).resolve().parents[2]
SPRITES = RAIZ / "public" / "assets" / "sprites"
# Los dibujos únicos de la gata corriendo ya no los pide el juego: viven con los prototipos.
CORRIENDO = RAIZ / "prototypes" / "assets" / "gata-corriendo"
LADO, PIES, MARGEN = 360, 350, 75

# Medidas en píxeles del dibujo de la gata corriendo: la cara que se busca, el contorno de las orejas y el de la cola,
# dónde nace la cola, y la cadera de cada paso (en su celda de salida).
TRAJES = {
    "peto": {
        "archivos": ("noa-sprite-sheet", "noa-cat-run-v2", "noa-cat-walk-v1"),
        "cara": (590, 290, 1040, 560),
        "orejas": [
            [(589, 109), (670, 109), (739, 152), (739, 192), (689, 202), (660, 221), (639, 265), (608, 268), (592, 228)],
            [(964, 102), (982, 228), (951, 215), (895, 175), (845, 175), (851, 146), (895, 109)],
        ],
        "cola": [(264, 609), (408, 609), (451, 665), (460, 740), (478, 768), (555, 778), (570, 796), (560, 846), (451, 840), (395, 790), (358, 728), (264, 734)],
        "nace": (550, 815),
        "cadera": [(165, 260), (169, 258), (165, 260), (172, 258)],
    },
    "exploradora": {
        "archivos": ("noa-exploradora-sheet-v1", "noa-exploradora-cat-run-v1", "noa-exploradora-cat-walk-v1"),
        "cara": (610, 330, 1010, 560),
        "orejas": [
            [(550, 118), (606, 118), (688, 155), (715, 209), (665, 228), (662, 246), (631, 290), (581, 305), (560, 296)],
            [(850, 150), (888, 109), (944, 102), (956, 146), (954, 255), (925, 246), (912, 221), (885, 205)],
        ],
        "cola": [(288, 590), (412, 590), (450, 652), (478, 702), (500, 742), (528, 762), (628, 752), (628, 805), (612, 818), (488, 818), (412, 752), (375, 671), (288, 696)],
        "nace": (620, 775),
        "cadera": [(174, 243), (184, 238), (180, 256), (170, 238)],
    },
    "pirata": {
        "archivos": ("noa-pirata-sheet-v1", "noa-pirata-cat-run-v1", "noa-pirata-cat-walk-v1"),
        "cara": (610, 290, 1010, 560),
        "orejas": [
            [(610, 125), (665, 122), (722, 188), (754, 238), (706, 296), (675, 305), (631, 296), (610, 228)],
            [(850, 200), (919, 105), (956, 105), (969, 165), (969, 278), (944, 259), (900, 228), (862, 209)],
        ],
        "cola": [(275, 509), (412, 509), (456, 590), (456, 715), (494, 765), (562, 768), (600, 752), (606, 790), (590, 830), (500, 840), (478, 850), (450, 852), (388, 802), (338, 715), (338, 590), (275, 565)],
        "nace": (590, 795),
        "cadera": [(177, 236), (195, 234), (177, 236), (183, 256)],
    },
    "caballera": {
        "archivos": ("noa-caballera-sheet-v1", "noa-caballera-cat-run-v1", "noa-caballera-cat-walk-v1"),
        "cara": (660, 270, 1020, 560),
        "orejas": [
            [(644, 115), (712, 115), (775, 175), (881, 175), (962, 102), (996, 109), (996, 265), (969, 259), (950, 234), (875, 221), (800, 234), (750, 265), (738, 285), (712, 296), (706, 305), (656, 305), (646, 240)],
        ],
        "cola": [(281, 528), (425, 528), (469, 590), (500, 678), (528, 730), (562, 742), (606, 748), (606, 796), (538, 802), (450, 740), (406, 628), (388, 590), (350, 609), (281, 628)],
        "nace": (598, 772),
        "cadera": [(174, 239), (175, 239), (172, 250), (177, 239)],
    },
    "astronauta": {
        "archivos": ("noa-astronauta-sheet-v1", "noa-astronauta-cat-run-v1", "noa-astronauta-cat-walk-v1"),
        "cara": (600, 300, 1000, 560),
        # Sus pasos llevan antenitas, que de gata cambia por las orejas.
        "antenas": True,
        "orejas": [
            [(598, 105), (660, 103), (724, 160), (724, 178), (690, 190), (655, 225), (642, 262), (610, 282), (598, 272)],
            [(850, 152), (905, 106), (950, 106), (950, 208), (902, 208), (893, 190), (858, 172)],
        ],
        "cola": [(305, 652), (405, 652), (440, 686), (500, 734), (605, 734), (605, 802), (500, 802), (440, 778), (400, 738), (305, 738)],
        "nace": (600, 770),
        "cadera": [(180, 252), (185, 252), (180, 252), (182, 252)],
    },
    "bombera": {
        "archivos": ("noa-bombera-sheet-v1", "noa-bombera-cat-run-v1", "noa-bombera-cat-walk-v1"),
        "cara": (600, 300, 1000, 560),
        "orejas": [
            [(530, 120), (592, 120), (660, 163), (668, 180), (640, 205), (610, 236), (580, 274), (564, 282), (530, 262)],
            [(890, 142), (935, 106), (972, 110), (972, 222), (952, 222), (930, 182), (904, 156)],
        ],
        "cola": [(288, 658), (405, 658), (440, 688), (500, 750), (552, 756), (560, 776), (596, 804), (590, 822), (500, 824), (440, 802), (400, 748), (288, 748)],
        "nace": (570, 790),
        "cadera": [(180, 256), (185, 256), (180, 256), (182, 256)],
    },
    "maga": {
        "archivos": ("noa-maga-sheet-v1", "noa-maga-cat-run-v1", "noa-maga-cat-walk-v1"),
        "cara": (600, 300, 1000, 560),
        "orejas": [
            [(594, 292), (594, 236), (606, 152), (632, 152), (722, 206), (722, 222), (640, 270), (606, 292)],
            [(836, 180), (890, 108), (924, 108), (938, 166), (936, 176), (900, 182)],
        ],
        "cola": [(270, 652), (385, 652), (440, 700), (500, 776), (562, 778), (548, 802), (560, 830), (480, 830), (410, 780), (350, 732), (270, 732)],
        "nace": (550, 800),
        "cadera": [(168, 250), (172, 250), (168, 250), (172, 250)],
    },
}
# Los cuatro pasos del peto apenas cambian de piernas: se rehacen con las suyas, sueltas y giradas. Medidas en la celda
# de salida: el contorno de las dos piernas del segundo paso (de ahí se recortan) y el de las del cuarto (se borran).
PIERNA_DELANTE = [(204, 284), (215, 282), (235, 278), (247, 274), (254, 276), (257, 300), (264, 308), (286, 308), (294, 318), (293, 336), (270, 351), (224, 353), (221, 320), (225, 312)]
PIERNA_DETRAS = [(108, 262), (122, 256), (150, 262), (160, 267), (172, 273), (188, 280), (207, 285), (200, 293), (186, 309), (165, 309), (145, 306), (140, 318), (125, 321), (108, 313)]
PIERNAS_CUARTO = [(100, 257), (128, 252), (150, 261), (165, 268), (180, 277), (200, 285), (218, 285), (232, 283), (250, 278), (257, 275), (264, 300), (272, 310), (299, 315), (299, 347), (230, 355), (100, 355)]
# Por paso: pierna, dónde está su cadera, adónde va y cuánto gira (grados, en contra del reloj). Van detrás de la falda.
FALDA = {
    1: [(161, 267), (172, 274), (188, 281), (204, 284), (216, 283), (236, 278), (251, 273)],
    3: [(167, 269), (180, 277), (200, 284), (218, 285), (232, 283), (250, 278), (255, 273)],
}
BORDE = (43, 10, 40, 255)
CADERA_DELANTE, CADERA_DETRAS = (229, 280), (196, 290)
PIERNAS = {
    1: [("detras", (208, 280), 0), ("delante", (210, 274), -20)],
    3: [("detras", (204, 267), 88), ("delante", (234, 266), 24)],
}
# La cola se mece un poco con cada paso (grados).
VAIVEN = (0, 4, 0, -4)
ESCALA_COLA = 0.31


def abrir(nombre, carpeta=SPRITES):
    return Image.open(carpeta / f"{nombre}.webp").convert("RGBA")


def pieza(gata, contorno):
    """Lo que hay dentro de un contorno, sin las motas de lo que tiene al lado."""
    mascara = Image.new("L", gata.size)
    ImageDraw.Draw(mascara).polygon(contorno, fill=255)
    dentro = (np.array(mascara) > 0) & (np.array(gata.getchannel("A")) > 128)
    marcas, n = ndimage.label(dentro)
    mayor = 1 + int(np.argmax(ndimage.sum(dentro, marcas, np.arange(1, n + 1))))
    pixeles = np.array(gata)
    pixeles[..., 3] = np.where(marcas == mayor, 255, 0)
    return Image.fromarray(pixeles, "RGBA")


def gris(imagen):
    fondo = Image.new("RGBA", imagen.size, (120, 160, 200, 255))
    fondo.alpha_composite(imagen)
    return cv2.cvtColor(np.array(fondo)[..., :3], cv2.COLOR_RGB2GRAY)


def buscar_cara(gata, paso, caja):
    """Escala y desplazamiento que llevan la cara de la gata a la de un paso."""
    x0, y0, x1, y1 = caja
    cara, donde = gris(gata)[y0:y1, x0:x1], gris(paso)
    mejor = None
    for escala in np.arange(0.25, 0.38, 0.004):
        plantilla = cv2.resize(cara, None, fx=escala, fy=escala, interpolation=cv2.INTER_AREA)
        _, valor, _, (x, y) = cv2.minMaxLoc(cv2.matchTemplate(donde, plantilla, cv2.TM_CCOEFF_NORMED))
        if mejor is None or valor > mejor[0]:
            mejor = (valor, escala, x - x0 * escala, y - y0 * escala)
    return mejor


def sin(imagen, *contornos):
    """La imagen con esos contornos borrados."""
    alfa = imagen.getchannel("A")
    for contorno in contornos:
        ImageDraw.Draw(alfa).polygon(contorno, fill=0)
    salida = imagen.copy()
    salida.putalpha(alfa)
    return pieza(salida, [(0, 0), (LADO, 0), (LADO, LADO), (0, LADO)])


def sin_antenas(paso):
    """El paso sin lo fino que asoma por encima de la cabeza (los tallos y las bolitas de la diadema)."""
    pixeles = np.array(paso)
    solido = pixeles[..., 3] > 128
    arriba = int(np.nonzero(solido.any(axis=1))[0][0])
    y, x = np.ogrid[-13:14, -13:14]
    grueso = ndimage.binary_dilation(ndimage.binary_opening(solido, x * x + y * y <= 169), iterations=2)
    quitar = solido & ~grueso
    quitar[arriba + 62:] = False
    pixeles[quitar] = 0
    return pieza(Image.fromarray(pixeles, "RGBA"), [(0, 0), (LADO, 0), (LADO, LADO), (0, LADO)])


def pasos_del_peto(pasos):
    """Zancada, apoyo con el pie de atrás en alto, zancada y apoyo con el pie de delante en alto."""
    piernas = {
        "delante": (pieza(pasos[1], PIERNA_DELANTE), CADERA_DELANTE),
        "detras": (pieza(pasos[1], PIERNA_DETRAS), CADERA_DETRAS),
    }
    cuerpos = {1: sin(pasos[1], PIERNA_DELANTE, PIERNA_DETRAS), 3: sin(pasos[3], PIERNAS_CUARTO)}
    salida = [pasos[2], None, pasos[2], None]
    for i, colocadas in PIERNAS.items():
        lienzo = Image.new("RGBA", (LADO, LADO))
        for nombre, (x, y), giro in colocadas:
            pierna, cadera = piernas[nombre]
            lienzo.alpha_composite(pierna.rotate(giro, Image.NEAREST, center=cadera, translate=(x - cadera[0], y - cadera[1])))
        # El borde de la falda se iba con las piernas en algunos sitios.
        ImageDraw.Draw(lienzo).line(FALDA[i], fill=BORDE, width=6, joint="curve")
        lienzo.alpha_composite(cuerpos[i])
        salida[i] = lienzo
    return salida


def montar(traje):
    datos = TRAJES[traje]
    entrada, corriendo, salida = datos["archivos"]
    hoja, gata = abrir(entrada), abrir(corriendo, CORRIENDO)
    orejas = [pieza(gata, contorno) for contorno in datos["orejas"]]
    cola = pieza(gata, datos["cola"])
    celda = hoja.width / 4
    pasos = []
    for i in range(4):
        # Con un traje, la fila de arriba acaba antes de 345; en el peto llega casi hasta 360.
        arriba = 358 if traje == "peto" else 346
        paso = hoja.crop((round(celda * i) + 8, arriba, round(celda * (i + 1)) - 8, 665))
        # Fuera el velo casi transparente que deja el peto alrededor.
        paso.putalpha(paso.getchannel("A").point(lambda v: v if v > 40 else 0))
        lienzo = Image.new("RGBA", (LADO, LADO))
        lienzo.alpha_composite(paso, (MARGEN, PIES - paso.getchannel("A").point(lambda v: 255 if v > 160 else 0).getbbox()[3]))
        pasos.append(lienzo)
    if traje == "peto":
        pasos = pasos_del_peto(pasos)
    if datos.get("antenas"):
        pasos = [sin_antenas(paso) for paso in pasos]
    caras = [buscar_cara(gata, paso, datos["cara"]) for paso in pasos]
    # Una sola escala para los cuatro: las orejas no crecen ni encogen al andar.
    escala = float(np.median([c[1] for c in caras]))
    tamano = (round(gata.width * escala), round(gata.height * escala))
    centro = ((datos["cara"][0] + datos["cara"][2]) / 2, (datos["cara"][1] + datos["cara"][3]) / 2)
    final = Image.new("RGBA", (LADO * 4, LADO))
    for i, (paso, (valor, suya, dx, dy)) in enumerate(zip(pasos, caras)):
        dibujo = Image.new("RGBA", (LADO, LADO))
        nace = tuple(v * ESCALA_COLA for v in datos["nace"])
        cadera = datos["cadera"][i]
        girada = cola.resize((round(gata.width * ESCALA_COLA), round(gata.height * ESCALA_COLA)), Image.NEAREST).rotate(VAIVEN[i], Image.NEAREST, center=nace)
        dibujo.paste(girada, (round(cadera[0] - nace[0]), round(cadera[1] - nace[1])), girada)
        dibujo.alpha_composite(paso)
        x, y = dx + centro[0] * (suya - escala), dy + centro[1] * (suya - escala)
        for oreja in orejas:
            pequena = oreja.resize(tamano, Image.NEAREST)
            dibujo.paste(pequena, (round(x), round(y)), pequena)
        final.alpha_composite(dibujo, (i * LADO, 0))
        print(traje, i, f"parecido {valor:.2f}, escala {suya:.3f}", dibujo.getbbox())
    ruta = SPRITES / f"{salida}.webp"
    final.save(ruta, "WEBP", lossless=True, quality=100, method=6)
    print(ruta.name, f"{ruta.stat().st_size // 1024} KB")


if __name__ == "__main__":
    for nombre in sys.argv[1:] or TRAJES:
        montar(nombre)
