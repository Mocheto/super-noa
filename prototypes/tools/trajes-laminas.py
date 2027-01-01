"""Pasa las cuatro láminas de un traje (docs/art/trajes-v2.md, «Receta corta») a las ocho que esperan los recortes.

Entrada: `<traje>-quieta`, `-viajes-y-duelos`, `-gata-y-nadando` y `-en-la-casa`, con fondo magenta.
Salida, en CARPETA_SALIDA: `<traje>-{quieta,salto,correr,gata,nadar,gestos,andar,cosas}.png`, también en magenta. Después:
`trajes-recorte.py`, `gata-pasos.py` y `casa-mas-animales-recorte.py` con esa carpeta.

`ARREGLOS` corrige con dibujos de las mismas láminas lo que el generador no hizo bien, para no repetirlas.

Uso: uv run --with pillow --with numpy python prototypes/tools/trajes-laminas.py CARPETA CARPETA_SALIDA TRAJE
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

FONDO = (255, 0, 255)


def es_fondo(imagen):
    r, g, b = np.moveaxis(np.array(imagen).astype(int), -1, 0)
    return (r > 200) & (b > 200) & (g < 70)


def copiar(lamina, contorno, dx, dy, detras=False):
    """Copia lo dibujado dentro de un contorno a otro sitio de la lámina; `detras`: solo donde había fondo."""
    mascara = Image.new("L", lamina.size)
    ImageDraw.Draw(mascara).polygon(contorno, fill=255)
    dentro = (np.array(mascara) > 0) & ~es_fondo(lamina)
    pixeles, libre = np.array(lamina), es_fondo(lamina)
    salida = pixeles.copy()
    for y, x in zip(*np.nonzero(dentro)):
        if not detras or libre[y + dy, x + dx]:
            salida[y + dy, x + dx] = pixeles[y, x]
    return Image.fromarray(salida)


def arreglar_maga(viajes, gata, casa):
    # La gata del ovillo salió sin orejas: se ponen las de la que lo lanza.
    gata = copiar(gata, [(1098, 115), (1099, 105), (1101, 62), (1110, 62), (1138, 81), (1141, 86), (1115, 101)], -981, -7)
    gata = copiar(gata, [(1174, 76), (1176, 68), (1181, 64), (1198, 49), (1205, 49), (1208, 66), (1208, 76)], -981, -7, detras=True)
    # Las tijeras cerraban los dos ojos: el de delante es el abierto del saludo, y así guiña el otro.
    viajes = copiar(viajes, [(478, 501), (513, 501), (513, 534), (478, 534)], 338, 0)
    # Al andar, tres zancadas casi iguales. Quedan zancada, pies juntos, la zancada del otro brazo y pies juntos con ese brazo.
    ancho = 288
    uno, dos, _, cuatro = [casa.crop((i * ancho, 0, (i + 1) * ancho, 288)) for i in range(4)]
    bajo_falda = Image.new("L", dos.size)
    ImageDraw.Draw(bajo_falda).polygon([(0, 228), (97, 228), (118, 234), (138, 236), (160, 236), (183, 229), (288, 229), (288, 288), (0, 288)], fill=255)
    piernas = Image.new("RGB", dos.size, FONDO)
    piernas.paste(cuatro.crop((0, 229, ancho, 288)), (0, 229))
    otro = dos.copy()
    otro.paste(piernas, (0, 0), bajo_falda)
    for i, paso in enumerate([uno, cuatro, dos, otro]):
        casa.paste(paso, (i * ancho, 0))
    return viajes, gata, casa


ARREGLOS = {"maga": arreglar_maga}


def main():
    carpeta, salida, traje = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3]
    salida.mkdir(parents=True, exist_ok=True)
    abrir = lambda nombre: Image.open(carpeta / f"{traje}-{nombre}.png").convert("RGB")
    viajes, gata, casa = abrir("viajes-y-duelos"), abrir("gata-y-nadando"), abrir("en-la-casa")
    if traje in ARREGLOS:
        viajes, gata, casa = ARREGLOS[traje](viajes, gata, casa)
    guardar = lambda imagen, nombre: imagen.save(salida / f"{traje}-{nombre}.png")
    guardar(abrir("quieta"), "quieta")
    # Arriba van las cuatro de correr y el salto; abajo, los gestos.
    mitad, salto = viajes.height // 2, round(viajes.width * 0.795)
    guardar(viajes.crop((0, 0, salto, mitad)), "correr")
    guardar(viajes.crop((salto, 0, viajes.width, mitad)), "salto")
    guardar(viajes.crop((0, mitad, viajes.width, viajes.height)), "gestos")
    guardar(gata.crop((0, 0, gata.width, gata.height // 2)), "gata")
    guardar(gata.crop((0, gata.height // 2, gata.width, gata.height)), "nadar")
    corte = round(casa.height * 0.668)
    guardar(casa.crop((0, 0, casa.width, corte)), "andar")
    guardar(casa.crop((0, corte, casa.width, casa.height)), "cosas")


main()
