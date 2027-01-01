import "../../textos/zonas/letras";
import { tClave } from "../../textos/index.ts";
import { elegirVoz } from "./elegirVoz.ts";
import { GRABADOS, type SonidoId } from "./sonidos.ts";

/** Algo despacio, para que se distinga cada sonido. */
const VELOCIDAD = 0.8;
/** Si la voz no avisa de que ha acabado (pasa en Android), se da por acabada. */
const ESPERA_MAXIMA_MS = 6000;

export const haySintesis = () => typeof window !== "undefined" && "speechSynthesis" in window;
export const vozDeLaTableta = () => haySintesis() ? elegirVoz(window.speechSynthesis.getVoices()) : undefined;

let sonando: HTMLAudioElement | null = null;
let acabar: (() => void) | null = null;

/** Corta lo que suene. */
export function callar() {
  sonando?.pause();
  sonando = null;
  // En Android, cancelar sin nada sonando puede comerse la frase siguiente.
  if (haySintesis() && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) window.speechSynthesis.cancel();
  acabar?.();
}

/** Espera a `empezar`, que llama a `fin(true)` al acabar y `fin(false)` si no pudo sonar; `callar()` lo da por acabado. */
function esperando(empezar: (fin: (bien: boolean) => void) => void): Promise<boolean> {
  callar();
  return new Promise((resolver) => {
    const fin = (bien: boolean) => {
      if (acabar === cortar) acabar = null;
      resolver(bien);
    };
    const cortar = () => fin(true);
    acabar = cortar;
    empezar(fin);
  });
}

export const sonarAudio = (origen: string) => esperando((fin) => {
  const audio = new Audio(origen);
  sonando = audio;
  audio.onended = () => fin(true);
  audio.onerror = () => fin(false);
  audio.play().catch(() => { if (sonando === audio) fin(false); });
});

/** Lee un texto con la voz de la tableta. `false` si no hay voz o ha fallado. */
export const leerEnVozAlta = (texto: string) => esperando((fin) => {
  if (!haySintesis()) return fin(false);
  const frase = new SpeechSynthesisUtterance(texto);
  const voz = vozDeLaTableta();
  if (voz) frase.voice = voz;
  frase.lang = voz?.lang ?? "es-ES";
  frase.rate = VELOCIDAD;
  const limite = window.setTimeout(() => fin(true), ESPERA_MAXIMA_MS);
  frase.onend = () => { window.clearTimeout(limite); fin(true); };
  frase.onerror = (fallo) => { window.clearTimeout(limite); fin(fallo.error === "canceled" || fallo.error === "interrupted"); };
  window.speechSynthesis.speak(frase);
});

/** Dice un sonido de los cuentos: su grabación, si la tiene, o la voz de la tableta. */
export async function decir(id: SonidoId): Promise<boolean> {
  const grabado = GRABADOS[id];
  // Sin conexión y sin haberla bajado antes, la grabación falla: mejor la voz que nada.
  if (grabado && await sonarAudio(grabado)) return true;
  return leerEnVozAlta(tClave(`letras.sonidos.${id}.voz`));
}
