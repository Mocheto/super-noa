/**
 * Motor de «El suelo es lava», las pantallas de la isla de la dragoncita vistas desde arriba. El suelo es una cuadrícula de
 * losas que pasan de tierra a lava y de lava a tierra; Noa va de losa en losa y apaga las azules. Como en los suelos de luces
 * de las salas de juegos: rojo quema, azul se pisa. Reglas puras, sin página ni reloj propio: la sala es un dato
 * (`sueloSalas.ts`) y `pasoSuelo` avanza el estado un paso.
 *
 * Cada letra de `filas` es una losa; la primera fila es la del fondo y Noa empieza en la `I`:
 * - `#` roca, siempre firme; `*` roca con azul; `~` lava, siempre.
 * - `a`-`h` losa de un grupo, que es lava en los turnos que dice `turnos`; en mayúscula (`A`-`H`), además azul.
 * - `.` losa que se hunde después de pisarla y vuelve al rato; `o`, además azul.
 * - `?` tierra y `!` lava que al empezar se ven un momento y luego tapa la ceniza: al pisar se destapan. `+`, tierra así y azul.
 */
export type SalaSuelo = {
  id: string;
  /** Lo que dice el rótulo del principio (`minijuegos.suelo.truco`). */
  truco: "azul" | "tiembla" | "ola" | "hunde" | "recuerda" | "todo";
  filas: readonly string[];
  /** Segundos que dura cada turno, y los grupos que son lava en cada uno. Al acabar vuelven a empezar. */
  turno?: number;
  turnos?: readonly string[];
  /** Guindillas, por columna y fila. */
  guindillas: readonly (readonly [columna: number, fila: number])[];
};
export type Direccion = "arriba" | "abajo" | "izquierda" | "derecha";
export type Losa = "roca" | "tierra" | "avisa" | "lava" | "cuaja" | "ceniza";
export type SucesoSuelo = "salto" | "azul" | "guindilla" | "quema" | "ceniza" | "despejado" | "sale";

type Vuelo = { de: number; desde: number; dura: number; /** Cuánto sube, en losas. */ alto: number; como: "salto" | "quema" | "rebota" };
export type EstadoSuelo = {
  /** Segundos desde que se entró. */
  t: number;
  /** Losa de Noa (a la que va, si está en el aire). */
  en: number;
  vuelo: Vuelo | null;
  mira: -1 | 1;
  /** Última roca que pisó: ahí vuelve si se quema. */
  segura: number;
  azules: number[];
  /** Cuándo pasa a lava cada losa de las que se hunden. */
  hunde: Record<number, number>;
  /** Losas de ceniza ya destapadas. */
  vistas: number[];
  /** Hasta cuándo se ven las losas de ceniza. */
  ensena: number;
  fallos: number;
  recogidas: string[];
  /** Cuándo se apagó la última azul: el suelo se enfría y se acaba la sala. */
  despejado: number | null;
  fin: boolean;
};

export const PASO = 1 / 60;
/** Antes de ser lava, la losa avisa estos segundos. */
export const AVISO = 1.1;
/** Lo que la lava que va a ser tierra enseña la costra. */
export const CUAJA = .6;
/** Si la losa se vuelve lava con Noa encima, este ratito aún no quema. */
export const MARGEN = .25;
export const SALTO = .2;
const QUEMA = .75, REBOTA = .45, FIESTA = 1.7;
/** La que se hunde aguanta esto con Noa encima, esto otro cuando se va, y tarda esto en volver. */
const AGUANTA = 1.9, AL_IRSE = .35, VUELVE = 4.5;
const ENSENA = 4, REPASO = 2.2;

export const columnas = (sala: SalaSuelo) => sala.filas[0].length;
const letra = (sala: SalaSuelo, i: number) => sala.filas[Math.floor(i / columnas(sala))][i % columnas(sala)];
export const losas = (sala: SalaSuelo) => sala.filas.length * columnas(sala);
const esAzul = (c: string) => /[*o+A-H]/.test(c);
export const esRoca = (sala: SalaSuelo, i: number) => "#*I".includes(letra(sala, i));
export const azulesDe = (sala: SalaSuelo) => Array.from({ length: losas(sala) }, (_, i) => i).filter((i) => esAzul(letra(sala, i)));
export const idGuindilla = (sala: SalaSuelo, n: number) => `${sala.id}g${n}`;

export function empezarSuelo(sala: SalaSuelo, recogidas: readonly string[] = []): EstadoSuelo {
  const inicio = sala.filas.join("").search(/I/);
  return { t: 0, en: inicio, vuelo: null, mira: 1, segura: inicio, azules: [], hunde: {}, vistas: [], ensena: ENSENA, fallos: 0, recogidas: [...recogidas], despejado: null, fin: false };
}

/** Cómo está una losa y desde hace cuánto es lava. */
export function losaEn(sala: SalaSuelo, s: Pick<EstadoSuelo, "t" | "hunde" | "vistas" | "ensena">, i: number, t = s.t): { losa: Losa; lleva: number } {
  const c = letra(sala, i), como = (losa: Losa, lleva = Infinity) => ({ losa, lleva });
  if (c === "~") return como("lava");
  if (c === "." || c === "o") {
    const falta = (s.hunde[i] ?? Infinity) - t;
    if (falta > AVISO || falta <= -VUELVE) return como("tierra");
    return falta > 0 ? como("avisa") : -falta > VUELVE - CUAJA ? como("cuaja", -falta) : como("lava", -falta);
  }
  if ("?!+".includes(c)) return t >= s.ensena && !s.vistas.includes(i) ? como("ceniza") : como(c === "!" ? "lava" : "tierra");
  const { turno = 1, turnos } = sala, grupo = c.toLowerCase();
  if (esRoca(sala, i) || !turnos) return como("roca");
  const n = Math.floor(t / turno), va = t - n * turno, quema = (k: number) => turnos[(k + turnos.length) % turnos.length].includes(grupo);
  if (!quema(n)) return como(quema(n + 1) && turno - va <= AVISO ? "avisa" : "tierra");
  let lleva = va;
  for (let k = 1; k < turnos.length && quema(n - k); k++) lleva += turno;
  return como(!quema(n + 1) && turno - va <= CUAJA ? "cuaja" : "lava", lleva);
}

/** La losa de al lado, o -1 si se sale del suelo. */
export function vecina(sala: SalaSuelo, i: number, hacia: Direccion): number {
  const ancho = columnas(sala), c = i % ancho;
  if (hacia === "izquierda") return c ? i - 1 : -1;
  if (hacia === "derecha") return c < ancho - 1 ? i + 1 : -1;
  const otra = i + (hacia === "arriba" ? -ancho : ancho);
  return otra >= 0 && otra < losas(sala) ? otra : -1;
}

function pisar(sala: SalaSuelo, s: EstadoSuelo, sucesos: SucesoSuelo[]) {
  const { en } = s, c = letra(sala, en);
  if (c === "!") {
    // La ceniza escondía lava: salta atrás sin quemarse. Cada dos fallos se vuelve a ver el camino.
    const vuelve = s.vuelo!.de;
    if (!s.vistas.includes(en)) { s.vistas.push(en); s.fallos++; if (s.fallos % 2 === 0) s.ensena = s.t + REPASO; }
    s.en = vuelve; s.vuelo = { de: en, desde: s.t, dura: REBOTA, alto: .8, como: "rebota" };
    sucesos.push("ceniza");
    return;
  }
  if ("?+".includes(c) && !s.vistas.includes(en)) s.vistas.push(en);
  if (esRoca(sala, en)) s.segura = en;
  const ahora = losaEn(sala, s, en);
  if ((ahora.losa === "lava" || ahora.losa === "cuaja") && ahora.lleva >= MARGEN) return;
  if (".o".includes(c) && (s.hunde[en] === undefined || s.t - s.hunde[en] >= VUELVE)) s.hunde[en] = s.t + AGUANTA;
  if (esAzul(c) && !s.azules.includes(en)) {
    s.azules.push(en);
    sucesos.push("azul");
    if (s.azules.length === azulesDe(sala).length) { s.despejado = s.t; sucesos.push("despejado"); }
  }
  const ancho = columnas(sala);
  sala.guindillas.forEach(([columna, fila], n) => {
    const id = idGuindilla(sala, n);
    if (fila * ancho + columna === en && !s.recogidas.includes(id)) { s.recogidas.push(id); sucesos.push("guindilla"); }
  });
}

/** Avanza un paso. `hacia`: a qué losa de al lado quiere ir. Cambia `s` y devuelve lo que ha pasado. */
export function pasoSuelo(sala: SalaSuelo, s: EstadoSuelo, hacia: Direccion | null, dt = PASO): SucesoSuelo[] {
  const sucesos: SucesoSuelo[] = [];
  if (s.fin) return sucesos;
  s.t += dt;
  if (s.vuelo) {
    if (s.t - s.vuelo.desde < s.vuelo.dura) return sucesos;
    const { como } = s.vuelo;
    if (como === "salto") pisar(sala, s, sucesos);
    if (s.vuelo.como === como) s.vuelo = null;
    if (s.vuelo) return sucesos;
  }
  if (s.despejado !== null) {
    if (s.t - s.despejado >= FIESTA) { s.fin = true; sucesos.push("sale"); }
    return sucesos;
  }
  const { losa, lleva } = losaEn(sala, s, s.en);
  if ((losa === "lava" || losa === "cuaja") && lleva >= MARGEN) {
    s.vuelo = { de: s.en, desde: s.t, dura: QUEMA, alto: 1.7, como: "quema" };
    s.en = s.segura;
    sucesos.push("quema");
    return sucesos;
  }
  const otra = hacia ? vecina(sala, s.en, hacia) : -1;
  if (otra < 0) return sucesos;
  if (".o".includes(letra(sala, s.en))) s.hunde[s.en] = Math.min(s.hunde[s.en] ?? Infinity, s.t + AL_IRSE);
  s.vuelo = { de: s.en, desde: s.t, dura: SALTO, alto: .35, como: "salto" };
  s.en = otra;
  sucesos.push("salto");
  return sucesos;
}

/** Dónde se ve a Noa, en losas: columna, fila y cuánto sube. */
export function dondeNoa(sala: SalaSuelo, s: EstadoSuelo): { columna: number; fila: number; sube: number } {
  const ancho = columnas(sala), a = { columna: s.en % ancho, fila: Math.floor(s.en / ancho) };
  if (!s.vuelo) return { ...a, sube: 0 };
  const { de, desde, dura, alto } = s.vuelo, parte = Math.min(1, (s.t - desde) / dura);
  const c = de % ancho, f = Math.floor(de / ancho);
  return { columna: c + (a.columna - c) * parte, fila: f + (a.fila - f) * parte, sube: Math.sin(parte * Math.PI) * alto };
}
