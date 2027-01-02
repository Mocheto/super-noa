"""Recorta y exporta el arte de la isla final (docs/art/isla-final-v1.md).

Entrada: una carpeta con las dos láminas del dossier (`tortuga` y `premios`).

Salida en public/assets/:
  sprites/isla-tortuga-v1.webp  las piezas de la Tortuga Isla, en los recortes de `TORTUGA_ARTE` (`tortugaPintura.ts`)
  sprites/isla-final-v1.webp    la isla del mapa, dormida y sonriendo
  sprites/boss-tortuga-isla-v1-0 y -1, sprites/world-cat-23-v1, stickers/world-23-v1 y world-23b-v1
Además pone la bufanda turquesa de la gatita de la isla en los complementos de la casa (celda 21).

Uso: uv run --with pillow --with numpy --with scipy python prototypes/tools/isla-final-recorte.py CARPETA_ORIGEN
"""
import importlib.util
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageOps

_spec = importlib.util.spec_from_file_location("abeja", Path(__file__).with_name("isla-abeja-recorte.py"))
abeja = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(abeja)
taller, con_borde, tenir, empaquetar = abeja.taller, abeja.con_borde, abeja.tenir, abeja.empaquetar
ASSETS, abrir, guardar, sin_verde, rejilla, encajar = taller.ASSETS, taller.abrir, taller.guardar, taller.sin_verde, taller.rejilla, taller.encajar


def placa_que_casa(placa):
    """Medio hexágono y su reflejo: una celda que se repite a lo ancho y a lo alto."""
    media = placa.crop((119, 66, 209, 174))
    celda = Image.new("RGBA", (180, 108))
    celda.paste(media, (0, 0))
    celda.paste(ImageOps.mirror(media), (90, 0))
    return celda


def tortuga(carpeta):
    (dormida, pena, risa), (cuello, pata, cola), (placa, hierba, hielo) = rejilla(sin_verde(abrir(carpeta, "tortuga")), 3, 3)
    empaquetar({"dormida": dormida, "pena": pena, "risa": risa, "cuello": cuello, "pata": pata, "cola": cola, "placa": placa_que_casa(placa), "hierba": hierba, "hielo": hielo}, "sprites/isla-tortuga-v1.webp")


def premios(carpeta):
    lamina = abrir(carpeta, "premios")
    (dormida, despierta, _, cuatro), (torre, polen, pinguina, tortuguita) = rejilla(sin_verde(lamina), 2, 4)
    mapa = Image.new("RGBA", (832, 416))
    for i, isla in enumerate((dormida, despierta)):
        # Arriba: el cartel de la isla tapa la parte de abajo.
        mapa.alpha_composite(encajar(isla, 400, 340), (i * 416 + 8, 4))
        guardar(encajar(isla, 415, 394), f"sprites/boss-tortuga-isla-v1-{i}.webp")
    guardar(mapa, "sprites/isla-final-v1.webp")
    gatita = taller.sin_verde_suave(lamina.crop((715, 20, 1035, 345)))
    guardar(encajar(gatita.crop(gatita.getchannel("A").getbbox()), 512, 512), "sprites/world-cat-23-v1.webp")
    for nombre, pegatinas in (("23", (cuatro, torre, polen)), ("23b", (pinguina, tortuguita))):
        hoja = Image.new("RGBA", (1200, 400))
        for i, pegatina in enumerate(pegatinas):
            hoja.alpha_composite(con_borde(pegatina), (i * 400 + 16, 16))
        guardar(hoja, f"stickers/world-{nombre}-v1.webp")


def bufanda_de_mar(_):
    """La bufanda lila de Estrella, turquesa y con una conchita: celda 21 de los complementos."""
    ruta = "sprites/casa-complementos-v1.webp"
    hoja = Image.open(ASSETS / ruta).convert("RGBA").crop((0, 0, 20 * 200, 170))
    bufanda = tenir(hoja.crop((11 * 200, 0, 12 * 200, 170)), lambda h: (h[..., 2] > 90), 176, 3.2, .92)
    concha = Image.new("RGBA", (176, 176))
    lapiz = ImageDraw.Draw(concha)
    for margen, color in ((0, abeja.TINTA), (14, (255, 196, 160, 255))):
        lapiz.pieslice((4 + margen, 10 + margen, 172 - margen, 250 - margen), 205, 335, fill=color)
        lapiz.rounded_rectangle((62 + margen, 118 + margen / 2, 114 - margen, 160 - margen), 8, fill=color)
    for x in (34, 62, 88, 114, 142):
        lapiz.line((88, 124, x, 34 + abs(x - 88) * .45), fill=(214, 120, 92, 255), width=8)
    bufanda.alpha_composite(concha.resize((44, 44), Image.LANCZOS), (57, 19))
    lienzo = Image.new("RGBA", (21 * 200, 170))
    lienzo.paste(hoja, (0, 0))
    lienzo.paste(bufanda, (20 * 200, 0))
    guardar(lienzo, ruta)


if __name__ == "__main__":
    origen = Path(sys.argv[1])
    for paso in (tortuga, premios, bufanda_de_mar):
        paso(origen)
