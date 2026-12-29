/**
 * Voces de los animales de la casa, elegidas de oído (issue 623). Cada voz es un tono que se mueve, filtrado por
 * formantes (la «boca»), con temblor, vibrato o soplo. Datos y un motor pequeño, todo por código.
 */

type Curva = readonly number[];
/** Un formante: recorrido de su frecuencia (Hz), estrechez (Q) y nivel. */
type Formante = readonly [Curva, number, number];

export type Voz = {
  /** Retraso y duración en segundos. */
  t?: number;
  d: number;
  /** Recorrido del tono (Hz). Sin él, solo suena el soplo. */
  f?: Curva;
  onda?: OscillatorType;
  form?: readonly Formante[];
  /** Volumen, ataque y caída (segundos). */
  g: number;
  at?: number;
  rel?: number;
  /** Vibrato del tono y temblor del volumen: [Hz, profundidad]. */
  vib?: readonly [number, number];
  trem?: readonly [number, number];
  aire?: number;
};

const boca = (f1: Curva, f2: Curva, q = 5, n1 = 1, n2 = 0.7): Formante[] => [[f1, q, n1], [f2, q + 3, n2]];
/** Pío de juguete: triángulo con su octava por encima. */
const juguete = (d: number, f: Curva, t = 0): Voz[] => [
  { t, d, f, g: 0.22, onda: "triangle", at: 0.02 },
  { t, d, f: f.map((hz) => hz * 2), g: 0.055, onda: "sine", at: 0.02 },
];

export type AnimalConVoz = "gracias" | "ahoraNo" | "hamster" | "ganido" | "ulu" | "ardilla" | "croac" | "berrido" | "grunido" | "pio";

export const VOCES_ANIMALES: Readonly<Record<AnimalConVoz, readonly Voz[]>> = {
  gracias: [0, 0.13, 0.26].flatMap((t, i) => juguete(0.11, [800 + i * 200, 1100 + i * 220], t)),
  ahoraNo: juguete(0.35, [750, 450]),
  hamster: [0, 0.13].map((t, i) => ({ t, d: 0.09, f: i ? [1900, 1500] : [1500, 2100], onda: "triangle" as const, g: 0.16 })),
  ganido: [0, 0.18].map((t) => ({ t, d: 0.13, f: [650, 1150, 800], g: 0.55, form: boca([800, 1100, 700], [1900, 2300, 1700]) })),
  ulu: [{ d: 0.3, f: [390, 380], onda: "sine", g: 0.25, at: 0.07 }, { t: 0.42, d: 0.6, f: [350, 340, 320], onda: "sine", g: 0.25, at: 0.09, vib: [5, 0.01] }],
  ardilla: [0, 0.07, 0.13, 0.19, 0.3, 0.38].map((t, i) => ({ t, d: 0.04, f: [2600 - i * 60, 1700], g: 0.3, at: 0.005, form: [[[3200, 2600], 4, 1]] as const, aire: 0.5 })),
  croac: [0, 0.34].map((t) => ({ t, d: 0.28, f: [105, 125, 100], g: 0.9, at: 0.02, form: [[[600, 750, 550], 7, 1.3], [[1500, 1700, 1400], 9, 0.7]] as const, trem: [42, 1] as const, aire: 0.05 })),
  berrido: [
    { d: 0.3, f: [500, 640, 560], g: 0.6, form: boca([700, 950, 700], [1800, 2100, 1600], 6, 1.3, 1), vib: [11, 0.07], aire: 0.12 },
    { t: 0.4, d: 0.55, f: [560, 620, 420], g: 0.6, form: boca([750, 900, 550], [1800, 1900, 1400], 6, 1.3, 1), vib: [11, 0.08], aire: 0.12 },
  ],
  grunido: [{ d: 1, f: [85, 110, 100, 70], g: 0.9, at: 0.15, form: boca([400, 620, 450, 300], [900, 1100, 950, 700], 4, 1.4, 0.9), aire: 0.25, trem: [26, 0.7] }],
  pio: [0, 0.09, 0.17, 0.34].map((t, i) => ({ t, d: i === 3 ? 0.18 : 0.07, f: i % 2 ? [3600, 2600, 3300] : [2400, 3800, 3000], onda: "sine" as const, g: 0.12, vib: [40, 0.04] as const })),
};

/** Ronroneo: aspirar y soltar, alternando, durante unos seis segundos (la casa lo para antes). */
export const RONRONEO: readonly Voz[] = Array.from({ length: 8 }, (_, i) => ({
  t: i * 0.8, d: 0.75, f: i % 2 ? [28, 27] : [25, 24], g: 0.6, at: 0.15,
  form: [[[180, 180], 1.5, 1.4], [[600, 600], 3, 0.4]] as const, aire: i % 2 ? 0.25 : 0.12, trem: [i % 2 ? 27 : 25, 0.9] as const,
}));

const ruidos = new WeakMap<BaseAudioContext, AudioBuffer>();
function ruido(ctx: BaseAudioContext): AudioBuffer {
  let buffer = ruidos.get(ctx);
  if (!buffer) {
    buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const datos = buffer.getChannelData(0);
    for (let i = 0; i < datos.length; i++) datos[i] = Math.random() * 2 - 1;
    ruidos.set(ctx, buffer);
  }
  return buffer;
}

function recorrer(param: AudioParam, puntos: Curva, inicio: number, dura: number, escala: number) {
  param.setValueAtTime(puntos[0] * escala, inicio);
  puntos.slice(1).forEach((valor, i) => param.linearRampToValueAtTime(valor * escala, inicio + (dura * (i + 1)) / (puntos.length - 1)));
}

/** Toca una voz en `destino`; `tono` la hace más grave o más aguda (el de cada gatito). */
export function tocarVoces(ctx: BaseAudioContext, destino: AudioNode, voces: readonly Voz[], tono = 1) {
  for (const v of voces) {
    const inicio = ctx.currentTime + (v.t ?? 0);
    const fin = inicio + v.d;
    const ataque = v.at ?? 0.03;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, inicio);
    env.gain.linearRampToValueAtTime(v.g, inicio + ataque);
    env.gain.setValueAtTime(v.g, Math.max(inicio + ataque, fin - (v.rel ?? v.d * 0.35)));
    env.gain.linearRampToValueAtTime(0, fin);
    const oscilar = (hz: number, profundidad: number, param: AudioParam) => {
      const lfo = ctx.createOscillator();
      const cuanto = ctx.createGain();
      lfo.frequency.value = hz;
      cuanto.gain.value = profundidad;
      lfo.connect(cuanto).connect(param);
      lfo.start(inicio);
      lfo.stop(fin);
    };
    if (v.trem) {
      const temblor = ctx.createGain();
      temblor.gain.value = 1 - v.trem[1] / 2;
      oscilar(v.trem[0], v.trem[1] / 2, temblor.gain);
      env.connect(temblor).connect(destino);
    } else env.connect(destino);

    const entrada = ctx.createGain();
    if (v.form) {
      for (const [frecuencias, q, nivel] of v.form) {
        const filtro = ctx.createBiquadFilter();
        filtro.type = "bandpass";
        filtro.Q.value = q;
        recorrer(filtro.frequency, frecuencias, inicio, v.d, Math.sqrt(tono));
        const gain = ctx.createGain();
        gain.gain.value = nivel;
        entrada.connect(filtro).connect(gain).connect(env);
      }
    } else entrada.connect(env);

    if (v.f) {
      const osc = ctx.createOscillator();
      osc.type = v.onda ?? "sawtooth";
      recorrer(osc.frequency, v.f, inicio, v.d, tono);
      if (v.vib) oscilar(v.vib[0], v.vib[1] * v.f[0] * tono, osc.frequency);
      osc.connect(entrada);
      osc.start(inicio);
      osc.stop(fin + 0.02);
    }
    if (v.aire) {
      const soplo = ctx.createBufferSource();
      const gain = ctx.createGain();
      soplo.buffer = ruido(ctx);
      gain.gain.value = v.aire;
      soplo.connect(gain).connect(entrada);
      soplo.start(inicio, Math.random());
      soplo.stop(fin + 0.02);
    }
  }
}
