/** Las láminas de las pantallas de detrás de los guardianes (docs/art/islas-mas-v1.md): recortes de `prototypes/tools/islas-mas-recorte.py`. */
import { getImage } from "../../comun/assets";

type Recorte = readonly [number, number, number, number];
export const ARTE_GATO = "./assets/atlases/isla-gato-v1.webp", ARTE_BALLENA = "./assets/atlases/isla-ballena-v1.webp";
export const GATO = {
  duerme: [0, 0, 252, 205], avisa: [256, 0, 252, 217], mira: [512, 0, 252, 213], cuerpo: [768, 0, 252, 169], pata: [1024, 0, 91, 221], cascabel: [0, 225, 87, 96], nudo: [91, 225, 121, 88], llave: [216, 225, 60, 120],
} as const satisfies Record<string, Recorte>;
/** Una ratonera por color, en el orden de `COLORES`. */
export const PUERTAS: readonly Recorte[] = [[280, 225, 150, 172], [434, 225, 150, 172], [588, 225, 150, 172], [742, 225, 150, 172], [896, 225, 150, 172], [1050, 225, 150, 172], [0, 401, 150, 172], [154, 401, 150, 172]];
export const BALLENA = {
  cuerpo: [0, 0, 239, 157], cola: [243, 0, 182, 168], chorro: [429, 0, 203, 212], muneco: [636, 0, 162, 170], anda: [802, 0, 90, 108], triste: [896, 0, 78, 104], contento: [978, 0, 95, 108], nada: [1077, 0, 113, 70], nido: [0, 216, 230, 139],
} as const satisfies Record<string, Recorte>;
/** La miel, el cuenco y la noche de la abeja (docs/art/isla-abeja-mas-v1.md, `isla-abeja-mas-recorte.py`). */
export const ARTE_MIEL = "./assets/atlases/isla-miel-v1.webp";
export const MIEL = {
  pared: [0, 0, 113, 216], techo: [117, 0, 216, 140], gota: [337, 0, 39, 60], cuenco: [380, 0, 216, 207], cuenco_rosa: [600, 0, 216, 207], cuenco_azul: [820, 0, 216, 207], cuenco_amarillo: [0, 220, 216, 207],
  luzArriba: [220, 220, 125, 120], luzAbajo: [349, 220, 114, 120], dormida: [467, 220, 207, 224], despierta: [678, 220, 188, 234], escalon: [870, 220, 224, 134],
} as const satisfies Record<string, Recorte>;

/** Dibuja un recorte con la esquina en `x`, `y`; el alto sale del ancho si no se da. */
export function pintar(c: CanvasRenderingContext2D, lamina: string, [sx, sy, sw, sh]: Recorte, x: number, y: number, w: number, h = w * sh / sw) {
  const hoja = getImage(lamina);
  if (hoja.complete && hoja.naturalWidth) c.drawImage(hoja, sx, sy, sw, sh, x, y, w, h);
}
