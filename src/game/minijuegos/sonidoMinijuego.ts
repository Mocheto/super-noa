/**
 * Sonido por código de los duelos sin partitura (la fruta del Rey Zarzal, los cofres de Don Aleta, el tiovivo del Conde Vampiro, el puente del Gran Lobo y la nieve de la Osa Boreal): una canción en
 * bucle mientras se juega, con el volumen de música, y un sonido corto por cada cosa que pasa, con el de efectos.
 */
import { busDeZona, contextoAudio, despertarAudio, soltarBus } from "../comun/audio.ts";
import { hzDeMidi } from "../duelos/memoriaSonido.ts";

export type AjustesSonido = { silencio: boolean; musica: number; efectos: number };
export type Cancion = {
  /** Segundos de una corchea. */
  corchea: number;
  /** La melodía en corcheas (MIDI; 0 es silencio). */
  melodia: readonly number[];
  /** La nota del bajo en esa corchea, contada desde el principio (0 es silencio). */
  bajo: (paso: number) => number;
};
/** Las notas (MIDI), cuándo entran y cuánto duran, en segundos. */
export type SonidoCorto = { notas: readonly (readonly [number, number, number])[]; forma?: OscillatorType };

export function crearSonidoMinijuego<Efecto extends string>(cancion: Cancion, sonidos: Record<Efecto, SonidoCorto>, inicial: AjustesSonido) {
  let ajustes = inicial;
  let contexto: AudioContext | null = null;
  let musica: GainNode | null = null;
  let efectos: GainNode | null = null;
  let temporizador = 0;
  let paso = 0;
  let siguienteTiempo = 0;
  const volumenMusica = () => ajustes.silencio ? 0 : ajustes.musica * 0.3;
  const volumenEfectos = () => ajustes.silencio ? 0 : ajustes.efectos;

  const preparar = () => {
    if (contexto) return contexto;
    contexto = contextoAudio();
    if (!contexto) return null;
    musica = busDeZona(contexto, volumenMusica());
    efectos = busDeZona(contexto, volumenEfectos());
    return contexto;
  };

  const tocar = (destino: AudioNode, forma: OscillatorType, midi: number, cuando: number, duracion: number, volumen: number) => {
    if (!contexto) return;
    const gain = contexto.createGain();
    const osc = contexto.createOscillator();
    osc.type = forma;
    osc.frequency.value = hzDeMidi(midi);
    gain.gain.setValueAtTime(0.0001, cuando);
    gain.gain.exponentialRampToValueAtTime(volumen, cuando + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, cuando + duracion);
    osc.connect(gain).connect(destino);
    osc.start(cuando);
    osc.stop(cuando + duracion + 0.05);
  };

  const programar = () => {
    if (!contexto || !musica) return;
    const horizonte = contexto.currentTime + 0.3;
    while (siguienteTiempo < horizonte) {
      const nota = cancion.melodia[paso % cancion.melodia.length];
      const bajo = cancion.bajo(paso);
      if (nota) tocar(musica, "triangle", nota, siguienteTiempo, cancion.corchea * 1.6, 0.35);
      if (bajo) tocar(musica, "sine", bajo, siguienteTiempo, cancion.corchea * 1.4, 0.5);
      paso += 1;
      siguienteTiempo += cancion.corchea;
    }
  };

  const pararMusica = () => {
    window.clearInterval(temporizador);
    temporizador = 0;
  };

  return {
    /** Tras un gesto de la jugadora: el navegador solo deja sonar después de uno. */
    despertar() {
      const ctx = preparar();
      if (ctx) void despertarAudio(ctx);
    },
    ajustar(nuevos: AjustesSonido) {
      ajustes = nuevos;
      if (contexto && musica && efectos) {
        musica.gain.setTargetAtTime(volumenMusica(), contexto.currentTime, 0.1);
        efectos.gain.setTargetAtTime(volumenEfectos(), contexto.currentTime, 0.1);
      }
    },
    efecto(cual: Efecto) {
      const ctx = preparar();
      if (!ctx || !efectos) return;
      const { notas, forma = "sine" } = sonidos[cual];
      for (const [midi, en, duracion] of notas) tocar(efectos, forma, midi, ctx.currentTime + 0.01 + en, duracion, 0.45);
    },
    /** La canción sigue por donde iba tras una pausa. */
    empezarMusica() {
      const ctx = preparar();
      if (!ctx || temporizador) return;
      siguienteTiempo = ctx.currentTime + 0.05;
      programar();
      temporizador = window.setInterval(programar, 80);
    },
    pararMusica,
    cerrar() {
      pararMusica();
      soltarBus(musica);
      soltarBus(efectos);
      contexto = null;
      musica = null;
      efectos = null;
    },
  };
}
export type SonidoMinijuego<Efecto extends string> = ReturnType<typeof crearSonidoMinijuego<Efecto>>;
