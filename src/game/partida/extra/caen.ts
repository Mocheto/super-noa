/** Los quesos que caen: sin nada debajo, bajan hasta apoyarse. Los colgados esperan a que se roa su cuerda. Nunca aplastan a Noa, y la campana lo deja todo como estaba. */
import type { ExtraDeIsla, Platform, Rect } from "../../comun/types";
import { rectanglesOverlap } from "../gameplay.ts";
import type { EstadoRoer } from "../roer.ts";
import { esErizo } from "../roer.ts";
import type { ReglasExtra, SucesoExtra } from "./extra.ts";

type Config = Extract<ExtraDeIsla, { tipo: "caen" }>;
/** Lo que tiembla antes de caer, y lo más deprisa que cae. */
const TIEMBLA = .22, TOPE = 560, PESO = 1500;
export type EstadoCaen = {
  tipo: "caen"; config: Config; quesos: Rect[]; /** Los que aún cuelgan. */ cuelgan: Set<number>; /** Cuánto tiembla y a qué velocidad cae cada uno. */ cae: { tiembla: number; vy: number }[];
  /** Erizos que se han parado a comer. */ contentos: { x: number; y: number; width: number; height: number; desde: number }[];
  /** Segundos desde que sonó cada campana. */ suena: number[];
};

export function crearCaen(config: Config, quesos: Rect[], roer: EstadoRoer, muebles: readonly Platform[]): ReglasExtra<EstadoCaen> {
  const inicio = quesos.map((q) => ({ ...q }));
  const todos = () => new Set(config.cuerdas.flatMap(({ sujeta }) => sujeta));
  const estado: EstadoCaen = { tipo: "caen", config, quesos, cuelgan: todos(), cae: quesos.map(() => ({ tiembla: 0, vy: 0 })), contentos: [], suena: config.campanas.map(() => 9) };
  const apoyos = muebles.filter(({ kind }) => kind !== "spring");
  const esCuerda = new Set(config.cuerdas.map(({ nudo }) => nudo));
  const rehacer = (desde: number, hasta: number, noa: Rect) => {
    let algo = false;
    inicio.forEach((q, i) => {
      if (q.x < desde || q.x >= hasta || rectanglesOverlap(noa, q)) return;
      if (roer.comidos.delete(i) || quesos[i].y !== q.y) algo = true;
      quesos[i].y = q.y; estado.cae[i] = { tiembla: 0, vy: 0 };
    });
    if (algo) for (const { nudo, sujeta } of config.cuerdas) if (inicio[nudo].x >= desde && inicio[nudo].x < hasta) sujeta.forEach((i) => estado.cuelgan.add(i));
    return algo;
  };
  const tramo = (n: number): [number, number] => [config.campanas[n].x, config.campanas[n + 1]?.x ?? Infinity];
  return {
    estado,
    avanza: ({ player, enemies, delta }) => {
      const sucesos: SucesoExtra[] = [];
      estado.suena = estado.suena.map((s) => s + delta);
      for (const { nudo, sujeta } of config.cuerdas) if (roer.comidos.has(nudo)) for (const i of sujeta) estado.cuelgan.delete(i);
      // De abajo arriba: así una columna entera baja a la vez.
      const orden = quesos.map((_, i) => i).filter((i) => !roer.comidos.has(i)).sort((a, b) => quesos[b].y - quesos[a].y);
      for (const i of orden) {
        const q = quesos[i], cae = estado.cae[i];
        if (estado.cuelgan.has(i) || esCuerda.has(i)) continue;
        const pie = q.y + 48, suelto = (r: Rect) => r.x < q.x + 47 && r.x + r.width > q.x + 1 && r.y >= pie - 1;
        let hasta = Infinity;
        for (const r of apoyos) if (suelto(r)) hasta = Math.min(hasta, r.y);
        for (const j of orden) if (j !== i && suelto(quesos[j])) hasta = Math.min(hasta, quesos[j].y);
        if (suelto(player)) hasta = Math.min(hasta, player.y - 1);
        if (hasta - pie < 1) {
          if (cae.vy > 200 && !sucesos.length) sucesos.push({ suena: "block" });
          if (Number.isFinite(hasta)) q.y = Math.min(q.y, hasta - 48);
          cae.vy = 0; cae.tiembla = 0;
          continue;
        }
        cae.tiembla += delta;
        if (cae.tiembla < TIEMBLA) continue;
        cae.vy = Math.min(TOPE, cae.vy + PESO * delta);
        const baja = Math.min(hasta, pie + cae.vy * delta) - 48;
        if (!rectanglesOverlap(player, { ...q, y: baja })) q.y = baja;
      }
      // Un erizo que se topa con un queso de los que colgaban se para a comérselo y ya no pincha.
      for (const erizo of enemies) {
        if (!erizo.active || !esErizo(erizo)) continue;
        const cerca = { x: erizo.x - 4, y: erizo.y, width: erizo.width + 8, height: erizo.height };
        if (!config.cuerdas.some(({ sujeta }) => sujeta.some((i) => !roer.comidos.has(i) && !estado.cuelgan.has(i) && rectanglesOverlap(cerca, quesos[i])))) continue;
        erizo.active = false;
        estado.contentos.push({ x: erizo.x, y: erizo.y, width: erizo.width, height: erizo.height, desde: 0 });
        sucesos.push({ suena: "snort", x: erizo.x + 60, y: erizo.y });
      }
      for (const contento of estado.contentos) contento.desde += delta;
      config.campanas.forEach((campana, n) => {
        if (Math.abs(player.x + player.width / 2 - campana.x) > 30 || Math.abs(player.y + player.height - campana.y) > 90 || estado.suena[n] < 1) return;
        if (rehacer(...tramo(n), player)) { estado.suena[n] = 0; sucesos.push({ suena: "checkpoint", x: campana.x, y: campana.y - 70 }); }
      });
      return sucesos;
    },
    // Al perder un corazón, el rompecabezas en el que estaba vuelve a empezar.
    reaparece: (player) => {
      const n = config.campanas.findLastIndex(({ x }) => x <= player.x + 60);
      if (n >= 0) rehacer(...tramo(n), player);
    },
  };
}
