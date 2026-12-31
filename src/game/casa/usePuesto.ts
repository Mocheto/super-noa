/**
 * El puesto de manzanas en marcha: la ventana, las comidas especiales (la tarta a la que acuden todos, el helado que
 * cambia de color y la galleta de las volteretas) y los juguetes (el viaje en tren, el castillo y las estrellas del
 * proyector). Las reglas y las medidas son de `casaPuesto.ts`; lo comprado se guarda fuera, en el progreso.
 */
import { useEffect, useRef, useState, type RefObject } from "react";
import type { CasaProgress, EstadoVida, RespuestaCuidado } from "./casa";
import { andando, type Andante, type Punto } from "./casaDeambular";
import type { SueloDeEstancia } from "./casaHabitacion";
import {
  ARCOIRIS_MS, BAJA_DEL_TREN, BRILLO_MS, comerEspecial, enElVagon, mesaDeTarta, MIGAS_MS, SITIO_CASTILLO, SITIO_TREN, TARTA_MS, VIAJE_MS, VOLTERETAS_MS,
} from "./casaPuesto";
import { PALETAS_ARCOIRIS } from "./casaGatoArte";
import type { SonidoCasa } from "./casaSonido";
import type { Temporizadores } from "../comun/temporizadores";
import { useEfimero } from "../comun/useTemporizadores";
import type { Especial, Juguete } from "../progreso/puesto";

type Tarta = { id: number; centro: Punto; total: number; faltan: { mundo: number; asiento: Punto }[] };
type Viaje = { mundo: number; desde: number };
/** Lo que tarda el gatito en comer antes de que se note lo que ha comido. */
const COMER_MS = 1400;
const PASO_MS = 150;
const cerca = (a: Punto, b: Punto) => Math.hypot(a.x - b.x, a.y - b.y) < 10;

export function usePuesto({
  temporizadores, casaRef, guardar, sonidoRef, reduceMotion, activo, enJardin, noche, juguetes, suelo, gatitos, lista, otros, puede, ocupado,
  gastar, responder, colocar, irGatito, cambiarAndante, traer, rapidosRef, seVanRef,
}: {
  temporizadores: Temporizadores;
  casaRef: RefObject<CasaProgress>;
  guardar: (casa: CasaProgress) => void;
  sonidoRef: RefObject<SonidoCasa | null>;
  reduceMotion: boolean;
  activo: boolean;
  enJardin: boolean;
  noche: boolean;
  juguetes: readonly Juguete[];
  suelo: Pick<SueloDeEstancia, "suelo">;
  gatitos: readonly number[];
  lista: readonly Andante[];
  /** Los gatitos en casa que están en la otra estancia y pueden venir. */
  otros: () => readonly number[];
  /** Puede moverse solo: ni arropado, ni en el dedo, ni con otra cosa entre manos. */
  puede: (mundo: number, indice: number) => boolean;
  /** Lo ha cogido el dedo o tiene el menú abierto: se baja del tren. */
  ocupado: (mundo: number) => boolean;
  /** Saca la comida de la cesta. */
  gastar: (especial: Especial) => void;
  responder: (respuesta: { gatito: number; tipo: RespuestaCuidado; cuidado: "comer"; corazon: boolean; desde: number; favorita?: boolean }, ms: number) => void;
  colocar: (mundo: number, punto: Punto, pose: EstadoVida, momento: number, hasta: number) => void;
  irGatito: (mundo: number, destino: Punto, pose: EstadoVida, segundos: number, momento: number) => void;
  cambiarAndante: (mundo: number, cambio: (andante: Andante) => Andante) => void;
  /** Trae a un gatito de la otra estancia por la puerta. */
  traer: (mundo: number, momento: number) => void;
  rapidosRef: RefObject<Set<number>>;
  seVanRef: RefObject<Set<number>>;
}) {
  const [abierto, setAbierto] = useState(false);
  const [tarta, setTarta] = useState<Tarta | null>(null);
  const tartaRef = useRef<Tarta | null>(null);
  const ponerTarta = (nueva: Tarta | null) => { tartaRef.current = nueva; setTarta(nueva); };
  /** Paleta arcoíris de cada gatito que ha comido helado, los que brillan y los que dan volteretas. */
  const [arcoiris, setArcoiris] = useState<Readonly<Record<number, number>>>({});
  const [brillan, setBrillan] = useState<readonly number[]>([]);
  const [voltean, setVoltean] = useState<readonly number[]>([]);
  const cuentaRef = useRef(0);
  const turnoRef = useRef<Record<number, number>>({});
  const [viaje, setViaje] = useState<Viaje | null>(null);
  const viajeRef = useRef<Viaje | null>(null);
  const ponerViaje = (nuevo: Viaje | null) => { viajeRef.current = nuevo; setViaje(nuevo); };
  const [estrellas, setEstrellas] = useState(true);
  /** Un juguete recién comprado: brilla, y el gatito más cercano va a probarlo en cuanto se vea la habitación. */
  const [estrenado, ponerEstrenado] = useEfimero<{ juguete: Juguete }>(temporizadores);
  const porProbarRef = useRef<Juguete | null>(null);

  /** Come: gusta siempre; con hambre, además, cuenta y da su corazón. */
  const comer = (mundo: number, momento: number) => {
    const resultado = comerEspecial(casaRef.current, mundo, new Date());
    if (resultado.casa !== casaRef.current) guardar(resultado.casa);
    sonidoRef.current?.maullar(mundo, "gracias");
    responder({ gatito: gatitos.indexOf(mundo), tipo: resultado.respuesta, cuidado: "comer", corazon: resultado.corazon, desde: momento, favorita: true }, COMER_MS);
  };
  /** Un efecto por gatito a la vez: si repite, vuelve a contar desde el principio. */
  const durante = (clave: number, ms: number, quitar: () => void) => {
    const turno = turnoRef.current[clave] = (turnoRef.current[clave] ?? 0) + 1;
    temporizadores.despues(ms, () => { if (turnoRef.current[clave] === turno) quitar(); });
  };

  /** La tarta en el suelo: acuden todos los que estén en casa, también de la otra estancia. */
  const dejarTarta = (punto: Punto, momento: number) => {
    if (tartaRef.current) return;
    const aqui = gatitos.filter(puede);
    const vienen = otros();
    if (!aqui.length && !vienen.length) return;
    const { centro, asientos } = mesaDeTarta(suelo, punto);
    gastar("tarta");
    sonidoRef.current?.golpeBano("campanita");
    // Los de más cerca eligen sitio primero.
    const porCerca = [...aqui].sort((a, b) => Math.abs(lista[gatitos.indexOf(a)].x - centro.x) - Math.abs(lista[gatitos.indexOf(b)].x - centro.x));
    const faltan = [...porCerca, ...vienen].slice(0, asientos.length).map((mundo, orden) => ({ mundo, asiento: asientos[orden] }));
    const id = ++cuentaRef.current;
    ponerTarta({ id, centro, total: faltan.length, faltan });
    for (const { mundo, asiento } of faltan) {
      seVanRef.current.delete(mundo);
      rapidosRef.current.add(mundo);
      if (vienen.includes(mundo)) traer(mundo, momento);
      irGatito(mundo, asiento, "sentarse", 3, momento);
    }
    temporizadores.despues(TARTA_MS, () => {
      if (tartaRef.current?.id !== id) return;
      tartaRef.current.faltan.forEach(({ mundo }) => rapidosRef.current.delete(mundo));
      ponerTarta(null);
    });
  };

  /** El helado o la galleta, a un gatito. */
  const darA = (indice: number, especial: Exclude<Especial, "tarta">, momento: number) => {
    const mundo = gatitos[indice];
    if (mundo === undefined || !puede(mundo, indice)) return;
    gastar(especial);
    seVanRef.current.delete(mundo);
    colocar(mundo, { x: lista[indice].x, y: lista[indice].y }, "sentarse", momento, momento + COMER_MS + (especial === "galleta" ? VOLTERETAS_MS : 1500));
    comer(mundo, momento);
    temporizadores.despues(COMER_MS, () => {
      sonidoRef.current?.golpeBano("campanita");
      if (especial === "helado") {
        const paleta = cuentaRef.current++ % PALETAS_ARCOIRIS.length;
        setArcoiris((actuales) => ({ ...actuales, [mundo]: paleta }));
        durante(mundo, ARCOIRIS_MS, () => setArcoiris((actuales) => Object.fromEntries(Object.entries(actuales).filter(([otro]) => Number(otro) !== mundo))));
        return;
      }
      const con = (actuales: readonly number[]) => actuales.includes(mundo) ? actuales : [...actuales, mundo];
      const sin = (actuales: readonly number[]) => actuales.filter((otro) => otro !== mundo);
      setBrillan(con);
      setVoltean(con);
      durante(-mundo, BRILLO_MS, () => setBrillan(sin));
      temporizadores.despues(VOLTERETAS_MS, () => setVoltean(sin));
    });
  };

  /** Dar la comida especial que lleva el dedo; la tarta se deja en el suelo. Si no hay a quién, no se gasta. */
  const dar = (especial: Especial, punto: Punto, indice: number, momento: number) => {
    if (especial === "tarta") dejarTarta(punto, momento);
    else if (indice >= 0) darA(indice, especial, momento);
  };

  /** Tocar un juguete: el gatito despierto más cercano va a usarlo; el proyector se enciende o se apaga. */
  const tocarJuguete = (juguete: Juguete, momento: number) => {
    sonidoRef.current?.clic();
    if (juguete === "proyector") setEstrellas((antes) => !antes);
    else mandarAUsar(juguete, momento);
  };
  const mandarAUsar = (juguete: "castillo" | "tren", momento: number) => {
    if (noche || (juguete === "tren" && viajeRef.current)) return;
    const sitio = juguete === "castillo" ? SITIO_CASTILLO : SITIO_TREN;
    const [mundo] = gatitos.filter((otro, indice) => puede(otro, indice) && viajeRef.current?.mundo !== otro && lista[indice].pose !== "dormir"
      // El que está o va al otro juguete se queda con él.
      && ![SITIO_CASTILLO, SITIO_TREN].some((otroSitio) => cerca(lista[indice].destino ?? lista[indice], otroSitio)))
      .sort((a, b) => Math.abs(lista[gatitos.indexOf(a)].x - sitio.x) - Math.abs(lista[gatitos.indexOf(b)].x - sitio.x));
    if (mundo === undefined) return;
    seVanRef.current.delete(mundo);
    rapidosRef.current.add(mundo);
    temporizadores.despues(6000, () => rapidosRef.current.delete(mundo));
    irGatito(mundo, sitio, sitio.para!, 8, momento);
  };

  // Cada paso: los que llegan a la tarta comen, y quien llega a la parada se sube al tren.
  const paso = () => {
    const momento = performance.now();
    if (porProbarRef.current && !enJardin) {
      if (porProbarRef.current !== "proyector") mandarAUsar(porProbarRef.current, momento);
      porProbarRef.current = null;
    }
    const mesa = tartaRef.current;
    if (mesa) {
      const llegados = mesa.faltan.filter(({ mundo, asiento }) => {
        const andante = lista[gatitos.indexOf(mundo)];
        return andante && !andando(andante) && cerca(andante, asiento);
      });
      if (llegados.length) {
        for (const { mundo } of llegados) {
          rapidosRef.current.delete(mundo);
          cambiarAndante(mundo, (andante) => ({ ...andante, mira: mesa.centro.x >= andante.x ? 1 : -1 }));
          comer(mundo, momento);
        }
        const faltan = mesa.faltan.filter((uno) => !llegados.includes(uno));
        ponerTarta({ ...mesa, faltan });
        if (!faltan.length) temporizadores.despues(MIGAS_MS, () => { if (tartaRef.current?.id === mesa.id) ponerTarta(null); });
      }
    }
    const actual = viajeRef.current;
    if (actual) {
      if (enJardin || noche || !gatitos.includes(actual.mundo) || ocupado(actual.mundo)) ponerViaje(null);
      else if (momento - actual.desde >= (reduceMotion ? 5000 : VIAJE_MS)) {
        ponerViaje(null);
        irGatito(actual.mundo, BAJA_DEL_TREN, "sentarse", 3, momento);
      }
    } else if (!enJardin && !noche && juguetes.includes("tren")) {
      const mundo = gatitos.find((otro, indice) => lista[indice].pose === "jugarSolo" && !andando(lista[indice]) && cerca(lista[indice], SITIO_TREN) && !ocupado(otro));
      if (mundo !== undefined) { ponerViaje({ mundo, desde: momento }); sonidoRef.current?.golpeBano("campanita"); }
    }
  };
  const pasoRef = useRef(paso);
  useEffect(() => { pasoRef.current = paso; });
  useEffect(() => {
    if (!activo) return;
    const reloj = window.setInterval(() => pasoRef.current(), PASO_MS);
    return () => window.clearInterval(reloj);
  }, [activo]);

  /** Los milisegundos del viaje en marcha (0 si no hay, o con movimiento tranquilo: el tren no se mueve). */
  const msDeViaje = (momento: number) => viajeRef.current && !reduceMotion ? Math.max(0, momento - viajeRef.current.desde) : 0;
  /** Si va en el tren, dónde lleva los pies. */
  const enTren = (mundo: number, momento: number) => viajeRef.current?.mundo === mundo ? enElVagon(msDeViaje(momento)) : null;
  return {
    abierto, abrir: () => { sonidoRef.current?.clic(); setAbierto(true); }, cerrar: () => setAbierto(false),
    tarta, dar, arcoiris, brillan, voltean, viaje, msDeViaje, enTren, estrellas, tocarJuguete, estrenado,
    estrenar: (juguete: Juguete) => {
      sonidoRef.current?.golpeBano("campanita");
      porProbarRef.current = juguete;
      setEstrellas(true);
      ponerEstrenado({ juguete }, 1600);
    },
    /** Quita la tarta al cambiar de estancia o al acostarlos. */
    recogerTarta: () => {
      tartaRef.current?.faltan.forEach(({ mundo }) => rapidosRef.current.delete(mundo));
      ponerTarta(null);
    },
  };
}
