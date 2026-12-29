"""Recorta y exporta el arte del cepillado de dientes (docs/art/cepillado-v1.md).

Entrada: una carpeta con las cinco láminas tal como salen del generador: cara, dientes, bichitos, gordo y utensilios.
Salida (WebP sin pérdida, en public/assets/sprites/):
  casa-cepillado-cara-v1.webp        dos celdas (ojos abiertos y felices), en colores clave que el juego tiñe
  casa-cepillado-dientes-v1.webp     4 × 2: arriba, colmillo de arriba, abajo y colmillo de abajo; limpios y amarillos
  casa-cepillado-bichitos-v1.webp    4 × 4 de 160: verde, lila, turquesa y rosa; quieto, guiño, salto y cosquillas
  casa-cepillado-gordo-v1.webp       4 × 1 de 256: paso a la izquierda, a la derecha, cosquillas y huida
  casa-cepillado-utensilios-v1.webp  3 × 1 de 192: cepillo, cepillo con pasta y tubo
Imprime las medidas que necesita el juego.

Uso: uv run --with pillow --with numpy --with scipy python prototypes/tools/casa-cepillado-recorte.py CARPETA_ORIGEN
"""
import importlib.util
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

_spec = importlib.util.spec_from_file_location("casa_recorte", Path(__file__).with_name("casa-recorte.py"))
casa = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(casa)
key_out, poses, recorte, escalar, load, SPRITES = casa.key_out, casa.poses, casa.recorte, casa.escalar, casa.load, casa.SPRITES

# La cara solo lleva estos colores clave. Los de la boca se quedan como son: sin ellos, el fondo de la boca (#7A2B45)
# se confundiría con las rayas.
CLAVES_CARA = [casa.CLAVES[k] for k in ("pelo", "pelo-claro", "pelo-oscuro", "rayas", "barriga", "orejas", "ojos", "contorno")]
FIJOS_CARA = [(0x7A, 0x2B, 0x45), (0xE9, 0x86, 0x9E), (0xF4, 0x71, 0x8F), (0xFF, 0xFF, 0xFF)]


def guardar(img, nombre):
    img.save(SPRITES / f"casa-cepillado-{nombre}-v1.webp", "WEBP", lossless=True, method=6)


def alfa_entero(img):
    a = np.array(img)
    a[..., 3] = np.where(a[..., 3] >= 128, 255, 0)
    a[a[..., 3] == 0] = 0
    return Image.fromarray(a, "RGBA")


def cara(folder):
    img = load(folder, "cara")
    rgba = key_out(img)
    colores = np.array(CLAVES_CARA + FIJOS_CARA)
    rgb = rgba[..., :3].astype(int)
    distancia = np.stack([((rgb - color) ** 2).sum(-1) for color in colores], -1)
    # Por debajo de la nariz no hay rosa de orejas: ahí es el borde suavizado entre el hocico y el contorno.
    rosa = CLAVES_CARA.index(casa.CLAVES["orejas"])
    distancia[int(img.height * 0.55):, :, rosa] = 10**9
    cerca, minima = distancia.argmin(-1), distancia.min(-1)
    rgba[..., :3] = np.where((minima < 60 ** 2)[..., None], colores[cerca], rgb)
    mitad = img.width // 2
    partes = [rgba[:, :mitad], rgba[:, mitad:mitad * 2]]
    # Las dos caras van en el mismo sitio de su mitad: el mismo recorte para las dos, así solo cambian los ojos.
    visible = (partes[0][..., 3] > 0) | (partes[1][..., 3] > 0)
    ys, xs = np.nonzero(visible)
    caja = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    recortes = [alfa_entero(Image.fromarray(p, "RGBA").crop(caja)) for p in partes]
    ancho, alto = recortes[0].size
    hoja = Image.new("RGBA", (ancho * 2, alto))
    for i, parte in enumerate(recortes):
        hoja.paste(parte, (i * ancho, 0))
    guardar(hoja, "cara")
    boca = (np.abs(np.array(recortes[0])[..., :3].astype(int) - (0x7A, 0x2B, 0x45)).sum(-1) < 12)
    zonas, _ = ndimage.label(boca)
    by, bx = np.nonzero(zonas == np.bincount(zonas.ravel())[1:].argmax() + 1)
    return {"ancho": ancho, "alto": alto, "boca": [int(bx.min()), int(by.min()), int(bx.max()), int(by.max())]}


def piezas_en_fila(folder, nombre, cuantas, area):
    rgba = key_out(load(folder, nombre))
    return rgba, sorted(poses(rgba, cuantas, min_area=area), key=lambda p: p["cuerpo"][0])


def dientes(folder):
    rgba, piezas = piezas_en_fila(folder, "dientes", 4, 20000)
    imagenes = [recorte(rgba, p) for p in piezas]
    ancho, alto = 96, 128
    factor = min((ancho - 4) / max(i.width for i in imagenes), (alto - 4) / max(i.height for i in imagenes))
    hoja = Image.new("RGBA", (ancho * 4, alto * 2))
    medidas = []
    for i, imagen in enumerate(imagenes):
        p = alfa_entero(escalar(imagen, factor))
        # Los de arriba cuelgan del borde de arriba de la celda; los de abajo se apoyan en el de abajo.
        y = 2 if i < 2 else alto - 2 - p.height
        sucio = np.array(p).astype(float) * (1, 0.93, 0.62, 1)
        for fila, diente in enumerate((p, Image.fromarray(sucio.astype(np.uint8), "RGBA"))):
            hoja.alpha_composite(diente, (i * ancho + (ancho - p.width) // 2, fila * alto + y))
        medidas.append([p.width, p.height])
    guardar(hoja, "dientes")
    return {"celda": [ancho, alto], "piezas": medidas}


def sin_fondo(img):
    """Como `key_out`, pero por cercanía al verde puro del fondo: el bichito verde oliva también es «verde» de tono."""
    rgb = np.array(img).astype(int)
    fondo = np.median(np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]]), 0)
    alfa = np.sqrt(((rgb - fondo) ** 2).sum(-1)) > 100
    alfa = ndimage.binary_erosion(alfa, structure=ndimage.generate_binary_structure(2, 1))
    return np.dstack([rgb, alfa * 255]).astype(np.uint8)


def bichitos(folder):
    rgba = sin_fondo(load(folder, "bichitos"))
    img = Image.fromarray(rgba, "RGBA")
    lado, celda = 160, img.width // 4
    hoja = Image.new("RGBA", (lado * 4, lado * 4))
    for fila in range(4):
        for col in range(4):
            figura = img.crop((col * celda, fila * celda, (col + 1) * celda, (fila + 1) * celda))
            hoja.paste(alfa_entero(escalar(figura, lado / celda)), (col * lado, fila * lado))
    guardar(hoja, "bichitos")
    return {"celda": lado}


def centrados(rgba, piezas, lado, origen, pies, nombre):
    """Cada pieza en su celda, todas a la misma escala, centradas por el cuerpo y con los pies en la misma línea."""
    factor = lado / origen
    hoja = Image.new("RGBA", (lado * len(piezas), lado))
    for i, pieza in enumerate(piezas):
        p = alfa_entero(escalar(recorte(rgba, pieza), factor))
        cuerpo, caja = pieza["cuerpo"], pieza["box"]
        x = lado // 2 - round(((cuerpo[0] + cuerpo[2]) / 2 - caja[0]) * factor)
        y = pies - round((cuerpo[3] - caja[1]) * factor)
        hoja.paste(p, (i * lado + int(x), int(y)), p)
    guardar(hoja, nombre)
    return {"celda": lado}


def main():
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    folder = Path(sys.argv[1])
    medidas = {"cara": cara(folder), "dientes": dientes(folder), "bichitos": bichitos(folder)}
    rgba, piezas = piezas_en_fila(folder, "gordo", 4, 20000)
    medidas["gordo"] = centrados(rgba, piezas, 256, 420, 248, "gordo")
    rgba, piezas = piezas_en_fila(folder, "utensilios", 3, 8000)
    medidas["utensilios"] = centrados(rgba, piezas, 192, 350, 150, "utensilios")
    print(json.dumps(medidas, indent=2, default=int))


if __name__ == "__main__":
    main()
