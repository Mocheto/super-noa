import "../../textos/zonas/letras";
import { tClave } from "../../textos/index.ts";
import { idiomaDeLetras } from "../../textos/zonas/letras.ts";
import { ACENTO, elegirVoz } from "./elegirVoz.ts";
import { GRABADOS, type SonidoId } from "./sonidos.ts";

/** Algo despacio, para que se distinga cada sonido. */
const VELOCIDAD = 0.8;
/** Si la voz no avisa de que ha acabado (pasa en Android), se da por acabada. */
const ESPERA_MAXIMA_MS = 6000;

export const haySintesis = () => typeof window !== "undefined" && "speechSynthesis" in window;
export const vozDeLaTableta = () => haySintesis() ? elegirVoz(window.speechSynthesis.getVoices(), idiomaDeLetras()) : undefined;
/** Hay voces, pero ninguna del idioma puesto. Mientras no haya llegado ninguna, no se sabe. */
export const faltaVoz = () => haySintesis() && window.speechSynthesis.getVoices().length > 0 && !vozDeLaTableta();
/** Las voces llegan un poco después de abrir la página. Devuelve cómo dejar de mirar. */
export function alCambiarLasVoces(mirar: () => void) {
  if (!haySintesis()) return () => {};
  window.speechSynthesis.addEventListener("voiceschanged", mirar);
  return () => window.speechSynthesis.removeEventListener("voiceschanged", mirar);
}

/** Lo que separa dos sonidos seguidos. */
const PAUSA_MS = 250;
/** Android se come la frase que llega justo después de cortar otra. */
const TRAS_CORTAR_MS = 80;

let sonando: HTMLAudioElement | null = null;
let acabar: (() => void) | null = null;
let cortado = 0;
/** Cada vez que se pide hablar o callar: lo que iba a sonar después de lo anterior ya no suena. */
let turno = 0;

function cortarLoQueSuena() {
  sonando?.pause();
  sonando = null;
  // En Android, cancelar sin nada sonando puede comerse la frase siguiente.
  if (haySintesis() && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) {
    window.speechSynthesis.cancel();
    cortado = performance.now();
  }
  acabar?.();
}

/** Corta lo que suene y lo que fuera a sonar detrás. */
export function callar() {
  turno++;
  cortarLoQueSuena();
}

/** Espera a `empezar`, que llama a `fin(true)` al acabar y `fin(false)` si no pudo sonar; cortarlo lo da por acabado. */
function esperando(empezar: (fin: (bien: boolean) => void) => void): Promise<boolean> {
  cortarLoQueSuena();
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
  frase.lang = voz?.lang ?? ACENTO[idiomaDeLetras()];
  frase.rate = VELOCIDAD;
  // Lo corto, antes: en los juegos se espera a la voz para seguir.
  const parar = seguirPalabras(frase);
  const limite = window.setTimeout(() => acabada(true), Math.min(ESPERA_MAXIMA_MS, 2000 + texto.length * 120));
  const acabada = (bien: boolean) => { window.clearTimeout(limite); parar(); fin(bien); };
  frase.onend = () => acabada(true);
  frase.onerror = (fallo) => { acabada(fallo.error === "canceled" || fallo.error === "interrupted"); };
  const falta = cortado + TRAS_CORTAR_MS - performance.now();
  if (falta <= 0) { window.speechSynthesis.speak(frase); return; }
  const mio = turno;
  window.setTimeout(() => { if (mio === turno) window.speechSynthesis.speak(frase); }, falta);
});

/** Lo que se oye ahora y, en una frase, por qué palabra va: para encenderlo en la pantalla. */
export type Sonando = { que: string; palabra: number; /** Distingue lo mismo dicho dos veces. */ serie: number };
let ahora: Sonando | null = null;
let ultima = 0;
const mirones = new Set<() => void>();
const avisar = (nuevo: Sonando | null) => { ahora = nuevo; for (const mirar of mirones) mirar(); };
export const sonandoAhora = () => ahora;
export function alSonar(mirar: () => void) { mirones.add(mirar); return () => { mirones.delete(mirar); }; }

/** Enciende `que` mientras dura `decirlo`. */
async function encendido(que: string, decirlo: () => Promise<boolean>) {
  const serie = (ultima += 1);
  avisar({ que, palabra: 0, serie });
  const bien = await decirlo();
  if (ahora?.serie === serie) avisar(null);
  return bien;
}
const irPor = (palabra: number, serie?: number) => { if (ahora && ahora.serie === serie && ahora.palabra !== palabra) avisar({ ...ahora, palabra }); };

/** Lo que tarda la voz en cada letra, a ojo, si no avisa de por qué palabra va. */
const MS_POR_LETRA = 95;
/** Lo que se espera a que la voz avise antes de ir a ojo. */
const ESPERA_AVISO_MS = 250;
/** Sigue la frase palabra a palabra: con los avisos de la voz, si los da (no todas las de Android), o a ojo. */
function seguirPalabras(frase: SpeechSynthesisUtterance): () => void {
  const palabras = frase.text.split(" ");
  // Lo que llegue tarde de una frase cortada no mueve la siguiente.
  const serie = ahora?.serie;
  let relojes: number[] = [];
  const parar = () => { for (const reloj of relojes) window.clearTimeout(reloj); relojes = []; };
  if (palabras.length < 2) return parar;
  frase.onstart = () => {
    let va = 0;
    relojes = palabras.map((palabra, n) => {
      const cuando = va;
      va += (palabra.length + 1) * MS_POR_LETRA;
      return window.setTimeout(() => irPor(n, serie), Math.max(cuando, n ? ESPERA_AVISO_MS : 0));
    });
  };
  frase.onboundary = (aviso) => {
    if (aviso.name !== "word") return;
    parar();
    irPor(frase.text.slice(0, aviso.charIndex).split(" ").length - 1, serie);
  };
  return parar;
}

const esperar = (ms: number) => new Promise((seguir) => window.setTimeout(seguir, ms));

/** Su grabación, si la tiene, o la voz de la tableta. */
async function decirUno(id: SonidoId): Promise<boolean> {
  const grabado = GRABADOS[idiomaDeLetras()][id];
  // Sin conexión y sin haberla bajado antes, la grabación falla: mejor la voz que nada.
  if (grabado && await sonarAudio(grabado)) return true;
  return leerEnVozAlta(tClave(`letras.sonidos.${id}.voz`));
}

/** Dice un sonido de los cuentos, o varios seguidos, tras `antesMs`. Lo corta cualquier otra petición. */
export async function decir(ids: SonidoId | readonly SonidoId[], antesMs = 0): Promise<boolean> {
  callar();
  const mio = turno;
  if (antesMs) await esperar(antesMs);
  let bien = true;
  for (const [n, id] of (typeof ids === "string" ? [ids] : ids).entries()) {
    if (n > 0) await esperar(PAUSA_MS);
    if (mio !== turno) return true;
    bien = await encendido(id, () => decirUno(id)) && bien;
  }
  return bien;
}

/** Dice un texto suelto, como una palabra de una frase. */
export function decirTexto(texto: string) {
  callar();
  return encendido(texto, () => leerEnVozAlta(texto));
}
