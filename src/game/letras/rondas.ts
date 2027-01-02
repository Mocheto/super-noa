import { catalogoDe, sinTilde, sonidoDeLetra, sonidoDePalabra } from "./catalogo.ts";
import { CUENTOS, LETRAS_JUNTAS, LIBROS, PREGUNTAS, RIMAS, type JuegoId, type Libro } from "./libros.ts";
import type { PalabraId, SonidoId } from "./sonidos.ts";
import { tieneTrazo } from "./trazos.ts";
import type { CuentaDeLetra } from "../progreso/letrasSabidas.ts";

export type Opcion = { letra: string; minuscula?: true } | { silaba: string } | { palabra: PalabraId };
export type Ronda =
  | { tipo: "trazar"; letra: string; /** Sin guía se hace de memoria. */ guia: boolean; voz: SonidoId }
  | {
    tipo: "elegir";
    /** Lo que se enseña arriba: una letra, una palabra (sin su letra número `falta`, de `letrasDe`) o un dibujo. */
    muestra: { letra?: string; escrita?: PalabraId; falta?: number; dibujo?: PalabraId; /** Algo sobre la historia que se acaba de leer. */ pregunta?: SonidoId; /** Escrita como en un libro de papel. */ minuscula?: true };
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
  | { tipo: "juntar"; /** Sin ella, se junta una sílaba suelta. */ palabra: PalabraId | null; /** En sílabas o letra a letra. */ de: "silabas" | "letras"; enOrden: readonly string[]; /** Los trozos, desordenados; puede sobrar alguno. */ trozos: readonly string[]; voz: SonidoId }
  /** Una palabra a mano, dibujando sus letras de una en una. */
  | { tipo: "escribir"; palabra: PalabraId; letras: readonly string[]; voz: SonidoId }
  /** Un tablero de cartas boca abajo: cada letra y un dibujo que empieza por ella. */
  | { tipo: "parejas"; cartas: readonly Opcion[]; voz?: undefined }
  /** Una frase de la historia. No suena sola, que primero se lee; si aún no se puede, con `voz`, se escucha. */
  | { tipo: "frase"; frase: SonidoId; escena: string; voz?: SonidoId; minuscula?: true };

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
/** Las que se escriben a mano en una partida, y con cuántas letras, si hay bastantes. */
const A_MANO = 3;
const LARGO_A_MANO = 4;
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
  suena: (libro, azar) => barajar(libro.letras, azar).map((letra) => laQueSuena(letra, libro.letras, azar)),
  // Primero se oye y se elige entre las de la misma consonante; después se hacen dos con sus letras, y una vocal de más.
  silabas: (libro, azar) => {
    const { silabasCon } = catalogoDe(libro.idioma);
    const consonantes = barajar(libro.letras.filter((letra) => silabasCon(letra).length), azar);
    const sonidoDe = (silaba: string) => `silaba-${silaba}` as SonidoId;
    const oidas = consonantes.map((letra): Ronda => {
      const [silaba, ...otras] = barajar(silabasCon(letra), azar);
      return { tipo: "elegir", muestra: {}, ...entreOtras({ silaba }, otras.map((otra) => ({ silaba: otra })), azar), voz: sonidoDe(silaba), alAcertar: [sonidoDe(silaba)] };
    });
    // La V va por su nombre, y «uve, a» no hace VA.
    const hechas = consonantes.filter((letra) => letra !== "v").slice(0, 2).map((letra): Ronda => {
      const [silaba, otra] = barajar(silabasCon(letra), azar);
      const enOrden = [letra, silaba.slice(letra.length)].map((trozo) => trozo.toUpperCase());
      return { tipo: "juntar", palabra: null, de: "letras", enOrden, trozos: barajar([...enOrden, otra.slice(letra.length).toUpperCase()], azar), voz: sonidoDe(silaba) };
    });
    return [...oidas.slice(0, RONDAS - hechas.length), ...hechas];
  },
  empieza: (libro, azar) => barajar(libro.letras, azar).map((letra) => elDibujoDe(libro, letra, azar)),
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
    return barajar(libro.palabras.filter((palabra) => libro.letras.includes(empiezaPor(palabra))), azar).slice(0, RONDAS).map((palabra) => laInicialDe(palabra, empiezaPor(palabra), libro.letras, azar));
  },
  // Con cualquier letra que se sepa trazar: aquí se copian, no hace falta haberlas leído. En el primer libro, NOA la primera.
  escribe: (libro, azar) => {
    const { escrita } = catalogoDe(libro.idioma);
    const conNoa = libro === LIBROS[libro.idioma][0] && libro.idioma !== "en";
    const sePuede = (palabra: PalabraId) => palabra !== "noa" && escrita(palabra).length <= LARGO_DEL_CORRAL && [...escrita(palabra).toLowerCase()].every(tieneTrazo);
    const cabe = (palabra: PalabraId) => Number(escrita(palabra).length > LARGO_A_MANO);
    const elegidas = primeroLasSuyas(libro, barajar(palabrasHasta(libro).filter(sePuede), azar)).sort((una, otra) => cabe(una) - cabe(otra));
    return [...(conNoa ? ["noa" as const] : []), ...elegidas].slice(0, A_MANO)
      .map((palabra) => ({ tipo: "escribir", palabra, letras: [...escrita(palabra).toLowerCase()], voz: sonidoDePalabra(palabra) }));
  },
  // Como las parejas, pero de la misma letra.
  minusculas: (libro, azar) => [3, Math.min(libro.letras.length, 4)].map((parejas) => ({
    tipo: "parejas", cartas: barajar(barajar(libro.letras, azar).slice(0, parejas).flatMap((letra): Opcion[] => [{ letra }, { letra, minuscula: true }]), azar),
  })),
  cuentito: (libro, azar) => RONDAS_DE.cuento(libro, azar).map((ronda) =>
    ronda.tipo === "frase" ? { ...ronda, minuscula: true } : ronda.tipo === "elegir" ? { ...ronda, muestra: { ...ronda.muestra, minuscula: true } } : ronda),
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

const laQueSuena = (letra: string, entre: readonly string[], azar: Azar): Ronda => ({
  tipo: "elegir", muestra: {}, ...entreOtras({ letra }, letras(entre, letra), azar), voz: sonidoDeLetra(letra), alAcertar: [sonidoDeLetra(letra)],
});
const laInicialDe = (palabra: PalabraId, letra: string, entre: readonly string[], azar: Azar): Ronda => ({
  tipo: "elegir", muestra: { dibujo: palabra }, ...entreOtras({ letra }, letras(entre, letra), azar), voz: sonidoDePalabra(palabra), alAcertar: [sonidoDeLetra(letra), sonidoDePalabra(palabra)],
});
function elDibujoDe(libro: Libro, letra: string, azar: Azar): Ronda {
  const { empiezaPor } = catalogoDe(libro.idioma);
  const buena = queEmpiezaPor(libro, letra, azar);
  const otras = palabrasHasta(libro).filter((palabra) => empiezaPor(palabra) !== letra).map((palabra) => ({ palabra }));
  return { tipo: "elegir", muestra: { letra }, ...entreOtras({ palabra: buena }, otras, azar), voz: sonidoDeLetra(letra), alAcertar: [sonidoDeLetra(letra), sonidoDePalabra(buena)] };
}

/** La palabra con la que se enseña una letra: siempre la misma. */
export const deEjemplo = (libro: Libro, letra: string) => libro.palabras.find((palabra) => catalogoDe(libro.idioma).empiezaPor(palabra) === letra)!;
const queEmpiezaPor = (libro: Libro, letra: string, azar: Azar) => barajar(libro.palabras.filter((palabra) => catalogoDe(libro.idioma).empiezaPor(palabra) === letra), azar)[0];
/** Las del libro antes que las de los anteriores. */
const primeroLasSuyas = (libro: Libro, palabras: PalabraId[]) => palabras.sort((una, otra) => Number(libro.palabras.includes(otra)) - Number(libro.palabras.includes(una)));
/** Las palabras del libro y de los anteriores. */
const palabrasHasta = (libro: Libro) => LIBROS[libro.idioma].slice(0, LIBROS[libro.idioma].indexOf(libro) + 1).flatMap(({ palabras }) => palabras);

export const rondasDe = (libro: Libro, juego: JuegoId, azar: Azar = Math.random) => RONDAS_DE[juego](libro, azar);

/** Una ronda con su libro y su juego: en el repaso van mezclados. */
export type Turno = { libro: Libro; juego: JuegoId; ronda: Ronda };
export const partidaDe = (libro: Libro, juego: JuegoId): readonly Turno[] => rondasDe(libro, juego).map((ronda) => ({ libro, juego, ronda }));

/** Con menos letras vistas no hay qué repasar. */
const MINIMO_DE_REPASO = 3;
const RONDAS_DE_REPASO = 6;
export type CuentasDeLetras = Readonly<Record<string, CuentaDeLetra>>;
/** Las letras de un idioma que ya han salido, primero las que más cuestan y después las menos vistas. */
export const letrasVistas = (idioma: Libro["idioma"], cuentas: CuentasDeLetras): { letra: string; cuesta: number; bien: number }[] =>
  LIBROS[idioma].flatMap((libro) => libro.letras).flatMap((letra) => cuentas[`${idioma}:${letra}`] ? [{ letra, ...cuentas[`${idioma}:${letra}`] }] : [])
    .sort((una, otra) => otra.cuesta - una.cuesta || una.bien - otra.bien);
export const hayRepaso = (idioma: Libro["idioma"], cuentas: CuentasDeLetras) => letrasVistas(idioma, cuentas).length >= MINIMO_DE_REPASO;

/** El repaso: las letras que más cuestan, de todos los libros, con un juego distinto cada vez. La que cuesta sale dos veces. */
export function partidaDeRepaso(idioma: Libro["idioma"], cuentas: CuentasDeLetras, azar: Azar = Math.random): readonly Turno[] {
  const vistas = letrasVistas(idioma, cuentas), todas = vistas.map(({ letra }) => letra);
  const cuestan = vistas.filter(({ cuesta }) => cuesta > 0).slice(0, RONDAS_DE_REPASO / 2).map(({ letra }) => letra);
  const resto = todas.filter((letra) => !cuestan.includes(letra));
  const elegidas = [...cuestan, ...resto, ...barajar(todas, azar)].slice(0, RONDAS_DE_REPASO - cuestan.length);
  return [...elegidas, ...cuestan].map((letra, n): Turno => {
    const libro = LIBROS[idioma].find(({ letras: suyas }) => suyas.includes(letra))!;
    const juego = (["suena", "trazar", "empieza", "inicial", "suena"] as const)[n % 5];
    if (juego === "trazar" && letra.length === 1) return { libro, juego, ronda: { tipo: "trazar", letra, guia: true, voz: sonidoDeLetra(letra) } };
    if (juego === "empieza") return { libro, juego, ronda: elDibujoDe(libro, letra, azar) };
    if (juego === "inicial") return { libro, juego, ronda: laInicialDe(queEmpiezaPor(libro, letra, azar), letra, todas, azar) };
    return { libro, juego: "suena", ronda: laQueSuena(letra, todas, azar) };
  });
}
