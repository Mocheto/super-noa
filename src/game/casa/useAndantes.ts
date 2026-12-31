/**
 * Los gatitos que andan por la casa: quién está a la vista, dónde está cada uno, sus sitios de día y de noche, y las
 * órdenes con que la casa los mueve, y el bucle que los hace andar solos: cada paso, los que andan avanzan hacia su
 * destino y los que acaban lo que hacían deciden otra cosa (andar a un punto libre, ir a un sitio de interés, pedir…, o
 * irse solos a la otra estancia). Lo que manda sobre un gatito por encima de eso (el dedo, la pelota, la pluma) lo dice
 * la casa con `mandar`.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { bocadilloDe, casaLimpia, enCasaDe, type CasaProgress, type EstadoVida } from "./casa";
import { andando, avanzarAndante, decidir, ir as irA, nuevoAndante, parar as pararAndante, type Andante, type Punto } from "./casaDeambular";
import { HABITACION_CASA as HABITACION, type SitioInteres } from "./casaHabitacion";
import { PIES_DE_CAMA } from "./casaNoa";
import { cambiaSolo, estanciaDe, JARDIN, puertaDe, type Estancia } from "./casaJardin";
import { PASO_ANIMACION_MS } from "./useArteCasa";
import { RAPIDO_PUERTA } from "./useQuienEnCasa";

type Andantes = Record<number, Andante>;

/**
 * Lo que la casa manda sobre un gatito en este paso, antes de que ande solo: `suyo`, lo mueve otro (el juego de la
 * pelota) y no se toca; `queda`, se queda así este paso; `sigue`, así (por ejemplo, mirando a la pluma) y anda solo.
 */
export type Mando = "suyo" | { queda: Andante } | { sigue: Andante };

export function useAndantes({
  casa, estancia, esperando, saliendo, escondido, llegan, entrando, activo, noche, reduceMotion, sitiosExtra, casaRef, saliendoRef, miranFueraRef, mandar, alLlegarALaPuerta,
}: {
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
  /** La casa está a la vista (no en la llegada): solo entonces deciden qué hacer. */
  activo: boolean;
  noche: boolean;
  reduceMotion: boolean;
  /** Sitios de interés de más en la habitación: los juguetes comprados. */
  sitiosExtra: Readonly<Record<string, SitioInteres>>;
  casaRef: RefObject<CasaProgress>;
  saliendoRef: RefObject<readonly number[]>;
  /** Con lluvia o nieve, los gatitos van más a la ventana. */
  miranFueraRef: RefObject<boolean>;
  /** Lo que manda sobre el gatito `mundo` (en `indice`) en este paso, o nada. */
  mandar: (mundo: number, indice: number, andante: Andante, momento: number, ms: number) => Mando | null;
  /** Uno que se iba solo ha llegado a la puerta: pasa a la otra estancia. */
  alLlegarALaPuerta: (mundo: number) => void;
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
  // El último de casa se acurruca a los pies de la cama de Noa.
  const sitioNocheEnCasa = (mundo: number) => mundo === ordenEnCasa[ordenEnCasa.length - 1] ? PIES_DE_CAMA
    : HABITACION.sitiosNoche[Math.max(0, ordenEnCasa.indexOf(mundo)) % HABITACION.sitiosNoche.length];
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

  // Deambular: el bucle de cada paso.
  const avisosRef = useRef({ mandar, alLlegarALaPuerta, sitioDia, sitioNoche, sitiosExtra });
  useEffect(() => { avisosRef.current = { mandar, alLlegarALaPuerta, sitioDia, sitioNoche, sitiosExtra }; });
  useEffect(() => {
    let anterior = performance.now();
    const paso = window.setInterval(() => {
      const momento = performance.now();
      const ms = reduceMotion ? 60_000 : momento - anterior;
      anterior = momento;
      const actual = casaRef.current;
      const alguienPide = gatitos.some((mundo) => bocadilloDe(actual.gatitos[mundo]));
      const { mandar: mandarAhora, sitioDia: diaDe, sitioNoche: nocheDe, sitiosExtra: extra } = avisosRef.current;
      setAndantes((previos) => {
        const siguientes = { ...previos };
        gatitos.forEach((mundo, indice) => {
          let andante = siguientes[mundo];
          if (!andante) {
            // Primera vez: los recién rescatados entran por la puerta; los demás están en su sitio.
            andante = llegan.includes(mundo) && entrando
              ? irA(nuevoAndante(HABITACION.sitios.puerta, momento), diaDe(mundo), "sentarse", 2, momento)
              : nuevoAndante(noche ? nocheDe(mundo) : diaDe(mundo), momento, noche ? "dormir" : "sentarse");
          }
          const mando = mandarAhora(mundo, indice, andante, momento, ms);
          if (mando === "suyo") return;
          if (mando && "queda" in mando) { siguientes[mundo] = mando.queda; return; }
          if (mando) andante = mando.sigue;
          andante = avanzarAndante(andante, rapidosRef.current.has(mundo) ? ms * RAPIDO_PUERTA : ms, momento);
          if (activo && !andando(andante) && momento >= andante.hasta && !saliendoRef.current.includes(mundo)) {
            const otros = gatitos.filter((otro) => otro !== mundo).map((otro) => siguientes[otro]).filter((otro): otro is Andante => Boolean(otro));
            // De vez en cuando, uno se va solo a la otra estancia: anda hasta la puerta y sale.
            if (!seVanRef.current.has(mundo) && cambiaSolo(Math.random, noche)) {
              seVanRef.current.add(mundo);
              siguientes[mundo] = irA(andante, puertaDe(enJardin ? "jardin" : "habitacion", HABITACION), "sentarse", 0.2, momento);
              return;
            }
            if (seVanRef.current.has(mundo)) { siguientes[mundo] = andante; return; }
            andante = decidir(andante, actual.gatitos[mundo], otros, {
              habitacion: enJardin ? JARDIN : { ...HABITACION, sitios: { ...HABITACION.sitios, ...extra } }, noche, casaLimpia: casaLimpia(actual), alguienPide, sitioNoche: nocheDe(mundo), azar: Math.random, ahora: momento,
              miranFuera: miranFueraRef.current,
            });
          }
          siguientes[mundo] = andante;
        });
        return siguientes;
      });
    }, PASO_ANIMACION_MS);
    return () => window.clearInterval(paso);
    // `llegan` no cambia durante la visita; lo demás se lee de referencias.
  }, [activo, entrando, gatitos, noche, reduceMotion, enJardin]); // eslint-disable-line react-hooks/exhaustive-deps

  // Los que se iban solos, al llegar a la puerta, pasan a la otra estancia.
  useEffect(() => {
    for (const mundo of seVanRef.current) {
      const andante = andantes[mundo];
      if (!andante || andando(andante) || !gatitos.includes(mundo)) continue;
      seVanRef.current.delete(mundo);
      avisosRef.current.alLlegarALaPuerta(mundo);
    }
  }, [andantes, gatitos]);

  return {
    andantes, gatitos, lista, sitios, sitioDia, sitioNoche, seVanRef, rapidosRef, estadosRef,
    parar, poner, cambiar, colocar, ir, quitar, acercar, todosADormir,
  };
}
