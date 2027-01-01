"""Recorta y exporta el arte de la isla de la abeja (docs/art/isla-abeja-v1.md).

Entrada: una carpeta con las tres láminas del dossier (`oso`, `jardin` y `premios`).

Salida en public/assets/:
  atlases/isla-jardin-v1.webp   las flores y el polen en los tres colores, el seto, el puente, el panal, los tarros y la miel,
                                en los recortes de `JARDIN` (`jardinRendering.ts`)
  sprites/isla-oso-v1.webp      el Oso Goloso por piezas, en los recortes de `OSO_ARTE` (`osoGolosoPintura.ts`)
  sprites/boss-oso-goloso-v1-0 y -1, sprites/world-cat-21-v1 y stickers/world-21-v1
Además pone la bufanda de miel de la gatita de la isla en los complementos de la casa (celda 19).

Uso: uv run --with pillow --with numpy --with scipy python prototypes/tools/isla-abeja-recorte.py CARPETA_ORIGEN
"""
import importlib.util
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

_spec = importlib.util.spec_from_file_location("dragoncita", Path(__file__).with_name("isla-dragoncita-recorte.py"))
dragoncita = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(dragoncita)
taller, con_borde, tenir = dragoncita.taller, dragoncita.con_borde, dragoncita.tenir
ASSETS = taller.ASSETS
abrir, guardar, sin_verde, rejilla, encajar = taller.abrir, taller.guardar, taller.sin_verde, taller.rejilla, taller.encajar

TINTA = (47, 29, 51, 255)
rosa = lambda h: (h[..., 0] > 222) & (h[..., 1] > 55)
# Tono, saturación y brillo de cada color, desde el rosa de la lámina.
COLORES = {"rosa": None, "azul": (210, 1.15, 1.0), "amarillo": (45, 1.35, 1.06)}
POLEN = {"rosa": (255, 143, 189), "azul": (111, 184, 255), "amarillo": (255, 212, 95)}


def empaquetar(piezas, ruta, ancho=1200):
    """Coloca las piezas por filas y escribe sus recortes para copiarlos al código."""
    x = y = alto = 0
    sitios = {}
    for nombre, dibujo in piezas.items():
        if x + dibujo.width > ancho:
            x, y, alto = 0, y + alto + 4, 0
        sitios[nombre] = (x, y)
        x, alto = x + dibujo.width + 4, max(alto, dibujo.height)
    hoja = Image.new("RGBA", (ancho, y + alto))
    for nombre, dibujo in piezas.items():
        hoja.alpha_composite(dibujo, sitios[nombre])
    print("  " + ", ".join(f"{n}: [{sitios[n][0]}, {sitios[n][1]}, {d.width}, {d.height}]" for n, d in piezas.items()))
    guardar(hoja, ruta)


def por(dibujo, color):
    """El blanco de la bolita y de las almohadillas, multiplicado por un color."""
    a = np.array(dibujo).astype(float)
    a[..., :3] = np.clip(a[..., :3].mean(axis=2, keepdims=True) * np.array(color) / 232, 0, 255)
    return Image.fromarray(a.astype(np.uint8), "RGBA")


def jardin(carpeta):
    lamina = abrir(carpeta, "jardin")
    (flor, capullo, escalon, muelle), (seto, puente, _, bolita), (gota, lleno, vacio, charco) = rejilla(sin_verde(lamina), 3, 4)
    piezas = {}
    for color, cambio in COLORES.items():
        for nombre, dibujo in (("flor", flor), ("capullo", capullo), ("escalon", escalon), ("muelle", muelle)):
            piezas[f"{nombre}_{color}"] = dibujo if cambio is None else tenir(dibujo, rosa, *cambio)
        piezas[f"polen_{color}"] = por(bolita, POLEN[color])
    # El panal se corta donde se repite: tres celdas de ancho y cuatro de alto.
    panal = lamina.crop((616, 328, 616 + 126, 328 + 144)).convert("RGBA")
    piezas |= {"seto": seto, "puente": puente, "panal": panal, "gota": gota, "lleno": lleno, "vacio": vacio, "charco": charco}
    empaquetar(piezas, "atlases/isla-jardin-v1.webp")


def sin_panuelo(a, x0):
    """El cuerpo ya lleva el pañuelo: la cabeza suelta se corta por debajo de la barbilla."""
    a = a.copy()
    x = np.arange(a.shape[1]) - x0
    barbilla = np.interp(x, (93, 128, 155, 188, 221, 248, 283), (288, 299, 305, 308, 305, 299, 288))
    a[..., 3][np.arange(a.shape[0])[:, None] > barbilla] = 0
    return a


def sin_pupilas(cabeza):
    """Los ojos grandes, en blanco: las pupilas las pone el juego, mirando al tarro que quiere."""
    a = np.array(cabeza)
    alto = slice(90, 145)
    for x in range(80, 86):
        a[alto, x] = a[alto, 79]
    for x in range(190, 195):
        a[alto, x] = a[alto, 195]
    a[alto, 85:111] = a[alto, 59:85][:, ::-1]
    a[alto, 165:191] = a[alto, 191:217][:, ::-1]
    return Image.fromarray(a, "RGBA")


def oso(carpeta):
    a = sin_verde(abrir(carpeta, "oso"))
    cabezas = []
    for i in range(4):
        x0 = round(i * 322.4)
        cabezas.append(rejilla(sin_panuelo(a, x0)[:400, x0 + 30:x0 + 345], 1, 1)[0][0])
    _, (cuerpo, brazo, puno, zarpa) = rejilla(a, 2, 4)
    print("cabezas", [c.size for c in cabezas], "cuerpo", cuerpo.size)

    # Los brazos que cuelgan, aparte: cuando uno se alarga, no está.
    ancho = cuerpo.width
    linea = [(80, 30), (80, 62), (73, 88), (66, 110), (58, 146)]
    fuera = [(0, 0), (80, 0), *linea, (47, 147), (34, 159), (0, 159)]
    sin_brazos, sueltos = np.array(cuerpo), {}
    for nombre, lado in (("brazoIzquierdo", lambda p: p), ("brazoDerecho", lambda p: (ancho - 1 - p[0], p[1]))):
        mascara = Image.new("L", cuerpo.size)
        ImageDraw.Draw(mascara).polygon([lado(p) for p in fuera], fill=255)
        panuelo = dragoncita.amarillo(dragoncita.hsv(np.array(cuerpo)))
        dentro = (np.array(mascara) > 0)
        # El pañuelo se queda en el cuerpo.
        dentro[:38] = False
        suelto = np.array(cuerpo)
        linea_img = Image.new("L", cuerpo.size)
        ImageDraw.Draw(linea_img).line([lado(p) for p in [(80, 38), *linea[1:]]], fill=255, width=7)
        suelto[..., 3] = np.where(dentro | (np.array(linea_img) > 0), suelto[..., 3], 0)
        sueltos[nombre] = Image.fromarray(suelto, "RGBA")
        sin_brazos[..., 3][dentro] = 0
        borde = Image.new("L", cuerpo.size)
        ImageDraw.Draw(borde).line([lado(p) for p in [(80, 38), *linea[1:]]], fill=255, width=5)
        sin_brazos[np.array(borde) > 0] = TINTA
    piezas = {"cuerpo": Image.fromarray(sin_brazos, "RGBA"), **sueltos}
    piezas |= {"atento": sin_pupilas(cabezas[0]), "pilla": cabezas[1], "risa": cabezas[2], "relame": cabezas[3]}
    piezas |= {"brazo": brazo.crop((20, 0, 170, brazo.height)), "puno": puno}
    for color, tinte in POLEN.items():
        b = np.array(zarpa)
        crema = (b[..., 2] > 150) & (b[..., 3] > 0)
        c = np.array(por(zarpa, tinte))
        b[crema] = c[crema]
        piezas[f"zarpa_{color}"] = Image.fromarray(b, "RGBA")
    empaquetar(piezas, "sprites/isla-oso-v1.webp")
    for n, cabeza in enumerate((cabezas[0], cabezas[2])):
        retrato = Image.new("RGBA", (cuerpo.width, cuerpo.height + cabeza.height - 32))
        retrato.alpha_composite(cuerpo, (0, retrato.height - cuerpo.height))
        retrato.alpha_composite(cabeza, ((cuerpo.width - cabeza.width) // 2, 0))
        guardar(retrato, f"sprites/boss-oso-goloso-v1-{n}.webp")


def premios(carpeta):
    lamina = abrir(carpeta, "premios")
    gatita = taller.sin_verde_suave(lamina.crop((0, 0, 440, 756)))
    guardar(encajar(gatita.crop(gatita.getchannel("A").getbbox()), 512, 512), "sprites/world-cat-21-v1.webp")
    hoja = Image.new("RGBA", (1200, 400))
    for i, pegatina in enumerate(rejilla(sin_verde(lamina.crop((440, 0, 1344, 756))), 1, 3)[0]):
        hoja.alpha_composite(con_borde(pegatina), (i * 400 + 16, 16))
    guardar(hoja, "stickers/world-21-v1.webp")


def bufanda_de_miel(carpeta):
    """La bufanda lila de Estrella, en color miel y con un trocito de panal: celda 19 de los complementos."""
    ruta = "sprites/casa-complementos-v1.webp"
    hoja = Image.open(ASSETS / ruta).convert("RGBA").crop((0, 0, 18 * 200, 170))
    bufanda = tenir(hoja.crop((11 * 200, 0, 12 * 200, 170)), lambda h: (h[..., 2] > 90), 36, 3.6, 1.06)
    medalla = Image.new("RGBA", (160, 176))
    lapiz = ImageDraw.Draw(medalla)
    hexagono = lambda cx, cy, r: [(cx + r * np.cos(k * np.pi / 3 + np.pi / 6), cy + r * np.sin(k * np.pi / 3 + np.pi / 6)) for k in range(6)]
    lapiz.polygon(hexagono(80, 88, 80), fill=TINTA)
    lapiz.polygon(hexagono(80, 88, 66), fill=(255, 224, 138, 255))
    for k in range(7):
        x, y = (80, 88) if k == 6 else (80 + 37 * np.cos(k * np.pi / 3), 88 + 37 * np.sin(k * np.pi / 3))
        lapiz.polygon(hexagono(x, y, 17), fill=(226, 140, 30, 255))
    bufanda.alpha_composite(medalla.resize((38, 42), Image.LANCZOS), (60, 19))
    lienzo = Image.new("RGBA", (19 * 200, 170))
    lienzo.paste(hoja, (0, 0))
    lienzo.paste(bufanda, (18 * 200, 0))
    guardar(lienzo, ruta)


if __name__ == "__main__":
    origen = Path(sys.argv[1])
    for paso in (jardin, oso, premios, bufanda_de_miel):
        paso(origen)
