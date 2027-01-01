"""Recorta y exporta el arte de la ampliación de la casa (docs/art/casa-mas-animales-v1.md).

Entrada: la carpeta con las 30 láminas tal como salen del generador. La Noa quieta de cada traje sale de las
referencias del repositorio (docs/art/casa-mas-animales-refs/noa-<traje>.png), que son los dibujos de la campaña.
Salida (public/assets, WebP): worlds/casa-bosque-{claro-v2,lobitos,zorritos,ciervos,osos}, worlds/casa-alcoba-v1,
sprites/casa-bosque-*-v1, sprites/casa-cama-noa-v1 y sprites/casa-noa-<traje>-v1. Las medidas de cada hoja están en el
dossier.

El claro nuevo es una `v2`: la `v1`, con la guarida y el tronco, sigue en el juego hasta que se construyan las
pantallas, y de ella sale el estanque (x 1280–1680).

Uso: uv run --with pillow --with numpy --with scipy python prototypes/tools/casa-mas-animales-recorte.py CARPETA_ORIGEN [TRAJE...]
Con trajes, monta solo la Noa de la casa de esos (los nuevos, docs/art/trajes-v2.md).
"""
import importlib.util
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

_spec = importlib.util.spec_from_file_location("bosque", Path(__file__).with_name("casa-bosque-recorte.py"))
b = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(b)

REFS = b.ROOT / "docs/art/casa-mas-animales-refs"

# Animales: (archivo, láminas, alto del sentado en la escena, ajuste de la segunda lámina, celda). El ajuste iguala el
# tamaño de la cabeza cuando la segunda lámina salió más pequeña que la primera.
ANIMALES = (
    ("castana", "ciervo", 165, 1.0, (200, 192)),
    ("trebol", "cervatillo", 112, 1.17, (160, 144)),
    ("mora", "osa", 170, 1.09, (224, 192)),
    ("turron", "osezno", 112, 1.07, (160, 144)),
)

ALTO_NOA = 190  # de pie, delante
CELDA_NOA = (208, 224)
TRAJES = ("peto", "exploradora", "pirata", "caballera", "pijama")


def laminas(folder, nombre, cuantas, clave, alto_fila=100, motas=False):
    rgba = b.sin_fondo(b.load(folder, nombre), clave)
    if motas:
        # Motas verdes del fondo que quedan encerradas entre las patas: pasan al color del trazo.
        verde = rgba[..., 1].astype(int) > np.maximum(rgba[..., 0], rgba[..., 2]).astype(int) + 40
        rgba[verde, :3] = (48, 27, 48)
    return b.piezas(rgba, cuantas, alto_fila=alto_fila)


def escalados(dibujos, factor):
    return [b.escalar(d, factor) for d in dibujos]


def celdas(dibujos, celda, pie=6, centros=None, derecha=None):
    """
    Una fila de celdas, todo a la misma escala (si algo no cabe, falla en vez de encogerlo). Cada dibujo se apoya a
    `pie` px del borde de abajo (`pie=None`: centrado) y va centrado, o con `centros[i]` en el centro de la celda, o con
    su borde derecho a `derecha` px del de la celda.
    """
    ancho, alto = celda
    out = Image.new("RGBA", (ancho * len(dibujos), alto))
    for i, d in enumerate(dibujos):
        if d.width > ancho or d.height > alto - (pie or 0):
            raise SystemExit(f"El dibujo {i} ({d.width} × {d.height}) no cabe en {ancho} × {alto}")
        if derecha is not None and derecha[i] is not None:
            x = ancho - derecha[i] - d.width
        else:
            eje = centros[i] if centros else d.width / 2
            x = round(ancho / 2 - eje)
        y = (alto - d.height) // 2 if pie is None else alto - pie - d.height
        out.alpha_composite(d, (i * ancho + min(max(0, x), ancho - d.width), y))
    return out


def animales(folder):
    for nombre, lamina, alto, ajuste, celda in ANIMALES:
        oso = lamina in ("osa", "osezno")
        una = laminas(folder, f"{lamina}-1", 4, "verde", motas=oso)
        # En la segunda hay dos filas muy separadas, y el salto queda bastante más alto que el resto de la suya.
        dos = laminas(folder, f"{lamina}-2", 5 if oso else 4, "verde", alto_fila=200, motas=oso)
        factor = alto / una[0].height
        sentado, andar1, andar2, andar3 = escalados(una, factor)
        if oso:
            dormir, comer, baile, abrazo, feliz = escalados(dos, factor * ajuste)
            jugar, truco = abrazo, baile
        else:
            dormir, comer, salto, feliz = escalados(dos, factor * ajuste)
            jugar = truco = salto
        # El mismo orden de celdas que los lobitos; el cuarto paso repite el segundo.
        cuadros = [sentado, andar1, andar2, andar3, andar2, dormir, comer, jugar, truco, feliz]
        b.guardar(celdas(cuadros, celda), b.SPRITES / f"casa-bosque-{nombre}-v1.webp")


def aguila(folder):
    dibujos = laminas(folder, "aguila", 6, "magenta")
    factor = 150 / dibujos[0].width
    cuadros = escalados(dibujos[:5], factor) + [b.escalar(dibujos[5], 58 / dibujos[5].height)]
    b.guardar(celdas(cuadros, (192, 136), pie=4), b.SPRITES / "casa-bosque-aguila-v1.webp")


def tortugas(folder):
    dibujos = laminas(folder, "tortugas", 7, "magenta")
    cuadros = escalados(dibujos, 88 / dibujos[1].width)
    # Miran a la izquierda: con el borde derecho fijo, el caparazón no salta al esconderse. La que bucea va centrada.
    b.guardar(celdas(cuadros, (112, 80), derecha=[8, 8, 8, 8, 8, None, 8]), b.SPRITES / "casa-bosque-tortugas-v1.webp")


def juguetes(folder):
    aro, tronco, panal, arriba, abajo = laminas(folder, "juguetes", 5, "magenta")
    b.guardar(b.escalar(aro, 220 / aro.height), b.SPRITES / "casa-bosque-aro-v1.webp")
    b.guardar(b.escalar(tronco, 220 / tronco.width), b.SPRITES / "casa-bosque-tronco-v1.webp")
    b.guardar(b.escalar(panal, 96 / panal.height), b.SPRITES / "casa-bosque-panal-v1.webp")
    abejas = escalados([arriba, abajo], 40 / arriba.width)
    b.guardar(celdas(abejas, (48, 48), pie=4), b.SPRITES / "casa-bosque-abeja-v1.webp")


def hiedra(folder):
    """Cuatro cortinas: dos altas (las flechas de los lados) y dos en arco (los huecos del fondo, de 54 × 54)."""
    alta1, alta2, arco1, arco2 = laminas(folder, "hiedra", 4, "magenta")
    cuadros = [b.escalar(d, 190 / d.height) for d in (alta1, alta2)] + [b.escalar(d, 88 / d.width) for d in (arco1, arco2)]
    b.guardar(celdas(cuadros, (128, 200), pie=4), b.SPRITES / "casa-bosque-hiedra-v1.webp")


def cama(folder):
    hecha, deshecha = laminas(folder, "cama", 2, "verde")
    cuadros = escalados([hecha, deshecha], 240 / hecha.width)
    b.guardar(celdas(cuadros, (248, 136), pie=4), b.SPRITES / "casa-cama-noa-v1.webp")


def cabeza(d):
    """El centro y el ancho de la cabeza: lo opaco del 35 % de arriba del dibujo."""
    a = np.array(d)[: max(1, round(d.height * 0.35)), :, 3] > 128
    xs = np.nonzero(a)[1]
    return float((xs.min() + xs.max()) / 2), float(xs.max() - xs.min() + 1)


def noa(folder, trajes=TRAJES):
    for traje in trajes:
        # La maga, que va de verde, trae el fondo magenta.
        clave = "magenta" if b.load(folder, f"{traje}-andar").getpixel((3, 3))[0] > 200 else "verde"
        andar = laminas(folder, f"{traje}-andar", 8, clave)
        cosas = laminas(folder, f"{traje}-cosas", 5 if traje == "pijama" else 4, clave)
        if traje == "pijama":
            quieta = laminas(folder, "pijama-quieta", 1, "verde")[0]
        else:
            # Los trajes posteriores a estas láminas traen su quieta en la misma carpeta.
            ref = REFS / f"noa-{traje}.png"
            ref = ref if ref.exists() else Path(folder) / f"{traje}-quieta.png"
            quieta = b.piezas(b.sin_fondo(Image.open(ref).convert("RGB"), clave), 1)[0]
        # La de pie (pies juntos) mide ALTO_NOA. La lámina de las cosas salió a otra escala: se iguala la que riega, que
        # está de pie, a medias entre la altura y el ancho de la cabeza.
        de_pie = andar[1]
        factor = ALTO_NOA / de_pie.height
        regando = cosas[3]
        factor_cosas = factor * np.sqrt((de_pie.height / regando.height) * (cabeza(de_pie)[1] / cabeza(regando)[1]))
        cuadros = [b.escalar(quieta, ALTO_NOA / quieta.height)] + escalados(andar, factor) + escalados(cosas, factor_cosas)
        # La cabeza va en el centro de la celda para que no baile al andar; el libro, la regadera y la dormida se
        # centran enteros.
        centros = [cabeza(d)[0] if i < 9 else d.width / 2 for i, d in enumerate(cuadros)]
        b.guardar(celdas(cuadros, CELDA_NOA, centros=centros), b.SPRITES / f"casa-noa-{traje}-v1.webp")


def sin_caminos(claro):
    """Quita los caminos de los lados (las flechas van fijas en la pantalla): cada píxel de tierra pasa a ser hierba."""
    a = np.array(claro).copy()
    hue, sat, val = b.hsv(claro)
    tierra = (hue >= 15) & (hue <= 48) & (sat > 0.25) & (val > 0.55)
    tierra[:420] = False
    tierra[:, 280:1000] = False
    tierra = ndimage.binary_dilation(tierra, iterations=7)
    tierra[:420] = False
    for y, x in zip(*np.nonzero(tierra)):
        # La hierba de la misma fila, de un tramo liso entre los pinos y el roble.
        a[y, x] = a[y, 300 + x % 180]
    return Image.fromarray(a)


def fondos(folder):
    def entero(nombre):
        return b.load(folder, nombre).resize((1280, 540), Image.LANCZOS)

    viejo = Image.open(b.WORLDS / "casa-bosque-claro-v1.webp").convert("RGB")
    claro = Image.new("RGB", viejo.size)
    claro.paste(sin_caminos(entero("claro-centro")), (0, 0))
    claro.paste(viejo.crop((1280, 0, 1680, 540)), (1280, 0))
    b.guardar(claro, b.WORLDS / "casa-bosque-claro-v2.webp", False)
    for nombre in ("lobitos", "zorritos", "ciervos", "osos"):
        b.guardar(entero(f"fondo-{nombre}"), b.WORLDS / f"casa-bosque-{nombre}-v1.webp", False)


def alcoba(folder):
    """
    La pared y el suelo son los de la habitación (un tramo liso con las rayas en la misma fase que su borde derecho), y
    encima van la ventana, la lamparita y la estantería de la lámina.
    """
    lamina = b.load(folder, "alcoba").resize((360, 540), Image.LANCZOS)
    habitacion = Image.open(b.WORLDS / "casa-habitacion-vacia-v3.webp").convert("RGB")
    periodo = 170  # tres rayas
    x0 = habitacion.width % periodo + 4 * periodo
    out = np.array(habitacion.crop((x0, 0, x0 + 360, 540)))
    a = np.array(lamina)
    trazo = a.astype(int).sum(axis=2) < 230
    for x_0, y_0, x_1, y_1 in ((42, 82, 168, 200), (150, 256, 212, 402), (202, 182, 342, 402)):
        dentro = ndimage.binary_closing(trazo[y_0:y_1, x_0:x_1], iterations=2)
        dentro = ndimage.binary_fill_holes(dentro)
        trozos, _ = ndimage.label(dentro, structure=np.ones((3, 3)))
        mayor = trozos == np.bincount(trozos.ravel())[1:].argmax() + 1
        out[y_0:y_1, x_0:x_1][mayor] = a[y_0:y_1, x_0:x_1][mayor]
    b.guardar(Image.fromarray(out), b.WORLDS / "casa-alcoba-v1.webp", False)


def main(folder):
    fondos(folder)
    alcoba(folder)
    animales(folder)
    aguila(folder)
    tortugas(folder)
    juguetes(folder)
    hiedra(folder)
    cama(folder)
    noa(folder)


if __name__ == "__main__":
    if len(sys.argv) > 2:
        noa(Path(sys.argv[1]), sys.argv[2:])
    else:
        main(Path(sys.argv[1]))
