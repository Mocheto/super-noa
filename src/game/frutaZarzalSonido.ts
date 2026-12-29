/**
 * Sonido de «La fruta del Rey Zarzal» (issue 634), todo generado por código: la «marcha del huerto» (alegre y suave, en
 * bucle mientras se juega, con el volumen de música) y un sonido corto por cada cosa que pasa (con el de efectos).
 */
import { busDeZona, contextoAudio, despertarAudio, soltarBus } from "./audio";
import { hzDeMidi } from "./memoriaSonido";

export type AjustesSonidoFruta = { silencio: boolean; musica: number; efectos: number };
export type EfectoFruta = "coger" | "bien" | "casi" | "aviso" | "cambio" | "final";

/** Segundos de una corchea: la marcha va a 104 pulsos por minuto. */
const CORCHEA = 60 / 104 / 2;
/** Ocho compases de melodía en corcheas (MIDI; 0 es silencio) y la fundamental de cada compás. */
export const MELODIA = [
  72, 0, 76, 79, 76, 0, 72, 0, 74, 0, 77, 81, 79, 0, 0, 0,
  76, 0, 79, 84, 81, 0, 79, 0, 77, 76, 74, 0, 72, 0, 0, 0,
] as const;
export const BAJOS = [48, 53, 48, 55] as const;

/** Cada efecto: las notas (MIDI), cuándo entran y cuánto duran, en segundos. */
export const EFECTOS: Record<EfectoFruta, readonly (readonly [number, number, number])[]> = {
  coger: [[79, 0, 0.12]],
  bien: [[76, 0, 0.18], [83, 0.09, 0.3]],
  casi: [[62, 0, 0.25], [58, 0.18, 0.4]],
  aviso: [[55, 0, 0.18], [58, 0.2, 0.18], [55, 0.4, 0.18], [58, 0.6, 0.3]],
  cambio: [[67, 0, 0.15], [71, 0.1, 0.15], [74, 0.2, 0.15], [79, 0.3, 0.25]],
  final: [[72, 0, 0.25], [76, 0.15, 0.25], [79, 0.3, 0.25], [84, 0.45, 0.9]],
};

export function crearSonidoFruta(inicial: AjustesSonidoFruta) {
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
      const nota = MELODIA[paso % MELODIA.length];
      if (nota) tocar(musica, "triangle", nota, siguienteTiempo, CORCHEA * 1.6, 0.35);
      // El bajo camina: fundamental y quinta, una por pulso.
      if (paso % 2 === 0) tocar(musica, "sine", BAJOS[Math.floor(paso / 8) % BAJOS.length] + (paso % 4 === 2 ? 7 : 0), siguienteTiempo, CORCHEA * 1.4, 0.5);
      paso += 1;
      siguienteTiempo += CORCHEA;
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
    ajustar(nuevos: AjustesSonidoFruta) {
      ajustes = nuevos;
      if (contexto && musica && efectos) {
        musica.gain.setTargetAtTime(volumenMusica(), contexto.currentTime, 0.1);
        efectos.gain.setTargetAtTime(volumenEfectos(), contexto.currentTime, 0.1);
      }
    },
    efecto(cual: EfectoFruta) {
      const ctx = preparar();
      if (!ctx || !efectos) return;
      for (const [midi, en, duracion] of EFECTOS[cual]) tocar(efectos, cual === "aviso" || cual === "casi" ? "triangle" : "sine", midi, ctx.currentTime + 0.01 + en, duracion, 0.45);
    },
    /** La marcha sigue por donde iba tras una pausa. */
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
export type SonidoFruta = ReturnType<typeof crearSonidoFruta>;
