/** Dibujo PROVISIONAL, por código, de lo que estrenan las pantallas nuevas de las islas. */
import { VIEW_HEIGHT, VIEW_WIDTH } from "../constants";
import { drawErizo } from "../despensaRendering";
import "../../../textos/zonas/islas";
import { textoLienzo } from "../../../textos";
import type { Player } from "../gameState";
import { vista } from "../vista";
import { ASOMA, LOMO, type EstadoBallena } from "./ballena";
import type { EstadoCaen } from "./caen";
import { pistaCrias, type EstadoCrias } from "./crias";
import type { EstadoExtra } from "./extra";
import { AVISA, type EstadoGato } from "./gato";
import { pareja, type EstadoRatoneras } from "./ratoneras";
import { alturaEn, type EstadoTobogan } from "./tobogan";

type C = CanvasRenderingContext2D;
type Camara = { x: number; y: number };
const TINTA = "#3d1430";
const fuera = (x: number, margen = 160) => x < -margen || x > VIEW_WIDTH + margen;
function forma(c: C, relleno: string, traza: () => void, grosor = 4, tinta = TINTA) { c.beginPath(); traza(); c.fillStyle = relleno; c.fill(); c.lineWidth = grosor; c.strokeStyle = tinta; c.lineJoin = "round"; c.stroke(); }
const elipse = (c: C, x: number, y: number, a: number, b: number, color: string, grosor = 4) => forma(c, color, () => c.ellipse(x, y, a, b, 0, 0, 7), grosor);
function letras(c: C, texto: string, x: number, y: number, tam: number, color = "#fff3dc") {
  c.font = `${tam}px "Press Start 2P", monospace`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = tam / 3.4; c.lineJoin = "round"; c.strokeStyle = TINTA;
  c.strokeText(texto, x, y); c.fillStyle = color; c.fillText(texto, x, y); c.textAlign = "left";
}
function campana(c: C, x: number, y: number, gira: number, s = 1) {
  c.save(); c.translate(x, y); c.rotate(gira); c.scale(s, s);
  elipse(c, 0, 30, 6, 6, "#c97f1a", 3);
  forma(c, "#ffcf45", () => { c.moveTo(-20, 26); c.quadraticCurveTo(-14, 18, -13, 6); c.quadraticCurveTo(-11, -10, 0, -10); c.quadraticCurveTo(11, -10, 13, 6); c.quadraticCurveTo(14, 18, 20, 26); c.closePath(); });
  c.restore();
}

// ——— Quesos que caen ———
function detrasCaen(c: C, e: EstadoCaen, cam: Camara, t: number) {
  for (const { nudo, sujeta } of e.config.cuerdas) {
    if (!sujeta.some((i) => e.cuelgan.has(i))) continue;
    // La cuerda sale del nudo, sube al techo y baja hasta el queso.
    const n = e.quesos[nudo], alto = Math.min(...sujeta.map((i) => e.quesos[i].y)), x = sujeta.map((i) => e.quesos[i].x).reduce((a, b) => a + b, 0) / sujeta.length + 24 - cam.x, techo = Math.min(40, alto - 30);
    for (const [grosor, color] of [[10, TINTA], [5, "#e9b56c"]] as const) { c.lineWidth = grosor; c.strokeStyle = color; c.beginPath(); c.moveTo(n.x + 24 - cam.x, n.y + 24); c.lineTo(n.x + 24 - cam.x, techo); c.lineTo(x, techo); c.lineTo(x, alto + 4); c.stroke(); }
  }
  e.config.campanas.forEach(({ x, y }, i) => {
    const a = x - cam.x; if (fuera(a)) return;
    c.fillStyle = TINTA; c.fillRect(a - 5, y - 88, 10, 88); c.fillStyle = "#b5763f"; c.fillRect(a - 2, y - 88, 4, 88);
    campana(c, a, y - 92, e.suena[i] < 1 ? Math.sin(e.suena[i] * 24) * .5 * (1 - e.suena[i]) : Math.sin(t * 1.5) * .04);
  });
}
function delanteCaen(c: C, e: EstadoCaen, cam: Camara, t: number) {
  // El nudo de la cuerda, encima de su queso, para que se sepa qué roer.
  for (const { nudo, sujeta } of e.config.cuerdas) if (sujeta.some((i) => e.cuelgan.has(i))) {
    const q = e.quesos[nudo], x = q.x - cam.x;
    for (let k = 0; k < 3; k += 1) { c.fillStyle = TINTA; c.fillRect(x - 3, q.y + 5 + k * 14, 54, 12); c.fillStyle = k % 2 ? "#d99a4c" : "#e9b56c"; c.fillRect(x, q.y + 7 + k * 14, 48, 8); }
  }
  for (const contento of e.contentos) {
    drawErizo(c, { ...contento, vx: 1 }, cam.x, 0, false);
    const x = contento.x + 60 - cam.x;
    for (let k = 0; k < 2; k += 1) { const p = (t * .5 + k / 2) % 1; c.globalAlpha = 1 - p; letras(c, "♥", x + (k ? 24 : -18), contento.y - 6 - p * 44, 22, "#ff7fa8"); }
    c.globalAlpha = 1;
  }
}

// ——— El gato dormilón ———
function detrasGato(c: C, e: EstadoGato, cam: Camara, t: number, quieto: boolean) {
  const cx = (vista.izquierda + vista.derecha) / 2, { fase, pasa } = e, mira = fase === "mira" || fase === "pata";
  const sube = mira ? 1 : fase === "avisa" ? pasa / AVISA * .6 : 0, respira = quieto ? 0 : Math.sin(t * 1.6) * 4, y = 262 - sube * 34 + (fase === "duerme" ? respira : 0);
  if (mira) { const g = c.createRadialGradient(cx, 300, 60, cx, 300, 620); g.addColorStop(0, "rgba(255,236,120,.42)"); g.addColorStop(1, "rgba(255,210,70,.1)"); c.fillStyle = g; c.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT); }
  const PELO = "#f0a04b", RAYA = "#c96f27";
  elipse(c, cx, y + 190, 300, 130, PELO, 6);
  for (const lado of [-1, 1]) {
    forma(c, PELO, () => { c.moveTo(cx + lado * 150, y - 20); c.lineTo(cx + lado * (140 + sube * 12), y - 128 - sube * 26); c.lineTo(cx + lado * 48, y - 84); c.closePath(); }, 6);
    forma(c, "#ffb7b0", () => { c.moveTo(cx + lado * 128, y - 46); c.lineTo(cx + lado * (126 + sube * 10), y - 102 - sube * 22); c.lineTo(cx + lado * 74, y - 78); c.closePath(); }, 0.1, "#ffb7b0");
  }
  elipse(c, cx, y, 176, 116, PELO, 6);
  c.fillStyle = RAYA; for (const k of [-1, 0, 1]) { c.beginPath(); c.ellipse(cx + k * 34, y - 88 + Math.abs(k) * 7, 8, 24, k * .2, 0, 7); c.fill(); }
  for (const lado of [-1, 1]) for (const k of [0, 1]) { c.beginPath(); c.ellipse(cx + lado * 150, y + 6 + k * 30, 22, 7, lado * .25, 0, 7); c.fill(); }
  elipse(c, cx - 30, y + 48, 42, 32, "#fff1dc", 3); elipse(c, cx + 30, y + 48, 42, 32, "#fff1dc", 3);
  forma(c, "#ff8b9d", () => { c.moveTo(cx - 15, y + 18); c.lineTo(cx + 15, y + 18); c.lineTo(cx, y + 34); c.closePath(); }, 3);
  c.strokeStyle = TINTA; c.lineWidth = 4; for (const lado of [-1, 1]) for (const k of [0, 1]) { c.beginPath(); c.moveTo(cx + lado * 62, y + 46 + k * 12); c.lineTo(cx + lado * 138, y + 36 + k * 24); c.stroke(); }
  for (const lado of [-1, 1]) {
    const ox = cx + lado * 72, oy = y - 14, abre = mira ? 1 : fase === "avisa" && lado > 0 ? .3 + .15 * Math.sin(t * 10) : 0;
    if (abre === 0) { c.strokeStyle = TINTA; c.lineWidth = 7; c.lineCap = "round"; c.beginPath(); c.arc(ox, oy - 8, 30, .5, Math.PI - .5); c.stroke(); c.lineCap = "butt"; continue; }
    elipse(c, ox, oy, 36, 34 * abre, "#d9ff7a", 5);
    // Las pupilas buscan a la ratoncita.
    c.fillStyle = TINTA; c.beginPath(); c.ellipse(ox + (quieto ? 0 : Math.sin(t * 2.4) * 13), oy, 9, 27 * abre, 0, 0, 7); c.fill();
  }
  if (fase === "duerme") for (let k = 0; k < 3; k += 1) { const p = quieto ? k / 3 : (t * .35 + k / 3) % 1; c.globalAlpha = 1 - p; letras(c, textoLienzo("islas.ronca.rotulo"), cx + 130 + p * 90 + Math.sin(p * 9) * 10, y - 70 - p * 110, 20 + p * 20, "#bfe4ff"); }
  c.globalAlpha = 1;
  e.config.cascabeles.forEach((cascabel, i) => { const x = cascabel.x - cam.x; if (!fuera(x)) campana(c, x, cascabel.y - 30, e.sonados[i] < 1 ? Math.sin(t * 40) * .5 : 0, .8); });
}
function delanteGato(c: C, e: EstadoGato, player: Player, cam: Camara) {
  if (e.fase !== "pata") return;
  const x = player.x + player.width / 2 - cam.x, y = player.y;
  forma(c, "#f0a04b", () => { c.moveTo(x - 44, -20); c.lineTo(x - 40, y - 20); c.quadraticCurveTo(x - 52, y + 18, x, y + 22); c.quadraticCurveTo(x + 52, y + 18, x + 40, y - 20); c.lineTo(x + 44, -20); }, 5);
  c.fillStyle = "#ffb7b0"; for (const k of [-1, 0, 1]) { c.beginPath(); c.ellipse(x + k * 22, y - 4 + Math.abs(k) * -5, 9, 11, 0, 0, 7); c.fill(); }
}

// ——— Las ratoneras ———
const COLORES = ["#ff6f7d", "#58b8ff", "#6fd06a", "#ffd23d", "#c58bff", "#ff9d4d", "#f4f4ff", "#ff8fd0"];
/** Cada pareja lleva su dibujo además del color. */
function marca(c: C, par: number, x: number, y: number, r: number) {
  const estrella = (puntas: number, dentro: number) => { for (let k = 0; k <= puntas * 2; k += 1) { const a = k * Math.PI / puntas - Math.PI / 2, d = k % 2 ? r * dentro : r; c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } };
  forma(c, COLORES[par % 8], () => {
    if (par === 0) { c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.9, y - r * .3, x - r * .8, y - r * 1.5, x, y - r * .4); c.bezierCurveTo(x + r * .8, y - r * 1.5, x + r * 1.9, y - r * .3, x, y + r); }
    else if (par === 1) { c.arc(x, y, r, .6, 5.1); c.quadraticCurveTo(x - r * .3, y, x + r * .82, y + r * .56); }
    else if (par === 2) { c.moveTo(x, y - r); c.lineTo(x + r, y + r * .8); c.lineTo(x - r, y + r * .8); c.closePath(); }
    else if (par === 3) estrella(5, .45);
    else if (par === 4) estrella(6, .7);
    else if (par === 5) { c.rect(x - r * .8, y - r * .8, r * 1.6, r * 1.6); }
    else if (par === 6) { c.moveTo(x, y - r * 1.1); c.lineTo(x + r * .8, y); c.lineTo(x, y + r * 1.1); c.lineTo(x - r * .8, y); c.closePath(); }
    else c.arc(x, y, r * .9, 0, 7);
  }, 3);
}
function llave(c: C, x: number, y: number, s: number, tengo = true) {
  c.save(); c.translate(x, y); c.scale(s, s); if (!tengo) c.globalAlpha = .35;
  forma(c, "#ffcf45", () => { c.rect(-4, 0, 8, 26); c.rect(4, 14, 9, 5); c.rect(4, 21, 7, 5); }, 3); elipse(c, 0, -6, 11, 11, "#ffcf45", 4); elipse(c, 0, -6, 4, 4, "#7f4b28", 2); c.restore();
}
function detrasRatoneras(c: C, e: EstadoRatoneras, cam: Camara, t: number) {
  const { puertas, llaves } = e.config;
  puertas.forEach((puerta, n) => {
    const x = puerta.x - cam.x; if (fuera(x)) return;
    forma(c, COLORES[puerta.par], () => { c.moveTo(x - 36, puerta.y); c.lineTo(x - 36, puerta.y - 40); c.arc(x, puerta.y - 40, 36, Math.PI, 0); c.lineTo(x + 36, puerta.y); }, 4);
    c.fillStyle = "#2a1220"; c.beginPath(); c.moveTo(x - 25, puerta.y); c.lineTo(x - 25, puerta.y - 38); c.arc(x, puerta.y - 38, 25, Math.PI, 0); c.lineTo(x + 25, puerta.y); c.fill();
    marca(c, puerta.par, x, puerta.y - 100 + Math.sin(t * 2 + n) * 2, 17);
  });
  llaves.forEach(({ x, y }, i) => { if (!e.llaves.has(i) && !fuera(x - cam.x)) { c.globalAlpha = .5; elipse(c, x - cam.x, y, 30, 30, "#fff6c8", .1); c.globalAlpha = 1; llave(c, x - cam.x, y - 6 + Math.sin(t * 3) * 4, 1.2); } });
  if (e.viaje) {
    // El bulto que va por dentro de la pared.
    const a = puertas[e.viaje.de], b = puertas[pareja(e.config, e.viaje.de)], k = e.viaje.pasa * e.viaje.pasa * (3 - 2 * e.viaje.pasa);
    marca(c, a.par, a.x + (b.x - a.x) * k - cam.x, a.y + (b.y - a.y) * k - 20, 22);
  }
}

// ——— Los toboganes ———
function detrasTobogan(c: C, e: EstadoTobogan, cam: Camara) {
  for (const t of e.config.toboganes) {
    const a = Math.max(Math.min(t.puntos[0][0], t.puntos.at(-1)![0]), cam.x - 20), b = Math.min(Math.max(t.puntos[0][0], t.puntos.at(-1)![0]), cam.x + VIEW_WIDTH + 20);
    if (b <= a) continue;
    const linea = (baja: number) => { for (let x = a; x < b; x += 12) c.lineTo(x - cam.x, alturaEn(t, x) + baja); c.lineTo(b - cam.x, alturaEn(t, b) + baja); };
    forma(c, "#8fd6f4", () => { linea(0); for (let x = b; x > a; x -= 12) c.lineTo(x - cam.x, alturaEn(t, x) + 52); c.lineTo(a - cam.x, alturaEn(t, a) + 52); c.closePath(); }, 4, "#35618f");
    c.lineJoin = "round";
    for (const [baja, grosor, color] of [[36, 6, "#63b6e0"], [6, 14, "#ffffff"], [15, 4, "#cfeefb"]] as const) { c.lineWidth = grosor; c.strokeStyle = color; c.beginPath(); linea(baja); c.stroke(); }
    if (t.rampa) { const [x, y] = t.puntos.at(-1)!, signo = Math.sign(x - t.puntos[0][0]); c.strokeStyle = "#ff7a3c"; c.lineWidth = 8; for (let k = 0; k < 3; k += 1) { const p = x - cam.x - signo * (40 + k * 34), q = alturaEn(t, x - signo * (40 + k * 34)) - 22; c.beginPath(); c.moveTo(p - signo * 12, q - 8); c.lineTo(p, q - 16 + 0 * y); c.lineTo(p - signo * 2, q + 2); c.stroke(); } }
  }
  for (const { x, y, edad } of e.nieve) { c.globalAlpha = 1 - edad * 2; c.fillStyle = "#fff"; c.beginPath(); c.arc(x - cam.x, y - 4 - edad * 50, 4 + edad * 12, 0, 7); c.fill(); }
  c.globalAlpha = 1;
  e.config.munecos.forEach(({ x, y }, i) => {
    const a = x - cam.x, roto = e.rotos[i]; if (fuera(a) || roto > .7) return;
    if (roto < 0) { elipse(c, a, y - 18, 22, 20, "#fff", 3); elipse(c, a, y - 48, 16, 15, "#fff", 3); c.fillStyle = TINTA; c.fillRect(a - 8, y - 53, 4, 5); c.fillRect(a + 4, y - 53, 4, 5); forma(c, "#ff9d4d", () => { c.moveTo(a, y - 47); c.lineTo(a - 14, y - 43); c.lineTo(a, y - 41); c.closePath(); }, 2); c.fillStyle = "#d8455f"; c.fillRect(a - 15, y - 37, 30, 7); return; }
    for (let k = 0; k < 9; k += 1) { const g = k * .7; c.globalAlpha = 1 - roto / .7; elipse(c, a + Math.cos(g) * roto * 190, y - 30 - Math.sin(g) * roto * 190 + roto * roto * 260, 9, 9, "#fff", 2); }
    c.globalAlpha = 1;
  });
}

// ——— Los pingüinitos ———
function pinguinito(c: C, x: number, y: number, mira: number, aletea: number, triste = false) {
  c.save(); c.translate(x, y); c.scale(mira, 1);
  elipse(c, -7, -2, 7, 4, "#ffae3d", 2.5); elipse(c, 7, -2, 7, 4, "#ffae3d", 2.5);
  c.save(); c.translate(-14, -18); c.rotate(.5 + aletea); elipse(c, 0, 4, 5, 11, "#8f9cc0", 2.5); c.restore();
  elipse(c, 0, -19, 17, 18, "#b6c2de", 3); elipse(c, 3, -15, 11, 12, "#fff", .1); elipse(c, 2, -27, 12, 8, "#fff", .1);
  c.fillStyle = TINTA; c.beginPath(); c.arc(-2, -28, 2.6, 0, 7); c.arc(9, -28, 2.6, 0, 7); c.fill();
  forma(c, "#ffae3d", () => { c.moveTo(1, -24); c.lineTo(13, -22); c.lineTo(2, -19); c.closePath(); }, 2);
  if (triste) { c.fillStyle = "#58b8ff"; c.beginPath(); c.arc(-5, -21 + aletea * 6, 3, 0, 7); c.fill(); }
  c.restore();
}
function detrasCrias(c: C, e: EstadoCrias, cam: Camara, t: number) {
  const { nido } = e.config, x = nido.x - cam.x, casa = e.crias.filter(({ fase }) => fase === "casa").length;
  if (!fuera(x)) {
    elipse(c, x, nido.y - 4, 96, 20, "#c98f52", 4);
    c.strokeStyle = "#8a5a2b"; c.lineWidth = 4; for (let k = -5; k < 6; k += 1) { c.beginPath(); c.moveTo(x + k * 17 - 10, nido.y - 12); c.lineTo(x + k * 17 + 12, nido.y + 8); c.stroke(); }
    letras(c, `${casa}/${e.crias.length}`, x, nido.y - 92, 26, casa === e.crias.length ? "#8ff08a" : "#fff3dc");
  }
  e.crias.forEach((cria, i) => {
    const a = cria.x - cam.x; if (fuera(a)) return;
    const bota = Math.abs(Math.sin(t * (cria.fase === "casa" ? 6 : 3) + i)) * (cria.fase === "sigue" ? 2 : 6);
    if (cria.fase === "perdida") { c.globalAlpha = .28 + Math.sin(t * 3) * .1; elipse(c, a, cria.y - 18, 36, 36, "#fff6c8", .1); c.globalAlpha = 1; letras(c, textoLienzo("islas.cria.rotulo"), a, cria.y - 62 - bota, 13); }
    pinguinito(c, a, cria.y - bota, cria.mira, Math.sin(t * 9 + i) * .3, cria.fase === "perdida");
  });
}
function avisosCrias(c: C, e: EstadoCrias, player: Player, cam: Camara, t: number) {
  const pista = pistaCrias(e, player.x);
  if (!pista) return;
  const x = pista.x - cam.x, y = pista.y - 20 - cam.y, { izquierda, derecha } = vista;
  if (x > izquierda + 20 && x < derecha - 20 && y > 20 && y < VIEW_HEIGHT - 20) return;
  const a = Math.max(izquierda + 52, Math.min(derecha - 52, x)), b = Math.max(150, Math.min(VIEW_HEIGHT - 60, y)), giro = Math.atan2(y - b, x - a), late = 1 + Math.sin(t * 5) * .06;
  c.save(); c.translate(a, b); c.scale(late, late);
  c.save(); c.rotate(giro); forma(c, "#ffd45f", () => { c.moveTo(48, 0); c.lineTo(28, -15); c.lineTo(28, 15); c.closePath(); }); c.restore();
  elipse(c, 0, 0, 31, 31, pista.nido ? "#c98f52" : "#d9f3ff", 4);
  if (pista.nido) letras(c, textoLienzo("islas.casa.rotulo"), 0, 1, 11); else pinguinito(c, 0, 19, 1, 0);
  c.restore();
}

// ——— La ballena ———
function detrasBallena(c: C, e: EstadoBallena, cam: Camara, t: number, quieto: boolean) {
  const x = e.x - cam.x, y = e.agua - ASOMA + e.hundida * 190 + (quieto || e.encima ? 0 : Math.sin(t * 2) * 2);
  if (fuera(x, 260)) return;
  c.save(); c.globalAlpha = 1 - e.hundida * .6; c.translate(x, y); c.scale(e.mira, 1);
  const cola = quieto ? 0 : Math.sin(t * (3 + Math.abs(e.vx) / 50)) * 12;
  forma(c, "#4d7fd0", () => { c.moveTo(-96, 34); c.quadraticCurveTo(-142, 40, -160, 14 + cola); c.lineTo(-196, -8 + cola); c.lineTo(-172, 20 + cola); c.lineTo(-198, 42 + cola); c.lineTo(-156, 40 + cola); c.quadraticCurveTo(-130, 66, -84, 66); c.closePath(); });
  forma(c, "#5f93e6", () => { c.moveTo(-LOMO / 2, 0); c.lineTo(LOMO / 2 - 12, 0); c.quadraticCurveTo(150, 10, 146, 52); c.quadraticCurveTo(130, 96, 20, 98); c.quadraticCurveTo(-100, 96, -124, 40); c.quadraticCurveTo(-128, 8, -LOMO / 2, 0); });
  forma(c, "#e9f6ff", () => { c.moveTo(144, 58); c.quadraticCurveTo(120, 94, 20, 95); c.quadraticCurveTo(-50, 94, -84, 76); c.quadraticCurveTo(30, 78, 144, 58); }, 3);
  forma(c, "#4d7fd0", () => { c.moveTo(10, 70); c.quadraticCurveTo(-14, 104 + cola * .6, -44, 106 + cola * .6); c.quadraticCurveTo(-30, 76, -18, 66); c.closePath(); });
  elipse(c, 104, 36, 8, 9, TINTA, .1); c.fillStyle = "#fff"; c.beginPath(); c.arc(107, 33, 3, 0, 7); c.fill();
  c.fillStyle = "#ff9fc0"; c.beginPath(); c.ellipse(88, 52, 9, 5, 0, 0, 7); c.fill();
  c.strokeStyle = TINTA; c.lineWidth = 4; c.beginPath(); c.arc(128, 46, 14, .6, 2.2); c.stroke();
  c.fillStyle = "#35618f"; c.beginPath(); c.ellipse(0, 3, 14, 4, 0, 0, 7); c.fill();
  c.restore();
  if (e.encima && !quieto && Math.sin(t * 4) > 0) for (const lado of [-1, 1]) { c.fillStyle = "#eafcff"; c.beginPath(); c.arc(x + lado * 9, y - 8 - (t * 40) % 16, 4, 0, 7); c.fill(); }
}
function delanteBallena(c: C, e: EstadoBallena, player: Player, cam: Camara) {
  const { edad, x } = e.chorro; if (edad > .8) return;
  const a = x - cam.x, base = e.agua - ASOMA, alto = Math.max(0, Math.min(base - player.y - player.height, 400)) * (1 - Math.max(0, edad - .4) / .4);
  c.save(); c.globalAlpha = edad > .4 ? 1 - (edad - .4) / .4 : 1;
  c.fillStyle = "#bfeeff"; c.fillRect(a - 15, base - alto, 30, alto); c.fillStyle = "#fff"; c.fillRect(a - 6, base - alto, 12, alto);
  for (let k = 0; k < 9; k += 1) { const lado = (k - 4) * 9; c.beginPath(); c.arc(a + lado, base - alto + Math.abs(lado) * .5 + (edad * 300 + k * 13) % 26, 8, 0, 7); c.fill(); }
  c.restore();
}

/** Detrás de lo que se pisa; en coordenadas del mundo, menos el gato, que va con la pantalla. */
export function drawDetras(c: C, e: EstadoExtra, cam: Camara, t: number, quieto: boolean) {
  c.save();
  if (e.tipo === "caen") detrasCaen(c, e, cam, t);
  else if (e.tipo === "gato") detrasGato(c, e, cam, t, quieto);
  else if (e.tipo === "tobogan") detrasTobogan(c, e, cam);
  else if (e.tipo === "ballena") detrasBallena(c, e, cam, t, quieto);
  c.restore();
}
/** Delante del escenario. */
export function drawDelante(c: C, e: EstadoExtra, player: Player, cam: Camara, t: number, quieto: boolean) {
  c.save();
  if (e.tipo === "caen") delanteCaen(c, e, cam, t);
  else if (e.tipo === "gato") delanteGato(c, e, player, cam);
  else if (e.tipo === "ballena") delanteBallena(c, e, player, cam);
  void quieto;
  c.restore();
}
/** En medio: por encima del escenario y por debajo de Noa. */
export function drawEnMedio(c: C, e: EstadoExtra, cam: Camara, t: number) {
  c.save();
  if (e.tipo === "ratoneras") detrasRatoneras(c, e, cam, t);
  else if (e.tipo === "crias") detrasCrias(c, e, cam, t);
  c.restore();
}
/** Pegado a la pantalla. */
export function drawAvisos(c: C, e: EstadoExtra, player: Player, cam: Camara, t: number) {
  c.save();
  if (e.tipo === "crias") avisosCrias(c, e, player, cam, t);
  if (e.tipo === "ratoneras") {
    // En su placa, junto a la pausa: sueltas se confundían con las de la pantalla.
    const n = e.config.llaves.length, x = vista.derecha - 100 - n * 40;
    c.fillStyle = "#2b1c3ae6"; c.fillRect(x, 14, n * 40, 56);
    e.config.llaves.forEach((_, i) => llave(c, x + 20 + i * 40, 36, 1.1, e.llaves.has(i)));
  }
  if (e.tipo === "gato" && e.fase === "avisa") letras(c, "!", player.x + player.width / 2 - cam.x, player.y - 34 - cam.y, 34, "#ffd45f");
  c.restore();
}
