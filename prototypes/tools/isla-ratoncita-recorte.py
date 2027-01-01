"""Recorta y exporta el arte de la isla de la ratoncita (docs/art/isla-ratoncita-v1.md).

Entrada: una carpeta con las cinco láminas del dossier (`personajes`, `cosas`, `premios`, `islas` y `fondo`).

Salida en public/assets/:
  sprites/isla-personajes-v1.webp   dos filas de cinco casillas de 272 × 296: la Rata Reina (asoma, corre, ríe, de pie y
                                    sentada) y, debajo, el erizo (dos pasos y olisquea) y la hormiga (dos pasos)
  atlases/isla-despensa-v1.webp     queso, galleta y madera para repetir, y las cosas sueltas, en los recortes de `DESPENSA`
                                    (`despensaRendering.ts`)
  worlds/isla-despensa-fondo-v1.webp  la alacena, que se repite de lado: con la luz igualada y sin los tarros cortados
  sprites/boss-rata-reina-v1-0 y -1, sprites/world-cat-19-v1, stickers/world-19-v1 y sprites/isla-islas-v1
Además pone el pañuelo de cuadros del gatito Miga en los complementos de la casa (celda 17).

Uso: uv run --with pillow --with numpy --with scipy python prototypes/tools/isla-ratoncita-recorte.py CARPETA_ORIGEN
"""
import importlib.util
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

_spec = importlib.util.spec_from_file_location("taller", Path(__file__).with_name("taller-pociones-recorte.py"))
taller = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(taller)
ASSETS = taller.ASSETS
abrir, guardar, sin_verde, rejilla, encajar = taller.abrir, taller.guardar, taller.sin_verde, taller.rejilla, taller.encajar


def otro_paso(hormiga):
    """Los dos pasos de la hormiga salieron casi iguales: en el segundo, las patas se recogen hacia el cuerpo."""
    a = np.array(hormiga)
    nueva, alto, ancho = a.copy(), a.shape[0], a.shape[1]
    desde, centro = int(alto * .72), ancho * .46
    for y in range(desde, alto):
        cierre = 1 - .42 * (y - desde) / (alto - desde)
        origen = np.round(centro + (np.arange(ancho) - centro) / cierre).astype(int)
        dentro = (origen >= 0) & (origen < ancho)
        nueva[y] = 0
        nueva[y, dentro] = a[y, origen[dentro]]
    return Image.fromarray(nueva, "RGBA")


def personajes(carpeta):
    a = sin_verde(abrir(carpeta, "personajes"))
    ratas, resto = rejilla(a, 2, 5)
    resto[4] = otro_paso(resto[4])
    hoja = Image.new("RGBA", (5 * 272, 2 * 296))
    for j, fila in enumerate((ratas, resto)):
        for i, dibujo in enumerate(fila):
            hoja.alpha_composite(dibujo, (i * 272 + (272 - dibujo.width) // 2, (j + 1) * 296 - dibujo.height - 1))
    guardar(hoja, "sprites/isla-personajes-v1.webp")
    guardar(ratas[3], "sprites/boss-rata-reina-v1-0.webp")
    guardar(ratas[2], "sprites/boss-rata-reina-v1-1.webp")


def cosas(carpeta):
    a = sin_verde(abrir(carpeta, "cosas"))
    lamina = Image.fromarray(a, "RGBA")
    (_, _, _), (quesito, cuchara, ratonera), (pisada, letrero, _) = rejilla(a, 3, 3)
    hoja = Image.new("RGBA", (800, 480))
    # Solo el interior de los tres cuadrados: el canto y las muescas del queso harían una cuadrícula al repetirlos.
    # Con el borde repetido dos píxeles por fuera: al escalar no se cuela lo transparente y no salen rayas.
    for x, recorte in ((0, (122, 124, 278, 280)), (160, (434, 124, 590, 280)), (320, (732, 108, 916, 300))):
        trozo = np.pad(np.array(lamina.crop(recorte)), ((0, 2), (2, 2), (0, 0)), mode="edge")
        hoja.paste(Image.fromarray(trozo, "RGBA"), (x - 2, 0))
    hoja.alpha_composite(quesito, (520, 0))
    # La ratonera, con los muelles más cortos: se quita un trozo del medio.
    corta = Image.new("RGBA", (ratonera.width, ratonera.height - 32))
    corta.alpha_composite(ratonera.crop((0, 0, ratonera.width, 104)), (0, 0))
    corta.alpha_composite(ratonera.crop((0, 136, ratonera.width, ratonera.height)), (0, 104))
    for dibujo, sitio in ((cuchara, (0, 200)), (corta, (310, 200)), (pisada, (540, 200))):
        hoja.alpha_composite(dibujo, sitio)
    # El letrero sin cuerdas: la tabla, con los dos agujeros tapados, y un trozo de cuerda para repetir.
    tabla = np.array(letrero.crop((0, 74, letrero.width, letrero.height)))
    for x in (50, 203):
        tabla[:, x - 12:x + 13] = tabla[:, 100:101]
    hoja.paste(Image.fromarray(tabla, "RGBA"), (0, 300))
    cuerda = letrero.crop((40, 0, 64, 52))
    hoja.paste(cuerda, (280, 360))
    print("   letrero", tabla.shape, "cuchara", cuchara.size, "ratonera", corta.size, pisada.size, "quesito", quesito.size)
    guardar(hoja, "atlases/isla-despensa-v1.webp")


def fondo(carpeta):
    """Entre los dos tarros cortados de los extremos, con la misma luz en los dos lados para que no se note la junta."""
    a = np.array(abrir(carpeta, "fondo").crop((62, 0, 1214, 756))).astype(float)
    balda = 415
    for canal in range(3):
        # Arriba, la luz de la pared (sin contar tarros ni ollas); debajo de la balda, la de cada zona.
        pared = ndimage.gaussian_filter1d(ndimage.percentile_filter(np.percentile(a[:balda, :, canal], 40, axis=0), 50, 201, mode="nearest"), 90, mode="nearest")
        a[:balda, :, canal] *= (pared.mean() / pared)[None, :]
        luz = ndimage.gaussian_filter(a[balda:, :, canal], (24, 70), mode="nearest")
        a[balda:, :, canal] *= luz.mean(axis=1, keepdims=True) / luz
    guardar(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)), "worlds/isla-despensa-fondo-v1.webp")


def panuelo_de_miga(carpeta):
    """El pañuelo de Miel, a cuadros rojos y con un quesito en lugar de la margarita: celda 17 de los complementos."""
    ruta = "sprites/casa-complementos-v1.webp"
    hoja = Image.open(ASSETS / ruta).convert("RGBA").crop((0, 0, 16 * 200, 170))
    a = np.array(hoja.crop((5 * 200, 0, 6 * 200, 170)))
    rgb = a[..., :3].astype(float)
    tela = (a[..., 3] > 0) & (rgb.sum(axis=2) > 300)
    brillo = rgb.mean(axis=2) / max(rgb[tela].mean(), 1)
    y, x = np.indices(tela.shape)
    cuadros = ((x + y) // 11 % 2) + ((x - y) // 11 % 2)
    colores = np.array([(250, 240, 232), (236, 140, 138), (206, 62, 70)], float)
    a[..., :3] = np.where(tela[..., None], np.clip(colores[cuadros] * np.clip(brillo, .75, 1.06)[..., None], 0, 255), rgb)
    panuelo = Image.fromarray(a, "RGBA")
    quesito = rejilla(sin_verde(abrir(carpeta, "cosas")), 3, 3)[1][0]
    quesito = quesito.resize((40, 32), Image.LANCZOS)
    columnas, filas = np.flatnonzero(tela.any(axis=0)), np.flatnonzero(tela.any(axis=1))
    panuelo.alpha_composite(quesito, ((columnas[0] + columnas[-1]) // 2 - 20, filas[-1] - 50))
    lienzo = Image.new("RGBA", (17 * 200, 170))
    lienzo.paste(hoja, (0, 0))
    lienzo.paste(panuelo, (16 * 200, 0))
    guardar(lienzo, ruta)


def con_borde(pegatina):
    """El borde blanco de pegatina."""
    lienzo = encajar(pegatina, 340, 340)
    grande = Image.new("RGBA", (368, 368))
    grande.alpha_composite(lienzo, (14, 14))
    a = np.array(grande)
    dentro = ndimage.binary_fill_holes(a[..., 3] > 100)
    borde = ndimage.distance_transform_edt(~dentro) < 11
    blanco = np.zeros_like(a)
    blanco[borde] = (255, 255, 255, 255)
    fin = Image.fromarray(blanco, "RGBA")
    fin.alpha_composite(grande)
    return fin


def premios(carpeta):
    lamina = abrir(carpeta, "premios")
    gatito = taller.sin_verde_suave(lamina.crop((0, 0, 466, 756)))
    guardar(encajar(gatito.crop(gatito.getchannel("A").getbbox()), 512, 512), "sprites/world-cat-19-v1.webp")
    hoja = Image.new("RGBA", (1200, 400))
    for i, pegatina in enumerate(rejilla(sin_verde(lamina.crop((466, 0, 1344, 756))), 1, 3)[0]):
        hoja.alpha_composite(con_borde(pegatina), (i * 400 + 16, 16))
    guardar(hoja, "stickers/world-19-v1.webp")


def islas(carpeta):
    hoja = Image.new("RGBA", (4 * 416, 416))
    for i, isla in enumerate(sum(rejilla(sin_verde(abrir(carpeta, "islas")), 2, 2), [])):
        hoja.alpha_composite(isla, (i * 416 + (416 - isla.width) // 2, 414 - isla.height))
    guardar(hoja, "sprites/isla-islas-v1.webp")


if __name__ == "__main__":
    origen = Path(sys.argv[1])
    for paso in (personajes, cosas, fondo, premios, panuelo_de_miga, islas):
        paso(origen)
