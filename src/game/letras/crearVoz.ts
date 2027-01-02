import type { Idioma } from "../../textos/zonas/letras.ts";
import { catalogoDe } from "./catalogo.ts";
import { ACENTO } from "./elegirVoz.ts";
import { GRABADOS, type SonidoId } from "./sonidos.ts";

/** Lo que la voz necesita del navegador; en los tests, uno de mentira. */
export type Motor = {
  /** La voz de la tableta, si hay. */
  sintesis: Pick<SpeechSynthesis, "speaking" | "pending" | "speak" | "cancel"> | undefined;
  frase: (texto: string) => SpeechSynthesisUtterance;
  audio: (origen: string) => HTMLAudioElement;
  ahora: () => number;
  idioma: () => Idioma;
  voz: () => SpeechSynthesisVoice | undefined;
};
/** Lo que se oye ahora y, en una frase, por qué palabra va: para encenderlo en la pantalla. */
export type Sonando = { que: string; palabra: number; /** Distingue lo mismo dicho dos veces. */ serie: number };
type Reloj = ReturnType<typeof setTimeout>;

/** Algo despacio, para que se distinga cada sonido. */
const VELOCIDAD = 0.8;
/** Si la voz no avisa de que ha acabado (pasa en Android), se da por acabada. */
const ESPERA_MAXIMA_MS = 6000;
/** Lo que separa dos sonidos seguidos. */
const PAUSA_MS = 250;
/** Android se come la frase que llega justo después de cortar otra. */
const TRAS_CORTAR_MS = 80;
/** Lo que tarda la voz en cada letra, a ojo, si no avisa de por qué palabra va. */
const MS_POR_LETRA = 95;
/** Lo que se espera a que la voz avise antes de ir a ojo. */
const ESPERA_AVISO_MS = 250;
/** Lo que se espera a que empiece una grabación; con mala conexión puede no llegar nunca. */
const ESPERA_GRABACION_MS = 2500;
const esperar = (ms: number) => new Promise((seguir) => setTimeout(seguir, ms));

/** La voz de los libros de letras: una cosa cada vez, y pedir otra corta la anterior. */
export function crearVoz(motor: Motor) {
  /** Las grabaciones ya bajadas, por su ruta. */
  const preparados = new Map<string, HTMLAudioElement>();
  /** Baja antes las grabaciones de estos sonidos, para que suenen al momento y también si luego se va la conexión. */
  const preparar = (ids: readonly SonidoId[]) => {
    for (const id of ids) {
      const origen = GRABADOS[motor.idioma()][id];
      if (!origen || preparados.has(origen)) continue;
      const audio = motor.audio(origen);
      audio.onerror = () => preparados.delete(origen);
      audio.preload = "auto";
      audio.load();
      preparados.set(origen, audio);
    }
  };

  let sonando: HTMLAudioElement | null = null;
  let acabar: (() => void) | null = null;
  let atascada: Reloj | undefined;
  let cortado = 0;
  /** Cada vez que se pide hablar o callar: lo que iba a sonar después de lo anterior ya no suena. */
  let turno = 0;

  function cortarLoQueSuena() {
    clearTimeout(atascada);
    sonando?.pause();
    sonando = null;
    // En Android, cancelar sin nada sonando puede comerse la frase siguiente.
    if (motor.sintesis && (motor.sintesis.speaking || motor.sintesis.pending)) {
      motor.sintesis.cancel();
      cortado = motor.ahora();
    }
    acabar?.();
  }

  /** Corta lo que suene y lo que fuera a sonar detrás. */
  function callar() {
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

  const sonarAudio = (origen: string) => esperando((fin) => {
    const audio = preparados.get(origen) ?? motor.audio(origen);
    if (audio.currentTime) audio.currentTime = 0;
    sonando = audio;
    atascada = setTimeout(() => { audio.pause(); fin(false); }, ESPERA_GRABACION_MS);
    audio.onplaying = () => clearTimeout(atascada);
    audio.onended = () => { clearTimeout(atascada); fin(true); };
    audio.onerror = () => { preparados.delete(origen); fin(false); };
    audio.play().catch(() => { if (sonando === audio) fin(false); });
  });

  /** Lee un texto con la voz de la tableta. `false` si no hay voz o ha fallado. */
  const leerEnVozAlta = (texto: string) => esperando((fin) => {
    const { sintesis } = motor;
    if (!sintesis) return fin(false);
    const frase = motor.frase(texto);
    const voz = motor.voz();
    if (voz) frase.voice = voz;
    frase.lang = voz?.lang ?? ACENTO[motor.idioma()];
    frase.rate = VELOCIDAD;
    // Lo corto, antes: en los juegos se espera a la voz para seguir.
    const parar = seguirPalabras(frase);
    const limite = setTimeout(() => acabada(true), Math.min(ESPERA_MAXIMA_MS, 2000 + texto.length * 120));
    const acabada = (bien: boolean) => { clearTimeout(limite); parar(); fin(bien); };
    frase.onend = () => acabada(true);
    frase.onerror = (fallo) => { acabada(fallo.error === "canceled" || fallo.error === "interrupted"); };
    const falta = cortado + TRAS_CORTAR_MS - motor.ahora();
    if (falta <= 0) { sintesis.speak(frase); return; }
    const mio = turno;
    setTimeout(() => { if (mio === turno) sintesis.speak(frase); }, falta);
  });

  let ahora: Sonando | null = null;
  let ultima = 0;
  const mirones = new Set<() => void>();
  const avisar = (nuevo: Sonando | null) => { ahora = nuevo; for (const mirar of mirones) mirar(); };
  const sonandoAhora = () => ahora;
  function alSonar(mirar: () => void) { mirones.add(mirar); return () => { mirones.delete(mirar); }; }

  /** Enciende `que` mientras dura `decirlo`. */
  async function encendido(que: string, decirlo: () => Promise<boolean>) {
    const serie = (ultima += 1);
    avisar({ que, palabra: 0, serie });
    const bien = await decirlo();
    if (ahora?.serie === serie) avisar(null);
    return bien;
  }
  const irPor = (palabra: number, serie?: number) => { if (ahora && ahora.serie === serie && ahora.palabra !== palabra) avisar({ ...ahora, palabra }); };

  /** Sigue la frase palabra a palabra: con los avisos de la voz, si los da (no todas las de Android), o a ojo. */
  function seguirPalabras(frase: SpeechSynthesisUtterance): () => void {
    const palabras = frase.text.split(" ");
    // Lo que llegue tarde de una frase cortada no mueve la siguiente.
    const serie = ahora?.serie;
    let relojes: Reloj[] = [];
    const parar = () => { for (const reloj of relojes) clearTimeout(reloj); relojes = []; };
    if (palabras.length < 2) return parar;
    frase.onstart = () => {
      let va = 0;
      relojes = palabras.map((palabra, n) => {
        const cuando = va;
        va += (palabra.length + 1) * MS_POR_LETRA;
        return setTimeout(() => irPor(n, serie), Math.max(cuando, n ? ESPERA_AVISO_MS : 0));
      });
    };
    frase.onboundary = (aviso) => {
      if (aviso.name !== "word") return;
      parar();
      irPor(frase.text.slice(0, aviso.charIndex).split(" ").length - 1, serie);
    };
    return parar;
  }

  /** Su grabación, si la tiene, o la voz de la tableta. */
  async function decirUno(id: SonidoId): Promise<boolean> {
    const grabado = GRABADOS[motor.idioma()][id];
    // Sin conexión y sin haberla bajado antes, la grabación falla: mejor la voz que nada.
    if (grabado && await sonarAudio(grabado)) return true;
    return leerEnVozAlta(catalogoDe(motor.idioma()).textoDe(id).voz);
  }

  /** Dice un sonido de los cuentos, o varios seguidos, tras `antesMs`. Lo corta cualquier otra petición. */
  async function decir(ids: SonidoId | readonly SonidoId[], antesMs = 0): Promise<boolean> {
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
  function decirTexto(texto: string) {
    callar();
    return encendido(texto, () => leerEnVozAlta(texto));
  }

  return { callar, sonarAudio, leerEnVozAlta, sonandoAhora, alSonar, decir, decirTexto, preparar };
}
