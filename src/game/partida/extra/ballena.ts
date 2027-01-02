/** La ballena amiga: con Noa en el lomo va a donde digan las flechas, y al saltar su chorro la sube muy alto. Si Noa salta o se cae, va a buscarla; lo que no puede nadar, lo pasa por debajo. */
import type { ExtraDeIsla, Platform } from "../../comun/types";
import type { ReglasExtra, SucesoExtra } from "./extra.ts";

type Config = Extract<ExtraDeIsla, { tipo: "ballena" }>;
export const LOMO = 210, ASOMA = 34, CHORRO = 1130;
const VELOCIDAD = 270, BUCEA = .7;
export type EstadoBallena = { tipo: "ballena"; config: Config; agua: number; /** El centro. */ x: number; vx: number; mira: 1 | -1; /** Lo que se ha hundido al pasar por debajo, de 0 a 1. */ hundida: number; /** El tramo de mar en el que está y al que va. */ tramo: number; cambia: boolean; encima: boolean; /** Dónde va Noa, desde el centro. */ sitio: number; chorro: { x: number; edad: number } };

export function crearBallena(config: Config, agua: number): ReglasExtra<EstadoBallena> {
  const estado: EstadoBallena = { tipo: "ballena", config, agua, x: config.x, vx: 0, mira: 1, hundida: 0, tramo: 0, cambia: false, encima: false, sitio: 0, chorro: { x: 0, edad: 9 } };
  const lomo = (): Platform => ({ x: estado.x - LOMO / 2, y: agua - ASOMA + estado.hundida * 190, width: LOMO, height: 30, kind: "castle-ledge" });
  return {
    estado,
    solidos: () => estado.hundida < .1 ? [lomo()] : [],
    lleva: ({ player, left, right, delta }) => {
      const { tramos } = config, cx = player.x + player.width / 2, [desde, hasta] = tramos[estado.tramo];
      const suyo = tramos.reduce((mejor, [a, b], i) => { const lejos = Math.max(a - LOMO / 2 - cx, cx - b - LOMO / 2, 0); return lejos < mejor.lejos ? { i, lejos } : mejor; }, { i: estado.tramo, lejos: Math.max(desde - LOMO / 2 - cx, cx - hasta - LOMO / 2, 0) }).i;
      // Noa está al otro lado de un muro: se hunde y sale allí.
      if (!estado.encima && suyo !== estado.tramo) estado.cambia = true;
      estado.hundida = Math.max(0, Math.min(1, estado.hundida + (estado.cambia ? delta : -delta) / BUCEA));
      if (estado.cambia && estado.hundida === 1) { estado.tramo = suyo; estado.cambia = false; const [a, b] = tramos[suyo]; estado.x = Math.max(a, Math.min(b, cx)); estado.vx = 0; }
      if (estado.cambia) return;
      const meta = estado.encima ? (Number(right) - Number(left)) * VELOCIDAD : Math.abs(cx - estado.x) < 12 ? 0 : Math.sign(cx - estado.x) * Math.min(VELOCIDAD, Math.abs(cx - estado.x) * 5);
      estado.vx += Math.max(-900 * delta, Math.min(900 * delta, meta - estado.vx));
      const x = Math.max(desde, Math.min(hasta, estado.x + estado.vx * delta));
      if (x === desde || x === hasta) estado.vx = 0;
      estado.x = x;
      if (Math.abs(estado.vx) > 30) estado.mira = estado.vx > 0 ? 1 : -1;
      if (estado.encima) player.x = estado.x + estado.sitio - player.width / 2;
    },
    avanza: ({ player, delta }) => {
      const sucesos: SucesoExtra[] = [], cx = player.x + player.width / 2;
      estado.chorro.edad += delta;
      if (estado.encima && player.vy < -300) {
        // Salta: el chorro la sube.
        estado.encima = false; player.vy = -CHORRO; player.springLaunch = true; player.jumpsUsed = 1;
        estado.chorro = { x: estado.x, edad: 0 };
        sucesos.push({ suena: "cannon", x: cx, y: agua - ASOMA });
        return sucesos;
      }
      const l = lomo(), pisa = player.grounded && Math.abs(player.y + player.height - l.y) < 2 && estado.hundida < .1 && player.x + player.width > l.x && player.x < l.x + l.width;
      if (pisa && !estado.encima) { estado.sitio = cx - estado.x; sucesos.push({ suena: "checkpoint" }); }
      estado.encima = pisa;
      // Encima no anda: las flechas son de la ballena, y ella se va al centro.
      if (pisa) { player.vx = 0; estado.sitio *= Math.pow(.02, delta); player.x = estado.x + estado.sitio - player.width / 2; }
      return sucesos;
    },
    reaparece: () => { estado.encima = false; },
  };
}
