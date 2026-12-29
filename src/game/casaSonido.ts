/**
 * Sonido de la casa de los gatitos: maullidos con los samples de la fiesta (`miau-gatito-1/2`) en un tono distinto
 * para cada gatito, el ronroneo de la caricia, el bote de la pelota y una canción corta, generada por código,
 * cuando un gatito canta (si cantan dos a la vez, suenan a coro). Respeta el silencio y el volumen de efectos.
 */
import type { SonidoPecera } from "./casaPecera.ts";
import type { SonidoJaula } from "./casaHamsters.ts";
import type { SonidoConejos } from "./casaConejos.ts";
import type { SampleBank } from "./catPartySamples";
import { busDeZona, contextoAudio, soltarBus } from "./audio.ts";

export type Maullido = "pide" | "gracias" | "ahoraNo";

/**
 * Tono de cada gatito (velocidad de reproducción del maullido): Miel en medio, Bruma más grave y Pino más agudo; los
 * demás, repartidos entre 0,8 y 1,26 para que no haya dos iguales.
 */
export const TONO_GATITO: Readonly<Record<number, number>> = {
  1: 1, 2: 0.84, 3: 1.2, 4: 1.06, 5: 0.88, 6: 0.92, 7: 1.14, 8: 1.1, 9: 1.03, 10: 0.96,
  11: 1.08, 12: 1.24, 13: 0.9, 14: 1.12, 15: 0.8, 16: 1.17, 17: 1.26,
};
export const tonoDe = (mundo: number) => TONO_GATITO[mundo] ?? 1;

/** Cada maullido usa su sample y un ajuste de tono: «gracias» sube, «ahora no» baja. */
export const MAULLIDOS: Readonly<Record<Maullido, { sample: "miau-gatito-1" | "miau-gatito-2"; tono: number; volumen: number }>> = {
  pide: { sample: "miau-gatito-2", tono: 1, volumen: 0.5 },
  gracias: { sample: "miau-gatito-1", tono: 1.15, volumen: 0.55 },
  ahoraNo: { sample: "miau-gatito-2", tono: 0.8, volumen: 0.4 },
};

/** Un gatito que pide no vuelve a maullar hasta pasado este tiempo. */
export const PIDE_CADA_MS = 9000;

/** Canción de cuatro notas (en semitonos sobre la nota del gatito) y su duración en segundos. */
export const CANCION = [0, 4, 7, 4] as const;
export const NOTA_S = 0.22;
const NOTA_BASE_HZ = 523.25; // do5
export const notaHz = (mundo: number, semitonos: number) => NOTA_BASE_HZ * tonoDe(mundo) * 2 ** (semitonos / 12);

/** Los sonidos del bosque (mapa «El bosque de la casa»): cortos y suaves, todos por código. */
export type SonidoBosque = "aullido" | "ganido" | "ulu" | "ardilla" | "pop" | "hojas" | "pio" | "palo" | "nada" | "pasitos" | "aleteo" | "risita" | "erizo" | "rana" | "raton" | "brillo" | "bravo" | "croac" | "croacLejos" | "chapuzon" | "nam" | "berrido" | "grunido" | "zumbido" | "estornudo" | "chapoteo" | "chillido";

type Ajustes = { silencio: boolean; volumen: number };

/** Sonidos del baño (mapa «El baño de la casa de los gatitos»). */
export type BucleBano = "agua" | "secador";
export type GolpeBano = "burbuja" | "cepillo" | "campanita";
export type EventoBano = "nada" | "avanza" | "frotando" | "todaviaNo" | "pasoHecho" | "terminado";
export type UtensilioSonido = "alcachofa" | "jabon" | "secador" | "peine";
/** Un golpe corto como mucho cada este tiempo, para que frotar no suene a ametralladora. */
export const GOLPE_BANO_CADA_MS = 160;

/**
 * Qué suena en el baño con cada aviso de la pantalla: un sonido continuo mientras se frota (agua con la alcachofa,
 * aire con el secador), golpes cortos (burbujas con el jabón, cepillo con el peine, campanita al acabar un paso) y
 * maullidos («ahora no» con el utensilio equivocado, «gracias» y canción al terminar). `bucle: undefined` deja el que haya.
 */
export function sonidoDelBano(evento: EventoBano, utensilio: UtensilioSonido | null): { bucle?: BucleBano | null; golpe?: GolpeBano; maullido?: "ahoraNo" | "gracias"; cantar?: boolean } {
  if (evento === "nada") return { bucle: null };
  if (evento === "todaviaNo") return { bucle: null, maullido: "ahoraNo" };
  if (evento === "pasoHecho") return { bucle: null, golpe: "campanita" };
  if (evento === "terminado") return { bucle: null, maullido: "gracias", cantar: true };
  if (utensilio === "alcachofa") return { bucle: "agua" };
  if (utensilio === "secador") return { bucle: "secador" };
  if (utensilio === "jabon") return { golpe: "burbuja" };
  if (utensilio === "peine") return { golpe: "cepillo" };
  return {};
}

type NotaPecera = { onda: OscillatorType; desde: number; hasta: number; dura: number; volumen: number; retraso: number };
/** Cada sonido de la pecera como notas cortas (Hz, segundos): redondeados y suaves, sin ruidos fuertes. */
export const NOTAS_PECERA: Readonly<Record<SonidoPecera, readonly NotaPecera[]>> = {
  toc: [{ onda: "sine", desde: 520, hasta: 980, dura: 0.09, volumen: 0.09, retraso: 0 }],
  copos: [0, 0.07, 0.13].map((retraso, i) => ({ onda: "triangle" as const, desde: 1500 - i * 140, hasta: 1100 - i * 100, dura: 0.05, volumen: 0.03, retraso })),
  nam: [{ onda: "sine", desde: 300, hasta: 520, dura: 0.07, volumen: 0.1, retraso: 0 }, { onda: "sine", desde: 520, hasta: 300, dura: 0.08, volumen: 0.09, retraso: 0.07 }],
  chapoteo: [{ onda: "sine", desde: 900, hasta: 200, dura: 0.22, volumen: 0.1, retraso: 0 }, { onda: "triangle", desde: 500, hasta: 140, dura: 0.18, volumen: 0.06, retraso: 0.05 }],
  hincha: [{ onda: "triangle", desde: 260, hasta: 900, dura: 0.9, volumen: 0.07, retraso: 0 }],
  desinfla: [{ onda: "sawtooth", desde: 900, hasta: 140, dura: 0.7, volumen: 0.035, retraso: 0 }],
  beso: [{ onda: "sine", desde: 880, hasta: 1320, dura: 0.08, volumen: 0.08, retraso: 0 }, { onda: "sine", desde: 1320, hasta: 1760, dura: 0.1, volumen: 0.07, retraso: 0.09 }],
  luz: [{ onda: "square", desde: 1200, hasta: 800, dura: 0.04, volumen: 0.04, retraso: 0 }],
  asoma: [{ onda: "sine", desde: 400, hasta: 1200, dura: 0.14, volumen: 0.09, retraso: 0 }],
  zzz: [{ onda: "sine", desde: 240, hasta: 200, dura: 0.5, volumen: 0.025, retraso: 0 }],
};

const nota = (onda: OscillatorType, desde: number, hasta: number, dura: number, volumen: number, retraso = 0): NotaPecera => ({ onda, desde, hasta, dura, volumen, retraso });
/** Un sonido corto propio para cada cosa de la jaula de hámsters (mapa «Jaula de hamsters en la casa de los gatitos»). */
export const NOTAS_JAULA: Readonly<Record<SonidoJaula, readonly NotaPecera[]>> = {
  // Tubo: un «uuuiii» hueco que sube.
  tubo: [nota("sine", 320, 860, 0.22, 0.09), nota("sine", 480, 1290, 0.2, 0.04, 0.03)],
  // Rueda: tic tic tic de madera.
  rueda: [0, 0.09, 0.18, 0.27, 0.36].map((retraso) => nota("square", 900, 700, 0.03, 0.03, retraso)),
  // Columpio: un vaivén, arriba y abajo.
  columpio: [nota("triangle", 520, 780, 0.2, 0.08), nota("triangle", 780, 520, 0.22, 0.08, 0.22)],
  // Casita: «shhh» grave y dormilón.
  casita: [nota("sine", 360, 240, 0.28, 0.08), nota("sine", 280, 200, 0.3, 0.05, 0.2)],
  // Comida: semillas que crujen.
  comida: [0, 0.06, 0.13, 0.21].map((retraso, i) => nota("triangle", 1400 - i * 90, 900, 0.045, 0.06, retraso)),
  // Agua: tres gotas.
  agua: [0, 0.11, 0.22].map((retraso, i) => nota("sine", 700 + i * 120, 1300 + i * 120, 0.08, 0.08, retraso)),
  // Escapada: «¡uy, uy!» que baja corriendo.
  escapa: [nota("triangle", 1100, 700, 0.12, 0.09), nota("triangle", 950, 550, 0.12, 0.09, 0.14), nota("triangle", 800, 420, 0.18, 0.09, 0.28)],
  // Vuelta: tres notas alegres hacia arriba.
  vuelve: [523, 659, 784].map((hz, i) => nota("triangle", hz, hz, 0.14, 0.09, i * 0.11)),
  // Un hámster: chillidito.
  hamster: [nota("sine", 1700, 2300, 0.07, 0.06), nota("sine", 2100, 1700, 0.08, 0.05, 0.08)],
};

/** El bosque: aullido de cachorro, gañido de zorrito, ululato, chillido de ardilla, «pop» al recoger, hojas y pío. */
export const NOTAS_BOSQUE: Readonly<Record<SonidoBosque, readonly NotaPecera[]>> = {
  aullido: [nota("sine", 420, 780, 0.28, 0.1), nota("sine", 780, 660, 0.5, 0.09, 0.26), nota("triangle", 660, 480, 0.3, 0.05, 0.7)],
  ganido: [nota("triangle", 900, 1400, 0.08, 0.08), nota("triangle", 1300, 800, 0.12, 0.07, 0.1)],
  ulu: [nota("sine", 390, 370, 0.22, 0.13), nota("sine", 340, 310, 0.45, 0.12, 0.34)],
  ardilla: [0, 0.07, 0.14, 0.21].map((retraso) => nota("square", 1900, 2400, 0.035, 0.03, retraso)),
  pop: [nota("sine", 320, 900, 0.09, 0.14)],
  hojas: [0, 0.05, 0.09, 0.15, 0.2, 0.27].map((retraso, i) => nota("sawtooth", 600 - i * 50, 200, 0.05, 0.025, retraso)),
  pio: [nota("sine", 2300, 3100, 0.07, 0.05), nota("sine", 2600, 3300, 0.07, 0.05, 0.1)],
  palo: [nota("triangle", 220, 130, 0.1, 0.12)],
  nada: [nota("sine", 220, 200, 0.12, 0.05)],
  // Las mejoras: pasitos de las escenas, el aleteo de Ulu, la risita del escondite, los animalitos y el «¡bravo!».
  pasitos: [0, 0.16, 0.32, 0.48].map((retraso) => nota("triangle", 180, 120, 0.05, 0.04, retraso)),
  aleteo: [0, 0.22, 0.44].map((retraso) => nota("triangle", 320, 140, 0.1, 0.05, retraso)),
  risita: [0, 0.1, 0.2, 0.3].map((retraso, i) => nota("sine", 880 + (i % 2) * 220, 1000 + (i % 2) * 220, 0.07, 0.06, retraso)),
  erizo: [nota("square", 700, 900, 0.06, 0.03), nota("square", 800, 1000, 0.06, 0.03, 0.1)],
  rana: [nota("sawtooth", 180, 260, 0.1, 0.05), nota("sawtooth", 200, 300, 0.16, 0.05, 0.16)],
  raton: [nota("sine", 1700, 2200, 0.06, 0.05), nota("sine", 1900, 2400, 0.06, 0.05, 0.12)],
  brillo: [1319, 1568, 2093].map((hz, i) => nota("sine", hz, hz, 0.12, 0.05, i * 0.09)),
  bravo: [523, 659, 784, 1047].map((hz, i) => nota("triangle", hz, hz, 0.18, 0.09, i * 0.12)),
  // El estanque: «croac» de rana (dos golpes graves), el mismo de lejos y bajito, el chapuzón y el bocado.
  croac: [nota("sawtooth", 150, 230, 0.09, 0.06), nota("sawtooth", 190, 140, 0.16, 0.06, 0.12)],
  croacLejos: [nota("sawtooth", 150, 230, 0.09, 0.02), nota("sawtooth", 190, 140, 0.16, 0.02, 0.12)],
  chapuzon: [nota("sine", 700, 160, 0.22, 0.1), nota("triangle", 1100, 400, 0.12, 0.04, 0.04)],
  nam: [nota("square", 420, 220, 0.05, 0.04), nota("square", 520, 300, 0.05, 0.04, 0.08)],
  // El berrido de cervatillo: dos balidos cortos y temblones.
  berrido: [nota("triangle", 620, 760, 0.1, 0.08), nota("triangle", 760, 540, 0.22, 0.07, 0.1), nota("triangle", 660, 520, 0.14, 0.05, 0.38)],
  // Los osos: un gruñido suave, el zumbido de las abejas y el estornudo de Turrón.
  grunido: [nota("sawtooth", 130, 95, 0.22, 0.05), nota("triangle", 180, 110, 0.3, 0.09, 0.12)],
  zumbido: [0, 0.12, 0.24, 0.36].map((retraso, i) => nota("sawtooth", 230 + (i % 2) * 25, 250 - (i % 2) * 25, 0.13, 0.03, retraso)),
  estornudo: [nota("triangle", 300, 620, 0.22, 0.07), nota("sawtooth", 900, 160, 0.14, 0.07, 0.3)],
  // El chapoteo suave de la tortuga y el chillido del águila, lejano.
  chapoteo: [nota("sine", 520, 180, 0.18, 0.05), nota("triangle", 800, 380, 0.1, 0.02, 0.05)],
  chillido: [nota("triangle", 2100, 1500, 0.22, 0.04), nota("triangle", 1900, 1200, 0.3, 0.035, 0.24)],
};

/** Los sonidos de la madriguera (mapa «La madriguera de los conejos»): uno corto para cada cosa, todo por código. */
export const NOTAS_CONEJOS: Readonly<Record<SonidoConejos, readonly NotaPecera[]>> = {
  // Bajar y subir: un tobogán de tierra, hacia abajo o hacia arriba.
  baja: [nota("sine", 700, 220, 0.35, 0.09), nota("triangle", 520, 160, 0.35, 0.04, 0.05)],
  sube: [nota("sine", 220, 700, 0.35, 0.09), nota("triangle", 160, 520, 0.35, 0.04, 0.05)],
  // Zanahoria: cuatro mordiscos que crujen.
  zanahoria: [0, 0.12, 0.24, 0.36].map((retraso) => nota("square", 620, 240, 0.05, 0.035, retraso)),
  // Caricia: un «mmm» dulce.
  caricia: [nota("sine", 780, 980, 0.18, 0.07), nota("sine", 980, 880, 0.22, 0.06, 0.18)],
  // Juegos: dos brincos de muelle.
  juega: [nota("triangle", 300, 760, 0.14, 0.09), nota("triangle", 380, 920, 0.14, 0.09, 0.2)],
  // «¡Cucú!»: dos notas, la segunda más grave.
  cucu: [nota("sine", 988, 988, 0.16, 0.1), nota("sine", 784, 784, 0.26, 0.1, 0.2)],
  // Escondite vacío: un «fff» de paja que no dice nada.
  vacio: [nota("triangle", 260, 190, 0.12, 0.05)],
  // «¡Bravo!»: cuatro notas hacia arriba. Empieza después del «cucú».
  bravo: [523, 659, 784, 1047].map((hz, i) => nota("triangle", hz, hz, 0.16, 0.09, 0.45 + i * 0.11)),
  // Las mejoras: cavar («tum»), la cueva que se abre, el «achís» de la bodega, el tambor, el tesoro y las semillitas.
  cava: [nota("triangle", 190, 110, 0.09, 0.08), nota("triangle", 230, 130, 0.07, 0.05, 0.1)],
  plop: [nota("sine", 220, 880, 0.18, 0.09), nota("triangle", 660, 990, 0.12, 0.06, 0.16)],
  achis: [nota("sine", 700, 1300, 0.1, 0.07), nota("sawtooth", 500, 180, 0.18, 0.06, 0.12)],
  tum: [nota("sine", 150, 80, 0.14, 0.1)],
  tesoro: [880, 1175, 1568, 2093].map((hz, i) => nota("sine", hz, hz, 0.14, 0.07, i * 0.09)),
  sopla: [nota("sawtooth", 900, 300, 0.2, 0.012)],
};

/**
 * El escondite del mueble de la pecera (issue 436): las puertas (un «ñiic» al abrir y un golpe de madera al cerrar) y
 * el maullido de dentro, bajito y apagado. Todo por código.
 */
export type SonidoEscondite = "abre" | "cierra" | "miau";
export const NOTAS_ESCONDITE: Readonly<Record<SonidoEscondite, readonly NotaPecera[]>> = {
  abre: [nota("triangle", 240, 520, 0.18, 0.07), nota("triangle", 190, 110, 0.07, 0.1, 0.16)],
  cierra: [nota("triangle", 480, 260, 0.1, 0.05), nota("triangle", 170, 90, 0.09, 0.1, 0.1)],
  miau: [nota("triangle", 520, 780, 0.12, 0.07), nota("triangle", 780, 440, 0.3, 0.07, 0.11)],
};

/** Noa: su «hola», el «puf» al cambiar de ropa, la patada a la pelota, el salto tras la pluma y pasar la página. */
export type SonidoNoa = "hola" | "puf" | "patada" | "salto" | "pagina";
export const NOTAS_NOA: Readonly<Record<SonidoNoa, readonly NotaPecera[]>> = {
  hola: [nota("triangle", 660, 660, 0.1, 0.07), nota("triangle", 880, 880, 0.16, 0.07, 0.11)],
  puf: [nota("sine", 500, 140, 0.22, 0.08), nota("triangle", 900, 1500, 0.14, 0.04, 0.16)],
  patada: [nota("triangle", 220, 120, 0.09, 0.1)],
  salto: [nota("sine", 340, 700, 0.14, 0.06)],
  pagina: [nota("sine", 900, 500, 0.08, 0.03)],
};

/**
 * El cepillado de dientes: la pasta que sale, el cepillo sobre los dientes, el bichito que salta, el que explota en
 * burbujas, el gordo que huye y la sonrisa limpia. Todo por código.
 */
export type SonidoCepillado = "pasta" | "frota" | "salta" | "seVa" | "gordoSeVa" | "sonrisa";
export const NOTAS_CEPILLADO: Readonly<Record<SonidoCepillado, readonly NotaPecera[]>> = {
  pasta: [nota("sine", 200, 500, 0.25, 0.1)],
  frota: [nota("triangle", 1100, 1500, 0.04, 0.03), nota("triangle", 1300, 900, 0.04, 0.025, 0.05)],
  salta: [nota("square", 350, 800, 0.18, 0.03)],
  seVa: [nota("sine", 500, 1200, 0.16, 0.1), nota("sine", 700, 1500, 0.1, 0.06, 0.09)],
  gordoSeVa: [nota("triangle", 600, 1400, 0.3, 0.09), nota("sine", 220, 660, 0.2, 0.1, 0.25)],
  sonrisa: [523, 659, 784, 1047].map((hz, i) => nota("triangle", hz, hz, 0.2, 0.08, 0.45 + i * 0.13)),
};

/** Motor de sonido de la casa. Se crea una vez por visita; el contexto de audio arranca con el primer toque. */
export function crearSonidoCasa(ajustesIniciales: Ajustes) {
  let ajustes = ajustesIniciales;
  let contexto: AudioContext | null = null;
  let salida: GainNode | null = null;
  let samples: SampleBank | null = null;
  let ronroneo: { parar: () => void } | null = null;
  let bucle: { tipo: BucleBano; parar: () => void } | null = null;
  let ultimoGolpe = -Infinity;
  const ultimoPide = new Map<number, number>();

  const preparar = () => {
    if (contexto) return contexto;
    contexto = contextoAudio();
    if (!contexto) return null;
    salida = busDeZona(contexto, ajustes.volumen);
    // Se cargan al usarse por primera vez (así las pruebas pueden leer los tonos sin cargar audio).
    void import("./catPartySamples").then(({ loadPartySamples }) => loadPartySamples()).then((banco) => { samples = banco; });
    return contexto;
  };
  const listo = () => {
    if (ajustes.silencio || ajustes.volumen <= 0) return null;
    const ctx = preparar();
    if (!ctx || !salida) return null;
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  };
  /** Toca una lista de notas cortas. */
  const tocarNotas = (notas: readonly NotaPecera[], tono = 1) => {
    const ctx = listo();
    if (!ctx || !salida) return;
    for (const { onda, desde, hasta, dura, volumen, retraso } of notas) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const inicio = ctx.currentTime + retraso;
      osc.type = onda;
      osc.frequency.setValueAtTime(desde * tono, inicio);
      osc.frequency.exponentialRampToValueAtTime(hasta * tono, inicio + dura);
      gain.gain.setValueAtTime(volumen, inicio);
      gain.gain.exponentialRampToValueAtTime(0.0001, inicio + dura);
      osc.connect(gain).connect(salida);
      osc.start(inicio);
      osc.stop(inicio + dura + 0.02);
    }
  };

  const tocarSample = (id: "miau-gatito-1" | "miau-gatito-2" | "plop-ovillo", tono: number, volumen: number) => {
    const ctx = listo();
    const buffer = samples?.[id];
    if (!ctx || !salida) return;
    if (!buffer) {
      // Sin samples todavía: un maullido sencillo con un oscilador que baja.
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(700 * tono, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(420 * tono, ctx.currentTime + 0.3);
      gain.gain.setValueAtTime(volumen * 0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.connect(gain).connect(salida);
      osc.start();
      osc.stop(ctx.currentTime + 0.36);
      return;
    }
    const fuente = ctx.createBufferSource();
    const gain = ctx.createGain();
    fuente.buffer = buffer;
    fuente.playbackRate.value = tono;
    gain.gain.value = volumen;
    fuente.connect(gain).connect(salida);
    fuente.start();
  };

  return {
    /** Llamar en el primer toque de la jugadora: el navegador solo deja sonar tras un gesto. */
    despertar: () => { listo(); },
    ajustar(nuevos: Ajustes) {
      ajustes = nuevos;
      if (salida) salida.gain.value = nuevos.volumen;
      if (nuevos.silencio) ronroneo?.parar();
    },
    maullar(mundo: number, tipo: Maullido, ahora = performance.now()) {
      if (tipo === "pide") {
        const ultimo = ultimoPide.get(mundo) ?? -Infinity;
        if (ahora - ultimo < PIDE_CADA_MS) return;
        ultimoPide.set(mundo, ahora);
      }
      const maullido = MAULLIDOS[tipo];
      tocarSample(maullido.sample, tonoDe(mundo) * maullido.tono, maullido.volumen);
    },
    bote() { tocarSample("plop-ovillo", 1, 0.5); },
    /** «Fiu» de la pluma al moverla deprisa: un silbido corto que sube. */
    fiu() {
      const ctx = listo();
      if (!ctx || !salida) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(900, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1600, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
      osc.connect(gain).connect(salida);
      osc.start();
      osc.stop(ctx.currentTime + 0.17);
    },
    /** Canción corta del gatito que canta. */
    cantar(mundo: number) {
      const ctx = listo();
      if (!ctx || !salida) return;
      CANCION.forEach((semitonos, indice) => {
        const inicio = ctx.currentTime + indice * NOTA_S;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.value = notaHz(mundo, semitonos);
        gain.gain.setValueAtTime(0.0001, inicio);
        gain.gain.exponentialRampToValueAtTime(0.12, inicio + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, inicio + NOTA_S * 0.95);
        osc.connect(gain).connect(salida!);
        osc.start(inicio);
        osc.stop(inicio + NOTA_S);
      });
    },
    /** Ronroneo grave y ondulado de la caricia; se para con `ronronear(false)`. */
    ronronear(activo: boolean) {
      if (!activo) { ronroneo?.parar(); ronroneo = null; return; }
      if (ronroneo) return;
      const ctx = listo();
      if (!ctx || !salida) return;
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const profundidad = ctx.createGain();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.value = 48;
      lfo.frequency.value = 22;
      profundidad.gain.value = 0.06;
      gain.gain.value = 0.06;
      lfo.connect(profundidad).connect(gain.gain);
      const filtro = ctx.createBiquadFilter();
      filtro.type = "lowpass";
      filtro.frequency.value = 260;
      osc.connect(filtro).connect(gain).connect(salida);
      osc.start();
      lfo.start();
      ronroneo = { parar: () => { gain.gain.setTargetAtTime(0, ctx.currentTime, 0.05); osc.stop(ctx.currentTime + 0.2); lfo.stop(ctx.currentTime + 0.2); } };
    },
    /** Sonido continuo del baño (agua o secador); `null` lo para. */
    bucleBano(tipo: BucleBano | null) {
      if (bucle?.tipo === tipo) return;
      bucle?.parar();
      bucle = null;
      const ctx = tipo ? listo() : null;
      if (!tipo || !ctx || !salida) return;
      const ruido = ctx.createBufferSource();
      const muestras = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const datos = muestras.getChannelData(0);
      for (let i = 0; i < datos.length; i++) datos[i] = Math.random() * 2 - 1;
      ruido.buffer = muestras;
      ruido.loop = true;
      const filtro = ctx.createBiquadFilter();
      filtro.type = tipo === "agua" ? "highpass" : "bandpass";
      filtro.frequency.value = tipo === "agua" ? 1800 : 700;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      gain.gain.setTargetAtTime(tipo === "agua" ? 0.08 : 0.06, ctx.currentTime, 0.05);
      ruido.connect(filtro).connect(gain).connect(salida);
      ruido.start();
      bucle = { tipo, parar: () => { gain.gain.setTargetAtTime(0, ctx.currentTime, 0.06); ruido.stop(ctx.currentTime + 0.3); } };
    },
    /** Golpe corto del baño: burbuja, cepillo o campanita (como mucho uno cada `GOLPE_BANO_CADA_MS`). */
    golpeBano(tipo: GolpeBano, ahora = performance.now()) {
      if (tipo !== "campanita" && ahora - ultimoGolpe < GOLPE_BANO_CADA_MS) return;
      ultimoGolpe = ahora;
      const ctx = listo();
      if (!ctx || !salida) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const inicio = ctx.currentTime;
      if (tipo === "burbuja") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(380 + Math.random() * 240, inicio);
        osc.frequency.exponentialRampToValueAtTime(900 + Math.random() * 300, inicio + 0.08);
        gain.gain.setValueAtTime(0.08, inicio);
        gain.gain.exponentialRampToValueAtTime(0.0001, inicio + 0.1);
      } else if (tipo === "cepillo") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(1600, inicio);
        gain.gain.setValueAtTime(0.025, inicio);
        gain.gain.exponentialRampToValueAtTime(0.0001, inicio + 0.05);
      } else {
        osc.type = "sine";
        osc.frequency.setValueAtTime(1318.5, inicio);
        osc.frequency.setValueAtTime(1760, inicio + 0.09);
        gain.gain.setValueAtTime(0.1, inicio);
        gain.gain.exponentialRampToValueAtTime(0.0001, inicio + 0.35);
      }
      osc.connect(gain).connect(salida);
      osc.start(inicio);
      osc.stop(inicio + 0.4);
    },
    /** Sonidos del cepillado; el del cepillo, espaciado como los golpes del baño. */
    cepillado(sonido: SonidoCepillado, ahora = performance.now()) {
      if (sonido === "frota") {
        if (ahora - ultimoGolpe < GOLPE_BANO_CADA_MS) return;
        ultimoGolpe = ahora;
      }
      tocarNotas(NOTAS_CEPILLADO[sonido]);
    },
    /** «Toc, toc» en la puerta: dos golpes graves de madera. */
    toc() {
      const ctx = listo();
      if (!ctx || !salida) return;
      [0, 0.22].forEach((retraso) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const inicio = ctx.currentTime + retraso;
        osc.type = "triangle";
        osc.frequency.setValueAtTime(220, inicio);
        osc.frequency.exponentialRampToValueAtTime(110, inicio + 0.08);
        gain.gain.setValueAtTime(0.35, inicio);
        gain.gain.exponentialRampToValueAtTime(0.0001, inicio + 0.12);
        osc.connect(gain).connect(salida!);
        osc.start(inicio);
        osc.stop(inicio + 0.14);
      });
    },
    /** El «clic» de la cámara: dos chasquidos cortos. */
    clic() {
      const ctx = listo();
      if (!ctx || !salida) return;
      [0, 0.07].forEach((retraso, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const inicio = ctx.currentTime + retraso;
        osc.type = "square";
        osc.frequency.setValueAtTime(i ? 1300 : 2100, inicio);
        gain.gain.setValueAtTime(0.06, inicio);
        gain.gain.exponentialRampToValueAtTime(0.0001, inicio + 0.04);
        osc.connect(gain).connect(salida!);
        osc.start(inicio);
        osc.stop(inicio + 0.05);
      });
    },
    /** Sonidos de la pecera: burbujas, ñam, chapoteo, el globo que se infla, un beso, la luz y las zetas. Cada uno, una o dos notas cortas. */
    pecera(tipo: SonidoPecera) {
      tocarNotas(NOTAS_PECERA[tipo]);
    },
    /** Puertas y maullido del escondite; el maullido, con el tono del gatito de dentro. */
    escondite(tipo: SonidoEscondite, mundo?: number) {
      tocarNotas(NOTAS_ESCONDITE[tipo], mundo === undefined ? 1 : tonoDe(mundo));
    },
    noa(tipo: SonidoNoa) {
      tocarNotas(NOTAS_NOA[tipo]);
    },
    /** Sonidos del bosque. */
    bosque(tipo: SonidoBosque) {
      tocarNotas(NOTAS_BOSQUE[tipo]);
    },
    /** Sonidos de la madriguera de los conejos. */
    conejos(tipo: SonidoConejos) {
      tocarNotas(NOTAS_CONEJOS[tipo]);
    },
    /** Sonidos de la jaula de hámsters, por el mismo bus que lo demás. */
    jaula(tipo: SonidoJaula) {
      tocarNotas(NOTAS_JAULA[tipo]);
    },
    cerrar() {
      ronroneo?.parar();
      ronroneo = null;
      bucle?.parar();
      bucle = null;
      soltarBus(salida);
      salida = null;
      contexto = null;
    },
  };
}
export type SonidoCasa = ReturnType<typeof crearSonidoCasa>;
