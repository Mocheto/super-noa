/** La miel que pega: la abeja se queda en la pared o en el techo; hacia la pared sube, al revés baja y con el salto se suelta. Nunca se cae sola. */
import type { ExtraDeIsla, TiraMiel } from "../../comun/types";
import type { Player } from "../gameState.ts";
import type { ReglasExtra, SucesoExtra } from "./extra.ts";

type Config = Extract<ExtraDeIsla, { tipo: "miel" }>;
export const SUBE_MIEL = 150;
const BAJA = 170, TECHO = 165;
export type EstadoMiel = { tipo: "miel"; config: Config; /** En qué tira está, o -1. */ pega: number; x: number; y: number; /** La que acaba de soltar, y cuánto tarda en volver a agarrar. */ deja: number; calma: number; /** Salta de una pared: un momento sin que manden las flechas. */ vuela: number; refugio: { x: number; y: number }; /** Cuánto ha trepado: mueve las patas. */ anda: number };

const centro = (player: Player) => ({ x: player.x + player.width / 2, y: player.y + player.height / 2 });
/** La toca: con el costado, o con la cabeza si es de techo. */
export function tocaMiel({ x, y, largo, cara }: TiraMiel, player: Player): boolean {
  const c = centro(player);
  if (cara === "techo") return Math.abs(player.y - y) < 4 && c.x > x && c.x < x + largo;
  return Math.abs((cara === "izquierda" ? player.x + player.width : player.x) - x) < 4 && c.y > y && c.y < y + largo;
}

export function crearMiel(config: Config, start: { x: number; y: number }): ReglasExtra<EstadoMiel> {
  const estado: EstadoMiel = { tipo: "miel", config, pega: -1, x: 0, y: 0, deja: -1, calma: 0, vuela: 0, refugio: { ...start }, anda: 0 };
  const soltar = (player: Player, calma: number) => { estado.deja = estado.pega; estado.calma = calma; estado.pega = -1; player.trepa = undefined; player.grounded = false; };
  return {
    estado,
    lanzada: () => estado.vuela > 0,
    avanza: ({ player, left, right, delta }) => {
      const sucesos: SucesoExtra[] = [];
      estado.calma = Math.max(0, estado.calma - delta); estado.vuela = Math.max(0, estado.vuela - delta);
      if (estado.pega < 0) {
        if (player.grounded) estado.refugio = { x: player.x, y: player.y };
        const i = config.tiras.findIndex((tira, n) => {
          if (n === estado.deja && estado.calma > 0 || !tocaMiel(tira, player)) return false;
          // De pie en el suelo solo se agarra si va hacia la pared.
          return !player.grounded || tira.cara === "izquierda" && right || tira.cara === "derecha" && left;
        });
        if (i < 0) return sucesos;
        estado.pega = i; estado.x = player.x; estado.y = player.y; estado.vuela = 0;
        sucesos.push({ suena: "yarn" });
      } else if (player.jumpsUsed > 0) {
        // Ha saltado (contra el techo el impulso ya se ha perdido): de la pared sale hacia el otro lado; del techo, se deja caer.
        const { cara } = config.tiras[estado.pega], lado = cara === "izquierda" ? -1 : 1;
        player.x = estado.x; player.y = estado.y; player.jumpsUsed = 1;
        if (cara === "techo") player.vy = 60;
        else { player.vx = lado * 330; player.vy = -560; player.facing = lado; player.springLaunch = true; estado.vuela = .3; }
        soltar(player, .35);
        return sucesos;
      }
      const tira = config.tiras[estado.pega], { cara } = tira, antes = { x: estado.x, y: estado.y };
      if (cara === "techo") {
        estado.x = Math.max(tira.x - player.width / 2, Math.min(tira.x + tira.largo - player.width / 2, estado.x + ((right ? 1 : 0) - (left ? 1 : 0)) * TECHO * delta));
        estado.y = tira.y;
        if (left !== right) player.facing = right ? 1 : -1;
      } else {
        const hacia = cara === "izquierda" ? right : left, aleja = cara === "izquierda" ? left : right, lado = cara === "izquierda" ? 1 : -1;
        estado.x = cara === "izquierda" ? tira.x - player.width : tira.x; player.facing = lado;
        if (hacia && !aleja) estado.y -= SUBE_MIEL * delta;
        else if (aleja && !hacia) estado.y += BAJA * delta;
        const techo = config.tiras.findIndex((otra) => otra.cara === "techo" && Math.abs(otra.y - tira.y) < 8 && estado.x + player.width >= otra.x && estado.x <= otra.x + otra.largo);
        if (tira.cima && estado.y + player.height <= tira.y + 2) {
          // Arriba del todo: un saltito y se queda encima del panal.
          player.x = estado.x + lado * 8; player.y = tira.y - player.height - 2; player.vx = lado * 210; player.vy = -240; player.jumpsUsed = 1; player.springLaunch = true;
          estado.vuela = .18; soltar(player, .5);
          sucesos.push({ suena: "jump" });
          return sucesos;
        }
        if (!tira.cima && estado.y <= tira.y) {
          estado.y = tira.y;
          if (techo >= 0) { estado.pega = techo; estado.y = config.tiras[techo].y; }
        }
        const fondo = tira.y + tira.largo - player.height;
        if (estado.y > fondo) { estado.y = fondo; if (aleja) { player.x = estado.x; player.y = estado.y; player.vy = 0; soltar(player, .25); return sucesos; } }
      }
      estado.anda += Math.hypot(estado.x - antes.x, estado.y - antes.y);
      Object.assign(player, { x: estado.x, y: estado.y, vx: 0, vy: 0, grounded: true, jumpsUsed: 0, springLaunch: false, trepa: { cara: config.tiras[estado.pega].cara, anda: estado.anda, quieta: estado.x === antes.x && estado.y === antes.y } });
      return sucesos;
    },
    reaparece: (player) => { estado.pega = -1; estado.vuela = 0; player.trepa = undefined; player.x = estado.refugio.x; player.y = estado.refugio.y; },
  };
}
