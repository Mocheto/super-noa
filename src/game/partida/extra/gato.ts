/** El gato dormilón: duerme, avisa y mira. Con algo encima no ve a la ratoncita; si la ve, la pata la devuelve al último escondite, sin quitar corazones. */
import type { ExtraDeIsla, Platform, Rect } from "../../comun/types";
import type { ReglasExtra, SucesoExtra } from "./extra.ts";

type Config = Extract<ExtraDeIsla, { tipo: "gato" }>;
export const DUERME = 3.6, AVISA = 1.9, MIRA = 2.3;
/** Lo que tarda en darse cuenta, y lo que dura la pata. */
const DUDA = .35, PATA = .9;
export type EstadoGato = { tipo: "gato"; config: Config; fase: "duerme" | "avisa" | "mira" | "pata"; pasa: number; vista: number; escondida: boolean; refugio: { x: number; y: number }; /** De dónde la coge. */ coge: { x: number; y: number }; sonados: number[] };

/** Tiene un techo justo encima: una mesita, una repisa o el túnel que se ha roído. */
export const aCubierto = (noa: Rect, solidos: readonly Platform[]) => {
  const cx = noa.x + noa.width / 2;
  return solidos.some((p) => p.kind !== "castle-ledge" && cx > p.x && cx < p.x + p.width && p.y + p.height <= noa.y + 3 && p.y + p.height > noa.y - 42);
};

export function crearGato(config: Config, start: { x: number; y: number }): ReglasExtra<EstadoGato> {
  const estado: EstadoGato = { tipo: "gato", config, fase: "duerme", pasa: 0, vista: 0, escondida: false, refugio: { ...start }, coge: { ...start }, sonados: config.cascabeles.map(() => 9) };
  const pasar = (fase: EstadoGato["fase"]) => { estado.fase = fase; estado.pasa = 0; estado.vista = 0; };
  return {
    estado,
    avanza: ({ player, solidos, delta }) => {
      const sucesos: SucesoExtra[] = [], cx = player.x + player.width / 2, pies = player.y + player.height;
      estado.pasa += delta;
      estado.sonados = estado.sonados.map((s) => s + delta);
      estado.escondida = aCubierto(player, solidos);
      if (estado.escondida && player.grounded) estado.refugio = { x: player.x, y: player.y };
      const fuera = cx > config.desde && cx < config.hasta;
      if (estado.fase === "duerme") {
        const suena = config.cascabeles.findIndex((c, i) => estado.sonados[i] > 1.5 && Math.abs(c.x - cx) < 26 && pies > c.y - 22 && pies < c.y + 6);
        if (suena >= 0) { estado.sonados[suena] = 0; sucesos.push({ suena: "countdown", x: config.cascabeles[suena].x, y: config.cascabeles[suena].y - 20 }); pasar("avisa"); }
        // Fuera de su tramo no se despierta.
        else if (!fuera) estado.pasa = Math.min(estado.pasa, DUERME - 1.5);
        else if (estado.pasa >= DUERME) { pasar("avisa"); sucesos.push({ suena: "snort" }); }
      } else if (estado.fase === "avisa") {
        if (estado.pasa >= AVISA) { pasar("mira"); sucesos.push({ suena: "cat" }); }
      } else if (estado.fase === "mira") {
        estado.vista = fuera && !estado.escondida ? estado.vista + delta : 0;
        if (estado.vista > DUDA) { estado.coge = { x: player.x, y: player.y }; pasar("pata"); sucesos.push({ suena: "yarn" }); }
        else if (estado.pasa >= MIRA) pasar("duerme");
      } else {
        // La pata la levanta y la deja con cuidado donde se escondió la última vez.
        const k = Math.min(1, estado.pasa / PATA), suave = k * k * (3 - 2 * k), { coge, refugio } = estado;
        player.x = coge.x + (refugio.x - coge.x) * suave;
        player.y = coge.y + (refugio.y - coge.y) * suave - Math.sin(suave * Math.PI) * 120;
        player.vx = 0; player.vy = 0; player.grounded = false; player.invincible = Math.max(player.invincible, .6);
        if (k === 1) { player.y = refugio.y; pasar("duerme"); sucesos.push({ suena: "checkpoint" }); }
      }
      return sucesos;
    },
    reaparece: () => pasar("duerme"),
  };
}
