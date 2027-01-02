import { sonidoDeLetra, sonidoDePalabra, type Catalogo } from "./catalogo.ts";
import type { JuegoId } from "./libros.ts";
import type { Opcion, Ronda, Turno } from "./rondas.ts";
import type { PalabraId, SonidoId } from "./sonidos.ts";

/** Las reglas de cada ronda, sin pantalla: qué pasa al tocar algo, qué se dice y cómo se ayuda. Las pintan `JuegoDeLetras.tsx` y sus rondas. */
type De<T extends Ronda["tipo"]> = Extract<Ronda, { tipo: T }>;
/** Lo que trae un toque: cómo queda la ronda, el efecto que suena, lo que se dice y, si con él se acaba, lo que se dice al acertar. */
export type Jugada<Estado> = { estado: Estado; efecto?: "stomp" | "yarn"; dice?: readonly SonidoId[]; bien?: readonly SonidoId[] };

/** Con estos fallos brilla la buena. */
export const FALLOS_CON_AYUDA = 2;
/** Leer una frase lleva su tiempo: se le deja el doble antes de ayudar. */
const LEYENDO_MS = 16_000;

export const sonidoDe = (opcion: Opcion) => "letra" in opcion ? sonidoDeLetra(opcion.letra) : "silaba" in opcion ? `silaba-${opcion.silaba}` as SonidoId : sonidoDePalabra(opcion.palabra);

/** Lo que explica la voz en esta ronda. */
export const guiaDe = (juego: JuegoId, ronda: Ronda): SonidoId => {
  if (ronda.tipo === "trazar" && !ronda.guia) return "guia-sola";
  if (ronda.tipo === "elegir" && ronda.muestra.pregunta) return "guia-pregunta";
  if (ronda.tipo === "frase" && ronda.voz) return "guia-oye-cuento";
  if (juego === "lee" && ronda.voz) return "guia-oye-palabra";
  if (juego === "silabas" && ronda.tipo === "juntar") return "guia-silaba-junta";
  return `guia-${juego}`;
};
/** Las que no son la del juego se escriben en el bocadillo tal como se dicen. */
export const esOtraGuia = (juego: JuegoId, guia: SonidoId) => guia !== `guia-${juego}` && guia !== "guia-sola";
/** La guía se dice al empezar y cuando cambia; al conocer las letras, siempre, que es la pregunta. */
export const seDiceLaGuia = (partida: readonly Turno[], puesto: number) => {
  const guia = ({ juego, ronda }: Turno) => guiaDe(juego, ronda);
  return puesto === 0 || partida[puesto].juego === "conoce" || guia(partida[puesto]) !== guia(partida[puesto - 1]);
};
/** La letra que se ha puesto a prueba, si es una: en «Conoce las letras» no, que se acaba de decir. */
export function letraPuestaAPrueba(ronda: Ronda): string | null {
  if (ronda.tipo === "trazar") return ronda.letra;
  if (ronda.tipo !== "elegir" || ronda.presenta) return null;
  const buena = ronda.opciones[ronda.buena];
  return ronda.muestra.letra ?? ("letra" in buena ? buena.letra : null);
}

/** Los dibujos entre los que se elige, por su nombre. Al leer una palabra no, que daría la respuesta. */
const nombresDe = (ronda: Ronda): readonly SonidoId[] => {
  if (ronda.tipo !== "elegir" || !ronda.voz || (ronda.muestra.escrita && !ronda.muestra.dibujo)) return [];
  return ronda.opciones.flatMap((opcion) => "palabra" in opcion ? [sonidoDePalabra(opcion.palabra)] : []);
};
/** Lo que se oye al empezar y al pedirlo. `trazo`, el que toca al dibujar. */
export const loQueSuena = (ronda: Ronda, guia: SonidoId | null, trazo: SonidoId | null): SonidoId[] =>
  [...(guia ? [guia] : []), ...(ronda.voz ? [ronda.voz] : []), ...(trazo ? [trazo] : []), ...nombresDe(ronda)];

/** Cómo se presenta una letra. */
export const presentacion = ({ letra, palabra }: { letra: string; palabra: PalabraId }): readonly SonidoId[] => ["guia-esta", sonidoDeLetra(letra), "guia-de", sonidoDePalabra(palabra)];

/** Cuántas veces se ayuda a quien se queda parado, y cada cuánto. */
export const ayudasDe = (ronda: Ronda): { cuantas: number; cadaMs?: number } =>
  ronda.tipo === "frase" ? { cuantas: 1, cadaMs: LEYENDO_MS } : { cuantas: ronda.tipo === "trazar" || ronda.tipo === "escribir" || ronda.tipo === "parejas" ? 2 : 3 };

/** La segunda ayuda: sin dar la respuesta, algo más de donde tirar. */
function pistaDe(ronda: Ronda, guia: SonidoId, catalogo: Catalogo): readonly SonidoId[] {
  const { despacio, despacioYEntera } = catalogo;
  if (ronda.tipo === "juntar") return ronda.de === "silabas" && ronda.palabra ? despacioYEntera(ronda.palabra) : [...ronda.enOrden.map((trozo) => sonidoDelTrozo(ronda, trozo, catalogo)), ronda.voz];
  if (ronda.tipo !== "elegir") return ["guia-animo"];
  const { muestra, opciones, buena, voz } = ronda;
  // Leída despacio, pero sin decirla entera: juntarla le toca a quien lee.
  if (!voz) return [guia, ...despacio(muestra.escrita!, true)];
  if (muestra.letra) { const suya = opciones[buena]; return [voz, "guia-de", ...("palabra" in suya ? despacio(suya.palabra) : [])]; }
  const suya = opciones[buena];
  // La sílaba, en sus dos letras.
  if ("silaba" in suya) return [sonidoDeLetra(suya.silaba.slice(0, -1)), sonidoDeLetra(suya.silaba.slice(-1)), voz];
  const palabra = muestra.dibujo ?? muestra.escrita;
  return palabra ? despacioYEntera(palabra) : ronda.alAcertar;
}
/** La ayuda número `vez`: repetir la pregunta, una pista y, al final, que brille la buena. */
export function ayudaDe(ronda: Ronda, guia: SonidoId, vez: number, trazo: SonidoId | null, catalogo: Catalogo): { dice: readonly SonidoId[]; brilla?: true } {
  if (ronda.tipo === "frase") return { dice: ["guia-tocala"] };
  if ((ronda.tipo === "trazar" || ronda.tipo === "escribir") && trazo) return { dice: ["guia-punto", trazo] };
  if (ronda.tipo === "trazar" || ronda.tipo === "escribir" || vez === 1) return { dice: loQueSuena(ronda, guia, trazo) };
  return vez === 2 ? { dice: pistaDe(ronda, guia, catalogo) } : { dice: ["guia-brilla"], brilla: true };
}

/** Las opciones ya falladas. */
export type Falladas = readonly number[];
export function tocarOpcion(ronda: De<"elegir">, falladas: Falladas, n: number, guia: SonidoId): Jugada<Falladas> {
  const { muestra, opciones, buena, voz } = ronda;
  if (n === buena) return { estado: falladas, bien: ronda.alAcertar };
  const estado = [...falladas, n];
  // Qué ha tocado y qué se busca; al leer, sin decir la buena.
  const busca: readonly SonidoId[] = muestra.pregunta ? ["guia-otra-vez", muestra.pregunta] : voz ? [Object.keys(muestra).length === 0 || ronda.presenta ? "guia-buscamos" : guia, voz] : ["guia-otra-vez"];
  return { estado, efecto: "stomp", dice: ["letra" in opciones[n] ? "guia-esa" : "guia-eso", sonidoDe(opciones[n]), ...(estado.length >= FALLOS_CON_AYUDA ? ["guia-brilla"] as const : busca)] };
}

/** Los trozos puestos, en orden; el que se acaba de fallar, y los fallos seguidos en esta casilla. */
export type Puestos = { puestas: readonly number[]; mal: number | null; fallos: number };
export const SIN_PONER: Puestos = { puestas: [], mal: null, fallos: 0 };
/** El trozo que va ahora. */
export const trozoQueToca = ({ trozos, enOrden }: De<"juntar">, { puestas }: Puestos) => trozos.findIndex((trozo, n) => trozo === enOrden[puestas.length] && !puestas.includes(n));
export const sonidoDelTrozo = (ronda: De<"juntar">, trozo: string, { sonidoAlDeletrear, sonidoDeSilaba }: Catalogo) => !ronda.palabra ? sonidoDeLetra(trozo) : ronda.de === "letras" ? sonidoAlDeletrear(trozo, ronda.palabra) : sonidoDeSilaba(trozo);
export function tocarTrozo(ronda: De<"juntar">, { puestas, fallos }: Puestos, n: number, catalogo: Catalogo): Jugada<Puestos> {
  const { enOrden, trozos, voz } = ronda;
  const suena = (trozo: string) => sonidoDelTrozo(ronda, trozo, catalogo), va = enOrden[puestas.length];
  if (trozos[n] !== va) return {
    estado: { puestas, mal: n, fallos: fallos + 1 }, efecto: "stomp",
    dice: [suena(trozos[n]), ...(fallos + 1 >= FALLOS_CON_AYUDA ? ["guia-brilla"] as const : ["guia-va", suena(va)] as const)],
  };
  const estado = { puestas: [...puestas, n], mal: null, fallos: 0 };
  return estado.puestas.length < enOrden.length ? { estado, dice: [suena(va)] } : { estado, bien: [suena(va), voz] };
}

/** Las cartas a la vista sin pareja y las ya emparejadas. */
export type Mesa = { giradas: readonly number[]; halladas: readonly number[] };
export const MESA_TAPADA: Mesa = { giradas: [], halladas: [] };
/** `seTapan`: las dos que se ven no van juntas, y se vuelven a tapar solas. `null` si tocarla no hace nada. */
export function girarCarta({ cartas }: De<"parejas">, { giradas, halladas }: Mesa, n: number, { empiezaPor }: Catalogo): Jugada<Mesa> & { seTapan?: true } | null {
  if (halladas.includes(n) || (giradas.length === 1 && giradas[0] === n)) return null;
  const dice = [sonidoDe(cartas[n])];
  // Con dos a la vista, tocar otra, o una de ellas, no espera a que se tapen.
  if (giradas.length !== 1) return { estado: { giradas: [n], halladas }, efecto: "yarn", dice };
  const dos = [giradas[0], n];
  const [una, otra] = dos.map((cual) => { const carta = cartas[cual]; return "letra" in carta ? carta.letra : "palabra" in carta ? empiezaPor(carta.palabra) : carta.silaba; });
  if (una !== otra) return { estado: { giradas: dos, halladas }, efecto: "yarn", dice, seTapan: true };
  const estado = { giradas: [], halladas: [...halladas, ...dos] };
  // Primero la letra.
  const dicho = [...new Set(dos.map((cual) => cartas[cual]).sort((carta) => "letra" in carta ? -1 : 1).map(sonidoDe))];
  return estado.halladas.length === cartas.length ? { estado, bien: dicho } : { estado, efecto: "yarn", dice: dicho };
}
