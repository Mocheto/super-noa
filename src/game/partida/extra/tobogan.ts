/** Los toboganes: al caer en uno se tumba y baja sola, cada vez más deprisa cuanto más cae; se puede saltar. Nunca se para: siempre se llega abajo. */
import type { ExtraDeIsla, Tobogan } from "../../comun/types";
import type { ReglasExtra, SucesoExtra } from "./extra.ts";

type Config = Extract<ExtraDeIsla, { tipo: "tobogan" }>;
export const MINIMA = 330, MAXIMA = 640;
export type EstadoTobogan = { tipo: "tobogan"; config: Config; /** En cuál va, o -1. */ va: number; x: number; v: number; /** Sale volando de una rampa o de un salto. */ vuela: boolean; rotos: number[]; /** Estela de nieve. */ nieve: { x: number; y: number; edad: number }[] };

const extremos = ({ puntos }: Tobogan) => [Math.min(puntos[0][0], puntos.at(-1)![0]), Math.max(puntos[0][0], puntos.at(-1)![0])];
/** La altura del tobogán en `x`: lomas suaves entre punto y punto y, si acaba en rampa, el último trozo sube cada vez más. */
export function alturaEn({ puntos, rampa }: Tobogan, x: number): number {
  const signo = Math.sign(puntos[1][0] - puntos[0][0]);
  let n = puntos.findIndex(([px], i) => i > 0 && (px - x) * signo >= 0);
  if (n < 0) n = puntos.length - 1;
  const [x0, y0] = puntos[n - 1], [x1, y1] = puntos[n], k = Math.max(0, Math.min(1, (x - x0) / (x1 - x0)));
  return y0 + (y1 - y0) * (rampa && n === puntos.length - 1 ? k * k : k * k * (3 - 2 * k));
}

export function crearTobogan(config: Config): ReglasExtra<EstadoTobogan> {
  const estado: EstadoTobogan = { tipo: "tobogan", config, va: -1, x: 0, v: 0, vuela: false, rotos: config.munecos.map(() => -1), nieve: [] };
  return {
    estado,
    lanzada: () => estado.vuela,
    avanza: ({ player, antes, enElAgua, delta }) => {
      const sucesos: SucesoExtra[] = [], medio = player.width / 2;
      estado.rotos = estado.rotos.map((r) => r < 0 ? r : r + delta);
      for (const copo of estado.nieve) copo.edad += delta;
      estado.nieve = estado.nieve.filter(({ edad }) => edad < .5);
      if (estado.va >= 0 && player.vy < -200) {
        // Ha saltado: conserva la velocidad que llevaba.
        player.vx = Math.sign(config.toboganes[estado.va].puntos[1][0] - config.toboganes[estado.va].puntos[0][0]) * estado.v;
        estado.va = -1; estado.vuela = true;
      }
      if (estado.va < 0) {
        player.tumbada = false; player.giro = 0;
        if (player.grounded || enElAgua) estado.vuela = false;
        const cx = player.x + medio, pies = player.y + player.height;
        if (player.vy >= 0 && !enElAgua) estado.va = config.toboganes.findIndex((t) => {
          const [a, b] = extremos(t), previo = Math.max(a, Math.min(b, antes.x + medio));
          return cx > a && cx < b && antes.pies <= alturaEn(t, previo) + 14 && pies >= alturaEn(t, cx) - 2;
        });
        if (estado.va < 0) return sucesos;
        const signo = Math.sign(config.toboganes[estado.va].puntos[1][0] - config.toboganes[estado.va].puntos[0][0]);
        estado.x = cx; estado.v = Math.max(MINIMA, Math.min(MAXIMA, player.vx * signo)); estado.vuela = false;
        sucesos.push({ suena: "yarn" });
      }
      const t = config.toboganes[estado.va], signo = Math.sign(t.puntos[1][0] - t.puntos[0][0]), [a, b] = extremos(t);
      const cuesta = (alturaEn(t, estado.x + signo * 4) - alturaEn(t, estado.x - signo * 4)) / 8, angulo = Math.atan(cuesta);
      estado.v = Math.max(MINIMA, Math.min(MAXIMA, estado.v + (Math.sin(angulo) * 1100 - 40) * delta));
      estado.x += signo * estado.v * Math.cos(angulo) * delta;
      player.facing = signo as 1 | -1; player.tumbada = true; player.giro = angulo;
      estado.nieve.push({ x: estado.x - signo * 26, y: alturaEn(t, estado.x - signo * 20), edad: 0 });
      if (estado.x <= a || estado.x >= b) {
        // Al acabar en rampa sale disparada; si no, sigue por el llano.
        const fin = t.puntos.at(-1)![1];
        player.x = estado.x - medio; player.y = fin - player.height - (t.rampa ? 2 : 0);
        player.vx = signo * (t.rampa ? 560 : estado.v); player.vy = t.rampa ? -t.rampa : 0; player.jumpsUsed = 1; player.springLaunch = true; player.grounded = false;
        estado.va = -1; estado.vuela = true;
        if (t.rampa) sucesos.push({ suena: "jump", x: estado.x, y: fin });
      } else {
        player.x = estado.x - medio; player.y = alturaEn(t, estado.x) - player.height;
        player.vx = signo * estado.v; player.vy = 0; player.grounded = true; player.jumpsUsed = 0; player.springLaunch = false;
      }
      config.munecos.forEach((muneco, i) => {
        if (estado.rotos[i] >= 0 || Math.abs(player.x + medio - muneco.x) > 34 || Math.abs(player.y + player.height - muneco.y) > 60) return;
        estado.rotos[i] = 0;
        sucesos.push({ suena: "stomp", x: muneco.x, y: muneco.y - 30 });
      });
      return sucesos;
    },
    reaparece: () => { estado.va = -1; estado.vuela = false; },
  };
}
