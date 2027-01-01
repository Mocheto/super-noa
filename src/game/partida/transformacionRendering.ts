/** Dibujo del tramo con transformación: usa las láminas del Taller; la puerta y el arco, por código (provisionales). */
import { getImage } from "../comun/assets";
import type { Platform, TramoTransformacion } from "../comun/types";
import { LAMINAS_TALLER, lista, pintarCara, pintarForma, pintarOlla, pintarPieza, POSES_FORMA } from "../taller/tallerArte";
import type { FormaCaldero } from "../taller/taller";
import type { Player } from "./gameState";
import type { EstadoTransformacion } from "./transformacion";

export type LaminasTransformacion = { forma: HTMLImageElement; calderos: HTMLImageElement; piezas: HTMLImageElement };
export const laminasTransformacion = ({ forma }: { forma: FormaCaldero }): LaminasTransformacion =>
  ({ forma: getImage(LAMINAS_TALLER[forma]), calderos: getImage(LAMINAS_TALLER.calderos), piezas: getImage(LAMINAS_TALLER.piezas) });

const TINTA = "#2f1d33";

export function drawTransformacion(c: CanvasRenderingContext2D, tramo: TramoTransformacion, estado: EstadoTransformacion, laminas: LaminasTransformacion, player: Player, cameraX: number, t: number, quieto: boolean) {
  c.save();
  c.translate(-Math.round(cameraX), 0);
  const { caldero, boton, puerta, arco } = tramo;
  const bota = quieto ? 0 : Math.sin(t * 4) * 4;

  for (const { x, y } of tramo.carteles) {
    c.fillStyle = "#fff8e9"; c.strokeStyle = TINTA; c.lineWidth = 3;
    c.beginPath(); c.arc(x, y, 21, 0, Math.PI * 2); c.fill(); c.stroke();
    pintarCara(c, laminas.calderos, tramo.forma, x, y, 34);
  }

  // La puerta sube al abrirse.
  const sube = estado.abierta === null ? 0 : Math.min(1, estado.abierta / .6);
  c.save();
  c.beginPath(); c.rect(puerta.x - 6, puerta.y, puerta.width + 12, puerta.height); c.clip();
  c.translate(0, -sube * (puerta.height - 12));
  c.fillStyle = TINTA; c.fillRect(puerta.x - 3, puerta.y, puerta.width + 6, puerta.height);
  c.fillStyle = "#8d6cb8"; c.fillRect(puerta.x, puerta.y, puerta.width, puerta.height - 3);
  c.fillStyle = "#ffd45f";
  for (let y = puerta.y + 12; y < puerta.y + puerta.height - 10; y += 28) c.fillRect(puerta.x + 4, y, puerta.width - 8, 6);
  c.restore();

  pintarPieza(c, laminas.piezas, estado.abierta === null ? "suelto" : "pisado", boton.x, boton.y + 2);

  pintarOlla(c, laminas.calderos, tramo.forma, caldero.x, caldero.y);
  for (let n = 0; n < 3; n += 1) {
    const p = quieto ? n / 3 : (t * .6 + n / 3) % 1;
    c.globalAlpha = 1 - p; c.fillStyle = "#c9b8ff"; c.strokeStyle = TINTA; c.lineWidth = 2;
    c.beginPath(); c.arc(caldero.x - 14 + n * 14, caldero.y - 58 - p * 30, 4.5, 0, Math.PI * 2); c.fill(); c.stroke();
  }
  c.globalAlpha = 1;
  if (!player.forma) pintarCara(c, laminas.calderos, tramo.forma, caldero.x, caldero.y - 110 + bota, 62);

  // Arco de chispas: apagado hasta que llega transformada.
  c.globalAlpha = player.forma ? 1 : .35;
  for (const [grosor, color] of [[16, TINTA], [10, "#ffd45f"]] as const) {
    c.strokeStyle = color; c.lineWidth = grosor;
    c.beginPath(); c.moveTo(arco.x - 46, arco.y); c.lineTo(arco.x - 46, arco.y - 80); c.arc(arco.x, arco.y - 80, 46, Math.PI, 0); c.lineTo(arco.x + 46, arco.y); c.stroke();
  }
  for (let n = 0; n < 9; n += 1) {
    const a = Math.PI * (1 + n / 8), r = 46 + (quieto ? 0 : Math.sin(t * 5 + n * 2) * 7);
    c.fillStyle = n % 2 ? "#fff8e9" : "#ffb3e0";
    c.fillRect(arco.x + Math.cos(a) * r - 4, arco.y - 80 + Math.sin(a) * r - 4, 8, 8);
  }
  c.restore();
}

/** Noa transformada, con los pies donde los tiene. */
export function drawNoaTransformada(c: CanvasRenderingContext2D, laminas: LaminasTransformacion, player: Player, x: number, paso: number, platforms: readonly Platform[]) {
  if (!player.forma) return;
  if (!lista(laminas.forma)) {
    c.fillStyle = "#aa6bd5";
    c.fillRect(x, player.y, player.width, player.height);
    return;
  }
  const bajoTecho = platforms.some((p) => p.kind === "castle-wall" && p.x < player.x + player.width && p.x + p.width > player.x && p.y + p.height <= player.y && p.y + p.height > player.y - 40);
  const { quieta, correr, salto, propia } = POSES_FORMA;
  const pose = !player.grounded ? salto : Math.abs(player.vx) > 25 ? correr[Math.floor(paso * 9) % correr.length] : bajoTecho ? propia : quieta;
  c.translate(x + player.width / 2, Math.round(player.y + player.height));
  c.scale(player.facing, 1);
  pintarForma(c, laminas.forma, player.forma, pose);
}
