/** Las ratoneras: se entra por una y se sale por la otra del mismo dibujo, siempre en los dos sentidos. Con todas las llaves sale la bandera. */
import type { ExtraDeIsla } from "../../comun/types";
import type { Player } from "../gameState.ts";
import type { ReglasExtra, SucesoExtra } from "./extra.ts";

type Config = Extract<ExtraDeIsla, { tipo: "ratoneras" }>;
export const TUNEL = .7;
export type EstadoRatoneras = { tipo: "ratoneras"; config: Config; /** Por dónde va por dentro de la pared. */ viaje: { de: number; a: number; pasa: number } | null; /** Las que ya ha usado: se ve a dónde van. */ usadas: Set<number>; llaves: Set<number>; /** Por dónde salió la última vez: si pierde un corazón, vuelve ahí. */ ultima: number };

const delante = (config: Config, player: Player) => !player.grounded ? -1 : config.puertas.findIndex(({ x, y }) => Math.abs(player.x + player.width / 2 - x) < 40 && Math.abs(player.y + player.height - y) < 6);
export const pareja = ({ puertas }: Config, n: number) => puertas.findIndex(({ par }, i) => i !== n && par === puertas[n].par);

export function crearRatoneras(config: Config): ReglasExtra<EstadoRatoneras> {
  const estado: EstadoRatoneras = { tipo: "ratoneras", config, viaje: null, usadas: new Set(), llaves: new Set(), ultima: -1 };
  return {
    estado,
    puedeEntrar: (player) => !estado.viaje && delante(config, player) >= 0,
    avanza: ({ player, entra, delta }) => {
      const sucesos: SucesoExtra[] = [];
      if (estado.viaje) {
        const { viaje } = estado, de = config.puertas[viaje.de], a = config.puertas[viaje.a];
        viaje.pasa = Math.min(1, viaje.pasa + delta / TUNEL);
        const k = viaje.pasa * viaje.pasa * (3 - 2 * viaje.pasa);
        player.x = de.x + (a.x - de.x) * k - player.width / 2; player.y = de.y + (a.y - de.y) * k - player.height;
        player.vx = 0; player.vy = 0; player.invincible = Math.max(player.invincible, .5); player.oculta = viaje.pasa < 1;
        if (viaje.pasa === 1) { estado.viaje = null; estado.ultima = viaje.a; player.grounded = true; sucesos.push({ suena: "jump", x: a.x, y: a.y - 20 }); }
        return sucesos;
      }
      config.llaves.forEach((llave, i) => {
        if (estado.llaves.has(i) || Math.abs(player.x + player.width / 2 - llave.x) > 36 || Math.abs(player.y + player.height / 2 - llave.y) > 40) return;
        estado.llaves.add(i);
        sucesos.push({ suena: estado.llaves.size === config.llaves.length ? "goal" : "sticker", x: llave.x, y: llave.y });
      });
      const de = entra ? delante(config, player) : -1;
      if (de >= 0) {
        const a = pareja(config, de);
        estado.viaje = { de, a, pasa: 0 }; estado.usadas.add(de).add(a); player.oculta = true;
        sucesos.push({ suena: "yarn" });
      }
      return sucesos;
    },
    reaparece: (player) => { estado.viaje = null; player.oculta = false; const puerta = config.puertas[estado.ultima]; if (puerta) { player.x = puerta.x - player.width / 2; player.y = puerta.y - player.height; } },
    sinMeta: () => estado.llaves.size < config.llaves.length,
  };
}
