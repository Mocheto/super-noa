/** BOCETO (#783): la despensa gigante, dibujada por código mientras no hay láminas. */
import type { Level, Platform, Rect } from "../comun/types";
import { VIEW_HEIGHT, VIEW_WIDTH } from "./constants.ts";
import type { EstadoRoer } from "./roer.ts";
import { avanceViaje, PARTES, seAsoma, type EstadoRata } from "./rataReina.ts";

type C = CanvasRenderingContext2D;
const TINTA = "#3d1430";
const caja = (c: C, x: number, y: number, w: number, h: number, r: number, relleno: string, borde = 4) => {
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = relleno; c.fill();
  if (borde) { c.strokeStyle = TINTA; c.lineWidth = borde; c.stroke(); }
};

/** Baldas con tarros enormes, más lentos que el juego: se nota que Noa es pequeña. */
export function drawDespensa(c: C, cameraX: number) {
  const pared = c.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  pared.addColorStop(0, "#8a5a3c"); pared.addColorStop(1, "#c58a58");
  c.fillStyle = pared; c.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  c.fillStyle = "#00000014";
  for (let x = -((cameraX * .2) % 120); x < VIEW_WIDTH; x += 120) c.fillRect(x, 0, 5, VIEW_HEIGHT);
  const colores = ["#d9583f", "#e8b13c", "#7fae52", "#a86fb5", "#e88a3c"];
  const paso = 330, corrido = cameraX * .35;
  for (let n = Math.floor(corrido / paso) - 1; n * paso - corrido < VIEW_WIDTH; n += 1) {
    const x = n * paso - corrido, color = colores[((n % 5) + 5) % 5];
    c.globalAlpha = .75;
    caja(c, x + 40, 110, 210, 330, 34, "#e9f4f0", 5);
    caja(c, x + 52, 200, 186, 228, 26, color, 0);
    caja(c, x + 30, 70, 230, 52, 12, "#b9793f", 5);
    caja(c, x + 85, 250, 120, 84, 10, "#fff3dc", 4);
    c.fillStyle = "#ffffff88"; c.fillRect(x + 62, 150, 14, 250);
    c.globalAlpha = 1;
  }
  c.fillStyle = "#7a4a2c"; c.fillRect(0, 440, VIEW_WIDTH, 20);
}

export function drawMuebleDespensa(c: C, p: Platform, cameraX: number, hundido: boolean) {
  const x = Math.round(p.x - cameraX);
  if (x + p.width < -20 || x > VIEW_WIDTH + 20) return;
  if (p.kind === "castle-ground") {
    c.fillStyle = "#a5683a"; c.fillRect(x, p.y, p.width, p.height);
    c.fillStyle = "#d79a5b"; c.fillRect(x, p.y, p.width, 16);
    c.fillStyle = "#7f4b28"; for (let t = 90; t < p.width; t += 190) c.fillRect(x + t, p.y + 16, 4, p.height);
    c.fillStyle = TINTA; c.fillRect(x, p.y, p.width, 4);
  } else if (p.kind === "castle-wall") {
    if (p.y === 456 && p.height === 48) { c.fillStyle = "#a5683a"; c.fillRect(x, 456, p.width, 48); c.fillStyle = "#d79a5b"; c.fillRect(x, 456, p.width, 14); return; }
    // Galleta: no se roe.
    const alto = Math.max(0, p.y), h = p.y + p.height - alto;
    c.fillStyle = "#c98646"; c.fillRect(x, alto, p.width, h);
    c.fillStyle = "#8a5428";
    for (let fy = Math.ceil(alto / 48) * 48; fy < alto + h - 12; fy += 48) for (let fx = 24; fx < p.width; fx += 48) { c.beginPath(); c.arc(x + fx, fy + 24, 5, 0, 7); c.fill(); }
  } else if (p.kind === "castle-ledge") {
    // El mango, hacia el lado de la pared: junto al queso de la rata, a la derecha.
    caja(c, p.x > 800 && p.x < 960 ? x : x - 90, p.y + 4, p.width + 90, 11, 6, "#aab4c4");
    caja(c, x, p.y, p.width, 20, 10, "#dfe6ee");
  } else if (p.kind === "spring") {
    // La ratonera, que aquí es un trampolín.
    caja(c, x - 8, p.y + 14, p.width + 16, 14, 4, "#a5683a");
    const y = hundido ? p.y - 20 : p.y;
    c.strokeStyle = "#8c96a8"; c.lineWidth = 6; c.beginPath(); c.moveTo(x + 4, p.y + 14); c.lineTo(x + 20, y + 4); c.lineTo(x + p.width - 20, y + 4); c.lineTo(x + p.width - 4, p.y + 14); c.stroke();
    caja(c, x + 8, y - 4, p.width - 16, 11, 5, "#e0526a", 3);
  }
}

/** Contorno de cada mole de galleta, sin rayas entre las que se tocan. */
export function drawBordes(c: C, moles: readonly Rect[], cameraX: number) {
  c.fillStyle = TINTA;
  const dentro = (x: number, y: number) => moles.some((m) => x > m.x && x < m.x + m.width && y > m.y && y < m.y + m.height);
  for (const m of moles) {
    const x = Math.round(m.x - cameraX);
    if (x + m.width < -60 || x > VIEW_WIDTH + 60) continue;
    for (let a = 0; a < m.width; a += 24) {
      if (!dentro(m.x + a + 12, m.y - 4)) c.fillRect(x + a, m.y - 2, 24, 4);
      if (!dentro(m.x + a + 12, m.y + m.height + 4)) c.fillRect(x + a, m.y + m.height - 2, 24, 4);
    }
    for (let a = 0; a < m.height; a += 24) {
      if (!dentro(m.x - 4, m.y + a + 12)) c.fillRect(x - 2, m.y + a, 4, 24);
      if (!dentro(m.x + m.width + 4, m.y + a + 12)) c.fillRect(x + m.width - 2, m.y + a, 4, 24);
    }
  }
}

export function drawQuesos(c: C, quesos: readonly Rect[], estado: EstadoRoer, diana: number, cameraX: number, t: number) {
  const enteros = quesos.filter((q, i) => !estado.comidos.has(i) && q.x - cameraX > -60 && q.x - cameraX < VIEW_WIDTH + 60);
  // Lo ya roído queda en sombra: se ve el túnel.
  c.fillStyle = "#6b3f1f99";
  quesos.forEach((q, i) => { if (estado.comidos.has(i)) c.fillRect(Math.round(q.x - cameraX), q.y, 48, 48); });
  for (const q of enteros) {
    const x = Math.round(q.x - cameraX), n = (q.x / 48 * 7 + q.y / 48 * 3) | 0;
    c.fillStyle = "#ffcf3f"; c.fillRect(x, q.y, 48, 48);
    c.fillStyle = "#ffe07a"; c.fillRect(x, q.y, 48, 5);
    c.fillStyle = "#e29d20";
    c.beginPath(); c.arc(x + 12 + n % 3 * 9, q.y + 17 + n % 2 * 10, 5 + n % 3, 0, 7); c.fill();
    c.beginPath(); c.arc(x + 36 - n % 2 * 8, q.y + 37 - n % 3 * 4, 3, 0, 7); c.fill();
  }
  drawBordes(c, enteros, cameraX);
  if (diana >= 0) {
    const q = quesos[diana];
    c.strokeStyle = "#fff"; c.lineWidth = 4; c.globalAlpha = .6 + .4 * Math.sin(t * 8);
    c.strokeRect(Math.round(q.x - cameraX) + 5, q.y + 5, 38, 38); c.globalAlpha = 1;
  }
  for (const m of estado.migas) for (let k = 0; k < 7; k += 1) {
    const pasa = (.5 - m.vida) * 2, a = k * .9;
    c.fillStyle = k % 2 ? "#ffcf3f" : "#e29d20";
    c.fillRect(Math.round(m.x - cameraX + Math.cos(a) * 46 * pasa), m.y + Math.sin(a) * 34 * pasa + 50 * pasa * pasa, 8, 8);
  }
}

export function drawFondue(c: C, z: Rect, cameraX: number, t: number) {
  const x = Math.round(z.x - cameraX);
  if (x + z.width < 0 || x > VIEW_WIDTH) return;
  c.fillStyle = "#f5a81c"; c.fillRect(x, z.y, z.width, z.height);
  c.fillStyle = "#ffd35c"; for (let k = 0; k < z.width; k += 10) c.fillRect(x + k, z.y - 3 + Math.sin(t * 2 + k / 24) * 3, 10, 9);
  c.fillStyle = "#ffe69a"; for (let k = 30; k < z.width; k += 80) { const s = (t * .6 + k / 90) % 1; c.beginPath(); c.arc(x + k, z.y + 46 - s * 40, 4 + s * 5, 0, 7); c.fill(); }
}

export function drawHormiga(c: C, e: Rect & { vx: number; active: boolean }, cameraX: number, t: number) {
  if (!e.active) return;
  c.save(); c.translate(Math.round(e.x + e.width / 2 - cameraX), e.y + e.height); c.scale(e.vx < 0 ? -1 : 1, 1);
  c.strokeStyle = TINTA; c.lineWidth = 4;
  for (const [i, a] of [-10, 0, 10].entries()) { const p = Math.sin(t * 12 + i * 2) * 4; c.beginPath(); c.moveTo(a, -12); c.lineTo(a + p, 0); c.stroke(); }
  for (const [a, r] of [[-15, 11], [0, 8], [15, 10]]) { c.beginPath(); c.arc(a, -15, r, 0, 7); c.fillStyle = "#a8432f"; c.fill(); c.stroke(); }
  c.fillStyle = "#fff"; c.beginPath(); c.arc(18, -17, 4, 0, 7); c.fill(); c.fillStyle = TINTA; c.beginPath(); c.arc(19, -17, 2, 0, 7); c.fill();
  c.fillStyle = "#ffe07a"; c.fillRect(-12, -40, 18, 13); c.lineWidth = 3; c.strokeRect(-12, -40, 18, 13);
  c.restore();
}

/** El erizo gigante: los pinchos dicen que no se pisa. Si Noa está escondida cerca, olisquea y no la ve. */
export function drawErizo(c: C, e: Rect & { vx: number }, cameraX: number, t: number, duda: boolean) {
  const x = Math.round(e.x + e.width / 2 - cameraX), pie = e.y + e.height, paso = Math.sin(t * 9);
  if (x < -120 || x > VIEW_WIDTH + 120) return;
  c.save(); c.translate(x, pie); c.scale(e.vx < 0 ? -1 : 1, 1);
  c.strokeStyle = TINTA; c.lineWidth = 4; c.lineJoin = "round";
  for (const [a, s] of [[-26, 1], [22, -1]]) { c.beginPath(); c.ellipse(a + paso * 6 * s, -6, 14, 8, 0, 0, 7); c.fillStyle = "#c98d5e"; c.fill(); c.stroke(); }
  c.translate(0, Math.abs(paso) * -2);
  c.beginPath(); c.moveTo(44, -14);
  for (let k = 0; k <= 11; k += 1) { const a = -.35 - k * .245, r = k % 2 ? 72 : 52; c.lineTo(Math.cos(a) * r * .86 - 6, Math.sin(a) * r * 1.34 - 8); }
  c.lineTo(-52, -14); c.closePath(); c.fillStyle = "#6b4630"; c.fill(); c.stroke();
  c.beginPath(); c.ellipse(26, -34, 32, 26, 0, 0, 7); c.fillStyle = "#e9bd8c"; c.fill(); c.stroke();
  c.beginPath(); c.arc(56, -32, 8, 0, 7); c.fillStyle = TINTA; c.fill();
  c.fillStyle = "#fff"; c.beginPath(); c.arc(32, -44, 9, 0, 7); c.fill(); c.stroke();
  c.fillStyle = TINTA; c.beginPath(); c.arc(duda ? 30 + Math.sin(t * 6) * 4 : 35, -43, 4, 0, 7); c.fill();
  c.beginPath(); c.moveTo(20, -58); c.lineTo(42, -52); c.stroke();
  c.beginPath(); c.arc(36, -24, 8, .2, 2.4); c.stroke();
  c.restore();
  if (duda) { c.font = '28px "Press Start 2P", monospace'; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.lineWidth = 7; c.strokeStyle = TINTA; c.strokeText("?", x, e.y - 10); c.fillStyle = "#ffd45f"; c.fillText("?", x, e.y - 10); }
}

export function drawQuesito(c: C, x: number, y: number) {
  c.beginPath(); c.moveTo(x, y + 18); c.lineTo(x + 26, y + 2); c.quadraticCurveTo(x + 38, y + 6, x + 38, y + 18); c.lineTo(x + 38, y + 33); c.lineTo(x, y + 33); c.closePath();
  c.fillStyle = "#ffcf3f"; c.fill(); c.strokeStyle = TINTA; c.lineWidth = 4; c.lineJoin = "round"; c.stroke();
  c.beginPath(); c.moveTo(x, y + 18); c.lineTo(x + 38, y + 18); c.stroke();
  c.fillStyle = "#d98f18"; for (const [a, b] of [[10, 26], [25, 27]]) { c.beginPath(); c.arc(x + a, y + b, 3.5, 0, 7); c.fill(); }
}

export function drawCabezaRaton(c: C, calderos: HTMLImageElement, x: number, y: number) {
  if (calderos.complete && calderos.naturalWidth) c.drawImage(calderos, 0, 0, calderos.naturalWidth / 4, calderos.naturalHeight / 2, x - 9, y - 10, 62, 52);
}

/** Letreros de madera: la palabra y, si se roe, la huella del botón. */
export function drawLetreros(c: C, letreros: NonNullable<Level["isla"]>["letreros"], cameraX: number) {
  for (const { x, y, texto } of letreros) {
    const a = Math.round(x - cameraX);
    if (a < -160 || a > VIEW_WIDTH + 60) continue;
    c.font = '20px "Press Start 2P", monospace'; c.textAlign = "left"; c.textBaseline = "middle";
    const w = c.measureText(texto).width + 30;
    caja(c, a - w / 2, y, w, 46, 10, "#fff3dc");
    c.fillStyle = TINTA; c.fillText(texto, a - w / 2 + 15, y + 25);
  }
}

/** La cara de la Rata Reina, con su corona. `gesto`: tranquila, corriendo o pillada. */
function drawRata(c: C, x: number, y: number, t: number, gesto: "asoma" | "corre" | "pillada", escala = 1) {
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
    if (gesto === "pillada") { c.beginPath(); c.moveTo(s * 7 - 4, -4); c.lineTo(s * 7 + 4, 4); c.moveTo(s * 7 + 4, -4); c.lineTo(s * 7 - 4, 4); c.stroke(); continue; }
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
  if (rata.festejo > 0 || rata.pillada >= PARTES.length) {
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
  for (let k = 0; k < PARTES.length; k += 1) {
    const x = medio + (k - (PARTES.length - 1) / 2) * 40;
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
