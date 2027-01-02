/** Los pingüinitos perdidos: al tocar a uno, sigue a Noa en fila por donde ella ha pasado; en el nido se quedan. Con todos en casa sale la bandera. */
import type { ExtraDeIsla } from "../../comun/types";
import type { ReglasExtra, SucesoExtra } from "./extra.ts";

type Config = Extract<ExtraDeIsla, { tipo: "crias" }>;
/** Pasos del rastro entre una cría y la siguiente. */
const HUECO = 13;
export type Cria = { x: number; y: number; fase: "perdida" | "sigue" | "casa"; mira: 1 | -1 };
export type EstadoCrias = { tipo: "crias"; config: Config; crias: Cria[]; /** En qué orden la siguen. */ fila: number[]; rastro: { x: number; y: number }[]; /** Dónde empieza el agua: por debajo, nadan. */ agua?: number };

export function crearCrias(config: Config, agua?: number): ReglasExtra<EstadoCrias> {
  const estado: EstadoCrias = { tipo: "crias", config, crias: config.crias.map((cria) => ({ ...cria, fase: "perdida", mira: 1 })), fila: [], rastro: [], agua };
  const { nido } = config;
  return {
    estado,
    avanza: ({ player, delta }) => {
      const sucesos: SucesoExtra[] = [], cx = player.x + player.width / 2, pies = player.y + player.height, ultimo = estado.rastro[0];
      // Solo apunta al moverse: si Noa se para, la fila también.
      if (!ultimo || Math.hypot(ultimo.x - cx, ultimo.y - pies) > 3) { estado.rastro.unshift({ x: cx, y: pies }); estado.rastro.length = Math.min(estado.rastro.length, HUECO * (config.crias.length + 1)); }
      estado.crias.forEach((cria, i) => {
        if (cria.fase !== "perdida" || Math.hypot(cria.x - cx, cria.y - 14 - (pies - 28)) > 50) return;
        cria.fase = "sigue"; estado.fila.push(i);
        sucesos.push({ suena: "cat", x: cria.x, y: cria.y - 20 });
      });
      estado.fila.forEach((i, puesto) => {
        const cria = estado.crias[i], meta = estado.rastro[Math.min(estado.rastro.length - 1, (puesto + 1) * HUECO)], k = Math.min(1, delta * 12);
        if (Math.abs(meta.x - cria.x) > 2) cria.mira = meta.x > cria.x ? 1 : -1;
        cria.x += (meta.x - cria.x) * k; cria.y += (meta.y - cria.y) * k;
      });
      if (estado.fila.length && player.grounded && Math.abs(cx - nido.x) < 80 && Math.abs(pies - nido.y) < 20) {
        for (const i of estado.fila) { const cria = estado.crias[i]; cria.fase = "casa"; cria.x = nido.x - 62 + i * 25; cria.y = nido.y - (i % 2) * 8; cria.mira = i < 3 ? 1 : -1; }
        estado.fila = [];
        sucesos.push({ suena: estado.crias.every(({ fase }) => fase === "casa") ? "goal" : "checkpoint", x: nido.x, y: nido.y - 40 });
      }
      return sucesos;
    },
    sinMeta: () => estado.crias.some(({ fase }) => fase !== "casa"),
    reaparece: () => { estado.rastro = []; },
  };
}
/** Hacia dónde ir: con toda la fila o con cuatro detrás, al nido; si no, a la cría perdida más cercana. */
export function pistaCrias({ crias, fila, config }: EstadoCrias, x: number): { x: number; y: number; nido: boolean } | null {
  const perdidas = crias.filter(({ fase }) => fase === "perdida").sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x));
  if (fila.length && (!perdidas.length || fila.length >= 3)) return { ...config.nido, nido: true };
  return perdidas[0] ? { x: perdidas[0].x, y: perdidas[0].y, nido: false } : null;
}
