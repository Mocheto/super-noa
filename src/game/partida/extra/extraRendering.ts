/** Dibujo de lo que estrenan las pantallas de detrás de los guardianes. Láminas y recortes, en `extraArte.ts`; por código, la cuerda larga, el hielo del tobogán, los símbolos de las ratoneras y las pupilas del gato. */
import { VIEW_HEIGHT, VIEW_WIDTH } from "../constants";
import { drawErizo } from "../despensaRendering";
import "../../../textos/zonas/islas";
import { textoLienzo } from "../../../textos";
import type { Player } from "../gameState";
import { vista } from "../vista";
import { ASOMA, type EstadoBallena } from "./ballena";
import type { EstadoCaen } from "./caen";
import { pistaCrias, type EstadoCrias } from "./crias";
import type { EstadoExtra } from "./extra";
import { AVISA, type EstadoGato } from "./gato";
import { ARTE_BALLENA, ARTE_GATO, BALLENA, GATO, pintar, PUERTAS } from "./extraArte";
import { pintarJardin } from "../jardinRendering";
import type { EstadoMiel } from "./miel";
import { pistaNoche, type EstadoNoche } from "./noche";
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
  c.save(); c.translate(x, y - 8); c.rotate(gira); c.scale(s, s); pintar(c, ARTE_GATO, GATO.cascabel, -22, -2, 44); c.restore();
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
    pintar(c, ARTE_GATO, GATO.nudo, x - 7, q.y + 1, 62);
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
  // Echado en el suelo, con la cabeza delante de las patas.
  pintar(c, ARTE_GATO, GATO.cuerpo, cx - 190, 462 - 332 - (fase === "duerme" ? respira * .5 : 0), 496, 332 + (fase === "duerme" ? respira * .5 : 0));
  const cara = mira ? "mira" : fase === "avisa" ? "avisa" : "duerme", alto = GATO[cara][3] * 1.6;
  pintar(c, ARTE_GATO, GATO[cara], cx - 202, y + 142 - alto, 403);
  if (mira) for (const ojo of [78, 173]) {
    // Las pupilas buscan a la ratoncita.
    const ox = cx - 202 + ojo * 1.6 + (quieto ? 0 : Math.sin(t * 2.4) * 16), oy = y + 142 - alto + 119 * 1.6;
    c.fillStyle = TINTA; c.beginPath(); c.ellipse(ox, oy, 11, 25, 0, 0, 7); c.fill(); c.fillStyle = "#fff"; c.fillRect(ox - 6, oy - 15, 6, 8);
  }
  if (fase === "duerme") for (let k = 0; k < 3; k += 1) { const p = quieto ? k / 3 : (t * .35 + k / 3) % 1; c.globalAlpha = 1 - p; letras(c, textoLienzo("islas.ronca.rotulo"), cx + 130 + p * 90 + Math.sin(p * 9) * 10, y - 70 - p * 110, 20 + p * 20, "#bfe4ff"); }
  c.globalAlpha = 1;
  e.config.cascabeles.forEach((cascabel, i) => { const x = cascabel.x - cam.x; if (!fuera(x)) campana(c, x, cascabel.y - 30, e.sonados[i] < 1 ? Math.sin(t * 40) * .5 : 0, .8); });
}
function delanteGato(c: C, e: EstadoGato, player: Player, cam: Camara) {
  if (e.fase !== "pata") return;
  const x = player.x + player.width / 2 - cam.x, y = player.y;
  // La pata baja desde arriba: el brazo se alarga con su propio pelo.
  const [sx, sy, sw] = GATO.pata, ancho = 110, s = ancho / sw, zarpa = y + 22 - 221 * s;
  for (let alto = zarpa, vuelta = -1; alto > -20; alto -= 110 * s, vuelta = -vuelta) {
    // Del derecho y del revés, para que las rayas casen.
    c.save(); c.translate(x, alto - 55 * s); c.scale(1, vuelta); pintar(c, ARTE_GATO, [sx, sy, sw, 110], -ancho / 2, -55 * s, ancho); c.restore();
  }
  pintar(c, ARTE_GATO, GATO.pata, x - ancho / 2, zarpa, ancho);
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
  c.save(); if (!tengo) c.globalAlpha = .35; pintar(c, ARTE_GATO, GATO.llave, x - 12 * s, y - 19 * s, 24 * s); c.restore();
}
function detrasRatoneras(c: C, e: EstadoRatoneras, cam: Camara, t: number) {
  const { puertas, llaves } = e.config;
  puertas.forEach((puerta, n) => {
    const x = puerta.x - cam.x; if (fuera(x)) return;
    pintar(c, ARTE_GATO, PUERTAS[puerta.par % 8], x - 36, puerta.y - 81, 72);
    marca(c, puerta.par, x, puerta.y - 104 + Math.sin(t * 2 + n) * 2, 17);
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
    if (roto < 0) { pintar(c, ARTE_BALLENA, BALLENA.muneco, a - 37, y - 76, 74); return; }
    for (let k = 0; k < 9; k += 1) { const g = k * .7; c.globalAlpha = 1 - roto / .7; elipse(c, a + Math.cos(g) * roto * 190, y - 30 - Math.sin(g) * roto * 190 + roto * roto * 260, 9, 9, "#fff", 2); }
    c.globalAlpha = 1;
  });
}

// ——— Los pingüinitos ———
function pinguinito(c: C, x: number, y: number, mira: number, pose: "anda" | "triste" | "contento" | "nada" = "anda") {
  const e = .44, [, , ancho, alto] = BALLENA[pose];
  c.save(); c.translate(x, y); c.scale(mira, 1); pintar(c, ARTE_BALLENA, BALLENA[pose], -ancho * e / 2, 2 - alto * e - (pose === "nada" ? 8 : 0), ancho * e); c.restore();
}
function detrasCrias(c: C, e: EstadoCrias, cam: Camara, t: number) {
  const { nido } = e.config, x = nido.x - cam.x, casa = e.crias.filter(({ fase }) => fase === "casa").length;
  if (!fuera(x)) {
    pintar(c, ARTE_BALLENA, BALLENA.nido, x - 104, nido.y - 92, 208, 112);
    letras(c, `${casa}/${e.crias.length}`, x, nido.y - 122, 26, casa === e.crias.length ? "#8ff08a" : "#fff3dc");
  }
  e.crias.forEach((cria, i) => {
    const a = cria.x - cam.x; if (fuera(a)) return;
    const bota = Math.abs(Math.sin(t * (cria.fase === "casa" ? 6 : 3) + i)) * (cria.fase === "sigue" ? 2 : 6);
    if (cria.fase === "perdida") { c.globalAlpha = .28 + Math.sin(t * 3) * .1; elipse(c, a, cria.y - 18, 36, 36, "#fff6c8", .1); c.globalAlpha = 1; letras(c, textoLienzo("islas.cria.rotulo"), a, cria.y - 62 - bota, 13); }
    pinguinito(c, a, cria.y - bota, cria.mira, cria.fase === "perdida" ? "triste" : cria.fase === "casa" ? "contento" : e.agua !== undefined && cria.y > e.agua + 20 ? "nada" : "anda");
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
  if (pista.nido) letras(c, textoLienzo("islas.casa.rotulo"), 0, 1, 11); else pinguinito(c, 0, 22, 1);
  c.restore();
}

// ——— La ballena ———
function detrasBallena(c: C, e: EstadoBallena, cam: Camara, t: number, quieto: boolean) {
  const x = e.x - cam.x, y = e.agua - ASOMA + e.hundida * 190 + (quieto || e.encima ? 0 : Math.sin(t * 2) * 2);
  if (fuera(x, 320)) return;
  c.save(); c.globalAlpha = 1 - e.hundida * .6; c.translate(x, y); c.scale(e.mira, 1);
  // La cola va detrás y se mueve desde donde se une al cuerpo.
  c.save(); c.translate(-118, 72); c.rotate(quieto ? 0 : Math.sin(t * (3 + Math.abs(e.vx) / 50)) * .09); pintar(c, ARTE_BALLENA, BALLENA.cola, -174, -92, 174); c.restore();
  pintar(c, ARTE_BALLENA, BALLENA.cuerpo, -152, -3, 272);
  c.restore();
  if (e.encima && !quieto && Math.sin(t * 4) > 0) for (const lado of [-1, 1]) { c.fillStyle = "#eafcff"; c.beginPath(); c.arc(x + lado * 9, y - 8 - (t * 40) % 16, 4, 0, 7); c.fill(); }
}
function delanteBallena(c: C, e: EstadoBallena, player: Player, cam: Camara) {
  const { edad, x } = e.chorro; if (edad > .8) return;
  const a = x - cam.x, base = e.agua - ASOMA, alto = Math.max(0, Math.min(base - player.y - player.height, 400)) * (1 - Math.max(0, edad - .4) / .4);
  c.save(); c.globalAlpha = edad > .4 ? 1 - (edad - .4) / .4 : 1;
  // La columna se estira; la copa va siempre entera, a los pies de Noa.
  const [sx, sy, sw] = BALLENA.chorro;
  pintar(c, ARTE_BALLENA, [sx + 82, sy + 160, 42, 50], a - 17, base - alto + 60, 34, Math.max(0, alto - 56));
  pintar(c, ARTE_BALLENA, [sx, sy, sw, 162], a - 84, base - alto - 66 + (edad * 300 % 8), 168);
  c.restore();
}

// ——— La miel que pega (PROVISIONAL, por código) ———
function miel(c: C, e: EstadoMiel, cam: Camara, t: number, quieto: boolean) {
  const MARRON = "#7a4312";
  e.config.tiras.forEach((tira, n) => {
    const techo = tira.cara === "techo", x = tira.x - cam.x;
    if (x > VIEW_WIDTH + 60 || x + (techo ? tira.largo : 0) < -60) return;
    // Se dibuja de arriba abajo por la pared, o de izquierda a derecha por el techo; el grueso va hacia el panal y unas gotas cuelgan hacia fuera.
    c.save(); c.translate(x, tira.y); if (techo) c.transform(0, 1, 1, 0, 0, 0); else if (tira.cara === "izquierda") c.scale(-1, 1);
    const onda = (a: number) => 7 + Math.sin(a / 17 + n) * 3 + Math.sin(a / 41 + (quieto ? 0 : t * 1.4)) * 2;
    forma(c, "#ffb52e", () => { c.moveTo(-24, 0); for (let a = 0; a <= tira.largo; a += 8) c.lineTo(onda(a), a); c.lineTo(onda(tira.largo), tira.largo); c.lineTo(-24, tira.largo); for (let a = tira.largo; a >= 0; a -= 20) c.lineTo(-24 - Math.sin(a / 13) * 4, a); c.closePath(); }, 4, MARRON);
    c.fillStyle = "#ffe08a"; for (let a = 14; a < tira.largo - 20; a += 46) { c.beginPath(); c.roundRect(-9, a, 6, 24, 3); c.fill(); }
    c.fillStyle = "#e08a12"; for (let a = 36; a < tira.largo - 10; a += 46) { c.beginPath(); c.arc(-17, a, 4, 0, 7); c.fill(); }
    c.restore();
    if (techo) for (let a = 40; a < tira.largo - 20; a += 120) { const p = quieto ? .3 : (t * .3 + a * .013) % 1; c.globalAlpha = 1 - p; elipse(c, x + a, tira.y + 16 + p * p * 150, 5, 8, "#ffb52e", 3); c.globalAlpha = 1; }
  });
}
/** Estando pegada, hacia dónde puede ir. */
function avisosMiel(c: C, e: EstadoMiel, player: Player, cam: Camara, t: number) {
  if (e.pega < 0) return;
  const { cara } = e.config.tiras[e.pega], x = player.x + player.width / 2 - cam.x, y = player.y + player.height / 2 - cam.y, late = Math.sin(t * 5) * 3;
  const punta = (a: number, b: number, giro: number) => { c.save(); c.translate(a, b); c.rotate(giro); forma(c, "#fff3dc", () => { c.moveTo(13, 0); c.lineTo(-7, -11); c.lineTo(-7, 11); c.closePath(); }, 3); c.restore(); };
  if (cara === "techo") { punta(x - 56 - late, y, Math.PI); punta(x + 56 + late, y, 0); }
  else { const lado = cara === "izquierda" ? -1 : 1; punta(x, y - 58 - late, -Math.PI / 2); punta(x + lado * (76 + late), y, lado < 0 ? Math.PI : 0); }
}

// ——— El jardín de noche (PROVISIONAL, por código) ———
function luciernaga(c: C, x: number, y: number, t: number, s = 1) {
  const g = c.createRadialGradient(x, y, 2, x, y, 34 * s); g.addColorStop(0, "rgba(255,246,150,.95)"); g.addColorStop(1, "rgba(255,230,90,0)"); c.fillStyle = g; c.beginPath(); c.arc(x, y, 34 * s, 0, 7); c.fill();
  const ala = Math.abs(Math.sin(t * 22)) * 6;
  c.globalAlpha = .85; for (const lado of [-1, 1]) { c.fillStyle = "#e8f6ff"; c.beginPath(); c.ellipse(x + lado * 7 * s, y - 9 * s, 6 * s, (4 + ala * .5) * s, lado * .6, 0, 7); c.fill(); } c.globalAlpha = 1;
  elipse(c, x, y + 4 * s, 9 * s, 11 * s, "#fff27a", 3); elipse(c, x, y - 7 * s, 7.500 * s, 6.500 * s, "#6a4a7c", 3);
  c.fillStyle = "#fff"; c.fillRect(x - 4 * s, y - 9 * s, 3 * s, 3 * s); c.fillRect(x + 2 * s, y - 9 * s, 3 * s, 3 * s);
}
function enMedioNoche(c: C, e: EstadoNoche, cam: Camara, t: number) {
  e.config.flores.forEach((flor, i) => {
    const pasa = e.encendidas[i], x = flor.x - cam.x, abre = pasa < 0 ? 0 : Math.min(1, pasa / .6);
    flor.escalones.forEach((escalon, k) => {
      const a = escalon.x - cam.x, sale = pasa < 0 ? 0 : Math.max(0, Math.min(1, (pasa - k * .12) / .35));
      if (fuera(a + escalon.width / 2, 200)) return;
      if (sale <= 0) { c.globalAlpha = .55; c.strokeStyle = "#9fb4ff"; c.lineWidth = 3; c.setLineDash([8, 8]); c.beginPath(); c.roundRect(a + 3, escalon.y + 2, escalon.width - 6, 18, 9); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; return; }
      c.save(); c.beginPath(); c.rect(a, escalon.y - 10, escalon.width * sale, 80); c.clip();
      for (let b = 0; b < escalon.width; b += 75) pintarJardin(c, "puente", a + b, escalon.y - 3, 75.5, 46);
      c.restore();
    });
    if (fuera(x)) return;
    c.strokeStyle = TINTA; c.lineWidth = 12; c.beginPath(); c.moveTo(x, flor.y); c.quadraticCurveTo(x - 10, flor.y - 40, x, flor.y - 74); c.stroke(); c.strokeStyle = "#4f9a6c"; c.lineWidth = 6; c.stroke();
    for (let p = 0; p < 6; p += 1) { c.save(); c.translate(x, flor.y - 84); c.rotate(p * Math.PI / 3 + (abre ? t * .15 : 0)); elipse(c, 0, -17 - abre * 11, 11 + abre * 4, 17 + abre * 5, abre ? "#fff3b0" : "#8f86c9", 4); c.restore(); }
    elipse(c, x, flor.y - 84, 15, 15, abre ? "#ffd23d" : "#5d5596", 4);
    if (abre) return;
    // Los huecos: cuántas luciérnagas pide y cuántas lleva ya.
    const ancho = flor.pide * 26 + 14, y = flor.y - 156 + Math.sin(t * 2) * 2;
    forma(c, "#2b1c3ae6", () => c.roundRect(x - ancho / 2, y - 19, ancho, 38, 12), 3, "#fff3dc");
    for (let k = 0; k < flor.pide; k += 1) elipse(c, x + (k - (flor.pide - 1) / 2) * 26, y, 9, 9, k < e.lleva ? "#ffe34a" : "#584a74", 3);
  });
}
let sombra: HTMLCanvasElement | null = null;
/** La noche, a media resolución, con un hueco de luz en cada cosa que alumbra. Las luciérnagas van por encima, para que se vean de lejos. */
function delanteNoche(c: C, e: EstadoNoche, player: Player, cam: Camara, t: number, letreros: readonly { x: number; y: number }[], meta: { x: number; y: number }) {
  if (typeof document === "undefined") return;
  sombra ??= document.createElement("canvas");
  if (sombra.width !== VIEW_WIDTH / 2) { sombra.width = VIEW_WIDTH / 2; sombra.height = VIEW_HEIGHT / 2; }
  const s = sombra.getContext("2d");
  if (!s) return;
  s.setTransform(1, 0, 0, 1, 0, 0); s.globalCompositeOperation = "source-over"; s.clearRect(0, 0, sombra.width, sombra.height);
  s.fillStyle = "rgba(14,13,58,.84)"; s.fillRect(0, 0, sombra.width, sombra.height);
  s.setTransform(.5, 0, 0, .5, -cam.x / 2, -cam.y / 2); s.globalCompositeOperation = "destination-out";
  const luz = (x: number, y: number, r: number, fuerza = 1) => {
    if (x + r < cam.x || x - r > cam.x + VIEW_WIDTH || y + r < cam.y || y - r > cam.y + VIEW_HEIGHT) return;
    const g = s.createRadialGradient(x, y, r * .35, x, y, r); g.addColorStop(0, `rgba(0,0,0,${fuerza})`); g.addColorStop(1, "rgba(0,0,0,0)"); s.fillStyle = g; s.fillRect(x - r, y - r, r * 2, r * 2);
  };
  luz(player.x + player.width / 2, player.y + player.height / 2, e.radio);
  for (const { x, y, sigue } of e.luces) if (!sigue) luz(x, y, 110, .8);
  for (const { x, y } of letreros) luz(x, y + 20, 230);
  e.config.flores.forEach((flor, i) => {
    const abre = Math.min(1, Math.max(0, e.encendidas[i]) / .6);
    luz(flor.x, flor.y - 90, 130 + abre * 200, .75 + abre * .25);
    if (abre) for (const escalon of flor.escalones) luz(escalon.x + escalon.width / 2, escalon.y, 150, abre);
  });
  if (e.encendidas.every((desde) => desde >= 0)) luz(meta.x + 60, meta.y - 90, 260);
  c.drawImage(sombra, 0, cam.y, VIEW_WIDTH, VIEW_HEIGHT);
  for (const [i, { x, y, sigue }] of e.luces.entries()) { const a = x - cam.x; if (!fuera(a)) luciernaga(c, a, y + (sigue ? 0 : Math.sin(t * 2.5 + i) * 6), t + i, sigue ? .8 : 1.15); }
}
function avisosNoche(c: C, e: EstadoNoche, cam: Camara, t: number) {
  const pista = pistaNoche(e);
  if (!pista) return;
  const x = pista.x - cam.x, y = pista.y - cam.y, { izquierda, derecha } = vista;
  if (x > izquierda + 20 && x < derecha - 20 && y > 20 && y < VIEW_HEIGHT - 20) return;
  const a = Math.max(izquierda + 52, Math.min(derecha - 52, x)), b = Math.max(150, Math.min(VIEW_HEIGHT - 150, y)), giro = Math.atan2(y - b, x - a), late = 1 + Math.sin(t * 5) * .06;
  c.save(); c.translate(a, b); c.scale(late, late);
  c.save(); c.rotate(giro); forma(c, "#ffd45f", () => { c.moveTo(48, 0); c.lineTo(28, -15); c.lineTo(28, 15); c.closePath(); }); c.restore();
  elipse(c, 0, 0, 31, 31, "#3b3277", 4);
  if (pista.flor) { for (let p = 0; p < 6; p += 1) { const g = p * Math.PI / 3; elipse(c, Math.cos(g) * 13, Math.sin(g) * 13, 7, 7, "#fff3b0", 3); } elipse(c, 0, 0, 8, 8, "#ffd23d", 3); } else luciernaga(c, 0, 0, t, .9);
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
export function drawDelante(c: C, e: EstadoExtra, player: Player, cam: Camara, t: number, quieto: boolean, letreros: readonly { x: number; y: number }[], meta: { x: number; y: number }) {
  c.save();
  if (e.tipo === "caen") delanteCaen(c, e, cam, t);
  else if (e.tipo === "gato") delanteGato(c, e, player, cam);
  else if (e.tipo === "ballena") delanteBallena(c, e, player, cam);
  else if (e.tipo === "noche") delanteNoche(c, e, player, cam, t, letreros, meta);
  void quieto;
  c.restore();
}
/** En medio: por encima del escenario y por debajo de Noa. */
export function drawEnMedio(c: C, e: EstadoExtra, cam: Camara, t: number, quieto: boolean) {
  c.save();
  if (e.tipo === "ratoneras") detrasRatoneras(c, e, cam, t);
  else if (e.tipo === "crias") detrasCrias(c, e, cam, t);
  else if (e.tipo === "miel") miel(c, e, cam, t, quieto);
  else if (e.tipo === "noche") enMedioNoche(c, e, cam, t);
  c.restore();
}
/** Pegado a la pantalla. */
export function drawAvisos(c: C, e: EstadoExtra, player: Player, cam: Camara, t: number) {
  c.save();
  if (e.tipo === "crias") avisosCrias(c, e, player, cam, t);
  if (e.tipo === "miel") avisosMiel(c, e, player, cam, t);
  if (e.tipo === "noche") avisosNoche(c, e, cam, t);
  if (e.tipo === "ratoneras") {
    // En su placa, junto a la pausa: sueltas se confundían con las de la pantalla.
    const n = e.config.llaves.length, x = vista.derecha - 100 - n * 40;
    c.fillStyle = "#2b1c3ae6"; c.fillRect(x, 14, n * 40, 56);
    e.config.llaves.forEach((_, i) => llave(c, x + 20 + i * 40, 36, 1.1, e.llaves.has(i)));
  }
  if (e.tipo === "gato" && e.fase === "avisa") letras(c, "!", player.x + player.width / 2 - cam.x, player.y - 34 - cam.y, 34, "#ffd45f");
  c.restore();
}
