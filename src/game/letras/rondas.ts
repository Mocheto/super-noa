import { empiezaPor, escrita, LIBROS, silabasDe, sonidoDeLetra, sonidoDePalabra, type JuegoId, type Libro, type PalabraId } from "./libros.ts";
import type { SonidoId } from "./sonidos.ts";

export type Opcion = { letra: string } | { palabra: PalabraId };
export type Ronda =
  | { tipo: "trazar"; letra: string; /** Sin guía solo se ve el punto de salida. */ guia: boolean; voz: SonidoId }
  | {
    tipo: "elegir";
    /** Lo que se enseña arriba: una letra, una palabra (con un hueco en `falta`) o un dibujo. */
    muestra: { letra?: string; escrita?: PalabraId; falta?: number; dibujo?: PalabraId };
    opciones: readonly Opcion[];
    buena: number;
    /** Lo que suena al empezar y al pedirlo; sin ello, hay que leer. */
    voz?: SonidoId;
    /** Lo que suena al acertar, seguido: la letra y su palabra, si hay de las dos. */
    alAcertar: readonly SonidoId[];
  }
  | { tipo: "juntar"; palabra: PalabraId; /** Los trozos, desordenados. */ trozos: readonly string[]; voz: SonidoId };

type Azar = () => number;

export function barajar<T>(lista: readonly T[], azar: Azar): T[] {
  const copia = [...lista];
  for (let n = copia.length - 1; n > 0; n--) {
    const otro = Math.floor(azar() * (n + 1));
    [copia[n], copia[otro]] = [copia[otro], copia[n]];
  }
  return copia;
}

/** Con cinco rondas se acaba antes de que canse. */
const RONDAS = 5;

/** La buena entre otras dos, en cualquier sitio. */
function entreOtras(buena: Opcion, otras: readonly Opcion[], azar: Azar) {
  const opciones = barajar([buena, ...barajar(otras, azar).slice(0, 2)], azar);
  return { opciones, buena: opciones.indexOf(buena) };
}
const letras = (lista: readonly string[], menos: string): Opcion[] => lista.filter((letra) => letra !== menos).map((letra) => ({ letra }));

/** Las rondas de un juego de un libro. Cada juego nuevo es una entrada más. */
const RONDAS_DE: Readonly<Record<JuegoId, (libro: Libro, azar: Azar) => Ronda[]>> = {
  trazar: (libro, azar) => {
    const conGuia = libro.letras.map((letra): Ronda => ({ tipo: "trazar", letra, guia: true, voz: sonidoDeLetra(letra) }));
    const letra = barajar(libro.letras, azar)[0];
    return [...conGuia, { tipo: "trazar", letra, guia: false, voz: sonidoDeLetra(letra) }];
  },
  suena: (libro, azar) => barajar(libro.letras, azar).map((letra) => ({
    tipo: "elegir", muestra: {}, ...entreOtras({ letra }, letras(libro.letras, letra), azar), voz: sonidoDeLetra(letra), alAcertar: [sonidoDeLetra(letra)],
  })),
  empieza: (libro, azar) => barajar(libro.letras, azar).map((letra) => {
    const buena = barajar(libro.palabras.filter((palabra) => empiezaPor(palabra) === letra), azar)[0];
    const otras = palabrasHasta(libro).filter((palabra) => empiezaPor(palabra) !== letra).map((palabra) => ({ palabra }));
    return { tipo: "elegir", muestra: { letra }, ...entreOtras({ palabra: buena }, otras, azar), voz: sonidoDeLetra(letra), alAcertar: [sonidoDeLetra(letra), sonidoDePalabra(buena)] };
  }),
  juntar: (libro, azar) => barajar(palabrasHasta(libro).filter((palabra) => silabasDe(palabra).length > 1), azar).slice(0, RONDAS).map((palabra) => {
    const enOrden = silabasDe(palabra);
    const trozos = barajar(enOrden, azar);
    // Que nunca salgan ya en orden.
    return { tipo: "juntar", palabra, trozos: trozos.join() === enOrden.join() ? [...trozos].reverse() : trozos, voz: sonidoDePalabra(palabra) };
  }),
  // Sin voz hasta acertar: aquí se lee.
  lee: (libro, azar) => barajar(libro.palabras, azar).slice(0, RONDAS).map((palabra) => ({
    tipo: "elegir", muestra: { escrita: palabra }, ...entreOtras({ palabra }, palabrasHasta(libro).filter((otra) => otra !== palabra).map((otra) => ({ palabra: otra })), azar), alAcertar: [sonidoDePalabra(palabra)],
  })),
  inicial: (libro, azar) => barajar(libro.palabras.filter((palabra) => libro.letras.includes(empiezaPor(palabra))), azar).slice(0, RONDAS).map((palabra) => ({
    tipo: "elegir", muestra: { dibujo: palabra }, ...entreOtras({ letra: empiezaPor(palabra) }, letras(libro.letras, empiezaPor(palabra)), azar), voz: sonidoDePalabra(palabra), alAcertar: [sonidoDeLetra(empiezaPor(palabra)), sonidoDePalabra(palabra)],
  })),
  perdido: (libro, azar) => barajar(libro.palabras, azar).flatMap((palabra): Ronda[] => {
    const huecos = [...escrita(palabra).toLowerCase()].flatMap((letra, n) => libro.letras.includes(letra) ? [n] : []);
    if (!huecos.length) return [];
    const falta = barajar(huecos, azar)[0];
    const letra = escrita(palabra)[falta].toLowerCase();
    return [{ tipo: "elegir", muestra: { dibujo: palabra, escrita: palabra, falta }, ...entreOtras({ letra }, letras(libro.letras, letra), azar), voz: sonidoDePalabra(palabra), alAcertar: [sonidoDeLetra(letra), sonidoDePalabra(palabra)] }];
  }).slice(0, RONDAS),
};

/** Las palabras del libro y de los anteriores. */
const palabrasHasta = (libro: Libro) => LIBROS.slice(0, LIBROS.indexOf(libro) + 1).flatMap(({ palabras }) => palabras);

export const rondasDe = (libro: Libro, juego: JuegoId, azar: Azar = Math.random) => RONDAS_DE[juego](libro, azar);
