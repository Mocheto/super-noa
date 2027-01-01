"""Prepara el único dibujo que se adjunta al generar un traje de Noa (docs/art/trajes-v1.md).

El generador copia la forma de lo que se le adjunta: por eso va un solo dibujo, ampliado, sobre verde y en un lienzo con
el formato que se quiere de salida.

Uso: uv run --with pillow python prototypes/tools/trajes-referencia.py ENTRADA SALIDA ANCHOxALTO [CELDA] [--magenta]
CELDA es `x,y,ancho,alto` dentro de la entrada (para sacar una pose de una hoja). De una entrada sin transparencia (una
lámina ya generada) se quita antes el fondo.
--magenta pone y quita fondo magenta en vez de verde: para trajes verdes, como el de la maga.
"""
import sys

from PIL import Image

magenta = "--magenta" in sys.argv
argumentos = [a for a in sys.argv[1:] if a != "--magenta"]
FONDO = (255, 0, 255, 255) if magenta else (0, 255, 0, 255)


def es_fondo(r, g, b):
    return r > 200 and b > 200 and g < 70 if magenta else g > 180 and r < 130 and b < 120


entrada, salida, medidas = argumentos[:3]
ancho, alto = (int(n) for n in medidas.split("x"))
dibujo = Image.open(entrada).convert("RGBA")
if len(argumentos) > 3:
    x, y, w, h = (int(n) for n in argumentos[3].split(","))
    dibujo = dibujo.crop((x, y, x + w, y + h))
if dibujo.getchannel("A").getextrema()[0] == 255:
    # Lámina ya generada, sobre su fondo: se separa del fondo para recomponerla en el formato pedido.
    dibujo.putdata([(r, g, b, 0 if es_fondo(r, g, b) else 255) for r, g, b, _ in dibujo.getdata()])
alfa = dibujo.getchannel("A")
# El halo casi transparente que rodea las hojas se quita para que el contorno quede limpio sobre el verde.
dibujo.putalpha(alfa.point(lambda v: 255 if v > 160 else 0))
caja = dibujo.getbbox()
dibujo = dibujo.crop(caja)
escala = min(ancho * 0.8 / dibujo.width, alto * 0.86 / dibujo.height)
dibujo = dibujo.resize((round(dibujo.width * escala), round(dibujo.height * escala)), Image.NEAREST)
lienzo = Image.new("RGBA", (ancho, alto), FONDO)
lienzo.alpha_composite(dibujo, ((ancho - dibujo.width) // 2, (alto - dibujo.height) // 2))
lienzo.convert("RGB").save(salida)
print(salida, lienzo.size)
