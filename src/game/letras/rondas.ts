import { catalogoDe, sinTilde, sonidoDeLetra, sonidoDePalabra } from "./catalogo.ts";
import { CUENTOS, LETRAS_JUNTAS, LIBROS, PREGUNTAS, RIMAS, type JuegoId, type Libro } from "./libros.ts";
import type { PalabraId, SonidoId } from "./sonidos.ts";

export type Opcion = { letra: string } | { palabra: PalabraId };
export type Ronda =
  | { tipo: "trazar"; letra: string; /** Sin guía se hace de memoria. */ guia: boolean; voz: SonidoId }
  | {
    tipo: "elegir";
    /** Lo que se enseña arriba: una letra, una palabra (sin su letra número `falta`, de `letrasDe`) o un dibujo. */
    muestra: { letra?: string; escrita?: PalabraId; falta?: number; dibujo?: PalabraId; /** Algo sobre la historia que se acaba de leer. */ pregunta?: SonidoId };
    opciones: readonly Opcion[];
    /** Antes de preguntar se enseña esta letra con su palabra. */
    presenta?: { letra: string; palabra: PalabraId };
    /** Cada opción, encima de una rana. */
    ranas?: boolean;
    buena: number;
    /** Lo que suena al empezar y al pedirlo; sin ello, hay que leer. */
    voz?: SonidoId;
    /** Lo que suena al acertar, seguido: la letra y su palabra, si hay de las dos. */
    alAcertar: readonly SonidoId[];
  }
  | { tipo: "juntar"; palabra: PalabraId; /** En sílabas o letra a letra. */ de: "silabas" | "letras"; enOrden: readonly string[]; /** Los trozos, desordenados. */ trozos: readonly string[]; voz: SonidoId }
  /** Un tablero de cartas boca abajo: cada letra y un dibujo que empieza por ella. */
  | { tipo: "parejas"; cartas: readonly Opcion[]; voz?: undefined }
  /** Una frase de la historia. No suena sola, que primero se lee; si aún no se puede, con `voz`, se escucha. */
  | { tipo: "frase"; frase: SonidoId; escena: string; voz?: SonidoId };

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
/** Con menos palabras que se puedan leer, «Lee y toca» se hace de oído. */
const MINIMO_PARA_LEER = 4;
/** Letra a letra, las palabras cortas. */
const LARGO_DEL_CORRAL = 5;

/** La buena entre otras `cuantas`, en cualquier sitio. */
function entreOtras(buena: Opcion, otras: readonly Opcion[], azar: Azar, cuantas = 2) {
  const opciones = barajar([buena, ...barajar(otras, azar).slice(0, cuantas)], azar);
  return { opciones, buena: opciones.indexOf(buena) };
}
/** Los trozos de una palabra, desordenados: nunca salen ya en orden. */
function desordenados(enOrden: readonly string[], azar: Azar) {
  let trozos = barajar(enOrden, azar);
  // Darles la vuelta no bastaría: OSO se lee igual.
  while (trozos.join() === enOrden.join()) trozos = [...trozos.slice(1), trozos[0]];
  return trozos;
}
const letras = (lista: readonly string[], menos: string): Opcion[] => lista.filter((letra) => letra !== menos).map((letra) => ({ letra }));

/** Las rondas de un juego de un libro. Cada juego nuevo es una entrada más. */
const RONDAS_DE: Readonly<Record<JuegoId, (libro: Libro, azar: Azar) => Ronda[]>> = {
  // En su orden, no al azar: aquí se aprenden.
  conoce: (libro, azar) => libro.letras.map((letra) => {
    const palabra = deEjemplo(libro, letra);
    return { tipo: "elegir", presenta: { letra, palabra }, muestra: { dibujo: palabra }, ...entreOtras({ letra }, letras(libro.letras, letra), azar, 1), voz: sonidoDeLetra(letra), alAcertar: [sonidoDeLetra(letra), "guia-de", sonidoDePalabra(palabra)] };
  }),
  trazar: (libro, azar) => {
    // Las dobles son dos letras: CH y LL no se trazan.
    const sueltas = libro.letras.filter((letra) => letra.length === 1);
    const conGuia = sueltas.map((letra): Ronda => ({ tipo: "trazar", letra, guia: true, voz: sonidoDeLetra(letra) }));
    const letra = barajar(sueltas, azar)[0];
    return [...conGuia, { tipo: "trazar", letra, guia: false, voz: sonidoDeLetra(letra) }];
  },
  suena: (libro, azar) => barajar(libro.letras, azar).map((letra) => ({
    tipo: "elegir", muestra: {}, ...entreOtras({ letra }, letras(libro.letras, letra), azar), voz: sonidoDeLetra(letra), alAcertar: [sonidoDeLetra(letra)],
  })),
  empieza: (libro, azar) => barajar(libro.letras, azar).map((letra) => {
    const { empiezaPor } = catalogoDe(libro.idioma);
    const buena = queEmpiezaPor(libro, letra, azar);
    const otras = palabrasHasta(libro).filter((palabra) => empiezaPor(palabra) !== letra).map((palabra) => ({ palabra }));
    return { tipo: "elegir", muestra: { letra }, ...entreOtras({ palabra: buena }, otras, azar), voz: sonidoDeLetra(letra), alAcertar: [sonidoDeLetra(letra), sonidoDePalabra(buena)] };
  }),
  juntar: (libro, azar) => {
    const { silabasDe } = catalogoDe(libro.idioma);
    return barajar(palabrasHasta(libro).filter((palabra) => silabasDe(palabra).length > 1), azar).slice(0, RONDAS).map((palabra) => ({
      tipo: "juntar", palabra, de: "silabas", enOrden: silabasDe(palabra), trozos: desordenados(silabasDe(palabra), azar), voz: sonidoDePalabra(palabra),
    }));
  },
  // Primero las cortas.
  corral: (libro, azar) => {
    const { escrita } = catalogoDe(libro.idioma);
    const cortas = palabrasHasta(libro).filter((palabra) => escrita(palabra).length <= LARGO_DEL_CORRAL && !LETRAS_JUNTAS[libro.idioma].test(escrita(palabra).toLowerCase()));
    return primeroLasSuyas(libro, barajar(cortas, azar)).slice(0, RONDAS)
      .sort((una, otra) => escrita(una).length - escrita(otra).length)
      .map((palabra) => ({ tipo: "juntar", palabra, de: "letras", enOrden: [...escrita(palabra)], trozos: desordenados([...escrita(palabra)], azar), voz: sonidoDePalabra(palabra) }));
  },
  // Un tablero de tres parejas y otro con las demás letras.
  parejas: (libro, azar) => [3, Math.min(libro.letras.length, 4)].map((parejas) => ({
    tipo: "parejas", cartas: barajar(barajar(libro.letras, azar).slice(0, parejas).flatMap((letra): Opcion[] => [{ letra }, { palabra: queEmpiezaPor(libro, letra, azar) }]), azar),
  })),
  // Las rimas son del idioma, no del libro.
  rimas: ({ idioma }, azar) => barajar<readonly PalabraId[]>(RIMAS[idioma], azar).slice(0, RONDAS).map((grupo) => {
    const [palabra, buena] = barajar(grupo, azar);
    const otras = (RIMAS[idioma] as readonly (readonly PalabraId[])[]).filter((otro) => otro !== grupo).map((otro) => ({ palabra: barajar(otro, azar)[0] }));
    return { tipo: "elegir", ranas: true, muestra: { dibujo: palabra, escrita: palabra }, ...entreOtras({ palabra: buena }, otras, azar), voz: sonidoDePalabra(palabra), alAcertar: [sonidoDePalabra(palabra), sonidoDePalabra(buena)] };
  }),
  // Sin voz hasta acertar: aquí se lee, y solo lo que lleva letras ya vistas. Con las vocales solas no hay de dónde: se escucha.
  lee: (libro, azar) => {
    const { empiezaPor, escrita, seLee } = catalogoDe(libro.idioma);
    const seLeen = palabrasHasta(libro).filter((palabra) => seLee(libro, escrita(palabra)));
    const leyendo = seLeen.length >= MINIMO_PARA_LEER;
    return primeroLasSuyas(libro, barajar(leyendo ? seLeen : libro.palabras, azar)).slice(0, RONDAS).map((palabra) => {
      const otras = barajar(palabrasHasta(libro).filter((otra) => otra !== palabra), azar);
      // Si hay otra que empieza igual, sale: con la primera letra no basta, hay que leerla entera.
      const parecida = otras.find((otra) => empiezaPor(otra) === empiezaPor(palabra)) ?? otras[0];
      const distintas = [parecida, otras.find((otra) => otra !== parecida)!].map((otra) => ({ palabra: otra }));
      return { tipo: "elegir", muestra: { escrita: palabra }, ...entreOtras({ palabra }, distintas, azar), ...(leyendo ? {} : { voz: sonidoDePalabra(palabra) }), alAcertar: [sonidoDePalabra(palabra)] };
    });
  },
  inicial: (libro, azar) => {
    const { empiezaPor } = catalogoDe(libro.idioma);
    return barajar(libro.palabras.filter((palabra) => libro.letras.includes(empiezaPor(palabra))), azar).slice(0, RONDAS).map((palabra) => ({
      tipo: "elegir", muestra: { dibujo: palabra }, ...entreOtras({ letra: empiezaPor(palabra) }, letras(libro.letras, empiezaPor(palabra)), azar), voz: sonidoDePalabra(palabra), alAcertar: [sonidoDeLetra(empiezaPor(palabra)), sonidoDePalabra(palabra)],
    }));
  },
  perdido: (libro, azar) => {
    const { letrasDe, sonidoAlDeletrear } = catalogoDe(libro.idioma);
    return barajar(libro.palabras, azar).flatMap((palabra): Ronda[] => {
      const huecos = letrasDe(palabra).flatMap((letra, n) => libro.letras.includes(letra.toLowerCase()) ? [n] : []);
      if (!huecos.length) return [];
      const falta = barajar(huecos, azar)[0];
      const letra = sinTilde(letrasDe(palabra)[falta]);
      return [{ tipo: "elegir", muestra: { dibujo: palabra, escrita: palabra, falta }, ...entreOtras({ letra }, letras(libro.letras, letra), azar), voz: sonidoDePalabra(palabra), alAcertar: [sonidoAlDeletrear(letra, palabra), sonidoDePalabra(palabra)] }];
    }).slice(0, RONDAS);
  },
  // Al acabar, una pregunta. Lo que se oye al acertar es la frase que lo contaba.
  cuento: (libro, azar) => {
    const { id, idioma } = libro;
    const { seLee, textoDe } = catalogoDe(idioma);
    const escenas = CUENTOS[idioma][id] ?? [];
    const frase = (n: number): SonidoId => `cuento-${id}-${n + 1}` as SonidoId;
    const leyendo = escenas.every((_, n) => seLee(libro, textoDe(frase(n)).rotulo));
    const frases = escenas.map((escena, n): Ronda => ({ tipo: "frase", frase: frase(n), escena, ...(leyendo ? {} : { voz: frase(n) }) }));
    const pregunta = PREGUNTAS[idioma][id];
    if (!pregunta) return frases;
    const voz: SonidoId = `cuento-${id}-pregunta`;
    return [...frases, { tipo: "elegir", muestra: { pregunta: voz }, ...entreOtras({ palabra: pregunta.buena }, pregunta.otras.map((palabra) => ({ palabra })), azar), voz, alAcertar: [sonidoDePalabra(pregunta.buena), `cuento-${id}-${pregunta.frase}`] }];
  },
};

/** La palabra con la que se enseña una letra: siempre la misma. */
export const deEjemplo = (libro: Libro, letra: string) => libro.palabras.find((palabra) => catalogoDe(libro.idioma).empiezaPor(palabra) === letra)!;
const queEmpiezaPor = (libro: Libro, letra: string, azar: Azar) => barajar(libro.palabras.filter((palabra) => catalogoDe(libro.idioma).empiezaPor(palabra) === letra), azar)[0];
/** Las del libro antes que las de los anteriores. */
const primeroLasSuyas = (libro: Libro, palabras: PalabraId[]) => palabras.sort((una, otra) => Number(libro.palabras.includes(otra)) - Number(libro.palabras.includes(una)));
/** Las palabras del libro y de los anteriores. */
const palabrasHasta = (libro: Libro) => LIBROS[libro.idioma].slice(0, LIBROS[libro.idioma].indexOf(libro) + 1).flatMap(({ palabras }) => palabras);

export const rondasDe = (libro: Libro, juego: JuegoId, azar: Azar = Math.random) => RONDAS_DE[juego](libro, azar);
