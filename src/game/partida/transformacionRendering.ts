/** Dibujo del tramo con transformación: usa las láminas del Taller; la puerta y el arco, por código (provisionales). */
import { getImage } from "../comun/assets";
import type { Platform, Rect, TramoTransformacion } from "../comun/types";
import { LAMINAS_TALLER, lista, pintarAntorcha, pintarCara, pintarForma, pintarHielo, pintarOlla, pintarPieza, POSES_FORMA } from "../taller/tallerArte";
import type { FormaCaldero } from "../taller/taller";
import type { Player } from "./gameState";
import type { EstadoTransformacion } from "./transformacion";

export type LaminasTransformacion = { forma: HTMLImageElement; calderos: HTMLImageElement; piezas: HTMLImageElement; terreno?: HTMLImageElement };
export const laminasTransformacion = ({ forma, bloque }: TramoTransformacion): LaminasTransformacion =>
  ({ forma: getImage(LAMINAS_TALLER[forma]), calderos: getImage(LAMINAS_TALLER.calderos), piezas: getImage(LAMINAS_TALLER.piezas), ...(bloque ? { terreno: getImage(LAMINAS_TALLER.terreno) } : {}) });

const TINTA = "#2f1d33";
const COLOR: Record<FormaCaldero, string> = { raton: "#c9b8ff", abeja: "#ffd23d", pinguina: "#6fd0ff", dragona: "#ff7a5c" };

/** La reja sube al abrirse (`pasa`, de 0 a 1). */
export function dibujarReja(c: CanvasRenderingContext2D, { x, y, width, height }: Rect, pasa: number) {
  c.save();
  c.beginPath(); c.rect(x - 6, y, width + 12, height); c.clip();
  c.translate(0, -pasa * (height - 12));
  c.fillStyle = TINTA; c.fillRect(x - 3, y, width + 6, height);
  c.fillStyle = "#8d6cb8"; c.fillRect(x, y, width, height - 3);
  c.fillStyle = "#ffd45f";
  for (let barra = y + 12; barra < y + height - 10; barra += 28) c.fillRect(x + 4, barra, width - 8, 6);
  c.restore();
}

/** Las zarzas se encogen hacia arriba al abrirse la flor (`queda`, de 1 a 0). */
function dibujarZarzas(c: CanvasRenderingContext2D, { x, y, width, height }: Rect, queda: number) {
  if (queda <= 0) return;
  const abajo = y + height * queda;
  for (const [grosor, color] of [[17, TINTA], [11, "#3f8f4f"]] as const) for (const lado of [-1, 1]) {
    c.strokeStyle = color; c.lineWidth = grosor; c.beginPath();
    for (let alto = y; alto <= abajo; alto += 8) c.lineTo(x + width / 2 + lado * Math.sin(alto / 26) * width * .42, alto);
    c.stroke();
  }
  c.fillStyle = "#d8f0a8";
  for (let alto = y + 14; alto < abajo - 6; alto += 27) {
    const lado = Math.round(alto / 27) % 2 ? 1 : -1, px = x + width / 2 + lado * width * .46;
    c.beginPath(); c.moveTo(px, alto - 6); c.lineTo(px + lado * 11, alto); c.lineTo(px, alto + 6); c.fill();
  }
}

export function dibujarFuego(c: CanvasRenderingContext2D, x: number, y: number, radio: number, t: number, quieto: boolean) {
  const baila = quieto ? 0 : Math.sin(t * 14) * radio * .2;
  for (const [escala, color] of [[1.2, TINTA], [1, "#ff7a3c"], [.58, "#ffd23d"]] as const) {
    const r = radio * escala;
    c.fillStyle = color; c.beginPath(); c.moveTo(x + baila, y - r * 1.5);
    c.quadraticCurveTo(x + r * 1.3, y, x, y + r); c.quadraticCurveTo(x - r * 1.3, y, x + baila, y - r * 1.5); c.fill();
  }
}

export function drawTransformacion(c: CanvasRenderingContext2D, tramo: TramoTransformacion, estado: EstadoTransformacion, laminas: LaminasTransformacion, player: Player, cameraX: number, t: number, quieto: boolean) {
  c.save();
  c.translate(-Math.round(cameraX), 0);
  const { caldero, boton, puerta, arco, polen, flor, antorchas = [] } = tramo;
  const bota = quieto ? 0 : Math.sin(t * 4) * 4;

  for (const { x, y } of tramo.carteles) {
    c.fillStyle = "#fff8e9"; c.strokeStyle = TINTA; c.lineWidth = 3;
    c.beginPath(); c.arc(x, y, 21, 0, Math.PI * 2); c.fill(); c.stroke();
    pintarCara(c, laminas.calderos, tramo.forma, x, y, 34);
  }

  if (puerta) {
    const pasa = estado.abierta === null ? 0 : Math.min(1, estado.abierta / .6);
    if (tramo.flor) dibujarZarzas(c, puerta, 1 - pasa); else dibujarReja(c, puerta, pasa);
  }
  if (boton) pintarPieza(c, laminas.piezas, estado.abierta === null ? "suelto" : "pisado", boton.x, boton.y + 2);
  if (polen && !estado.polen) pintarPieza(c, laminas.piezas, "polen", polen.x, polen.y + 34 + bota);
  if (flor) pintarPieza(c, laminas.piezas, estado.abierta === null ? "capullo" : "flor", flor.x, flor.y + 2);
  antorchas.forEach((antorcha, i) => {
    pintarAntorcha(c, laminas.piezas, antorcha.x, antorcha.y, antorcha.pie);
    if (estado.encendidas[i]) dibujarFuego(c, antorcha.x, antorcha.y - 8, 15, t, quieto);
  });
  for (const fuego of estado.llamas) dibujarFuego(c, fuego.x, fuego.y, 12, t, quieto);
  if (estado.bloque && laminas.terreno) {
    const flota = estado.bloque.fase === "flota" && !quieto ? Math.sin(t * 2) * 1.5 : 0;
    pintarHielo(c, laminas.terreno, { ...estado.bloque, y: estado.bloque.y + flota });
  }

  pintarOlla(c, laminas.calderos, tramo.forma, caldero.x, caldero.y);
  for (let n = 0; n < 3; n += 1) {
    const p = quieto ? n / 3 : (t * .6 + n / 3) % 1;
    c.globalAlpha = 1 - p; c.fillStyle = COLOR[tramo.forma]; c.strokeStyle = TINTA; c.lineWidth = 2;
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

/** Noa transformada, con los pies donde los tiene. `paso`: segundos andando; `polen`: lo lleva encima. */
export function drawNoaTransformada(
  c: CanvasRenderingContext2D, laminas: LaminasTransformacion, player: Player, { x, paso, t, polen }: { x: number; paso: number; t: number; polen: boolean }, platforms: readonly Platform[],
) {
  if (!player.forma) return;
  if (!lista(laminas.forma)) {
    c.fillStyle = "#aa6bd5";
    c.fillRect(x, player.y, player.width, player.height);
    return;
  }
  if (player.trepa) {
    // Con los pies en la miel: de lado en la pared y boca abajo en el techo.
    const techo = player.trepa.cara === "techo";
    c.translate(x + player.width / 2, Math.round(player.y + player.height / 2));
    c.rotate(techo ? Math.PI : player.facing * -Math.PI / 2);
    c.translate(0, techo ? player.height / 2 : player.width / 2);
    c.scale(techo ? -player.facing : player.facing, 1);
  } else {
    c.translate(x + player.width / 2, Math.round(player.y + player.height));
    c.scale(player.facing, 1);
  }
  if (player.giro) c.rotate(player.giro);
  pintarForma(c, laminas.forma, player.forma, poseDe(player, paso, t, platforms));
  if (polen) { c.translate(32, -36); c.scale(.7, .7); pintarPieza(c, laminas.piezas, "polen", 0, 0); }
}

function poseDe(player: Player, paso: number, t: number, platforms: readonly Platform[]): number {
  const { quieta, correr, salto, propia } = POSES_FORMA;
  if (player.tumbada || (player.forma === "dragona" && player.shootFx > 0)) return propia;
  if (player.trepa) return player.trepa.quieta ? quieta : correr[Math.floor(player.trepa.anda / 16) % correr.length];
  // En el aire, la abeja aletea.
  if (!player.grounded) return player.forma === "abeja" && Math.floor(t * 12) % 2 ? propia : salto;
  if (Math.abs(player.vx) > 25) return correr[Math.floor(paso * 9) % correr.length];
  // La ratoncita, de puntillas bajo un techo bajo.
  const bajoTecho = player.forma === "raton" && platforms.some((p) => p.kind === "castle-wall" && p.x < player.x + player.width && p.x + p.width > player.x && p.y + p.height <= player.y && p.y + p.height > player.y - 40);
  return bajoTecho ? propia : quieta;
}
