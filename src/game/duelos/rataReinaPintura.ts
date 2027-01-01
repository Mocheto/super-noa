/** El dibujo de la Rata Reina sobre la partida, provisional y por código hasta que llegue su lámina (issue 789). */
import type { Rect } from "../comun/types";
import { avanceViaje, ganada, seAsoma, type EstadoRata } from "./rataReina.ts";

type C = CanvasRenderingContext2D;
const TINTA = "#3d1430";

/** La cara de la Rata Reina, con su corona. `gesto`: tranquila, corriendo o pillada. */
export function drawRata(c: C, x: number, y: number, t: number, gesto: "asoma" | "corre" | "pillada", escala = 1) {
  c.save(); c.translate(x, y); c.scale(escala, escala);
  c.strokeStyle = TINTA; c.lineWidth = 3.5; c.lineJoin = "round"; c.lineCap = "round";
  for (const s of [-1, 1]) {
    c.beginPath(); c.arc(s * 15, -10, 10, 0, 7); c.fillStyle = "#8d86a3"; c.fill(); c.stroke();
    c.beginPath(); c.arc(s * 15, -10, 5, 0, 7); c.fillStyle = "#f3a7b8"; c.fill();
  }
  c.beginPath(); c.ellipse(0, 2, 18, 16, 0, 0, 7); c.fillStyle = "#b3acc6"; c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-11, -12); c.lineTo(-13, -27); c.lineTo(-5, -20); c.lineTo(0, -30); c.lineTo(5, -20); c.lineTo(13, -27); c.lineTo(11, -12); c.closePath(); c.fillStyle = "#ffd45f"; c.fill(); c.stroke();
  const mira = gesto === "asoma" ? Math.sin(t * 2) * 2 : 0;
  for (const s of [-1, 1]) {
    if (gesto === "pillada") { c.beginPath(); c.arc(s * 7, 2, 5, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); continue; }
    c.beginPath(); c.arc(s * 7, -1, 5.5, 0, 7); c.fillStyle = "#fff"; c.fill();
    c.beginPath(); c.arc(s * 7 + mira, -1, 3, 0, 7); c.fillStyle = TINTA; c.fill();
  }
  c.beginPath(); c.arc(0, 7, 4, 0, 7); c.fillStyle = "#e0526a"; c.fill();
  c.lineWidth = 2; for (const s of [-1, 1]) for (const b of [6, 11]) { c.beginPath(); c.moveTo(s * 9, 8); c.lineTo(s * 23, b); c.stroke(); }
  c.restore();
}

/** La rata en su queso, su viaje, la cuenta de capturas y, si no cabe en la vista, la flecha que dice dónde está. */
export function drawReinaRata(c: C, quesos: readonly Rect[], rata: EstadoRata, vista: { x: number; ancho: number }, t: number) {
  const centro = (i: number) => ({ x: quesos[i].x + 24, y: quesos[i].y + 24 }), b = centro(rata.celda);
  let donde = b;
  if (rata.festejo > 0 || ganada(rata)) {
    const sube = Math.min(1, (1.7 - rata.festejo) * 3);
    donde = { x: b.x, y: Math.max(70, b.y - 44 * sube) };
    for (let k = 0; k < 6; k += 1) { const a = t * 3 + k * 1.05; c.fillStyle = "#ffe477"; c.fillRect(b.x + Math.cos(a) * 46 - 4, donde.y + Math.sin(a) * 30 - 4, 8, 8); }
    drawRata(c, donde.x, donde.y, t, "pillada", 1.5);
  } else if (rata.viaje > 0) {
    const a = centro(rata.desde), p = avanceViaje(rata), s = p * p * (3 - 2 * p);
    donde = { x: a.x + (b.x - a.x) * s, y: a.y + (b.y - a.y) * s };
    for (let k = 1; k < 6; k += 1) { const q = Math.max(0, s - k * .05); c.fillStyle = k % 2 ? "#e29d20" : "#fff3a8"; c.fillRect(a.x + (b.x - a.x) * q - 5, a.y + (b.y - a.y) * q + Math.sin(k * 9) * 12, 10 - k, 10 - k); }
    drawRata(c, donde.x, donde.y + Math.sin(t * 30) * 3, t, "corre");
  } else {
    const tiembla = Math.sin(t * 26) * 2;
    c.beginPath(); c.arc(b.x, b.y + 2, 21, 0, 7); c.fillStyle = "#7a4312"; c.fill(); c.strokeStyle = TINTA; c.lineWidth = 4; c.stroke();
    if (seAsoma(rata)) drawRata(c, b.x, b.y + 5, t, "asoma", .92);
    else { c.fillStyle = "#ffcf3f"; c.beginPath(); c.arc(b.x + tiembla, b.y + 2, 18, 0, 7); c.fill(); c.fillStyle = "#e29d20"; c.beginPath(); c.arc(b.x + tiembla - 5, b.y, 4, 0, 7); c.fill(); c.beginPath(); c.arc(b.x + tiembla + 6, b.y + 7, 3, 0, 7); c.fill(); }
  }
  const medio = vista.x + vista.ancho / 2;
  for (let k = 0; k < rata.partes.length; k += 1) {
    const x = medio + (k - (rata.partes.length - 1) / 2) * 40;
    c.beginPath(); c.arc(x, 522, 14, 0, 7); c.fillStyle = k < rata.pillada ? "#ffd45f" : "#4a2a3c"; c.fill(); c.strokeStyle = TINTA; c.lineWidth = 3; c.stroke();
    if (k < rata.pillada) drawRata(c, x, 525, t, "asoma", .45);
  }
  const izquierda = donde.x < vista.x + 10, derecha = donde.x > vista.x + vista.ancho - 10;
  if (izquierda || derecha) {
    const s = izquierda ? -1 : 1, x = (izquierda ? vista.x + 34 : vista.x + vista.ancho - 34) + Math.sin(t * 6) * 4 * s, y = Math.max(90, Math.min(480, donde.y));
    c.beginPath(); c.arc(x, y, 25, 0, 7); c.fillStyle = "#fff3dc"; c.fill(); c.strokeStyle = TINTA; c.lineWidth = 4; c.stroke();
    c.beginPath(); c.moveTo(x + s * 24, y - 12); c.lineTo(x + s * 38, y); c.lineTo(x + s * 24, y + 12); c.closePath(); c.fillStyle = "#e0526a"; c.fill(); c.stroke();
    drawRata(c, x, y + 4, t, "asoma", .8);
  }
}
