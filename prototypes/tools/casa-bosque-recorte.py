"""Recorta y exporta el arte del bosque de la casa (docs/art/casa-bosque-v1.md).

Entrada: la carpeta con las láminas tal como salen del generador (portillo-abierto, portillo-cerrado, claro, copas,
lobito-1, lobito-2, zorrito-1, zorrito-2, ulu, ardilla-pajaritos, nido-lecho, nido-adorno y cosas).
Salida (public/assets, WebP): worlds/casa-bosque-{claro,copas,portillo}-v1 y sprites/casa-bosque-*-v1. Las medidas de
cada hoja están repetidas en `src/game/bosque/casaBosqueArte.ts`.

- Portillo (360 × 540, dos celdas: abierto y cerrado): el fondo es el propio jardín seguido a la derecha (cielo,
  arbusto, pared, valla y hierba), y de las láminas solo se ponen encima los pinos, la puerta (o su hiedra), el camino y
  el bosque de detrás, rematado en copas redondas.
- Claro (1280 × 540): a lo ancho, con la guarida, el roble y el tronco en su x; a lo alto, algo menos, y sin el sol
  (el sol y la luna los pone el juego).
- Copas (1280 × 540): escala pareja, con la rama en la fila 430.
- Lobitos y zorritos: una hoja por animal de diez celdas de 200 × 160 (sentado, andar ×4, dormir, comer, jugar,
  aullar y feliz), mirando a la izquierda; Carbón y Mandarina son las de Nube y Chispa con otra paleta.

Uso: uv run --with pillow --with numpy --with scipy python prototypes/tools/casa-bosque-recorte.py CARPETA_ORIGEN
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parents[2]
SPRITES = ROOT / "public/assets/sprites"
WORLDS = ROOT / "public/assets/worlds"


def load(folder, stem):
    for path in sorted(folder.glob(f"{stem}.*")):
        if path.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp"):
            return Image.open(path).convert("RGB")
    raise SystemExit(f"Falta {stem} en {folder}")


def hsv(img):
    a = np.array(img.convert("HSV")).astype(float)
    return a[..., 0] * 360 / 255, a[..., 1] / 255, a[..., 2] / 255


def sin_fondo(img, clave):
    """RGBA sin el fondo verde o magenta (el puro, esté donde esté) y sin el píxel de halo."""
    hue, sat, val = hsv(img)
    if clave == "verde":
        fondo = (hue >= 90) & (hue <= 140) & (sat > 0.75) & (val > 0.7)
    else:
        fondo = (hue >= 285) & (hue <= 315) & (sat > 0.75) & (val > 0.7)
    alpha = ~ndimage.binary_dilation(fondo, iterations=1)
    # El borde se queda sin el tinte del fondo.
    rgb = np.array(img).astype(int)
    borde = alpha & ndimage.binary_dilation(fondo, iterations=4)
    if clave == "verde":
        tope = np.maximum(rgb[..., 0], rgb[..., 2])
        rgb[..., 1] = np.where(borde & (rgb[..., 1] > tope), tope, rgb[..., 1])
    else:
        sobra = np.clip(np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1] - 30, 0, None) * borde
        rgb[..., 0] -= sobra
        rgb[..., 2] -= sobra
    return np.dstack([rgb.astype(np.uint8), (alpha * 255).astype(np.uint8)])


def recorte(rgba, mascara):
    ys, xs = np.nonzero(mascara)
    sub = rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy()
    sub[..., 3] = np.where(mascara[ys.min():ys.max() + 1, xs.min():xs.max() + 1], sub[..., 3], 0)
    return Image.fromarray(sub, "RGBA")


def piezas(rgba, total, min_area=900, alto_fila=100):
    """Las `total` piezas mayores, con las motas cercanas pegadas, ordenadas por filas y de izquierda a derecha."""
    labels, n = ndimage.label(rgba[..., 3] > 0, structure=np.ones((3, 3)))
    cajas = ndimage.find_objects(labels)
    items = [(i + 1, int((labels[c] == i + 1).sum()), (c[1].start, c[0].start, c[1].stop, c[0].stop)) for i, c in enumerate(cajas)]
    grandes = sorted([it for it in items if it[1] >= min_area], key=lambda it: -it[1])[:total]
    if len(grandes) != total:
        raise SystemExit(f"Se esperaban {total} piezas y hay {len(grandes)}")
    miembros = {g[0]: [g[0]] for g in grandes}
    for it in items:
        if it in grandes or it[1] < 12:
            continue
        cx, cy = (it[2][0] + it[2][2]) / 2, (it[2][1] + it[2][3]) / 2
        def distancia(g):
            x0, y0, x1, y1 = g[2]
            return np.hypot(max(x0 - cx, 0, cx - x1), max(y0 - cy, 0, cy - y1))
        cerca = min(grandes, key=distancia)
        if distancia(cerca) < 40:
            miembros[cerca[0]].append(it[0])
    # Filas: piezas cuyo centro vertical queda a menos de `alto_fila` px.
    centro = lambda g: (g[2][1] + g[2][3]) / 2
    filas = []
    for g in sorted(grandes, key=centro):
        if filas and abs(centro(g) - centro(filas[-1][0])) < alto_fila:
            filas[-1].append(g)
        else:
            filas.append([g])
    orden = [g for fila in filas for g in sorted(fila, key=lambda g: g[2][0])]
    return [recorte(rgba, np.isin(labels, miembros[g[0]])) for g in orden]


def escalar(img, factor):
    size = (max(1, round(img.width * factor)), max(1, round(img.height * factor)))
    return img.convert("RGBa").resize(size, Image.LANCZOS).convert("RGBA")


def hoja(dibujos, ancho, alto, abajo=True, pie=8):
    """Una fila de celdas: cada dibujo centrado y apoyado a `pie` px del borde de abajo (o centrado)."""
    out = Image.new("RGBA", (ancho * len(dibujos), alto))
    for i, d in enumerate(dibujos):
        if d.width > ancho or d.height > alto:
            d = escalar(d, min(ancho / d.width, alto / d.height))
        y = alto - pie - d.height if abajo else (alto - d.height) // 2
        out.alpha_composite(d, (i * ancho + (ancho - d.width) // 2, max(0, y)))
    return out


def guardar(img, ruta, sin_perdida=True):
    img.save(ruta, "WEBP", lossless=sin_perdida, quality=100 if sin_perdida else 92, method=6)
    print(ruta.relative_to(ROOT), img.size)


def recolorear(img, tono_desde, tono_hasta, sat_min, gira, apaga):
    """Cambia la paleta del pelo: los píxeles de ese tono y saturación giran de tono y se oscurecen."""
    a = np.array(img).copy()
    hsva = np.array(Image.fromarray(a[..., :3], "RGB").convert("HSV")).astype(float)
    hue, sat, val = hsva[..., 0] * 360 / 255, hsva[..., 1] / 255, hsva[..., 2] / 255
    pelo = (hue >= tono_desde) & (hue <= tono_hasta) & (sat >= sat_min[0]) & (sat <= sat_min[1]) & (val > 0.4) & (a[..., 3] > 0)
    hsva[..., 0] = np.where(pelo, (hue + gira) % 360 * 255 / 360, hsva[..., 0])
    hsva[..., 2] = np.where(pelo, val * apaga * 255, hsva[..., 2])
    rgb = np.array(Image.fromarray(hsva.astype(np.uint8), "HSV").convert("RGB"))
    a[..., :3] = np.where(pelo[..., None], rgb, a[..., :3])
    return Image.fromarray(a, "RGBA")


def a_las_bandas_del_jardin(img):
    """La lámina del portillo en 360 × 540, con sus bandas (cielo, pared, hierba) en las filas de las del jardín."""
    ancho, alto = img.size
    desde = [0, 328, 592, 962, 1264]  # medidas sobre 842 × 1264
    hasta = [0, 140, 265, 428, 540]
    out = Image.new("RGB", (360, 540))
    for i in range(4):
        y0, y1 = (round(v * alto / 1264) for v in desde[i:i + 2])
        out.paste(img.crop((0, y0, ancho, y1)).resize((360, hasta[i + 1] - hasta[i]), Image.LANCZOS), (0, hasta[i]))
    return np.array(out)


def continuar_jardin(jardin):
    """
    El jardín seguido 360 px a la derecha con sus propias piezas, para que la junta no se note: el arbusto en espejo, el
    cielo y la pared lisos, la valla con su mismo paso (49,8 px) y la hierba.
    """
    j = np.array(jardin).astype(int)
    out = np.zeros((540, 360, 3), int)
    for x in range(360):
        columna_valla = int(1202 + ((1280 + x - 1202) % 49.8))
        out[:200, x] = j[:200, 1250]
        out[200:265, x] = j[200:265, 1150]
        out[265:425, x] = j[265:425, columna_valla]
        out[425:, x] = j[425:, 440 + x]
    # La jardinera de las macetas termina con el mismo remate que tiene a la izquierda, en espejo.
    remate = j[420:500, 996 + np.arange(40)[::-1]]
    es_jardinera = np.abs(remate - np.array([151, 175, 117])).sum(axis=2) > 60
    es_jardinera &= np.abs(remate - j[300, 1279]).sum(axis=2) > 12
    out[420:500, :40] = np.where(es_jardinera[..., None], remate, out[420:500, :40])
    # El arbusto que el jardín corta en su borde sigue en espejo.
    espejo = j[195:265, 1279 - np.arange(130)]
    arbusto = np.abs(espejo - j[195:265, 1150][:, None, :]).sum(axis=2) > 40
    out[195:265, :130] = np.where(arbusto[..., None], espejo, out[195:265, :130])
    # La valla sola (para ponerla delante de los pinos): lo que no es pared, con los huecos de cada poste rellenos.
    pared = j[300, 1279]
    valla = np.zeros((540, 360), bool)
    valla[308:428] = np.abs(out[308:428] - pared).sum(axis=2) > 14
    valla = ndimage.binary_fill_holes(ndimage.binary_closing(valla, iterations=2))
    return out, valla


def capas_del_portillo(abierto, cerrado):
    """Máscaras sobre la lámina: pinos, puerta (abierta o con su hiedra) y camino."""
    hue, sat, val = hsv(Image.fromarray(abierto))
    verde = (hue >= 75) & (hue <= 175) & (sat > 0.3)
    madera = (hue >= 8) & (hue <= 45) & (sat > 0.45) & (val < 0.96)
    columnas, filas = np.meshgrid(np.arange(360), np.arange(540))

    lados = ((columnas < 118) | (columnas > 242)) & (filas > 50) & (filas < 392)
    pino = verde & lados
    pino |= (val < 0.3) & ndimage.binary_dilation(pino, iterations=3) & lados
    # Los postes blancos de la lámina tapaban el pie de los pinos: esos huecos se rellenan con el pino de al lado.
    entero = ndimage.binary_fill_holes(ndimage.binary_closing(pino, structure=np.ones((1, 27)))) & lados
    entero |= pino
    # Junto a la puerta no se rellena: solo lo que el pino tiene de verdad.
    entero &= pino | (columnas < 100) | (columnas > 260)
    cerca = ndimage.distance_transform_edt(~pino, return_distances=False, return_indices=True)
    color_pino = np.where((entero & ~pino)[..., None], abierto[cerca[0], cerca[1]], abierto)

    puerta_zona = (columnas >= 106) & (columnas <= 256) & (filas > 296) & (filas < 456)
    puerta = madera & puerta_zona
    puerta |= (val < 0.35) & ndimage.binary_dilation(puerta, iterations=3) & puerta_zona
    puerta = ndimage.binary_fill_holes(ndimage.binary_closing(ndimage.binary_opening(puerta), iterations=3))

    distinto = np.abs(cerrado.astype(int) - abierto.astype(int)).sum(axis=2) > 60
    zona_hiedra = (columnas >= 100) & (columnas <= 262) & (filas > 285) & (filas < 452)
    hiedra = ndimage.binary_opening(distinto & zona_hiedra, iterations=1) | puerta
    hiedra = ndimage.binary_fill_holes(ndimage.binary_closing(hiedra, iterations=3))

    tierra = (hue >= 15) & (hue <= 45) & (sat > 0.18) & (sat < 0.6) & (val > 0.55) & (filas > 430) & (columnas > 50) & (columnas < 310)
    tierra = ndimage.binary_opening(tierra)
    trozos, _ = ndimage.label(tierra)
    camino = trozos == np.bincount(trozos.ravel())[1:].argmax() + 1
    camino = ndimage.binary_fill_holes(ndimage.binary_closing(camino, iterations=3))
    return color_pino, entero, puerta, hiedra, camino


def bosque_del_fondo(copa):
    """El bosque de detrás de la puerta, con las hojas del roble del claro y rematado en copas redondas."""
    color = np.zeros((540, 360, 3), int)
    alto, ancho = copa.shape[:2]
    for y0 in range(200, 450, alto):
        for x0 in range(96, 264, ancho):
            h, w = min(alto, 450 - y0), min(ancho, 264 - x0)
            color[y0:y0 + h, x0:x0 + w] = copa[:h, :w]
    columnas, filas = np.meshgrid(np.arange(360), np.arange(540))
    forma = (columnas >= 104) & (columnas <= 256) & (filas >= 288) & (filas < 428)
    for cx, cy, r in ((112, 292, 26), (140, 262, 30), (180, 244, 34), (220, 262, 30), (248, 292, 26), (160, 288, 34), (200, 288, 34)):
        forma |= (columnas - cx) ** 2 + (filas - cy) ** 2 <= r * r
    borde = ndimage.binary_dilation(forma, iterations=3) & ~forma & (filas < 380)
    return color, forma, borde


def portillos(jardin, abierto, cerrado, copa):
    """Las dos celdas del portillo: abierto y cerrado con hiedra, sobre el jardín continuado."""
    fondo, valla = continuar_jardin(jardin)
    color_pino, pino, puerta, hiedra, camino = capas_del_portillo(abierto, cerrado)
    color_bosque, bosque, borde = bosque_del_fondo(copa)
    columnas = np.meshgrid(np.arange(360), np.arange(540))[0]
    valla = valla & ((columnas < 108) | (columnas > 252))
    dos = Image.new("RGB", (720, 540))
    for i, (lamina, puesta) in enumerate(((abierto, puerta), (cerrado, hiedra))):
        out = fondo.copy()
        out[bosque] = color_bosque[bosque]
        out[borde] = (0x2F, 0x1D, 0x33)
        out[pino] = color_pino[pino]
        out[valla] = fondo[valla]
        out[camino] = abierto[camino]
        out[puesta] = lamina[puesta]
        dos.paste(Image.fromarray(out.astype(np.uint8)), (i * 360, 0))
    return dos


def main(folder):
    jardin = Image.open(WORLDS / "casa-jardin-v1.webp").convert("RGB")
    abierto, cerrado = (a_las_bandas_del_jardin(load(folder, nombre)) for nombre in ("portillo-abierto", "portillo-cerrado"))
    # Un trozo de follaje del roble del claro, ya a la escala de la escena.
    copa = np.array(load(folder, "claro").resize((1280, 653), Image.LANCZOS).crop((590, 55, 700, 125))).astype(int)
    guardar(portillos(jardin, abierto, cerrado, copa), WORLDS / "casa-bosque-portillo-v1.webp", False)

    claro = load(folder, "claro").resize((1280, 653), Image.LANCZOS)
    a = np.array(claro.crop((0, 70, 1280, 610)))
    hue, sat, val = hsv(Image.fromarray(a))
    sol = (hue >= 35) & (hue <= 65) & (sat > 0.3) & (val > 0.8)
    sol[:, :1000] = False
    sol[200:] = False
    sol = ndimage.binary_dilation(sol, iterations=4)
    for y in np.nonzero(sol.any(axis=1))[0]:
        a[y, sol[y]] = a[y, 990]
    guardar(Image.fromarray(a), WORLDS / "casa-bosque-claro-v1.webp", False)

    copas = load(folder, "copas").resize((1280, 714), Image.LANCZOS)
    guardar(copas.crop((0, 105, 1280, 645)), WORLDS / "casa-bosque-copas-v1.webp", False)

    for especie, nombres in (("lobito", ("nube", "carbon")), ("zorrito", ("chispa", "mandarina"))):
        una = piezas(sin_fondo(load(folder, f"{especie}-1"), "verde"), 4)
        dos_ = piezas(sin_fondo(load(folder, f"{especie}-2"), "verde"), 5)
        factor = 108 / una[1].height
        sentado, andar1, andar2, andar3 = (escalar(d, factor) for d in una)
        # El cuarto paso repite el segundo: el último de la lámina puede venir cortado por el borde.
        cuadros = [sentado, andar1, andar2, andar3, andar2] + [escalar(d, factor) for d in dos_]
        base = hoja(cuadros, 200, 160)
        guardar(base, SPRITES / f"casa-bosque-{nombres[0]}-v1.webp")
        otra = (recolorear(base, 180, 280, (0.05, 0.45), 0, 0.62) if especie == "lobito"
                else recolorear(base, 15, 45, (0.45, 1.0), -9, 0.84))
        guardar(otra, SPRITES / f"casa-bosque-{nombres[1]}-v1.webp")

    # Ulu: seis en fila que se tocan por las alas. Cada junta es una línea quebrada de puntos (fila, columna) medidos
    # sobre la lámina, porque las alas de unos pasan por debajo de las cabezas de otros.
    ulu = sin_fondo(load(folder, "ulu"), "verde")
    # Quedan motas verdes del fondo entre las plumas: pasan al color del trazo.
    verde = ulu[..., 1].astype(int) > np.maximum(ulu[..., 0], ulu[..., 2]).astype(int) + 15
    ulu[verde, :3] = (48, 27, 48)
    juntas = [
        [(0, 230)],
        [(0, 458)],
        [(345, 712), (350, 703), (360, 691), (372, 681), (380, 677), (400, 677), (412, 683), (420, 687), (426, 702)],
        [(378, 937), (392, 927), (402, 918), (425, 916)],
        [(320, 1126), (355, 1130), (362, 1120), (378, 1120), (390, 1126), (405, 1133), (420, 1140), (435, 1147)],
    ]
    filas, columnas = np.indices(ulu.shape[:2])
    limites = [np.zeros_like(filas)]
    for puntos in juntas:
        limites.append(np.interp(filas, [f for f, _ in puntos], [c for _, c in puntos]).astype(int))
    limites.append(np.full_like(filas, ulu.shape[1]))
    buhos = []
    for izquierda, derecha in zip(limites, limites[1:]):
        trozos, _ = ndimage.label((ulu[..., 3] > 0) & (columnas >= izquierda) & (columnas < derecha), structure=np.ones((3, 3)))
        mayor = np.bincount(trozos.ravel())[1:].argmax() + 1
        buhos.append(recorte(ulu, trozos == mayor))
    factor = 148 / buhos[0].height
    guardar(hoja([escalar(d, factor) for d in buhos], 160, 160, pie=6), SPRITES / "casa-bosque-ulu-v1.webp")

    animales = piezas(sin_fondo(load(folder, "ardilla-pajaritos"), "verde"), 8)
    ardillas = [escalar(d, 84 / animales[0].height) for d in animales[:2]]
    guardar(hoja(ardillas, 120, 100), SPRITES / "casa-bosque-ardilla-v1.webp")
    factor = 40 / animales[2].height
    guardar(hoja([escalar(d, factor) for d in animales[2:]], 56, 48, False), SPRITES / "casa-bosque-pajaritos-v1.webp")

    lechos = piezas(sin_fondo(load(folder, "nido-lecho"), "magenta"), 5)
    factor = 224 / max(d.width for d in lechos)
    guardar(hoja([escalar(d, factor) for d in lechos], 232, 140, False), SPRITES / "casa-bosque-lecho-v1.webp")
    adornos = piezas(sin_fondo(load(folder, "nido-adorno"), "magenta"), 5, 300)
    factor = 200 / max(d.width for d in adornos)
    guardar(hoja([escalar(d, factor) for d in adornos], 208, 72, False), SPRITES / "casa-bosque-adorno-v1.webp")

    # Cosas: bellota, seta, piña, brote, palo, hojas y pluma, cada una a la mayor medida que cabe en su celda.
    cosas = piezas(sin_fondo(load(folder, "cosas"), "magenta"), 7)
    celdas = [escalar(d, min(150 / d.width, 120 / d.height)) for d in cosas]
    guardar(hoja(celdas, 160, 128, False), SPRITES / "casa-bosque-cosas-v1.webp")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
