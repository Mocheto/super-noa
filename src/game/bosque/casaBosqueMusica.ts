/**
 * La música del bosque: una melodía tranquila y original en escala pentatónica, generada por código, con el volumen de
 * música del juego. De día lleva pajaritos; de noche, grillos y algún ulular. Calla al salir del bosque.
 */
import { busDeZona, contextoAudio, soltarBus } from "../comun/audio.ts";
import { hzDeMidi } from "../casa/casaNana.ts";

/** Ocho compases de cuatro pulsos: nota MIDI o `null` si se alarga la anterior. */
export const BOSQUE_MELODIA: readonly (number | null)[] = [
  62, null, 66, 69, 71, null, 69, null, 66, null, 64, 62, 64, null, null, null,
  66, null, 69, 71, 74, null, 71, 69, 66, null, 64, 66, 62, null, null, null,
];
export const BOSQUE_BAJO: readonly number[] = [50, 55, 47, 45, 50, 55, 45, 50];
export const BOSQUE_BPM = { dia: 80, noche: 62 } as const;
export const BOSQUE_VOLUMEN = { dia: 0.2, noche: 0.12 } as const;

type Ajustes = { silencio: boolean; volumen: number; noche: boolean };

export function crearMusicaBosque(inicial: Ajustes) {
  let ajustes = inicial;
  let contexto: AudioContext | null = null;
  let salida: GainNode | null = null;
  let temporizador = 0;
  let pulso = 0;
  let siguiente = 0;
  const volumen = () => ajustes.silencio ? 0 : ajustes.volumen * (ajustes.noche ? BOSQUE_VOLUMEN.noche : BOSQUE_VOLUMEN.dia);

  const tono = (ctx: AudioContext, destino: AudioNode, onda: OscillatorType, desde: number, hasta: number, inicio: number, dura: number, pico: number) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = onda;
    osc.frequency.setValueAtTime(desde, inicio);
    osc.frequency.exponentialRampToValueAtTime(hasta, inicio + dura);
    gain.gain.setValueAtTime(0.0001, inicio);
    gain.gain.exponentialRampToValueAtTime(pico, inicio + Math.min(0.03, dura / 3));
    gain.gain.exponentialRampToValueAtTime(0.0001, inicio + dura);
    osc.connect(gain).connect(destino);
    osc.start(inicio);
    osc.stop(inicio + dura + 0.02);
  };

  const programar = () => {
    if (!contexto || !salida) return;
    const horizonte = contexto.currentTime + 0.4;
    while (siguiente < horizonte) {
      const largo = 60 / (ajustes.noche ? BOSQUE_BPM.noche : BOSQUE_BPM.dia);
      const i = pulso % BOSQUE_MELODIA.length;
      const nota = BOSQUE_MELODIA[i];
      if (nota !== null) tono(contexto, salida, "triangle", hzDeMidi(nota), hzDeMidi(nota), siguiente, largo * 1.6, 0.4);
      if (i % 4 === 0) tono(contexto, salida, "sine", hzDeMidi(BOSQUE_BAJO[i / 4]), hzDeMidi(BOSQUE_BAJO[i / 4]), siguiente, largo * 3.5, 0.3);
      if (ajustes.noche) {
        // Grillos en cada pulso y un ulular de vez en cuando.
        for (const k of [0, 0.07, 0.14]) tono(contexto, salida, "sine", 4300, 4200, siguiente + largo / 2 + k, 0.04, 0.06);
        if (i === 14) { tono(contexto, salida, "sine", 390, 370, siguiente, 0.22, 0.35); tono(contexto, salida, "sine", 340, 310, siguiente + 0.34, 0.45, 0.3); }
      } else if (i % 8 === 3 || i === 13) {
        for (const k of [0, 0.11, 0.2]) tono(contexto, salida, "sine", 2400 + k * 2500, 3000 + k * 2500, siguiente + k, 0.07, 0.14);
      }
      pulso += 1;
      siguiente += largo;
    }
  };

  return {
    /** Empieza (o retoma); llamar tras un gesto para que el navegador deje sonar. */
    empezar() {
      if (!contexto) {
        contexto = contextoAudio();
        if (!contexto) return;
        salida = busDeZona(contexto, volumen());
        siguiente = contexto.currentTime + 0.1;
        temporizador = window.setInterval(programar, 100);
      }
      if (contexto.state === "suspended") void contexto.resume();
    },
    ajustar(nuevos: Ajustes) {
      ajustes = nuevos;
      if (contexto && salida) salida.gain.setTargetAtTime(volumen(), contexto.currentTime, 0.3);
    },
    cerrar() {
      window.clearInterval(temporizador);
      soltarBus(salida);
      contexto = null;
      salida = null;
    },
  };
}
export type MusicaBosque = ReturnType<typeof crearMusicaBosque>;
