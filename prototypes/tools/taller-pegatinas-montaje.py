"""Monta las pegatinas 18-10 a 18-13 con dibujos que ya están en el juego: flor, bandeja, hielo y mago.

Salida en la carpeta que se pida: `world-18d-v1.png` y `world-18e-v1.png` (esta, con dos huecos libres).
Uso: python3 prototypes/tools/taller-pegatinas-montaje.py <carpeta>   (y luego, `cwebp -lossless`)
"""
import sys
from PIL import Image, ImageDraw, ImageFilter

ARTE = "public/assets/"
abrir = lambda ruta: Image.open(ARTE + ruta).convert("RGBA")


def bandeja():
    lienzo, tinta = Image.new("RGBA", (800, 400)), (47, 29, 51, 255)
    for lado in (-1, 1):
        ala = Image.new("RGBA", (800, 400)); d = ImageDraw.Draw(ala); x = 400 + lado * 150
        for dy, largo in ((70, 90), (40, 125), (5, 150)):
            d.ellipse((min(x, x + lado * largo), 150 + dy - 32, max(x, x + lado * largo), 150 + dy + 32), fill=(255, 246, 227, 255), outline=tinta, width=8)
        lienzo.alpha_composite(ala.rotate(lado * 16, center=(x, 200)))
    lienzo.alpha_composite(abrir("atlases/taller-terreno-v1.webp").crop((0, 390, 495, 451)).resize((400, 110), Image.NEAREST), (200, 160))
    return lienzo


def pegatina(dibujo):
    """Centrada en su casilla de 400, con el borde blanco de las demás."""
    dibujo = dibujo.crop(dibujo.getbbox()); k = 325 / max(dibujo.size)
    dibujo = dibujo.resize((round(dibujo.width * k), round(dibujo.height * k)), Image.LANCZOS)
    casilla = Image.new("RGBA", (400, 400)); casilla.alpha_composite(dibujo, ((400 - dibujo.width) // 2, (400 - dibujo.height) // 2))
    borde = casilla.getchannel("A").point(lambda v: 255 if v > 100 else 0).filter(ImageFilter.MaxFilter(25))
    salida = Image.new("RGBA", (400, 400)); salida.paste((255, 255, 255, 255), mask=borde); salida.alpha_composite(casilla)
    return salida


piezas = abrir("sprites/taller-piezas-v1.webp")
dibujos = [piezas.crop((232, 300, 464, 600)), bandeja().rotate(14, expand=True), piezas.crop((928, 0, 1160, 300)), abrir("sprites/boss-mago-puf-v1-1.webp")]
for nombre, tres in (("d", dibujos[:3]), ("e", dibujos[3:])):
    hoja = Image.new("RGBA", (1200, 400))
    for i, dibujo in enumerate(tres): hoja.alpha_composite(pegatina(dibujo), (i * 400, 0))
    hoja.save(f"{sys.argv[1]}/world-18{nombre}-v1.png")
