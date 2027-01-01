"""Recorta y exporta el arte de la isla de la dragoncita (docs/art/isla-dragoncita-v1.md).

Entrada: una carpeta con las tres láminas del dossier (`dragon`, `cosas` y `premios`).

Salida en public/assets/:
  atlases/isla-volcan-v1.webp       los globos, la cesta, los braseros… y Noa soplando, en los recortes de `VOLCAN` (`globosRendering.ts`)
  sprites/isla-dragon-v1.webp       tres filas (azul, lila y rojo): cuerpo, trozo de cuello y cuatro cabezas sin bufanda, en los recortes de `DRAGON`
                                    (`dragonResfriadoPintura.ts`)
  sprites/boss-dragon-resfriado-v1-0 y -1, sprites/world-cat-20-v1 y stickers/world-20-v1
Además pone la bufanda amarilla de la gatita Brasa en los complementos de la casa (celda 18).

Uso: uv run --with pillow --with numpy --with scipy python prototypes/tools/isla-dragoncita-recorte.py CARPETA_ORIGEN
"""
import importlib.util
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

_spec = importlib.util.spec_from_file_location("ratoncita", Path(__file__).with_name("isla-ratoncita-recorte.py"))
ratoncita = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(ratoncita)
taller, con_borde = ratoncita.taller, ratoncita.con_borde
ASSETS = taller.ASSETS
abrir, guardar, sin_verde, rejilla, encajar = taller.abrir, taller.guardar, taller.sin_verde, taller.rejilla, taller.encajar


def hsv(a):
    return np.array(Image.fromarray(a[..., :3]).convert("HSV")).astype(int)


def tenir(dibujo, donde, tono, satura=1.0, brillo=1.0):
    """Cambia el tono (0-360) de los píxeles de `donde`."""
    a = np.array(dibujo)
    h = hsv(a)
    nuevo = np.dstack([np.full(h.shape[:2], tono * 255 // 360), np.clip(h[..., 1] * satura, 0, 255), np.clip(h[..., 2] * brillo, 0, 255)]).astype(np.uint8)
    rgb = np.array(Image.fromarray(nuevo, "HSV").convert("RGB"))
    a[..., :3] = np.where(donde(h)[..., None], rgb, a[..., :3])
    return Image.fromarray(a, "RGBA")


azul = lambda h: (h[..., 0] > 135) & (h[..., 0] < 172) & (h[..., 1] > 55)
rojo = lambda h: ((h[..., 0] < 14) | (h[..., 0] > 240)) & (h[..., 1] > 110)
amarillo = lambda h: (h[..., 0] > 20) & (h[..., 0] < 36) & (h[..., 1] > 120)
COLORES = (None, (282, .95, 1.02), (6, 1.5, 1.14))
de_color = lambda dibujo, color: dibujo if color is None else tenir(dibujo, azul, *color)


def sin_bufanda(cabeza):
    """La cabeza suelta llegó con su bufanda, y el cuerpo ya lleva otra: se quita con su contorno y se cierra la mandíbula."""
    a = np.array(cabeza)
    h, opaco = hsv(a), a[..., 3] > 0
    tela = amarillo(h) & opaco
    tela[:int(len(a) * .6)] = False
    marcas, n = ndimage.label(ndimage.binary_dilation(tela, iterations=3))
    tela = marcas == 1 + np.argmax(ndimage.sum(tela, marcas, range(1, n + 1)))
    piel = opaco & azul(h)
    piel = ndimage.binary_closing(piel, iterations=2) | (opaco & ~ndimage.binary_dilation(tela, iterations=5))
    queda = opaco & ~ndimage.binary_dilation(tela, iterations=1) & (ndimage.distance_transform_edt(~piel) < 4)
    marcas, n = ndimage.label(queda)
    queda = marcas == 1 + np.argmax(ndimage.sum(queda, marcas, range(1, n + 1)))
    a[..., 3] = np.where(queda, 255, 0)
    # El contorno de abajo, del mismo grueso que el resto.
    borde = queda & (ndimage.distance_transform_edt(np.pad(queda, 1))[1:-1, 1:-1] <= 3.2)
    borde[:int(len(a) * .6)] = False
    a[borde] = (47, 29, 51, 255)
    dibujo = Image.fromarray(a, "RGBA")
    return dibujo.crop(dibujo.getchannel("A").getbbox())


def abrir_bufanda(cuerpo):
    """Del aro de la bufanda queda solo lo de delante, con su contorno: el cuello asoma por detrás."""
    a = np.array(cuerpo)
    tela = amarillo(hsv(a)) & (a[..., 3] > 0)
    tela[90:] = False
    marcas, n = ndimage.label(tela)
    filas, columnas = np.nonzero(marcas == 1 + np.argmax(ndimage.sum(tela, marcas, range(1, n + 1))))
    x0, x1, y0 = columnas.min() - 4, columnas.max() + 5, filas.min() - 4
    for x in range(x0, x1):
        k = (x - (x0 + x1) / 2) / ((x1 - x0) / 2)
        corte = int((y0 + 18 + 18 * np.sqrt(max(0, 1 - k * k))) // 2 * 2)
        a[:corte, x, 3] = 0
        a[corte:corte + 3, x][a[corte:corte + 3, x, 3] > 0] = (47, 29, 51, 255)
    return Image.fromarray(a, "RGBA"), (int(x0 + x1) // 2, int(y0) + 30)


def con_color(cabeza, color, mejilla=None):
    """La cabeza de otro color. El rubor se mezcla con el azul, así que se quita antes de teñir y se vuelve a pintar."""
    if color is None:
        return cabeza
    a = np.array(cabeza)
    if mejilla:
        y, x = np.indices(a.shape[:2])
        lejos = np.hypot((x - mejilla[0]) / 1.15, y - mejilla[1])
        a[lejos < 25] = (110, 163, 212, 255)
    fin = tenir(Image.fromarray(a, "RGBA"), azul, *color)
    if mejilla:
        b = np.array(fin).astype(float)
        fuerza = np.clip(1.25 - lejos / 20, 0, .75)[..., None]
        b[..., :3] = b[..., :3] * (1 - fuerza) + np.array((255, 150, 140)) * fuerza
        fin = Image.fromarray(b.astype(np.uint8), "RGBA")
    return fin


def dragon(carpeta):
    arriba, cabezas = rejilla(sin_verde(abrir(carpeta, "dragon")), 2, 4)
    helado, curado, cuerpo, cuello = arriba
    guardar(helado, "sprites/boss-dragon-resfriado-v1-0.webp")
    guardar(de_color(curado, COLORES[2]), "sprites/boss-dragon-resfriado-v1-1.webp")
    cuerpo, hueco = abrir_bufanda(cuerpo)
    cabezas = [sin_bufanda(c) for c in cabezas]
    print("cuerpo", cuerpo.size, "hueco", hueco, "cuello", cuello.size, "cabezas", [c.size for c in cabezas])
    hoja = Image.new("RGBA", (1400, 3 * 210))
    for fila, color in enumerate(COLORES):
        hoja.alpha_composite(de_color(cuerpo, color), (0, fila * 210))
        hoja.alpha_composite(de_color(cuello.crop((0, 30, cuello.width, 96)), color), (280, fila * 210))
        for i, c in enumerate(cabezas):
            hoja.alpha_composite(con_color(c, color, (83, 128) if i == 3 else None), (420 + i * 245, fila * 210 + 205 - c.height))
    guardar(hoja, "sprites/isla-dragon-v1.webp")


def cosas(carpeta):
    (globo, cesta, apagado, encendido), (reja, trampilla, guindilla, hielo), (carambano, fuego1, fuego2, nube) = rejilla(sin_verde(abrir(carpeta, "cosas")), 3, 4)
    noa = rejilla(sin_verde(abrir(carpeta, "premios").crop((1030, 0, 1344, 756))), 1, 1)[0][0]
    hoja = Image.new("RGBA", (1100, 790))
    globos = [globo, tenir(globo, rojo, 28, 1, 1.05), tenir(globo, rojo, 285, .75), tenir(globo, rojo, 188, .9)]
    piezas = {f"globo{i}": (g, (i * 210, 0)) for i, g in enumerate(globos)}
    piezas |= {
        "cesta": (cesta, (0, 240)), "apagado": (apagado, (220, 240)), "encendido": (encendido, (410, 240)), "trampilla": (trampilla, (600, 240)), "carambano": (carambano, (860, 0)),
        "reja": (reja.crop((3, 90, 83, reja.height)), (1010, 0)), "poste": (reja.crop((3, 70, 26, 200)), (1010, 250)),
        "guindilla": (guindilla, (860, 240)), "hielo": (hielo, (0, 490)), "fuego0": (fuego1, (210, 490)), "fuego1": (fuego2, (390, 490)), "nube": (nube, (570, 490)), "noa": (noa, (750, 420)),
    }
    for nombre, (dibujo, sitio) in piezas.items():
        hoja.alpha_composite(dibujo, sitio)
        print(f"   {nombre}: [{sitio[0]}, {sitio[1]}, {dibujo.width}, {dibujo.height}],")
    guardar(hoja, "atlases/isla-volcan-v1.webp")


def premios(carpeta):
    lamina = abrir(carpeta, "premios")
    gatita = taller.sin_verde_suave(lamina.crop((0, 0, 355, 756)))
    guardar(encajar(gatita.crop(gatita.getchannel("A").getbbox()), 512, 512), "sprites/world-cat-20-v1.webp")
    hoja = Image.new("RGBA", (1200, 400))
    for i, pegatina in enumerate(rejilla(sin_verde(lamina.crop((355, 0, 1030, 756))), 1, 3)[0]):
        hoja.alpha_composite(con_borde(pegatina), (i * 400 + 16, 16))
    guardar(hoja, "stickers/world-20-v1.webp")


def bufanda_de_brasa(carpeta):
    """La bufanda lila de Estrella, en amarillo y con una guindilla: celda 18 de los complementos."""
    ruta = "sprites/casa-complementos-v1.webp"
    hoja = Image.open(ASSETS / ruta).convert("RGBA").crop((0, 0, 17 * 200, 170))
    bufanda = tenir(hoja.crop((11 * 200, 0, 12 * 200, 170)), lambda h: (h[..., 2] > 90), 43, 3.1, 1.12)
    guindilla = rejilla(sin_verde(abrir(carpeta, "cosas")), 3, 4)[1][2].resize((38, 44), Image.LANCZOS)
    bufanda.alpha_composite(guindilla, (60, 18))
    lienzo = Image.new("RGBA", (18 * 200, 170))
    lienzo.paste(hoja, (0, 0))
    lienzo.paste(bufanda, (17 * 200, 0))
    guardar(lienzo, ruta)


if __name__ == "__main__":
    origen = Path(sys.argv[1])
    for paso in (dragon, cosas, premios, bufanda_de_brasa):
        paso(origen)
