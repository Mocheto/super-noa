/**
 * Los gatitos que andan por la casa: quién está a la vista, dónde está cada uno, sus sitios de día y de noche, y las
 * órdenes con que la casa los mueve. El bucle que los hace andar solos sigue en `CasaGatitos.tsx` y usa `todos`.
 */
import { useCallback, useMemo, useRef, useState } from "react";
import { enCasaDe, type CasaProgress, type EstadoVida } from "./casa";
import { andando, ir as irA, nuevoAndante, parar as pararAndante, type Andante, type Punto } from "./casaDeambular";
import { HABITACION_CASA as HABITACION } from "./casaHabitacion";
import { estanciaDe, JARDIN, type Estancia } from "./casaJardin";

type Andantes = Record<number, Andante>;

export function useAndantes({ casa, estancia, esperando, saliendo, escondido, llegan, entrando }: {
  casa: CasaProgress;
  /** La estancia que se ve. */
  estancia: Estancia;
  /** Los que esperan su turno para entrar por la puerta, y los que se van de paseo (en la habitación, hasta la puerta). */
  esperando: readonly number[];
  saliendo: readonly number[];
  /** El gatito escondido en el mueble de la pecera, si hay. */
  escondido: number | null;
  /** Los recién rescatados, que entran por la puerta mientras `entrando`. */
  llegan: readonly number[];
  entrando: boolean;
}) {
  const [andantes, setAndantes] = useState<Andantes>({});
  /** Gatitos que van solos hacia la puerta para cambiar de estancia. */
  const seVanRef = useRef(new Set<number>());
  /** Gatitos que andan deprisa (al salir de paseo o volver, o al colarse en el mueble). */
  const rapidosRef = useRef(new Set<number>());
  /** Lo último que hacía cada gatito, para que maúlle o cante al empezar algo. */
  const estadosRef = useRef<Record<number, EstadoVida>>({});

  // Solo los gatitos en casa (cinco como mucho) que están en esta estancia; los de paseo no están.
  // El escondido en el mueble no está a la vista: ni se toca, ni anda, ni sale en las fotos.
  const enJardin = estancia === "jardin";
  const presentes = [...new Set([...enCasaDe(casa).filter((mundo) => !esperando.includes(mundo) && mundo !== escondido && estanciaDe(casa, mundo) === estancia), ...(enJardin ? [] : saliendo)])].sort((a, b) => a - b).join(",");
  const gatitos = useMemo(() => presentes ? presentes.split(",").map(Number) : [], [presentes]);
  // Cada gatito en casa tiene su sitio de día y de noche, por su orden entre los de casa.
  const ordenEnCasa = enCasaDe(casa);
  const sitioDia = (mundo: number, donde: Estancia = estanciaDe(casa, mundo)) => {
    const sitios = donde === "jardin" ? JARDIN.sitiosDia : HABITACION.sitiosDia;
    return sitios[Math.max(0, ordenEnCasa.indexOf(mundo)) % sitios.length];
  };
  const sitioNocheEnCasa = (mundo: number) => HABITACION.sitiosNoche[Math.max(0, ordenEnCasa.indexOf(mundo)) % HABITACION.sitiosNoche.length];
  // En el jardín (de noche, antes de la hora de dormir), duermen sobre la hierba, en su sitio de día.
  const sitioNoche = (mundo: number) => estanciaDe(casa, mundo) === "jardin" ? sitioDia(mundo, "jardin") : sitioNocheEnCasa(mundo);
  // Dónde está cada gatito ahora (deambulan por todo el suelo); sin andante aún, en su sitio de día.
  const lista = gatitos.map((mundo) => andantes[mundo] ?? nuevoAndante(llegan.includes(mundo) && entrando ? HABITACION.sitios.puerta : sitioDia(mundo), 0));
  const sitios = lista.map((andante) => andante.x);

  /** El gatito `indice` de la lista deja de andar. */
  const parar = useCallback((indice: number) => {
    const mundo = gatitos[indice];
    if (mundo === undefined) return;
    setAndantes((actuales) => actuales[mundo] && andando(actuales[mundo]) ? { ...actuales, [mundo]: pararAndante(actuales[mundo], performance.now()) } : actuales);
  }, [gatitos]);
  /** Lo pone tal cual (un andante nuevo, o el que le da el juego de la pelota). */
  const poner = useCallback((mundo: number, andante: Andante) => setAndantes((actuales) => ({ ...actuales, [mundo]: andante })), []);
  /** Lo cambia, si ya está en la escena. */
  const cambiar = (mundo: number, cambio: (andante: Andante) => Andante) =>
    setAndantes((actuales) => actuales[mundo] ? { ...actuales, [mundo]: cambio(actuales[mundo]) } : actuales);
  /** Lo deja quieto en `punto` con `pose` hasta `hasta` (lo que tuviera de antes, como hacia dónde mira, se queda). */
  const colocar = (mundo: number, punto: Punto, pose: EstadoVida, momento: number, hasta: number) =>
    setAndantes((actuales) => ({ ...actuales, [mundo]: { ...(actuales[mundo] ?? nuevoAndante(punto, momento)), ...punto, destino: null, pose, desde: momento, hasta } }));
  /** Lo manda a `destino`, donde se queda `segundos` con `pose`. */
  const ir = (mundo: number, destino: Punto, pose: EstadoVida, segundos: number, momento: number) =>
    cambiar(mundo, (andante) => irA(andante, destino, pose, segundos, momento));
  /** Sale de la escena. */
  const quitar = (mundo: number) => setAndantes((actuales) => { const { [mundo]: _fuera, ...resto } = actuales; return resto; }); // eslint-disable-line @typescript-eslint/no-unused-vars
  /**
   * Los primeros de `elegir` (que mira dónde está cada uno) se acercan, uno a cada punto de `destinos`, y se sientan
   * allí `segundos` (a oler a un visitante o un mueble nuevo).
   */
  const acercar = (elegir: (actuales: Andantes) => number[], destinos: readonly Punto[], segundos: number, momento: number) =>
    setAndantes((actuales) => {
      const elegidos = elegir(actuales).slice(0, destinos.length);
      if (!elegidos.length) return actuales;
      const siguientes = { ...actuales };
      elegidos.forEach((mundo, orden) => { siguientes[mundo] = irA(actuales[mundo], destinos[orden], "sentarse", segundos, momento); });
      return siguientes;
    });
  /** A la hora de dormir, cada uno a su sitio de noche en la habitación. */
  const todosADormir = (momento: number) => setAndantes((actuales) => Object.fromEntries(Object.entries(actuales).map(([mundo, andante]) =>
    [mundo, irA({ ...andante, destino: null }, sitioNocheEnCasa(Number(mundo)), "dormir", 30, momento)])));

  return {
    andantes, gatitos, lista, sitios, sitioDia, sitioNoche, seVanRef, rapidosRef, estadosRef,
    parar, poner, cambiar, colocar, ir, quitar, acercar, todosADormir, todos: setAndantes,
  };
}
