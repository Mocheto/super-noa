import type { IslaId, Level } from "./types";

export const musicTracks: Record<Level["world"], string> = {
  1: "./assets/music/bosque-manzanos.mp3",
  2: "./assets/music/gatitos.mp3",
  3: "./assets/music/lobos.mp3",
  4: "./assets/music/encinas.mp3",
  5: "./assets/music/manzanos.mp3",
  6: "./assets/music/castillo.wav",
  7: "./assets/music/nubes-piratas.mp3",
  8: "./assets/music/laguna.wav",
  9: "./assets/music/jurasico.wav",
  10: "./assets/music/volcan.mp3",
  11: "./assets/music/valle.mp3",
  12: "./assets/music/hielo.mp3",
  13: "./assets/music/invierno-regalos.mp3",
  14: "./assets/music/dunas-doradas.mp3",
  15: "./assets/music/expreso-noa.mp3",
  16: "./assets/music/musica.mp3",
  17: "./assets/music/reino-celeste.mp3",
  18: "./assets/music/taller-pociones.mp3",
};

/** Las islas con canción propia; en las demás suena la del mundo que les presta el dibujo. */
export const musicaDeIsla: Partial<Record<IslaId, string>> = {
  ratoncita: "./assets/music/isla-ratoncita.mp3",
  dragoncita: "./assets/music/isla-dragoncita.mp3",
  abeja: "./assets/music/isla-abeja.mp3",
  pinguina: "./assets/music/isla-pinguina.mp3",
  final: "./assets/music/isla-final.mp3",
};

export type MusicAudio = Pick<HTMLAudioElement, "loop" | "volume" | "paused" | "play" | "pause">;
type MusicSettings = { source: string; volume: number; playing: boolean };

export function createMusicPlayer(
  createAudio: (source: string) => MusicAudio,
  onError: (error: unknown) => void,
  onPlaying: () => void,
) {
  let audio: MusicAudio | null = null;
  let source: string | null = null;
  let shouldPlay = false;
  return {
    update(settings: MusicSettings) {
      shouldPlay = settings.playing;
      if (source !== settings.source) {
        audio?.pause();
        audio = null;
        source = settings.source;
      }
      if (!audio && shouldPlay) {
        audio = createAudio(settings.source);
        audio.loop = true;
      }
      if (!audio) return;
      audio.volume = Math.min(1, Math.max(0, settings.volume / 100)) * 0.38;
      if (!shouldPlay) {
        audio.pause();
        return;
      }
      if (!audio.paused) return;
      const playingAudio = audio;
      const promise = playingAudio.play();
      void promise.then(() => {
        if (audio !== playingAudio || !shouldPlay) {
          playingAudio.pause();
          return;
        }
        onPlaying();
      }, (error: unknown) => {
        if (audio === playingAudio && shouldPlay) onError(error);
      });
    },
    pause() {
      shouldPlay = false;
      audio?.pause();
    },
  };
}
