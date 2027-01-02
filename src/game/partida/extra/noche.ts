/** El jardín de noche: las luciérnagas que toca la siguen y alumbran más; con las que pide, una flor de luz se enciende para siempre y salen sus escalones. Con todas las flores encendidas sale la bandera. */
import type { ExtraDeIsla, Platform } from "../../comun/types";
import type { ReglasExtra, SucesoExtra } from "./extra.ts";

type Config = Extract<ExtraDeIsla, { tipo: "noche" }>;
export type EstadoNoche = { tipo: "noche"; config: Config; luces: { x: number; y: number; sigue: boolean }[]; /** Cuántas lleva. */ lleva: number; /** Segundos desde que se encendió cada flor, o -1. */ encendidas: number[]; /** Hasta dónde se ve. */ radio: number; refugio: { x: number; y: number }; pasa: number };
/** Lo que se ve con `n` luciérnagas. */
export const radioCon = (n: number) => 170 + n * 32;

export function crearNoche(config: Config, start: { x: number; y: number }): ReglasExtra<EstadoNoche> {
  const estado: EstadoNoche = { tipo: "noche", config, luces: config.luciernagas.map((luz) => ({ ...luz, sigue: false })), lleva: 0, encendidas: config.flores.map(() => -1), radio: radioCon(0), refugio: { ...start }, pasa: 0 };
  return {
    estado,
    solidos: () => config.flores.flatMap(({ escalones }, i): Platform[] => estado.encendidas[i] < 0 ? [] : escalones.map((escalon) => ({ ...escalon, kind: "garden-ledge" }))),
    avanza: ({ player, delta }) => {
      const sucesos: SucesoExtra[] = [], cx = player.x + player.width / 2, cy = player.y + player.height / 2;
      estado.pasa += delta;
      estado.encendidas = estado.encendidas.map((desde) => desde < 0 ? desde : desde + delta);
      estado.radio += (radioCon(estado.lleva) - estado.radio) * Math.min(1, delta * 3);
      if (player.grounded) estado.refugio = { x: player.x, y: player.y };
      let puesto = 0;
      for (const luz of estado.luces) {
        if (!luz.sigue) {
          if (Math.hypot(luz.x - cx, luz.y - cy) > 62) continue;
          luz.sigue = true; estado.lleva += 1;
          sucesos.push({ suena: "sticker", x: luz.x, y: luz.y });
        }
        // Dan vueltas a su alrededor, cada una en su sitio.
        const a = estado.pasa * 1.3 + puesto * Math.PI * 2 / config.luciernagas.length, k = Math.min(1, delta * 7);
        luz.x += (cx + Math.cos(a) * 62 - luz.x) * k; luz.y += (cy - 14 + Math.sin(a) * 36 - luz.y) * k;
        puesto += 1;
      }
      config.flores.forEach((flor, i) => {
        if (estado.encendidas[i] >= 0 || estado.lleva < flor.pide || Math.abs(cx - flor.x) > 60 || Math.abs(player.y + player.height - flor.y) > 40) return;
        estado.encendidas[i] = 0;
        sucesos.push({ suena: estado.encendidas.every((desde) => desde >= 0) ? "goal" : "checkpoint", x: flor.x, y: flor.y - 90 });
      });
      return sucesos;
    },
    sinMeta: () => estado.encendidas.some((desde) => desde < 0),
    reaparece: (player) => { player.x = estado.refugio.x; player.y = estado.refugio.y; },
  };
}
/** Hacia dónde ir: a la flor que ya puede encender o, si no, a la luciérnaga que queda más cerca sin flor de por medio (van en orden). */
export function pistaNoche({ config, luces, lleva, encendidas }: EstadoNoche): { x: number; y: number; flor: boolean } | null {
  const flor = config.flores.find(({ pide }, i) => encendidas[i] < 0 && lleva >= pide);
  if (flor) return { x: flor.x, y: flor.y - 70, flor: true };
  const luz = luces.find(({ sigue }) => !sigue);
  return luz ? { x: luz.x, y: luz.y, flor: false } : null;
}
