/**
 * El jardín y la puerta del corazón: pasar de una estancia a otra (Noa o un gatito), botar en la colchoneta, las
 * mariposas que se posan, regar los maceteros y las fichas del tablero, que llevan hasta un gatito también en la otra
 * estancia. Las reglas son de `casaJardin.ts`; aquí van sus tiempos.
 */
import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type RefObject } from "react";
import { estadoDe, type CasaProgress, type Cuidado, type EstadoVida, type RespuestaCuidado } from "./casa";
import { ir, nuevoAndante, type Andante, type Punto } from "./casaDeambular";
import { HABITACION_CASA as HABITACION } from "./casaHabitacion";
import {
  BAJA_EN, BOTA_EN, botar, BOTAR_MS, BOTES, dondeSePosa, estanciaDe, jugarDeUnaVez, llevarA, maceteroPorRegar, MARIPOSAS, mariposaBajo, masCercano,
  POSARSE_MS, posicionPosada, puertaDe, regar, vueloDeMariposa, type Estancia, type Posada,
} from "./casaJardin";
import type { SonidoCasa } from "./casaSonido";
import type { Temporizadores } from "../comun/temporizadores";
import { useEfimero } from "../comun/useTemporizadores";

/** Lo que dura el saltito del gatito al tocar su ficha. */
const SALUDO_MS = 900;

type Responder = (respuesta: { gatito: number; tipo: RespuestaCuidado; cuidado: Cuidado; corazon: boolean; desde: number }) => void;

export function useJardin({
  estancia, setEstancia, temporizadores, casaRef, guardar, sonidoRef, responder, reduceMotion, acostando,
  gatitos, lista, sitioDia, pararGatito, colocar, cambiarAndante, ponerAndante, centrar, alCruzar, alRegar,
}: {
  estancia: Estancia;
  setEstancia: (estancia: Estancia) => void;
  temporizadores: Temporizadores;
  casaRef: RefObject<CasaProgress>;
  guardar: (casa: CasaProgress) => void;
  sonidoRef: RefObject<SonidoCasa | null>;
  responder: Responder;
  reduceMotion: boolean;
  acostando: boolean;
  gatitos: readonly number[];
  lista: readonly Andante[];
  sitioDia: (mundo: number, donde?: Estancia) => Punto;
  pararGatito: (indice: number) => void;
  colocar: (mundo: number, punto: Punto, pose: EstadoVida, momento: number, hasta: number) => void;
  cambiarAndante: (mundo: number, cambio: (andante: Andante) => Andante) => void;
  ponerAndante: (mundo: number, andante: Andante) => void;
  centrar: (x: number) => void;
  /** Noa cruza la puerta hacia `estancia`: la casa abre al visitante, coloca la vista y cierra lo que haya abierto. */
  alCruzar: (estancia: Estancia) => void;
  /** Noa va al macetero y, al llegar, lo riega (`mojar`). */
  alRegar: (indice: number, mojar: () => void) => void;
}) {
  const enJardin = estancia === "jardin";
  /** Gatitos que botan en la colchoneta del jardín ahora mismo. */
  const [botando, setBotando] = useState<number[]>([]);
  const botandoRef = useRef<number[]>([]);
  useEffect(() => { botandoRef.current = botando; }, [botando]);
  /** Mariposas del jardín que Noa ha hecho posarse junto a un gatito. */
  const [posadas, setPosadas] = useState<(Posada | null)[]>(() => Array.from({ length: MARIPOSAS }, () => null));
  const [toqueMariposa, setToqueMariposa] = useState<{ punto: Punto; ms: number } | null>(null);
  /** El último riego: a qué macetero y qué ha pasado (crece, brillitos en flor, o ya regado hoy). */
  const [riego, ponerRiego] = useEfimero<{ indice: number; efecto: "crece" | "brilla" | "espera" }>(temporizadores);
  /** Cuántas veces se ha encendido la luz de la puerta (alguien entra por ella). */
  const [luzPuerta, setLuzPuerta] = useState(0);
  const encenderPuerta = () => setLuzPuerta((veces) => veces + 1);
  // Tocar una ficha del tablero: el gatito maúlla y da un saltito; si estaba en la otra estancia, se va allí y luego a él.
  const [saludo, ponerSaludo] = useEfimero<{ mundo: number }>(temporizadores);
  const [irConGatito, setIrConGatito] = useState<number | null>(null);

  /** Lleva a un gatito a la otra estancia: allí entra por la puerta, con su luz, y va hacia su sitio. */
  const cambiarDeEstancia = (mundo: number, momento: number) => {
    const actual = casaRef.current;
    const otra: Estancia = estanciaDe(actual, mundo) === "jardin" ? "habitacion" : "jardin";
    guardar(llevarA(actual, mundo, otra));
    ponerAndante(mundo, ir(nuevoAndante(puertaDe(otra, HABITACION), momento), sitioDia(mundo, otra), "sentarse", 2, momento));
    encenderPuerta();
  };
  /**
   * Soltado en la colchoneta: da unos botes y baja de un salto a la hierba de al lado. Al bajar cuenta como jugar: con
   * ganas, contento y su corazón; sin ganas, ha botado igual.
   */
  const empezarABotar = (mundo: number, momento: number) => {
    setBotando((antes) => [...antes, mundo]);
    colocar(mundo, BOTA_EN, "sentarse", momento, momento + BOTAR_MS);
    const duracion = reduceMotion ? 400 : BOTAR_MS;
    Array.from({ length: BOTES }, (_, bote) => temporizadores.despues((duracion / BOTES) * (bote + 0.5), () => sonidoRef.current?.bote()));
    temporizadores.despues(duracion, () => {
      setBotando((antes) => antes.filter((otro) => otro !== mundo));
      const resultado = botar(casaRef.current, mundo, new Date());
      guardar(resultado.casa);
      if (resultado.respuesta === "gracias") sonidoRef.current?.maullar(mundo, "gracias");
      const ya = performance.now();
      cambiarAndante(mundo, (andante) => ir({ ...andante, ...BOTA_EN, destino: null }, BAJA_EN, "sentarse", 2, ya));
      const indice = gatitos.indexOf(mundo);
      if (indice < 0) return;
      responder({ gatito: indice, tipo: resultado.respuesta, cuidado: "pelota", corazon: resultado.corazon, desde: ya });
    });
  };
  /** Tocar la puerta del corazón: pasa a la otra estancia (mientras uno bota en la colchoneta, se espera a que baje). */
  const cruzarPuerta = () => {
    if (acostando || botando.length) return;
    const otra: Estancia = enJardin ? "habitacion" : "jardin";
    setEstancia(otra);
    alCruzar(otra);
    encenderPuerta();
  };

  /** Dónde se ve cada mariposa a los `ms` (`activa`: posada o volviendo, no se puede tocar). */
  const mariposasEn = (ms: number) => Array.from({ length: MARIPOSAS }, (_, indice) => {
    const vuelo = vueloDeMariposa(indice, reduceMotion ? indice * 9000 : ms);
    const posada = posadas[indice];
    const posicion = posada ? posicionPosada(posada, ms, vuelo) : null;
    return posicion ? { ...posicion, activa: true } : { ...vuelo, quieta: false, activa: false };
  });
  /**
   * Tocar una mariposa: se posa junto al gatito más cercano. Con ganas de jugar, el gatito salta a por ella (nunca la
   * coge: se escapa) y cuenta como jugar; sin ganas, solo la mira. Devuelve si se ha tocado una.
   */
  const tocarMariposa = (punto: Punto, ms: number) => {
    const ahoraMismo = mariposasEn(ms);
    const indice = mariposaBajo(punto, ahoraMismo.map((m) => m.activa ? null : m));
    if (indice < 0) return false;
    const cercano = masCercano(ahoraMismo[indice], lista);
    if (cercano < 0) return true;
    const mundo = gatitos[cercano];
    pararGatito(cercano);
    setPosadas((antes) => antes.map((p, i) => i === indice ? { desde: ms, de: ahoraMismo[indice], a: dondeSePosa(lista[cercano]) } : p));
    temporizadores.despues(reduceMotion ? 0 : POSARSE_MS, () => {
      const gatito = casaRef.current.gatitos[mundo];
      if (!gatito || estadoDe(gatito.necesidades.jugar) === "bien") return;
      const resultado = jugarDeUnaVez(casaRef.current, mundo, new Date());
      guardar(resultado.casa);
      sonidoRef.current?.maullar(mundo, "gracias");
      responder({ gatito: cercano, tipo: resultado.respuesta, cuidado: "pelota", corazon: resultado.corazon, desde: performance.now() });
    });
    return true;
  };
  // El toque a una mariposa se atiende fuera del manejador del dedo.
  const toqueAtendidoRef = useRef(0);
  useEffect(() => {
    if (!toqueMariposa || toqueMariposa.ms === toqueAtendidoRef.current) return;
    toqueAtendidoRef.current = toqueMariposa.ms;
    tocarMariposa(toqueMariposa.punto, toqueMariposa.ms);
  }, [toqueMariposa]); // eslint-disable-line react-hooks/exhaustive-deps
  /** Con el teclado (o un lector de pantalla), la mariposa elegida se posa igual que al tocarla. */
  const mariposaConTeclado = (event: ReactMouseEvent<HTMLButtonElement>) => {
    if (event.detail !== 0) return;
    const mariposa = mariposasEn(event.timeStamp)[Number(event.currentTarget.dataset.indice)];
    if (mariposa) tocarMariposa(mariposa, event.timeStamp);
  };

  /** El agua en un macetero: cae y, una vez al día, crece; en flor, brillitos. */
  const mojar = (indice: number) => {
    const resultado = regar(casaRef.current, indice, new Date());
    if (resultado.casa !== casaRef.current) guardar(resultado.casa);
    if (resultado.crecio || resultado.brillitos) sonidoRef.current?.golpeBano("campanita");
    ponerRiego({ indice, efecto: resultado.crecio ? "crece" : resultado.brillitos ? "brilla" : "espera" }, 1400);
  };
  const regarMacetero = (indice: number) => alRegar(indice, () => mojar(indice));
  /** Con el teclado, la regadera riega el primer macetero que aún se puede regar hoy. */
  const regarConTeclado = (event: ReactMouseEvent<HTMLButtonElement>) => {
    if (event.detail !== 0) return;
    regarMacetero(maceteroPorRegar(casaRef.current, new Date()));
  };

  /** La vista va hasta el gatito, que maúlla y da un saltito. */
  const saludar = (mundo: number) => {
    const indice = gatitos.indexOf(mundo);
    if (indice < 0) return;
    centrar(lista[indice].x);
    sonidoRef.current?.maullar(mundo, "gracias");
    ponerSaludo({ mundo }, SALUDO_MS);
  };
  /** Ficha del tablero: el gatito de esta estancia se saluda; el de la otra, se cruza la puerta y luego se le saluda. */
  const tocarFicha = (mundo: number) => {
    if (estanciaDe(casaRef.current, mundo) === estancia) { saludar(mundo); return; }
    if (acostando || botando.length) return;
    cruzarPuerta();
    setIrConGatito(mundo);
  };
  useEffect(() => {
    if (irConGatito === null || !gatitos.includes(irConGatito)) return;
    // Se espera a que el gatito aparezca en la estancia nueva: es un efecto a propósito, que se apaga al cumplirse.
    setIrConGatito(null); // eslint-disable-line react-hooks/set-state-in-effect
    saludar(irConGatito);
    // Solo cuando el gatito ya está en la estancia a la que se ha cruzado.
  }, [irConGatito, gatitos]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    botando, botandoRef, riego, luzPuerta, encenderPuerta, saludo, cambiarDeEstancia, empezarABotar, cruzarPuerta,
    mariposasEn, tocarMariposaLuego: (punto: Punto, ms: number) => setToqueMariposa({ punto, ms }), mariposaConTeclado, regarMacetero, regarConTeclado, tocarFicha,
  };
}
