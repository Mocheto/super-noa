/**
 * El escondite del mueble de la pecera (issue 436), en la casa: meter a un gatito, abrir y cerrar las puertas, los
 * maullidos y la salida sola al minuto, el que se cuela solo de día y la salida a la hora de dormir. Las reglas son
 * de `casaEscondite.ts`; aquí van su reloj y lo que hace la casa. No se guarda: cada visita empieza vacío.
 */
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { cuidar, enCasaDe, estadoDe, type CasaProgress, type Cuidado, type RespuestaCuidado } from "./casa";
import { andando, nuevoAndante, type Andante, type Punto } from "./casaDeambular";
import { cuandoSeCuela, ENTRADA_ESCONDITE, esconder, esconditeVacio, pasarRato, puedeEsconderse, sacar, tocarPuertas, type Escondite } from "./casaEscondite";
import { HABITACION_CASA as HABITACION } from "./casaHabitacion";
import type { EstadoVida } from "./casa";
import type { SonidoCasa } from "./casaSonido";
import type { Temporizadores } from "../comun/temporizadores";
import { useEfimero } from "../comun/useTemporizadores";

/** Cada cuánto mira la casa el escondite (maullidos y el minuto), cuánto dura el salto al salir y «¡CUCU!». */
const PASO_ESCONDITE_MS = 250;
const SALTO_ESCONDITE_MS = 700;
const CUCU_MS = 1600;

/** Lo que hay en el mueble, con su referencia al momento (para los relojes). Va antes que los gatitos: el escondido no se ve. */
export function useEstadoEscondite() {
  const [escondite, setEscondite] = useState<Escondite>(esconditeVacio);
  const esconditeRef = useRef(escondite);
  const ponerEscondite = useCallback((nuevo: Escondite) => { esconditeRef.current = nuevo; setEscondite(nuevo); }, []);
  return { escondite, esconditeRef, ponerEscondite };
}

type Responder = (respuesta: { gatito: number; tipo: RespuestaCuidado; cuidado: Cuidado; corazon: boolean; desde: number }) => void;

export function useEscondite({
  estado: { escondite, esconditeRef, ponerEscondite }, temporizadores, sonidoRef, casa, casaRef, guardar, responder,
  activo, decorando, enJardin, noche, nocheReloj, acostando, arropados, gatitos, andantes, botando, saliendo,
  ocupadoConElDedo, cogidoRef, seVanRef, rapidosRef, alMeter, estaLibre, ponerAndante, irGatito,
}: {
  estado: ReturnType<typeof useEstadoEscondite>;
  temporizadores: Temporizadores;
  sonidoRef: RefObject<SonidoCasa | null>;
  casa: CasaProgress;
  casaRef: RefObject<CasaProgress>;
  guardar: (casa: CasaProgress) => void;
  responder: Responder;
  /** La casa está a la vista (no en la llegada). */
  activo: boolean;
  decorando: boolean;
  enJardin: boolean;
  noche: boolean;
  nocheReloj: boolean;
  acostando: boolean;
  arropados: readonly number[];
  gatitos: readonly number[];
  andantes: Record<number, Andante>;
  botando: readonly number[];
  saliendo: readonly number[];
  /** Noa tiene un gatito en el dedo (o lo va a coger): el escondido espera para salir solo. */
  ocupadoConElDedo: () => boolean;
  cogidoRef: RefObject<unknown>;
  seVanRef: RefObject<Set<number>>;
  rapidosRef: RefObject<Set<number>>;
  /** El gatito se mete: la casa cierra su menú, si lo tenía abierto. */
  alMeter: (mundo: number) => void;
  /** No está ocupado en otra cosa (menú, baño, vestidor, pelota…): puede colarse solo. */
  estaLibre: (mundo: number) => boolean;
  ponerAndante: (mundo: number, andante: Andante) => void;
  irGatito: (mundo: number, destino: Punto, pose: EstadoVida, segundos: number, momento: number) => void;
}) {
  const [cucu, ponerCucu] = useEfimero<{ visto: true }>(temporizadores);
  /** Gatito que acaba de salir del mueble (salta o aparece). */
  const [delEscondite, ponerDelEscondite] = useEfimero<{ mundo: number }>(temporizadores);
  /** Gatito que anda hacia el mueble para colarse él solo. */
  const colandoRef = useRef<number | null>(null);

  /** El gatito se mete en el mueble y las puertas se cierran. Se queda apuntado delante, para cuando salga. */
  const meter = (mundo: number, momento: number) => {
    colandoRef.current = null;
    seVanRef.current.delete(mundo);
    rapidosRef.current.delete(mundo);
    alMeter(mundo);
    ponerEscondite(esconder(esconditeRef.current, mundo, momento));
    ponerAndante(mundo, { ...nuevoAndante(HABITACION.salidaEscondite, momento), mira: 1 });
    sonidoRef.current?.escondite("cierra");
  };
  /**
   * Salta fuera el que estaba dentro. Jugando (Noa abre o se le acaba el minuto), con «¡CUCU!» y, si tenía ganas, cuenta
   * como una pelota atrapada; a la hora de dormir sale sin más.
   */
  const salir = (mundo: number, momento: number, jugando: boolean) => {
    ponerDelEscondite({ mundo }, SALTO_ESCONDITE_MS);
    ponerAndante(mundo, { ...nuevoAndante(HABITACION.salidaEscondite, momento), hasta: momento + 2500 });
    if (!jugando) return;
    ponerCucu({ visto: true }, CUCU_MS);
    sonidoRef.current?.maullar(mundo, "gracias");
    const gatito = casaRef.current.gatitos[mundo];
    if (!gatito || estadoDe(gatito.necesidades.jugar) === "bien") return;
    const resultado = cuidar(casaRef.current, mundo, "pelota", new Date());
    guardar(resultado.casa);
    if (enJardin) return;
    // Su sitio en la lista cuando vuelva a verse.
    const indice = [...gatitos.filter((otro) => otro !== mundo), mundo].sort((a, b) => a - b).indexOf(mundo);
    responder({ gatito: indice, tipo: resultado.respuesta, cuidado: "pelota", corazon: resultado.corazon, desde: momento });
  };
  const abrirOCerrar = (momento: number) => {
    if (!activo || decorando) return;
    const resultado = tocarPuertas(esconditeRef.current);
    ponerEscondite(resultado.escondite);
    sonidoRef.current?.escondite(resultado.escondite.abierto ? "abre" : "cierra");
    if (resultado.sale !== null) salir(resultado.sale, momento, true);
  };
  /** A la hora de dormir, el escondido sale (y nadie se cuela ya). */
  const sacarADormir = (momento: number) => {
    if (colandoRef.current !== null) rapidosRef.current.delete(colandoRef.current);
    colandoRef.current = null;
    const resultado = sacar(esconditeRef.current);
    if (resultado.sale === null) return;
    ponerEscondite(resultado.escondite);
    sonidoRef.current?.escondite("abre");
    salir(resultado.sale, momento, false);
  };
  /** ¿Cabe en el mueble el gatito `mundo`? Nunca dormido ni arropado. */
  const cabe = (mundo: number) => puedeEsconderse(esconditeRef.current, {
    dormido: andantes[mundo] !== undefined && !andando(andantes[mundo]) && andantes[mundo].pose === "dormir",
    arropado: arropados.includes(mundo),
    horaDeDormir: acostando,
  });
  /** Con el teclado, se esconde el primer gatito despierto que haya en la habitación. */
  const esconderConTeclado = () => {
    if (!activo || decorando) return;
    const mundo = gatitos.find((candidato) => cabe(candidato) && !botando.includes(candidato) && !saliendo.includes(candidato));
    if (mundo !== undefined) meter(mundo, performance.now());
  };
  /** Lo que anda solo para colarse deja de hacerlo (lo ha cogido Noa por el camino). */
  const olvidarColarse = (mundo: number) => { if (colandoRef.current === mundo) colandoRef.current = null; };

  // El escondite: maúlla de vez en cuando y al minuto sale solo (no mientras Noa tiene un gatito en el dedo).
  const salirRef = useRef(salir);
  useEffect(() => { salirRef.current = salir; });
  const ocupadoRef = useRef(ocupadoConElDedo);
  useEffect(() => { ocupadoRef.current = ocupadoConElDedo; });
  const ocupado = escondite.gatito !== null;
  useEffect(() => {
    if (!ocupado) return;
    const reloj = window.setInterval(() => {
      const momento = performance.now();
      const rato = pasarRato(esconditeRef.current, momento, Math.random);
      esconditeRef.current = rato.escondite;
      if (rato.maulla && !enJardin && document.visibilityState !== "hidden") sonidoRef.current?.escondite("miau", rato.escondite.gatito!);
      if (!rato.seAcabo || ocupadoRef.current()) return;
      const resultado = sacar(rato.escondite);
      ponerEscondite(resultado.escondite);
      if (!enJardin) sonidoRef.current?.escondite("abre");
      if (resultado.sale !== null) salirRef.current(resultado.sale, momento, true);
    }, PASO_ESCONDITE_MS);
    return () => window.clearInterval(reloj);
  }, [ocupado, enJardin, ponerEscondite, sonidoRef, esconditeRef]);

  // Mandado de paseo desde «EN CASA»: deja el mueble vacío.
  useEffect(() => {
    if (escondite.gatito !== null && !enCasaDe(casa).includes(escondite.gatito)) ponerEscondite({ ...esconditeVacio(), abierto: escondite.abierto });
  }, [casa, escondite, ponerEscondite]);

  // A veces, una vez por visita y de día, uno se cuela solo: anda hasta el mueble y se mete.
  const [esperaColarse] = useState(() => cuandoSeCuela(Math.random));
  const colarseRef = useRef<() => boolean>(() => false);
  useEffect(() => {
    colarseRef.current = () => {
      if (noche || acostando) return true; // De noche no pasa: la ocasión se pierde.
      if (esconditeRef.current.gatito !== null) return true;
      if (enJardin || decorando || esconditeRef.current.abierto || cogidoRef.current || document.visibilityState === "hidden") return false;
      const candidatos = gatitos.filter((mundo) => andantes[mundo] && cabe(mundo) && estaLibre(mundo)
        && !botando.includes(mundo) && !saliendo.includes(mundo) && !seVanRef.current.has(mundo));
      const mundo = candidatos[Math.floor(Math.random() * candidatos.length)];
      if (mundo === undefined) return false;
      colandoRef.current = mundo;
      rapidosRef.current.add(mundo);
      irGatito(mundo, ENTRADA_ESCONDITE, "sentarse", 30, performance.now());
      return true;
    };
  });
  useEffect(() => {
    if (!activo || esperaColarse === null) return;
    let reintento: number | undefined;
    const espera = window.setTimeout(() => {
      // Si ahora no puede (Noa está en otra cosa), se mira otra vez un poco más tarde.
      if (colarseRef.current()) return;
      reintento = window.setInterval(() => { if (colarseRef.current()) window.clearInterval(reintento); }, 5000);
    }, esperaColarse);
    return () => { window.clearTimeout(espera); window.clearInterval(reintento); };
  }, [activo, esperaColarse]);
  // Al llegar al mueble se mete; si Noa lo para o lo coge por el camino, se le quita la idea.
  useEffect(() => {
    const mundo = colandoRef.current;
    if (mundo === null) return;
    const andante = andantes[mundo];
    if (!andante || andando(andante)) return;
    colandoRef.current = null;
    rapidosRef.current.delete(mundo);
    if (Math.hypot(andante.x - ENTRADA_ESCONDITE.x, andante.y - ENTRADA_ESCONDITE.y) < 2 && !noche && gatitos.includes(mundo) && cogidoRef.current === null) meter(mundo, performance.now());
  }, [andantes]); // eslint-disable-line react-hooks/exhaustive-deps

  // Si se hace de noche con la casa abierta, el escondido sale y va a dormir.
  useEffect(() => {
    if (nocheReloj) sacarADormir(performance.now());
  }, [nocheReloj]); // eslint-disable-line react-hooks/exhaustive-deps

  return { cucu, delEscondite, meter, abrirOCerrar, sacarADormir, cabe, esconderConTeclado, olvidarColarse };
}
