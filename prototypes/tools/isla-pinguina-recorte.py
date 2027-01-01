"""Recorta y exporta el arte de la isla de la pingüina (docs/art/isla-pinguina-v1.md).

Entrada: una carpeta con las tres láminas del dossier (`foca`, `mar` y `premios`).

Salida en public/assets/:
  atlases/isla-mar-v1.webp      el hielo, la nieve, el hielo fino, la arena, la roca y lo que hay en el agua, en los recortes de `MAR`
                                (`marRendering.ts`)
  sprites/isla-foca-v1.webp     la Foca Pelotera por piezas, su pelota y el aro, en los recortes de `FOCA_ARTE` (`focaPelotaPintura.ts`)
  sprites/boss-foca-pelota-v1-0 y -1, sprites/world-cat-22-v1 y stickers/world-22-v1
Además pone la bufanda roja de la gatita de la isla en los complementos de la casa (celda 20).

Uso: uv run --with pillow --with numpy --with scipy python prototypes/tools/isla-pinguina-recorte.py CARPETA_ORIGEN
"""
import importlib.util
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageOps

_spec = importlib.util.spec_from_file_location("abeja", Path(__file__).with_name("isla-abeja-recorte.py"))
abeja = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(abeja)
taller, con_borde, tenir, empaquetar = abeja.taller, abeja.con_borde, abeja.tenir, abeja.empaquetar
ASSETS, abrir, guardar, sin_verde, rejilla, encajar = taller.ASSETS, taller.abrir, taller.guardar, taller.sin_verde, taller.rejilla, taller.encajar


def espejo(trozo, tambien_abajo=False):
    """El trozo y su reflejo: al repetirlo, los bordes casan siempre."""
    ancho, alto = trozo.size
    doble = Image.new("RGBA", (ancho * 2, alto * (2 if tambien_abajo else 1)))
    doble.paste(trozo, (0, 0))
    doble.paste(ImageOps.mirror(trozo), (ancho, 0))
    if tambien_abajo:
        doble.paste(ImageOps.flip(doble.crop((0, 0, ancho * 2, alto))), (0, alto))
    return doble


def burbuja(dibujo):
    """El verde se veía a través: se queda el aro con su brillo y el centro, casi transparente."""
    a = np.array(dibujo)
    alto, ancho = a.shape[:2]
    y, x = np.mgrid[:alto, :ancho]
    radio = np.hypot((x - ancho / 2 + .5) / (ancho / 2), (y - alto / 2 + .5) / (alto / 2))
    rgb = a[..., :3].astype(int)
    verdoso = (rgb[..., 1] - rgb[..., 2] > -4) & (rgb.min(axis=2) < 215)
    dentro = (radio < .8) & (rgb.min(axis=2) < 215) | verdoso
    a[dentro] = (190, 236, 255, 70)
    a[radio > 1.02] = 0
    return Image.fromarray(a, "RGBA")


def mar(carpeta):
    lamina = abrir(carpeta, "mar")
    limpia = sin_verde(lamina)
    (hielo, nieve, fino, trozos), (arena, roca, alga, coral), (erizo, pez, pompa, chapuzon) = rejilla(limpia, 3, 4)
    print({n: d.size for n, d in dict(hielo=hielo, nieve=nieve, fino=fino, arena=arena, roca=roca).items()})
    # Por dentro del marco, donde el fondo es liso y se repite sin espejo: el borde de cada bloque lo pone el juego.
    dentro = hielo.crop((34, 34, 178, 178))
    metido = lambda d, arriba=0, abajo=0: d.crop((4, arriba, d.width - 4, d.height - abajo))
    piezas = {"hielo": dentro, "roca": espejo(metido(roca, 4, 4), True), "nieve": espejo(metido(nieve)), "fino": espejo(metido(fino)), "arena": espejo(metido(arena))}
    piezas |= {"trozos": trozos, "alga": alga, "coral": coral, "erizo": erizo, "pez": pez, "burbuja": burbuja(pompa), "chapuzon": chapuzon}
    empaquetar(piezas, "atlases/isla-mar-v1.webp")


def foca(carpeta):
    (contenta, risa, sopla, pena), (cuerpo, _, pelota, aro) = rejilla(sin_verde(abrir(carpeta, "foca")), 2, 4)
    # El cuerpo ya trae las aletas apoyadas: la suelta no hace falta.
    empaquetar({"cuerpo": cuerpo, "contenta": contenta, "risa": risa, "sopla": sopla, "pena": pena, "pelota": pelota, "aro": aro}, "sprites/isla-foca-v1.webp")
    ojos = contenta.copy()
    lapiz = ImageDraw.Draw(ojos)
    for x in (.3, .7):
        cx, cy = contenta.width * x, contenta.height * .43
        lapiz.ellipse((cx - 11, cy - 14, cx + 11, cy + 14), fill=abeja.TINTA)
        lapiz.rectangle((cx - 7, cy - 9, cx - 1, cy - 3), fill="white")
    for n, cabeza in enumerate((ojos, risa)):
        cabeza = cabeza.resize((round(cabeza.width * .78), round(cabeza.height * .78)), Image.LANCZOS)
        retrato = Image.new("RGBA", (cuerpo.width, cuerpo.height + cabeza.height - 42))
        retrato.alpha_composite(cuerpo, (0, retrato.height - cuerpo.height))
        retrato.alpha_composite(cabeza, (157 - cabeza.width // 2, 0))
        guardar(retrato, f"sprites/boss-foca-pelota-v1-{n}.webp")


def premios(carpeta):
    lamina = abrir(carpeta, "premios")
    corte = round(lamina.width * .34)
    gatita = taller.sin_verde_suave(lamina.crop((0, 0, corte, lamina.height)))
    guardar(encajar(gatita.crop(gatita.getchannel("A").getbbox()), 512, 512), "sprites/world-cat-22-v1.webp")
    hoja = Image.new("RGBA", (1200, 400))
    for i, pegatina in enumerate(rejilla(sin_verde(lamina.crop((corte, 0, lamina.width, lamina.height))), 1, 3)[0]):
        hoja.alpha_composite(con_borde(pegatina), (i * 400 + 16, 16))
    guardar(hoja, "stickers/world-22-v1.webp")


def bufanda_de_nieve(carpeta):
    """La bufanda lila de Estrella, en rojo y con un copo: celda 20 de los complementos."""
    ruta = "sprites/casa-complementos-v1.webp"
    hoja = Image.open(ASSETS / ruta).convert("RGBA").crop((0, 0, 19 * 200, 170))
    bufanda = tenir(hoja.crop((11 * 200, 0, 12 * 200, 170)), lambda h: (h[..., 2] > 90), 358, 4.2, .98)
    copo = Image.new("RGBA", (176, 176))
    lapiz = ImageDraw.Draw(copo)
    for grosor, color in ((44, abeja.TINTA), (20, (222, 246, 255, 255))):
        for k in range(3):
            dx, dy = 62 * np.cos(k * np.pi / 3 + np.pi / 6), 62 * np.sin(k * np.pi / 3 + np.pi / 6)
            lapiz.line((88 - dx, 88 - dy, 88 + dx, 88 + dy), fill=color, width=grosor)
            for s in (-1, 1):
                x, y = 88 + s * dx, 88 + s * dy
                lapiz.ellipse((x - grosor / 2, y - grosor / 2, x + grosor / 2, y + grosor / 2), fill=color)
    bufanda.alpha_composite(copo.resize((42, 42), Image.LANCZOS), (58, 19))
    lienzo = Image.new("RGBA", (20 * 200, 170))
    lienzo.paste(hoja, (0, 0))
    lienzo.paste(bufanda, (19 * 200, 0))
    guardar(lienzo, ruta)


if __name__ == "__main__":
    origen = Path(sys.argv[1])
    for paso in (mar, foca, premios, bufanda_de_nieve):
        paso(origen)
