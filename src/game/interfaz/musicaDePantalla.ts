/** Qué música de fondo suena en cada momento: la del mundo o la isla, la de la estrella o ninguna. */
import { musicaDeIsla, musicTracks } from "../comun/music.ts";
import type { BossId, Level } from "../comun/types";

export const PISTA_ESTRELLA = "./assets/music/noa-estelar.mp3";

/** Duelos con su propia canción (rítmicos, de memoria, el de la fruta, el de los cofres, el del tiovivo, el del puente, el de la nieve, el de la rueda, el de las piedras de lava, el de la ruta del tesoro el del mago el de la Rata Reina el del dragón resfriado el del Oso Goloso y el de la foca): mientras duran, la música del mundo calla. */
export const duelosConCancion: readonly BossId[] = ["queen-bee", "maestra-armonia", "great-boar", "aurora-celeste", "triceratops-queen", "bramble-king", "shark-captain", "vampire-count", "great-wolf", "polar-bear", "rainbow-queen", "ruby-dragon", "sky-captain", "mago-puf", "mago-puf-2", "mago-puf-3", "rat-queen", "cold-dragon", "honey-bear", "ball-seal"];

export type Pista = { source: string; volume: number; playing: boolean };

export function musicaDePantalla(
  screen: string,
  level: Pick<Level, "world" | "boss" | "restStop"> & { isla?: Pick<NonNullable<Level["isla"]>, "id"> },
  estado: { shopActive: boolean; paused: boolean; muted: boolean; musicVolume: number; starActive: boolean },
): { mundo: Pista; estrella: Pista } {
  const cancionPropia = screen === "boss" && level.boss !== undefined && duelosConCancion.includes(level.boss);
  const suena = (screen === "game" || screen === "boss") && !cancionPropia && !estado.shopActive && !estado.paused && !estado.muted && estado.musicVolume > 0;
  return {
    mundo: {
      source: (level.isla && musicaDeIsla[level.isla.id]) ?? musicTracks[level.world],
      // En el paseo de los amigos la música del mundo suena más suave.
      volume: level.restStop ? estado.musicVolume * .6 : estado.musicVolume,
      playing: suena && !estado.starActive,
    },
    estrella: { source: PISTA_ESTRELLA, volume: estado.musicVolume, playing: suena && estado.starActive },
  };
}
