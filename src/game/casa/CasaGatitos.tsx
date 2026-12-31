// Las reglas del compilador de React no miraban este componente: una función con nombre dentro del efecto del clima
// (ya en `useClimaCasa.ts`) hacía que se lo saltaran entero. Lo que encuentran ya estaba antes de partirlo
// (issue 573); se apagan aquí, a la vista, hasta que los cortes siguientes saquen ese código a sus hooks.
/* eslint-disable react-hooks/refs, react-hooks/purity, react-hooks/preserve-manual-memoization */
import "../../textos/zonas/casa";
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { avanzar, barrer, bocadilloDe, cuidar, decoracionDe, dejarHuella, dePaseoDe, enCasaDe, llegadasDePaseo, estadoDe, llegadasPendientes, NECESIDADES, prepararCasa, presentar, type CasaProgress, type Cuidado, type EstadoVida, type RespuestaCuidado } from "./casa";
import {
  ANCHO_VERTICAL_CASA, centrarEn, CUIDADO_DE, ESCENA_CASA, HERRAMIENTAS, huellaEn, limitarVista,
  dondeSeSuelta, queSeToca, relojCasa, SITIOS_CASA, type Herramienta, type Toque,
} from "./casaInteraccion";
import { sonidoDelBano, type SonidoCepillado } from "./casaSonido";
import { ANIMACIONES_GATO, cuadroDe, type AnimacionGato } from "./casaGatoArte";
import { useCerrarAlTocarFuera } from "../interfaz/useCerrarAlTocarFuera";
import { useMenuGatito } from "./useMenuGatito";
import { useClimaCasa, usePortillo } from "./useClimaCasa";
import { useRegalosCasa } from "./useRegalosCasa";
import { useArteGatitos, useFondoPared, useHojaLimpia, useRelojAnimacion } from "./useArteCasa";
import { useAndantes, type Mando } from "./useAndantes";
import { COGIDO_PIES, useDedoCasa, useEstadoDedo, type Arrastre, type Cogido } from "./useDedoCasa";
import { useEscondite, useEstadoEscondite } from "./useEscondite";
import { useVistaCasa } from "./useVistaCasa";
import { useDecorar } from "./useDecorar";
import { useJardin } from "./useJardin";
import { useQuienEnCasa } from "./useQuienEnCasa";
import { useVisitante } from "./useVisitante";
import { useBosqueEnCasa } from "../bosque/useBosqueEnCasa";
import { useNoa } from "./useNoa";
import { CamaNoa, CuentoNoa, escalaDeNoa, NoaEnEscena } from "./NoaEnEscena";
import { ALCOBA, CAMA_NOA, cuadroDeNoa, CUENTO_MS, dondeSeSueltaNoa, enSuCama, ESTANTERIA_NOA, INDICE_NOA, LAMPARITA, LEE_EN, noaEn, PIES_DE_CAMA, SENTADA_MS, sobreNoa, type Noa } from "./casaNoa";
import { TRAJE_DE_SIEMPRE, type TrajeId } from "../progreso/trajes";
import { useFocoFlechaMadriguera, useMadrigueraVista } from "./useMadrigueraVista";
import { useHoraDeDormir, usePestanaVisible, useRelojCasa } from "./useRelojCasa";
import { andando, gatitoBajo, ir, nuevoAndante, parar as pararAndante, type Andante, type Punto } from "./casaDeambular";
import { aterrizar, escalaEnSuelo, HABITACION_CASA } from "./casaHabitacion";
import { PECERA, sobreLasPuertas, type SonidoPecera } from "./casaPecera";
import { PeceraCasa, type MandosPecera } from "./PeceraCasa";
import { JaulaHamsters, type MandosJaula } from "./JaulaHamsters";
import { ARTE_JAULA } from "./casaHamstersArte";
import { MIRANDO } from "../niveles/rincones";
import { ESCONDITES, SITIO_JAULA, type EsconditeId, type HamstersProgress, type SonidoJaula } from "./casaHamsters";
import { SITIOS_PARA_OLER, HOJA_COMIDAS_AMIGOS, VISITANTE_ASOMA } from "./casaVisitante";
import { DibujoAmigo } from "../progreso/DibujoAmigo";
import { AMPLIACION_JARDIN, NODOS_TUNEL, type SonidoConejos } from "./casaConejos";
import { COMIDA_ICONO, ConejosCasa } from "./ConejosCasa";
import { cambiarDecoracion, decoracionDe as decoracionCuevasDe } from "./casaMadrigueraMejoras";
import { ARTE_MEJORAS, FLECHA_BAJAR, FLECHA_SUBIR, FONDO_CORTE, FONDO_PRADERA, HOJA_ZANAHORIA, sobreFlecha } from "./casaMadrigueraArte";
import { BOTAR_MS, BOTES, celdaDeMacetero, CELDAS_MACETEROS, HOJA_MACETEROS, jardinDe, luciernagasDelJardin, maceteroBajo, REGADERA, estanciaDe, JARDIN, mariposaBajo, sobreLaPuerta, todosALaHabitacion, zonaPuertaDe, type Estancia } from "./casaJardin";
import { ropaDe, vestir, type Ropa } from "./casaRopa";
import { arropadosDe, arropar } from "./casaDormir";
import { HOJA_MANTITA } from "./casaDormirArte";
import { guardarFoto, type FotoCasa } from "./casaFoto";
import { cajasDe, esMuebleMagico, JUEGOS_TUBOS, muebleEn, MUEBLES_CASA, PARED_HASTA } from "./casaDecoracion";
import { useDibujoDeColor } from "./useDibujoDeColor";
import { cssAssetUrl } from "../comun/assets";
import { t, tClave } from "../../textos/index.ts";
import { CaraConejo, CaraHamster, celdaDeMueble, FlechaMadriguera, Muestra, MUEBLES_DE_LAMINA, MuestraCueva, OBJETO_DE, PARTE_DE_PREMIO, ZONAS_DE_DECORAR } from "./casaMuestras";
import { nombreDe, nombreDeAmigo } from "./casaNombres";
import { TableroGatitos, type ModoCasa } from "./TableroGatitos";
import { useSonidoCasa } from "./useSonidoCasa";
import { conNecesidadesDePrueba, pruebasDeCasa } from "./casaPruebas";
import { VisitanteJardin } from "./VisitanteJardin";
import { GatitoEnEscena, PIES_GATITO, type AspectoGatito } from "./GatitoEnEscena";
import { BandejaCuidar, BandejaDecorar, BandejaDormir, BandejaJaula, BandejaMadriguera } from "./BandejasCasa";
import { VentanaBuenasNoches, VentanaEnCasa, VentanaLlegada } from "./VentanasCasa";
import { BotonControl, Pictograma, Texto } from "../../textos/Texto";
import { MenuGatito } from "./MenuGatito";
import { darDeComer, favoritaDescubierta, HOJA_COMIDAS, type Comida } from "./casaComida";
import { HUECO_PERSEGUIR, perseguir } from "./casaPluma";
import { CapaPluma, HOJA_PLUMA } from "./casaPlumaArte";
import { useEfimero, useRespuestas, useTemporizadores } from "../comun/useTemporizadores";
import { funciones } from "../comun/funciones";
import { regaloEsperando, type RegalosProgress } from "../progreso/regalos";
import { CajaRegalo, ConfetiRegalo, enLaCajaDeRegalo, TarjetaRegalo } from "./RegaloCasa";
import { mirarPelota, poseDeJuego } from "./casaPelota";
import { usePelotaCasa } from "./usePelotaCasa";
import { usePluma } from "./usePluma";
import { bosqueAbierto, presentesEnBosque, quienPide, nidoDe, cambiarNido, type BosqueProgress, type IdAnimalBosque, type Nido } from "../bosque/casaBosque.ts";
import { AMPLIACION_PORTILLO, PORTILLO } from "../bosque/casaBosqueArte.ts";
import { IconoNido, RetratoAnimal } from "../bosque/casaBosqueDibujos.tsx";
import { esDeLaCueva, esDelNido } from "../progreso/regalos";
import { CASTILLO, jugueteBajo, PROYECTOR, sitiosDeJuguetes, sobreElPuesto, TREN } from "./casaPuesto";
import { enLaEstanteria, ESTANTERIA } from "./casaEstanteria";
import { EstanteriaCasa } from "./EstanteriaCasa";
import { DibujoEspecial, EstrellasProyector, JuguetesCasa, PuestoJardin, TartaEnElSuelo } from "./PuestoCasa";
import { usePuesto } from "./usePuesto";
import { ESPECIALES, esJuguete, impedimento, quedan, type Articulo, type Especial, type Juguete, type PuestoProgress } from "../progreso/puesto";
import "./casa.css";

type Props = {
  casa: CasaProgress | undefined;
  levelStats: Record<string, { completed?: boolean } | undefined>;
  /** El traje de viaje de Noa, elegido en el mapa. */
  traje?: TrajeId;
  reduceMotion: boolean;
  /** Silencio del juego y volúmenes de efectos y de música (0–100). */
  muted: boolean;
  effectsVolume: number;
  musicVolume: number;
  /** Guarda la casa en el progreso: al ver una llegada, tras cada cuidado y al salir. */
  onGuardar: (casa: CasaProgress) => void;
  /** Lo ganado con los regalos (con `funciones.regalos`). */
  regalos?: RegalosProgress;
  onGuardarRegalos?: (regalos: RegalosProgress) => void;
  /** El puesto de manzanas (con `funciones.puesto`): lo comprado, las manzanas de siempre, comprar y sacar de la cesta. */
  puesto?: PuestoProgress;
  manzanas?: number;
  onComprar?: (articulo: Articulo) => void;
  onDarEspecial?: (especial: Especial) => void;
  /** Lo que le han regalado los amigos por sus encargos (con `funciones.encargos`); sin él, no hay estantería. */
  recuerdos?: readonly string[];
  /** Entra a dejar un recuerdo: la estantería se abre sola. */
  abrirRecuerdos?: boolean;
  /** Un visitante gana un corazón de amistad (en el progreso de amigos). */
  onAmistad?: (animal: string) => void;
  onSalir: () => void;
};

// El bosque, el vestidor y el baño solo se montan al abrirlos: se descargan entonces. Cada uno con su propio
// `Suspense`, para que esperar no desmonte la casa.
const BosqueCasa = lazy(() => import("../bosque/BosqueCasa").then((modulo) => ({ default: modulo.BosqueCasa })));
const VestidorGatito = lazy(() => import("./VestidorGatito").then((modulo) => ({ default: modulo.VestidorGatito })));
const VentanaPuesto = lazy(() => import("./VentanaPuesto").then((modulo) => ({ default: modulo.VentanaPuesto })));
const VentanaRecuerdos = lazy(() => import("./VentanaRecuerdos").then((modulo) => ({ default: modulo.VentanaRecuerdos })));
const BanoGatito = lazy(() => import("./BanoGatito").then((modulo) => ({ default: modulo.BanoGatito })));

const HABITACION = HABITACION_CASA;
const PUERTA_X = HABITACION.sitios.puerta.x;
/** Ventana de la habitación dibujada, donde se pone la ventana de noche. */
const VENTANA = HABITACION.ventanaNoche;
/** Cada cuánto se redibujan las animaciones de los gatitos. */
/** Cuánto brilla la bandeja tras la primera llegada. */
const BRILLO_BANDEJA_MS = 3000;
/** Duración de la llegada: la puerta se abre y los gatitos entran hasta su sitio. */
const LLEGADA_MS = 2000;
/** Cada cuánto deja huella un gatito sucio. */
const HUELLA_CADA_MS = 6000;
/** Cuánto se ve la respuesta del gatito a un cuidado. */
const RESPUESTA_MS = 1400;
/** Lo que se queda un gatito oliendo a un visitante o un mueble nuevo. */
const OLER_S = 4;
/** Hueco del mueble de la pecera (pies del gatito que salta desde dentro) y su centro, en px de escena. */
const HUECO_ESCONDITE = { x: PECERA.left + (PECERA.puertas.izquierda + PECERA.puertas.derecha) / 2, y: PECERA.top + PECERA.puertas.abajo };
/** Marco caramelo neutro de la casa, color miel. */
const ACENTO_CASA = { "--acento": "#e0a452", "--acento-oscuro": "#a8693a", "--acento-claro": "#f6d08f" };
/** Bocadillos grandes que se ven a la vez en la habitación. */
const MAX_BOCADILLOS = 2;
/** Hasta dónde llega el bocadillo a la derecha de los pies, y media anchura del «TOC TOC» con su punta (px de escena). */
const FIN_BOCADILLO = 100;
const MEDIO_TOC = 120;

/** Cuánto se ve el rótulo de la escapada o de la vuelta de un hámster. */
const AVISO_HAMSTER_MS = 2200;
/** Centro de la jaula de hámsters, para llevar la vista allí. */
const CENTRO_JAULA = (SITIO_JAULA.zona.desde + SITIO_JAULA.zona.hasta) / 2;
const MENEO_MS = 500;
/** Los ajustes de prueba de la dirección (`casaPruebas.ts`). */
const pruebas = pruebasDeCasa(window.location.search, import.meta.env.DEV);
const { ajustes, clima: climaForzado, verBosque, verCopas, verPantalla, verJaula } = pruebas;

const sobrePortillo = ({ x, y }: { x: number; y: number }) =>
  x >= PORTILLO.zona.izquierda && x <= PORTILLO.zona.derecha && y >= PORTILLO.zona.arriba && y <= PORTILLO.zona.abajo;
const porcentajeX = (x: number) => `${(x / ESCENA_CASA.ancho) * 100}%`;
const porcentajeY = (y: number) => `${(y / ESCENA_CASA.alto) * 100}%`;

type Respuesta = { gatito: number; tipo: RespuestaCuidado; cuidado: Cuidado; corazon: boolean; id: number; desde: number; dormido?: boolean; /** Comió su comida favorita: «¡ÑAM!». */ favorita?: boolean };

/** Animación de la hoja para la respuesta a un cuidado. */
function animacionDeRespuesta(respuesta: Respuesta): AnimacionGato {
  if (respuesta.dormido) return "dormir";
  if (respuesta.tipo === "ahoraNo") return respuesta.cuidado === "esponja" ? "sacudirse" : "ahoraNo";
  if (respuesta.cuidado === "comer") return "comer";
  if (respuesta.cuidado === "esponja") return "bano";
  if (respuesta.cuidado === "pelota") return "pelota";
  return "ronronear";
}

const ANIMACION_DE_VIDA: Record<EstadoVida, AnimacionGato> = { andar: "andar", sentarse: "sentado", dormir: "dormir", jugarSolo: "jugarSolo", cantar: "cantar", pedir: "pedir" };

/**
 * La casa de los gatitos: la llegada de los gatitos rescatados y los cuidados con la bandeja (arrastrar el cuenco,
 * acariciar desde el menú del gatito, lanzar la pelota y barrer las huellas) en una habitación de 1280 × 540 que se
 * desliza con el dedo. La habitación, los objetos y los gatitos son provisionales hasta que llegue su arte.
 */
export function CasaGatitos({ casa: guardada, levelStats, reduceMotion, muted, effectsVolume, musicVolume, onGuardar, regalos: regalosGuardados, onGuardarRegalos, puesto: puestoGuardado, manzanas = 0, onComprar, onDarEspecial, recuerdos, abrirRecuerdos = false, onAmistad, onSalir, traje = TRAJE_DE_SIEMPRE }: Props) {
  const inicial = useMemo(() => conNecesidadesDePrueba(prepararCasa(guardada, levelStats, new Date()), pruebas), [guardada, levelStats]);
  const [casa, setCasa] = useState(inicial);
  const [llegan] = useState(() => llegadasPendientes(inicial));
  const [mirandoRecuerdos, setMirandoRecuerdos] = useState(abrirRecuerdos);
  const [recuerdoNuevo, setRecuerdoNuevo] = useState(abrirRecuerdos);
  // La primera llegada a la casa (nadie presentado aún): al cerrarla, la bandeja brilla una vez.
  const [estreno] = useState(() => inicial.presentados.length === 0 && llegadasPendientes(inicial).length > 0);
  // Todo lo que se programa para luego se cancela al cerrar la casa (issue 309).
  const temporizadores = useTemporizadores();
  const [brilla, ponerBrillo] = useEfimero<{ bandeja: true }>(temporizadores);
  const [fase, setFase] = useState<"entrando" | "hola" | "casa">(llegan.length ? "entrando" : "casa");
  // El tiempo sigue pasando con la casa abierta y se nota si se hace de noche; con la pestaña oculta se para y, al volver,
  // `avanzar` pone las necesidades al día desde `calculadoEn`.
  const casaRef = useRef(casa);
  const guardar = useCallback((nueva: CasaProgress) => {
    casaRef.current = nueva;
    setCasa(nueva);
    onGuardar(nueva);
  }, [onGuardar]);
  const pestanaVisible = usePestanaVisible();
  const { nocheReloj, horaDeDormir, fechaCasa } = useRelojCasa({
    ajustes, activo: fase === "casa", pestanaVisible, alPasar: () => guardar(avanzar(casaRef.current, new Date())), alAmanecer: () => encenderLampara(),
  });
  const {
    acostando, empezar: acostar, terminar: terminarDeDormir, lamparaApagada, cambiarLampara, encenderLampara, alArropar, buenasNoches, cerrarBuenasNoches,
  } = useHoraDeDormir({ ajustes, casaRef, nocheReloj, noaArropada: () => noaArropadaRef.current() });
  const noaArropadaRef = useRef<() => boolean>(() => false);
  // Foto recién hecha: destello y miniatura que vuela a la bandeja.
  const [flash, setFlash] = useState(0);
  const noche = nocheReloj || acostando;
  const nocheRef = useRef(noche);
  useEffect(() => { nocheRef.current = noche; }, [noche]);
  const arropados = noche ? arropadosDe(casa, fechaCasa) : [];
  // Lo que lleva el dedo: un objeto de la bandeja, un gatito (o a punto de cogerlo) o un hámster escapado.
  const estadoDedo = useEstadoDedo();
  const { arrastre, setArrastre, cogido, cogidoRef, pendienteRef } = estadoDedo;
  const { respuestas, responder } = useRespuestas<Respuesta>(temporizadores);
  /** Gatito (por mundo) con el menú abierto: se abre con un toque y se queda quieto hasta cerrarlo. */
  const { menu, menuRef, setMenu } = useMenuGatito();
  /** Gatito que está en la pantalla de baño, o `null`. */
  const [bano, setBano] = useState<number | null>(null);
  // Abanico de comidas sobre el cuenco de la bandeja (se abre al tocarlo).
  const [abanico, setAbanico] = useState(false);
  // Y el de las comidas de los amigos, sobre el plato, con un visitante en el jardín.
  const [abanicoAmigos, setAbanicoAmigos] = useState(false);
  /** Estancia que se ve: la habitación o el jardín (mapa «Jardín de la casa»). */
  const [estancia, setEstancia] = useState<Estancia>("habitacion");
  const enJardin = estancia === "jardin";
  // Lo comprado en el puesto de manzanas; apagado, ni se ve ni se usa.
  const juguetes = useMemo(() => (funciones.puesto ? puestoGuardado?.juguetes : undefined) ?? [], [puestoGuardado]);
  const cesta = funciones.puesto ? ESPECIALES.map((especial) => ({ especial, quedan: quedan(puestoGuardado, especial) })).filter((una) => una.quedan > 0) : [];
  const [abanicoCesta, setAbanicoCesta] = useState(false);
  /** El bosque (mapa «El bosque de la casa»): abierto con el mundo 3; `enBosque` es la visita en curso. */
  const portilloAbierto = verBosque || bosqueAbierto(levelStats);
  // La madriguera (mapa «La madriguera de los conejos»): si se está viendo bajo tierra, y el paso entre una vista y otra.
  const {
    bajoTierra, setBajoTierra, paso, marcarPaso, mirar, bajarConEllos, subir, conejosRef,
    abanicoConejos, setAbanicoConejos, decorandoCuevas, setDecorandoCuevas, parteCueva, setParteCueva,
  } = useMadrigueraVista(temporizadores, () => { setAbanico(false); setAbanicoAmigos(false); });
  // Anuncios del bosque en el jardín: cada 40 a 90 s asoma un lobo o se oye un aullido o un ululato.
  const { enBosque, anuncio, quitarAnuncio, entrar: entrarEnElBosque, salir: salirDelBosqueYa } = useBosqueEnCasa({
    temporizadores, inicial: verBosque || verCopas || verPantalla ? { vista: verPantalla ?? (verCopas ? "copas" : "claro") } : null,
    hayAnuncios: portilloAbierto && enJardin && fase === "casa" && !bajoTierra, nocheRef,
    sonar: (tipo) => sonidoRef.current?.bosque(tipo === "buho" ? "ulu" : "aullido"),
  });
  // El clima (mapa «Idea: clima en la ventana»), pintado en su lienzo sobre el fondo.
  const { clima, lienzoRef: climaLienzoRef, miranFueraRef } = useClimaCasa({ forzado: climaForzado, fecha: fechaCasa, noche, enJardin, enBosque: enBosque !== null, reduceMotion });
  // El escondite del mueble de la pecera (issue 436): no se guarda, cada visita empieza vacío.
  const estadoEscondite = useEstadoEscondite();
  const { escondite } = estadoEscondite;
  // El abanico abierto se cierra al tocar fuera de él o de su cuenco, por ejemplo otro botón de la bandeja (issue 330).
  useCerrarAlTocarFuera(abanico || abanicoAmigos || abanicoCesta, ".casa-abanico, .casa-bandeja-objeto[aria-expanded]", () => {
    setAbanico(false);
    setAbanicoAmigos(false);
    setAbanicoCesta(false);
  });
  // Gatito en el vestidor (se le lleva al armario).
  // En desarrollo, `?prueba=casa&vestidor=1` lo abre directamente con el gatito de ese mundo.
  const [vestidor, setVestidor] = useState<number | null>(() => import.meta.env.DEV ? Number(new URLSearchParams(window.location.search).get("vestidor")) || null : null);
  const {
    medidas, vista, setVista, vistaX, anchoVisible, vistaMin, vistaMax, camara, centrar, deslizar: deslizarVista, quedaIzquierda, quedaDerecha,
    fueraDeVista, enEscena, autoEn, autoRef, desliz, seccionRef, visorRef, escenaRef,
  } = useVistaCasa({ enJardin, bajoTierra });
  const ahora = useRelojAnimacion(reduceMotion);
  // Quién está en casa (ventana «EN CASA»): los que salen de paseo andan deprisa hasta la puerta y los que vuelven entran.
  const { eligiendo, saliendo, saliendoRef, esperando, llena, abrir: abrirEleccion, cambiarDeSitio, cerrar: cerrarEleccion } = useQuienEnCasa({
    casaRef, guardar, temporizadores, reduceMotion, puerta: { x: PUERTA_X, y: HABITACION.sitios.puerta.y },
    mover: {
      irALaPuerta: (mundo, puerta) => {
        const desde = andantes[mundo] ?? puerta;
        rapidosRef.current.add(mundo);
        cambiarAndante(mundo, (andante) => ir({ ...andante, destino: null }, puerta, "sentarse", 0, performance.now()));
        return desde;
      },
      fuera: (mundo) => { rapidosRef.current.delete(mundo); quitarAndante(mundo); },
      entrar: (mundo, puerta) => {
        const destino = noche ? sitioNoche(mundo) : sitioDia(mundo);
        rapidosRef.current.add(mundo);
        ponerAndante(mundo, ir(nuevoAndante(puerta, performance.now()), destino, noche ? "dormir" : "sentarse", 2, performance.now()));
        encenderPuerta();
        return destino;
      },
      dentro: (mundo) => rapidosRef.current.delete(mundo),
    },
  });
  const { sonidoRef, despertar } = useSonidoCasa({ muted, effectsVolume, musicVolume, bano: bano !== null, buenasNoches: buenasNoches !== "no", enBosque: enBosque !== null, noche, lluvia: clima === "lluvia" });
  const peceraRef = useRef<MandosPecera>(null);
  // La jaula de hámsters: lleva su propio estado; aquí van sus mandos, el hámster cogido, la pista y el rótulo.
  const jaulaRef = useRef<MandosJaula>(null);
  const [pistaHamster, setPistaHamster] = useState<EsconditeId | null>(null);
  const [avisoHamster, ponerAvisoHamster] = useEfimero<{ aviso: "escapa" | "vuelve" }>(temporizadores);
  useEffect(() => { casaRef.current = casa; }, [casa]);


  // Las mariposas revolotean por el jardín de día; de noche, las luciérnagas.
  const mariposasVisibles = enJardin && !noche && fase === "casa" && clima !== "lluvia" && clima !== "nieve";
  // Los gatitos a la vista y dónde está cada uno; la casa los mueve con sus órdenes.
  const {
    andantes, gatitos, lista, sitios, sitioDia, sitioNoche, seVanRef, rapidosRef, estadosRef,
    parar: pararGatito, poner: ponerAndante, cambiar: cambiarAndante, colocar, ir: irGatito, quitar: quitarAndante, acercar, todosADormir,
  } = useAndantes({
    casa, estancia, esperando, saliendo, escondido: escondite.gatito, llegan, entrando: fase === "entrando", activo: fase === "casa", noche, reduceMotion, sitiosExtra: sitiosDeJuguetes(juguetes),
    casaRef, saliendoRef, miranFueraRef,
    mandar: (mundo, indice, andante, momento, ms) => mandarGatito(mundo, indice, andante, momento, ms),
    alLlegarALaPuerta: (mundo) => cambiarDeEstancia(mundo, performance.now()),
  });
  // El jardín y la puerta del corazón, la colchoneta, las mariposas, los maceteros y las fichas del tablero.
  const {
    botando, botandoRef, riego, luzPuerta, encenderPuerta, saludo, cambiarDeEstancia, empezarABotar, cruzarPuerta,
    mariposasEn, tocarMariposaLuego, mariposaConTeclado, regarMacetero, regarConTeclado, tocarFicha,
  } = useJardin({
    estancia, setEstancia, temporizadores, casaRef, guardar, sonidoRef, responder: (respuesta) => responder(respuesta, RESPUESTA_MS), reduceMotion, acostando,
    gatitos, lista, sitioDia, pararGatito, colocar, cambiarAndante, ponerAndante, centrar,
    alRegar: (indice, mojar) => noaEnCasa.regar(indice, mojar),
    alCruzar: (otra) => {
      // Si llamaba un visitante, al abrir pasa al jardín.
      if (otra === "jardin") abrirAlVisitante();
      setBajoTierra(false);
      delPuesto.recogerTarta();
      // El jardín se abre mirando a los gatitos que hay (o a la colchoneta y el árbol), no a la pared junto a la puerta.
      const enElJardin = enCasaDe(casaRef.current).filter((mundo) => estanciaDe(casaRef.current, mundo) === "jardin").map((mundo) => sitioDia(mundo, "jardin").x);
      const centro = enElJardin.length ? enElJardin.reduce((suma, x) => suma + x, 0) / enElJardin.length : (JARDIN.sitios.colchoneta.x + JARDIN.sitios.arbol.x) / 2;
      if (otra === "habitacion") setVista(0); else centrar(centro, 0);
      setAbanico(false);
      setArrastre(null);
    },
  });
  // Decorar: la bandeja cambia a los muebles. Al estrenar uno, en la jaula va un hámster (también de noche) y, de día,
  // el gatito libre más cercano va a olerlo (de noche duermen, y los arropados llevan su mantita).
  const { decorando, elegido, elegir: setElegido, meneo, menear, destello, alternar: cambiarDecorar, dejar: dejarDeDecorar, ponerVersion } = useDecorar({
    temporizadores, casaRef, guardar, sonidoRef, alCambiarModo: () => setArrastre(null),
    alEstrenar: (mueble, oler, momento) => {
      if (mueble === "casita" || mueble === "baseJaula" || mueble === "tubos") jaulaRef.current?.estrenar(mueble);
      if (noche || !oler) return;
      acercar((actuales) => gatitos.filter((mundo, indice) => actuales[mundo] && cogidoRef.current?.indice !== indice && bano !== mundo)
        .sort((a, b) => Math.hypot(actuales[a].x - oler.x, actuales[a].y - oler.y) - Math.hypot(actuales[b].x - oler.x, actuales[b].y - oler.y)), [oler], OLER_S, momento);
    },
  });
  const escalaDe = (y: number) => escalaEnSuelo(HABITACION, y);
  const tocar = (punto: { x: number; y: number }) => gatitoBajo(punto, lista, escalaDe, ajustes.toque);

  // Al entrar, la vista va al gatito que pide algo, o al centro de la alfombra.
  useEffect(() => {
    if (vista !== null || !medidas.medido) return;
    const pide = gatitos.findIndex((mundo) => bocadilloDe(casaRef.current.gatitos[mundo]));
    setVista(centrarEn(verJaula ? CENTRO_JAULA : pide >= 0 ? sitios[pide] : SITIOS_CASA[1], anchoVisible, vistaMin));
  }, [vista, medidas, gatitos, sitios, anchoVisible, vistaMin, setVista]);

  const guardarHamsters = (hamsters: HamstersProgress) => guardar({ ...casaRef.current, hamsters });
  const guardarBosque = useCallback((bosque: BosqueProgress) => guardar({ ...casaRef.current, bosque }), [guardar]);
  const guardarMadriguera = useCallback((madriguera: NonNullable<CasaProgress["madriguera"]>) => guardar({ ...casaRef.current, madriguera }), [guardar]);
  const sonarJaula = (sonido: SonidoJaula) => sonidoRef.current?.jaula(sonido);
  const avisarHamster = (aviso: "escapa" | "vuelve") => ponerAvisoHamster({ aviso }, AVISO_HAMSTER_MS);

  // La pared, con el tono elegido (pintado por código sobre el fondo).
  const decoracion = decoracionDe(casa);
  const dibujoPecera = useDibujoDeColor(PECERA.fondo, "mueblePecera", decoracion.mueblePecera);
  const dibujoPuertas = useDibujoDeColor(PECERA.escondite.puertas, "mueblePecera", decoracion.mueblePecera);
  const dibujoJaula = useDibujoDeColor(ARTE_JAULA.jaula, "baseJaula", decoracion.baseJaula);
  const fondo = useFondoPared(HABITACION.fondo, decoracion.pared);
  const fondoAlcoba = useFondoPared(ALCOBA.imagen, decoracion.pared);

  // El regalo (mapa «Ganar decoraciones de la casa»): lo que se tiene, lo que acaba de salir y su confeti.
  const { regalos, premio, confeti, abrirCaja, cerrarTarjeta } = useRegalosCasa({
    guardados: regalosGuardados, onGuardar: onGuardarRegalos, encendidos: funciones.regalos, inicial, pruebas, temporizadores, reduceMotion,
    // El nido no sale mientras Ulu no haya llegado.
    hayUlu: () => presentesEnBosque(casaRef.current.bosque).includes("ulu"),
    sonar: () => sonidoRef.current?.golpeBano("campanita"),
  });
  /** Al cerrar la tarjeta, lo ganado se pone en su sitio y la vista va hasta él. */
  const ponerPremio = () => {
    const premio = cerrarTarjeta();
    if (!premio) return;
    // Lo del nido se pone en las copas, sin llevar la vista a ningún mueble.
    if (esDelNido(premio.mueble)) {
      guardarBosque(cambiarNido(casaRef.current.bosque ?? {}, premio.mueble === "nidoLecho" ? "lecho" : "adorno", premio.version));
      sonidoRef.current?.golpeBano("campanita");
      return;
    }
    // Lo de las cuevas se pone en la madriguera, sin llevar la vista a ningún mueble.
    if (esDeLaCueva(premio.mueble)) {
      guardarMadriguera(cambiarDecoracion(casaRef.current.madriguera, PARTE_DE_PREMIO[premio.mueble], premio.version as 0 | 1 | 2 | 3 | 4));
      sonidoRef.current?.golpeBano("campanita");
      return;
    }
    ponerVersion(premio.mueble, premio.version, performance.now());
    const [caja] = cajasDe(premio.mueble);
    if (caja) centrar(caja.x + caja.ancho / 2);
  };


  /** Entrar en el bosque por el portillo (con la vista en el animal que pide, si se viene de su aviso). */
  const entrarAlBosque = (irA: IdAnimalBosque | null = null) => {
    if (!portilloAbierto || fase !== "casa") return;
    setAbanico(false);
    setAbanicoAmigos(false);
    setArrastre(null);
    setMenu(null);
    entrarEnElBosque(irA);
  };
  const salirDelBosque = () => {
    salirDelBosqueYa();
    // De vuelta, el jardín se mira junto al portillo.
    if (enJardin) centrar(PORTILLO.x, vistaMin, vistaMax);
    else { setEstancia("jardin"); centrar(PORTILLO.x, -AMPLIACION_JARDIN, ESCENA_CASA.ancho + AMPLIACION_PORTILLO); }
  };



  // Los visitantes (mapa «Visitas de los amigos a la casa»): al entrar, los gatitos del jardín van a olerlo.
  const { visita, reaccion, llamando, pies: piesVisitante, sobreVisitante, abrir: abrirAlVisitante, tocarVisitante, darleDeComer, platoConTeclado } = useVisitante({
    temporizadores, sonidoRef, casaRef, guardar, ajustes, levelStats, activo: fase === "casa", enJardin, noche, reduceMotion, onAmistad,
    cerrarPlato: () => setAbanicoAmigos(false),
    alEntrar: () => acercar((actuales) => gatitos.filter((mundo, indice) => actuales[mundo] && cogidoRef.current?.indice !== indice && !botandoRef.current.includes(mundo)),
      SITIOS_PARA_OLER, OLER_S, performance.now()),
  });



  /** La estrella de la bandeja: empieza la hora de dormir y cada gatito en casa va a su sitio de noche a dormir. */
  const empezarADormir = (enElBosque = false) => {
    // A la hora de dormir, todos vuelven del jardín a la habitación.
    if (casaRef.current.enJardin) guardar(todosALaHabitacion(casaRef.current));
    seVanRef.current.clear();
    delPuesto.recogerTarta();
    sacarADormir(performance.now());
    // Desde el bosque, la noche cae en toda la casa sin salir de él.
    if (!enElBosque) {
      setEstancia("habitacion");
      setBajoTierra(false);
      // Desde la madriguera, la vista no se queda en la ampliación: en la habitación ahí está la pecera.
      if (enJardin) setVista((actual) => actual === null ? actual : Math.max(0, actual));
    }
    acostar();
    dejarDeDecorar();
    const momento = performance.now();
    todosADormir(momento);
  };
  /** Soltar la mantita sobre un gatito: queda arropado esta noche y, si toca, gana su corazón. */
  const taparGatito = (indice: number) => {
    const mundo = gatitos[indice];
    if (mundo === undefined) return;
    const resultado = arropar(casaRef.current, mundo, relojCasa(ajustes));
    if (!resultado.arropado) return;
    pararGatito(indice);
    guardar(resultado.casa);
    sonidoRef.current?.golpeBano("campanita");
    alArropar(resultado.casa);
    const momento = performance.now();
    cambiarAndante(mundo, (andante) => ({ ...andante, destino: null, pose: "dormir", desde: momento, hasta: momento + 60_000 }));
    if (resultado.corazon) {
      responder({ gatito: indice, tipo: "gracias", cuidado: "acariciar", corazon: true, desde: momento, dormido: true }, RESPUESTA_MS);
    }
  };



  const atender = useCallback((indice: number, cuidado: Cuidado) => {
    const mundo = gatitos[indice];
    if (mundo === undefined) return;
    pararGatito(indice);
    const resultado = cuidar(casaRef.current, mundo, cuidado, new Date());
    guardar(resultado.casa);
    const sonido = sonidoRef.current;
    if (resultado.respuesta === "gracias") sonido?.maullar(mundo, "gracias");
    else if (resultado.respuesta === "ahoraNo") sonido?.maullar(mundo, "ahoraNo");
    if (cuidado === "acariciar") {
      sonido?.ronronear(true);
      temporizadores.despues(RESPUESTA_MS, () => sonido?.ronronear(false));
    }
    responder({ gatito: indice, tipo: resultado.respuesta, cuidado, corazon: resultado.corazon, desde: performance.now() }, RESPUESTA_MS);
  }, [gatitos, guardar, pararGatito, responder, temporizadores, sonidoRef]);

  const { cucu, delEscondite, meter: meterEnElMueble, abrirOCerrar, sacarADormir, cabe: cabeEnElMueble, esconderConTeclado, olvidarColarse } = useEscondite({
    estado: estadoEscondite, temporizadores, sonidoRef, casa, casaRef, guardar, responder: (respuesta) => responder(respuesta, RESPUESTA_MS),
    activo: fase === "casa", decorando, enJardin, noche, nocheReloj, acostando, arropados, gatitos, andantes, botando, saliendo,
    ocupadoConElDedo: () => Boolean(cogidoRef.current || pendienteRef.current), cogidoRef, seVanRef, rapidosRef,
    alMeter: (mundo) => { if (menuRef.current === mundo) setMenu(null); },
    estaLibre: (mundo) => menu !== mundo && bano !== mundo && vestidor !== mundo && jugada?.mundo !== mundo,
    ponerAndante, irGatito,
  });
  /** El foco del teclado en el mueble lleva allí la vista (y deshace el desplazamiento propio del navegador). */
  const verElMueble = () => {
    if (visorRef.current) visorRef.current.scrollLeft = 0;
    centrar(PECERA.left + PECERA.ancho / 2);
  };

  /** Darle una comida del abanico: como el cuenco de siempre y, si es su favorita con hambre, «¡ÑAM!» (y queda descubierta). */
  const atenderComida = (indice: number, comida: Comida) => {
    const mundo = gatitos[indice];
    if (mundo === undefined) return;
    pararGatito(indice);
    const resultado = darDeComer(casaRef.current, mundo, comida, new Date());
    guardar(resultado.casa);
    const sonido = sonidoRef.current;
    if (resultado.respuesta === "gracias") sonido?.maullar(mundo, "gracias");
    else if (resultado.respuesta === "ahoraNo") sonido?.maullar(mundo, "ahoraNo");
    if (resultado.favorita) sonido?.golpeBano("campanita");
    responder({ gatito: indice, tipo: resultado.respuesta, cuidado: "comer", corazon: resultado.corazon, desde: performance.now(), favorita: resultado.favorita }, RESPUESTA_MS);
  };

  // Maullido de pedir (cada gatito, como mucho uno cada pocos segundos) y canción al empezar a cantar.
  useEffect(() => {
    if (fase !== "casa") return;
    gatitos.forEach((mundo) => {
      const andante = andantes[mundo];
      const estado: EstadoVida | undefined = andante ? (andando(andante) ? "andar" : andante.pose) : undefined;
      if (estado === "pedir" || (estado !== "dormir" && bocadilloDe(casa.gatitos[mundo]) && !noche)) sonidoRef.current?.maullar(mundo, "pide");
      if (estado === "cantar" && estadosRef.current[mundo] !== "cantar") sonidoRef.current?.cantar(mundo);
      if (estado) estadosRef.current[mundo] = estado;
    });
  }, [andantes, fase, gatitos, casa, noche, sonidoRef, estadosRef]);

  // El puesto de manzanas (`usePuesto.ts`): su ventana, las comidas especiales y los juguetes.
  const delPuesto = usePuesto({
    temporizadores, casaRef, guardar, sonidoRef, reduceMotion, activo: fase === "casa" && funciones.puesto, enJardin, noche, juguetes,
    suelo: enJardin ? JARDIN : HABITACION, gatitos, lista,
    otros: () => enCasaDe(casaRef.current).filter((mundo) => !gatitos.includes(mundo) && !esperando.includes(mundo) && !saliendo.includes(mundo) && mundo !== escondite.gatito),
    puede: (mundo, indice) => !arropados.includes(mundo) && cogidoRef.current?.indice !== indice && menuRef.current !== mundo && bano !== mundo && vestidor !== mundo
      && !botandoRef.current.includes(mundo) && !saliendoRef.current.includes(mundo) && jugada?.mundo !== mundo,
    ocupado: (mundo) => gatitos[cogidoRef.current?.indice ?? -1] === mundo || menuRef.current === mundo || bano === mundo || vestidor === mundo || pelotaRef.current?.mundo === mundo,
    gastar: (especial) => onDarEspecial?.(especial), responder, colocar, irGatito, cambiarAndante, traer: cambiarDeEstancia, rapidosRef, seVanRef,
  });
  const comprarEnElPuesto = (articulo: Articulo) => {
    if (impedimento(puestoGuardado, manzanas, articulo)) return;
    onComprar?.(articulo);
    if (!esJuguete(articulo)) { sonidoRef.current?.golpeBano("campanita"); return; }
    // Un juguete se estrena: la vista va a la habitación, a su sitio.
    delPuesto.cerrar();
    if (enJardin) cruzarPuerta();
    centrar(CENTRO_JUGUETE[articulo].x, -HABITACION.ampliacion, HABITACION.ancho + HABITACION.ampliacionDerecha);
    delPuesto.estrenar(articulo);
  };
  /** Con el teclado, la comida especial va al que tiene hambre o al primero; la tarta, al centro de lo que se ve. */
  const especialConTeclado = (especial: Especial) => {
    setAbanicoCesta(false);
    const indice = Math.max(0, gatitos.findIndex((mundo) => estadoDe(casaRef.current.gatitos[mundo].necesidades.comer) !== "bien"));
    if (especial !== "tarta" && gatitos.length) centrar(sitios[indice]);
    delPuesto.dar(especial, { x: vistaX + anchoVisible / 2, y: 500 }, gatitos.length ? indice : -1, performance.now());
  };

  // Hoja pintada de cada gatito, con su barro y su lazo de mejor amigo (y el color del helado arcoíris).
  const { variantes, hojaDe, hojaPelotaDe, arropadoHoja } = useArteGatitos(casa, delPuesto.arcoiris);

  // El portillo del jardín: cerrado con hiedra o abierto, con el lobo asomando cuando toca.
  const asoma = anuncio?.tipo === "lobo" ? 1 : 0;
  const portilloRef = usePortillo({ enJardin, abierto: portilloAbierto, asoma, enBosque: enBosque !== null });

  // La pelota: su juego mueve al gatito que va a por ella y pinta la pelota en su capa.
  const pelota = usePelotaCasa({
    estancia, suelo: (enJardin ? JARDIN : HABITACION).suelo, vista: { x: vistaX, ancho: anchoVisible }, gatitos, lista, casaRef, sonidoRef, reduceMotion, escalaDe,
    sigue: () => fase === "casa" && !acostando && !decorando && !bajoTierra,
    puede: (mundo) => gatitos[cogidoRef.current?.indice ?? -1] !== mundo && menuRef.current !== mundo
      && bano !== mundo && vestidor !== mundo && !botandoRef.current.includes(mundo) && !saliendoRef.current.includes(mundo),
    despierto: (mundo, indice) => !noche && !arropados.includes(mundo) && (andando(lista[indice]) || lista[indice].pose !== "dormir")
      && menu !== mundo && !botando.includes(mundo) && !saliendo.includes(mundo),
    ponerAndante, atender,
    alIrAPorElla: (quien) => {
      seVanRef.current.delete(quien);
      rapidosRef.current.delete(quien);
      olvidarColarse(quien);
    },
  });
  const { jugada, enMarchaRef: pelotaRef, capaRef: pelotaCapaRef, lanzar } = pelota;
  // La caña de pluma: la pluma sigue al dedo y la persiguen los que tienen ganas de jugar.
  const { plumaRef, capaPlumaRef, quierePerseguir, plumaConTeclado } = usePluma({
    dedo: arrastre?.herramienta === "pluma" ? { x: arrastre.x, y: arrastre.y } : null,
    gatitos, lista, sitios, casaRef, sonidoRef, reduceMotion, abierta: fase === "casa", centrar, atender,
  });

  /**
   * Lo que manda sobre un gatito antes de que ande solo: el dedo, el menú, el baño y la colchoneta lo dejan quieto; el
   * que juega con la pelota lo mueve su juego y los demás despiertos se paran a mirarla; con la caña fuera, los que
   * tienen ganas de jugar corren tras la pluma y los demás la miran.
   */
  const mandarGatito = (mundo: number, indice: number, andante: Andante, momento: number, ms: number): Mando | null => {
    // Al que Noa va a acariciar la espera quieto.
    const tarea = noaEnCasa.noaRef.current.tarea;
    if (tarea?.que === "acariciar" && tarea.mundo === mundo) return { queda: andante.destino ? pararAndante(andante, momento) : andante };
    if (cogidoRef.current?.indice === indice || menuRef.current === mundo || bano === mundo || botandoRef.current.includes(mundo)) return { queda: andante };
    // En el tren, va donde vaya el vagón.
    const vagon = delPuesto.enTren(mundo, momento);
    if (vagon) return { queda: { ...andante, ...vagon, destino: null, pose: "sentarse", hasta: momento + 1000 } };
    const libre = fase === "casa" && !seVanRef.current.has(mundo) && !saliendoRef.current.includes(mundo);
    const juego = pelotaRef.current;
    if (juego && juego.mundo === mundo) return "suyo";
    if (juego && libre && !noche && andante.pose !== "dormir") return { queda: mirarPelota(andante, juego.juego.bola.x, momento) };
    const pluma = plumaRef.current;
    if (!pluma || !libre) return null;
    if (quierePerseguir(mundo, momento)) {
      return { queda: perseguir(andante, pluma, (enJardin ? JARDIN : HABITACION).suelo, ms, momento, (indice - (gatitos.length - 1) / 2) * HUECO_PERSEGUIR) };
    }
    return !andando(andante) && Math.abs(pluma.x - andante.x) > 4 ? { sigue: { ...andante, mira: pluma.x > andante.x ? 1 : -1 } } : null;
  };

  // Noa (`docs/casa/noa.md`): con pijama y en la cama a la hora de dormir (y el resto de esa noche).
  const enLaCama = acostando || (noche && arropados.length > 0);
  const noaEnCasa = useNoa({
    casaRef, guardar, estancia, jardinAlEntrar: noaEn(inicial) === "jardin", activa: fase === "casa" && enBosque === null && bano === null && vestidor === null, noche, enLaCama,
    arropadaAlEntrar: enLaCama && !acostando, cogida: cogido?.indice === INDICE_NOA, reduceMotion, temporizadores, sonidoRef, pelotaRef, patear: pelota.patear, plumaRef,
  });
  const { noa } = noaEnCasa;
  useEffect(() => { noaArropadaRef.current = noaEnCasa.estaArropada; }, [noaEnCasa.estaArropada]);
  const noaVisible = noaEn(casa) === estancia;
  const noaCogida = cogido?.indice === INDICE_NOA;
  const noaALaVista: Noa = noaCogida ? { ...noa, x: cogido!.x, y: cogido!.y + COGIDO_PIES, destino: null, pose: "quieta" } : noa;
  const ropaDeNoa = enLaCama ? "pijama" : traje;
  const enCama = enSuCama(noa) && !noaCogida;
  const leyendo = noaVisible && !noaCogida && noa.tarea?.que === "cuento" && !noa.destino;
  /** El gatito subido encima de Noa en el cojín. */
  const [subido, ponerSubido] = useEfimero<{ mundo: number }>(temporizadores);
  const arroparNoa = () => {
    if (!noaEnCasa.arropar()) return;
    sonidoRef.current?.golpeBano("campanita");
    alArropar(casaRef.current);
  };
  // Con un visitante dentro del jardín, va a saludarlo (una vez).
  const saludadoRef = useRef<string | null>(null);
  useEffect(() => {
    if (visita?.fase !== "dentro" || !enJardin || saludadoRef.current === visita.animal) return;
    saludadoRef.current = visita.animal;
    noaEnCasa.saludarA(piesVisitante);
  }, [visita, enJardin]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Los gatitos despiertos que pueden ir adonde Noa. */
  const paraIrConNoa = (mundo: number, indice: number) => !arropados.includes(mundo) && cogidoRef.current?.indice !== indice
    && !botandoRef.current.includes(mundo) && !saliendoRef.current.includes(mundo) && (andando(lista[indice]) || lista[indice].pose !== "dormir");
  /** Van deprisa adonde se les llama y luego vuelven a su paso. */
  const acudir = (mundos: readonly number[]) => {
    mundos.forEach((mundo) => { seVanRef.current.delete(mundo); rapidosRef.current.add(mundo); });
    temporizadores.despues(4000, () => mundos.forEach((mundo) => rapidosRef.current.delete(mundo)));
  };
  /** El cuento: los gatitos despiertos van a escuchar. */
  const contarCuento = () => {
    const oyentes = gatitos.filter(paraIrConNoa);
    acudir(oyentes);
    const sitios = [[-130, 505], [-230, 522], [-330, 503], [-430, 520], [-530, 503]].map(([dx, y]) => ({ x: LEE_EN.x + dx, y }));
    oyentes.forEach((mundo, orden) => irGatito(mundo, sitios[orden % sitios.length], "sentarse", CUENTO_MS / 1000, performance.now()));
  };
  const leerCuento = () => noaEnCasa.leer(contarCuento);
  /** Sentada en el cojín, un gatito se le sube. */
  const subirseANoa = () => {
    const { cojin } = HABITACION.sitios;
    const cerca = gatitos.filter(paraIrConNoa).sort((a, b) => Math.abs(lista[gatitos.indexOf(a)].x - cojin.x) - Math.abs(lista[gatitos.indexOf(b)].x - cojin.x))[0];
    if (cerca === undefined) return;
    acudir([cerca]);
    irGatito(cerca, { x: cojin.x + 66, y: cojin.y - 26 }, "sentarse", SENTADA_MS / 1000, performance.now());
    ponerSubido({ mundo: cerca }, SENTADA_MS);
  };
  /** Delante de lo que le tocaría: el que está subido en Noa y el que se acurruca en su cama. */
  const zDeGatito = (mundo: number, andante: Andante) => {
    if (andante.destino) return undefined;
    if (subido?.mundo === mundo) return Math.round(HABITACION.sitios.cojin.y);
    return !enJardin && Math.hypot(andante.x - PIES_DE_CAMA.x, andante.y - PIES_DE_CAMA.y) < 6 ? CAMA_NOA.z + 2 : undefined;
  };

  useEffect(() => {
    if (fase !== "entrando") return;
    const espera = window.setTimeout(() => setFase("hola"), reduceMotion ? 0 : LLEGADA_MS);
    return () => window.clearTimeout(espera);
  }, [fase, reduceMotion]);

  // Un gatito sucio va dejando huellas mientras la casa está abierta (y la pestaña se ve).
  useEffect(() => {
    if (fase !== "casa" || !pestanaVisible) return;
    const huellas = window.setInterval(() => {
      let siguiente = casaRef.current;
      gatitos.forEach((mundo, indice) => { siguiente = dejarHuella(siguiente, mundo, sitios[indice] + (Math.random() - 0.5) * 240); });
      if (siguiente !== casaRef.current) guardar(siguiente);
    }, HUELLA_CADA_MS);
    return () => window.clearInterval(huellas);
  }, [fase, gatitos, sitios, guardar, pestanaVisible]);

  /** La flecha: baja a ver la madriguera en corte o vuelve arriba. */
  const mirarMadriguera = (abajo: boolean) => {
    if (fase !== "casa" || abajo === bajoTierra || arrastre || conejosRef.current?.entrando()) return;
    mirar(abajo);
    setMenu(null);
  };
  useFocoFlechaMadriguera(bajoTierra, seccionRef);

  useEffect(() => {
    // El «atrás» (Escape en el teclado) vuelve al mapa guardando la casa, salvo con la ventana de llegada abierta.
    const alPulsar = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || fase === "hola") return;
      // Bajo tierra, «atrás» sube.
      if (bajoTierra) { subir(); return; }
      onGuardar(casaRef.current);
      onSalir();
    };
    window.addEventListener("keydown", alPulsar);
    return () => window.removeEventListener("keydown", alPulsar);
  }, [fase, onGuardar, onSalir, bajoTierra, subir]);

  /** Llevar un objeto de la bandeja: la pelota toma impulso y la escoba barre las huellas por las que pasa. */
  const arrastrarObjeto = (objeto: Arrastre, punto: Punto, momento: number) => {
    if (objeto.herramienta === "pelota") pelota.arrastrar(punto, momento);
    if (objeto.herramienta === "escoba") {
      const huella = huellaEn(punto.x, punto.y, casaRef.current.huellas);
      if (huella >= 0) guardar(barrer(casaRef.current, huella));
    }
  };
  /** Soltar un objeto de la bandeja en la escena: cada uno, a lo suyo. */
  const soltarObjeto = (objeto: Arrastre, punto: Punto, momento: number) => {
    if (objeto.herramienta === "mantita") {
      const indice = tocar(punto);
      if (indice >= 0) taparGatito(indice);
      else if (noaVisible && sobreNoa(punto, noaEnCasa.noaRef.current, 1)) arroparNoa();
    } else if (objeto.herramienta === "cuenco") {
      setAbanico(false);
      const indice = tocar(punto);
      if (indice >= 0) {
        if (objeto.comida) atenderComida(indice, objeto.comida);
        else atender(indice, "comer");
      }
    } else if (objeto.herramienta === "pelota") {
      pelota.soltar(punto, momento);
    } else if (objeto.herramienta === "plato") {
      setAbanicoAmigos(false);
      if (objeto.comidaAmigo && sobreVisitante(punto)) darleDeComer(objeto.comidaAmigo);
    } else if (objeto.herramienta === "especial") {
      setAbanicoCesta(false);
      // Fuera de la escena (de vuelta a la bandeja, por ejemplo) no se gasta.
      const dentro = punto.y >= 0 && punto.y <= ESCENA_CASA.alto && punto.x >= vistaX && punto.x <= vistaX + anchoVisible;
      if (objeto.especial && dentro) delPuesto.dar(objeto.especial, punto, tocar(punto), momento);
    } else if (objeto.herramienta === "zanahoria") {
      conejosRef.current?.comida(punto, objeto.comidaConejo ?? "zanahoria");
    } else if (objeto.herramienta === "regadera") {
      const indice = maceteroBajo(punto.x, punto.y);
      if (indice !== null) regarMacetero(indice);
    }
  };

  /** Con el teclado (o un lector de pantalla), el objeto va al gatito que lo pide, o al primero. */
  const usarConTeclado = (herramienta: Herramienta, comida?: Comida) => {
    if (fase !== "casa" || !gatitos.length) return;
    if (herramienta === "escoba") { if (casaRef.current.huellas.length) guardar(barrer(casaRef.current, 0)); return; }
    const cuidado = CUIDADO_DE[herramienta];
    const necesidad = NECESIDADES.find((id) => OBJETO_DE[id] === herramienta)!;
    const indice = Math.max(0, gatitos.findIndex((mundo) => estadoDe(casaRef.current.gatitos[mundo].necesidades[necesidad]) !== "bien"));
    centrar(sitios[indice]);
    if (herramienta === "pelota") lanzar(lista[indice].x, lista[indice].y - 40);
    else if (comida) { setAbanico(false); atenderComida(indice, comida); }
    else atender(indice, cuidado);
  };

  /** El gatito que recibe el dedo: una mariposa, la caja del regalo o el visitante, delante de él, se lo quitan. */
  const gatitoEn = (punto: Punto, momento: number) => {
    // Una mariposa delante de un gatito se toca antes que el gatito.
    const sobreMariposa = mariposasVisibles && mariposaBajo(punto, mariposasEn(momento).map((m) => m.activa ? null : m)) >= 0;
    // La caja del regalo se dibuja delante de todos: lo que se ve encima es lo que recibe el toque.
    const sobreCaja = hayCaja && enLaCajaDeRegalo(punto);
    const tapa = sobreMariposa || sobreCaja || sobreVisitante(punto);
    const indice = tapa ? -1 : tocar(punto);
    // Noa, si está delante de ese gatito (o no hay ninguno).
    if (!tapa && noaVisible && sobreNoa(punto, noaEnCasa.noaRef.current, escalaDeNoa(noa, estancia))
      && (indice < 0 || noa.y > lista[indice].y + 1)) return INDICE_NOA;
    if (indice >= 0) pararGatito(indice);
    return indice;
  };
  /** Un toque sin mover el dedo: lo recibe lo que se dibuja delante (`queSeToca`). */
  const alTocar = (toque: Punto | null | undefined, momento: number) => {
    if (!toque) return;
    const sitio = {
      subir: sobreFlecha(FLECHA_SUBIR, toque), bajar: sobreFlecha(FLECHA_BAJAR, toque), portillo: sobrePortillo(toque),
      caja: hayCaja && enLaCajaDeRegalo(toque), lampara: enLaLampara(toque), puertas: sobreLasPuertas(toque),
      visitante: sobreVisitante(toque),
      mariposa: mariposasVisibles && mariposaBajo(toque, mariposasEn(momento).map((m) => m.activa ? null : m)) >= 0,
      puerta: sobreLaPuerta(estancia, toque.x, toque.y),
      puesto: funciones.puesto && enJardin && sobreElPuesto(toque), juguete: !enJardin && jugueteBajo(toque, juguetes) !== null,
      estanteria: !enJardin && recuerdos !== undefined && enLaEstanteria(toque),
    };
    const hacer: Record<Toque, () => boolean | void> = {
      subir: () => mirarMadriguera(false),
      bajar: () => mirarMadriguera(true),
      conejo: () => Boolean(conejosRef.current?.tocar(toque)),
      portillo: () => { if (asoma) quitarAnuncio(); else entrarAlBosque(); },
      caja: () => abrirCaja(),
      mueble: () => setElegido(muebleEn(toque.x, toque.y)),
      lampara: () => cambiarLampara(),
      puertas: () => abrirOCerrar(momento),
      pecera: () => Boolean(peceraRef.current?.tocar(toque)),
      jaula: () => Boolean(jaulaRef.current?.tocar(toque)),
      visitante: () => tocarVisitante(),
      mariposa: () => tocarMariposaLuego(toque, momento),
      puerta: () => cruzarPuerta(),
      puesto: () => { if (!acostando) delPuesto.abrir(); },
      estanteria: () => { if (!acostando) setMirandoRecuerdos(true); },
      juguete: () => { const juguete = jugueteBajo(toque, juguetes); if (juguete) delPuesto.tocarJuguete(juguete, momento); },
    };
    // Cada candidato lo atiende, salvo un rincón si el toque no es suyo: entonces, el siguiente.
    for (const candidato of queSeToca(sitio, { bajoTierra, enJardin, decorando, noche })) if (hacer[candidato]() !== false) return;
  };
  const { cogerObjeto, empezarDedo, moverDedo, acabarDedo } = useDedoCasa({
    estado: estadoDedo, activo: fase === "casa", bajoTierra, decorando, enJardin, enEscena, autoEn, autoRef, desliz, visorRef, escenaRef, setVista, anchoVisible, vistaMin,
    cogerHamster: (punto) => !enJardin && Boolean(jaulaRef.current?.coger(punto)),
    moverHamster: (punto) => jaulaRef.current?.mover(punto),
    soltarHamster: () => jaulaRef.current?.soltar(),
    gatitoEn, alTocar, abrirMenu: (indice) => abrirMenu(indice), soltarGatito: (suelto, momento) => soltarGatito(suelto, momento),
    alCogerObjeto: () => pelota.coger(), alArrastrarObjeto: arrastrarObjeto, alSoltarObjeto: soltarObjeto,
  });

  /** El menú no se abre con un gatito dormido o arropado, ni con uno que bota o está entrando o saliendo. */
  const abrirMenu = (indice: number) => {
    if (indice === INDICE_NOA) { noaEnCasa.saludar(); return; }
    const aspecto = aspectos[indice];
    if (!aspecto || aspecto.dormido || aspecto.llegando || botando.includes(aspecto.mundo) || saliendo.includes(aspecto.mundo)) return;
    seVanRef.current.delete(aspecto.mundo);
    setMenu(aspecto.mundo);
  };
  /** ACARICIA: el menú se cierra y Noa va deprisa a acariciarlo; cuenta cuando llega. */
  const atenderRef = useRef<(mundo: number) => void>(() => {});
  useEffect(() => {
    atenderRef.current = (mundo) => {
      const indice = gatitos.indexOf(mundo);
      if (indice >= 0 && cogidoRef.current?.indice !== indice) atender(indice, "acariciar");
    };
  });
  const acariciar = (indice: number) => {
    setMenu(null);
    const mundo = gatitos[indice];
    if (mundo === undefined) return;
    pararGatito(indice);
    noaEnCasa.acariciar(mundo, lista[indice], () => atenderRef.current(mundo));
  };

  /** Suelta al gatito cogido: en la bañera, si está sucio, se abre su baño; en el armario, el vestidor; si no, aterriza en el suelo. */
  const soltarGatito = (suelto: Cogido, momento: number) => {
    if (suelto.indice === INDICE_NOA) {
      const pies = { x: suelto.x, y: suelto.y + COGIDO_PIES };
      noaEnCasa.soltar(dondeSeSueltaNoa(suelto, pies, { estancia, acostando }), pies, (donde) => {
        if (donde === "cojin") subirseANoa();
        if (donde === "estanteria") leerCuento();
      });
      return;
    }
    const mundo = gatitos[suelto.indice];
    if (mundo === undefined) return;
    const pies = { x: suelto.x, y: suelto.y + COGIDO_PIES };
    const donde = dondeSeSuelta(suelto, pies, { estancia, acostando, cabeEnElMueble: !enJardin && cabeEnElMueble(mundo) });
    // En la puerta, se va a la otra estancia; en la colchoneta, bota; en el mueble de la pecera, se esconde dentro.
    if (donde === "puerta") { cambiarDeEstancia(mundo, momento); return; }
    if (donde === "colchoneta") { empezarABotar(mundo, momento); return; }
    if (donde === "escondite") { meterEnElMueble(mundo, momento); return; }
    const sucio = estadoDe(casaRef.current.gatitos[mundo].necesidades.bano) !== "bien";
    const dondeCae = donde === "banera" ? aterrizar(HABITACION, HABITACION.zonaBanera.izquierda - 40, HABITACION.suelo.delante - 20)
      : donde === "armario" ? aterrizar(HABITACION, HABITACION.armario.left + HABITACION.armario.width / 2, HABITACION.suelo.fondo + 30)
        : aterrizar(enJardin ? JARDIN : HABITACION, pies.x, pies.y);
    colocar(mundo, dondeCae, "sentarse", momento, momento + 1500);
    // En el armario, cualquiera (también sucio) va al vestidor.
    if (donde === "armario") { setVestidor(mundo); return; }
    if (donde !== "banera") return;
    if (sucio) setBano(mundo);
    // Limpio: hace su «ahora no», se sacude y salta fuera.
    else atender(suelto.indice, "esponja");
  };

  const seguir = () => {
    guardar(presentar(casa, llegan));
    setFase("casa");
    // Si alguno no cupo, se abre la ventana de elegir con los recién llegados delante de los demás de paseo.
    const fuera = llegadasDePaseo(casaRef.current, llegan);
    if (fuera.length) {
      const dentro = enCasaDe(casaRef.current);
      abrirEleccion([...dentro, ...fuera, ...dePaseoDe(casaRef.current).filter((mundo) => !fuera.includes(mundo))], dentro);
    }
    if (estreno) {
      ponerBrillo({ bandeja: true }, BRILLO_BANDEJA_MS);
    }
  };
  const salir = () => {
    onGuardar(casaRef.current);
    onSalir();
  };

  // Solo dos bocadillos grandes a la vez: los de quienes llevan más rato pidiendo. Los demás, pequeños. El progreso no
  // guarda desde cuándo pide cada uno, así que se recuerda el orden mientras la casa está abierta.
  const pidiendoRef = useRef(new Map<number, number>());
  // Quien duerme (o está arropado) no pide: ni bocadillo ni aviso en el borde.
  const duerme = (mundo: number) => arropados.includes(mundo) || (lista[gatitos.indexOf(mundo)]?.pose === "dormir" && !andando(lista[gatitos.indexOf(mundo)]));
  const pidiendo = fase === "casa" ? gatitos.filter((mundo) => bocadilloDe(casa.gatitos[mundo]) && !duerme(mundo)) : [];
  for (const mundo of pidiendoRef.current.keys()) if (!bocadilloDe(casa.gatitos[mundo])) pidiendoRef.current.delete(mundo);
  for (const mundo of pidiendo) if (!pidiendoRef.current.has(mundo)) pidiendoRef.current.set(mundo, pidiendoRef.current.size ? Math.max(...pidiendoRef.current.values()) + 1 : 0);
  const conBocadillo = new Set([...pidiendo].sort((a, b) => pidiendoRef.current.get(a)! - pidiendoRef.current.get(b)!).slice(0, MAX_BOCADILLOS));

  // El «TOC TOC» sobre la puerta solo se pinta si cabe entero; si no, el aviso del borde.
  const xToc = zonaPuertaDe("habitacion").derecha + 90;
  const cabeElToc = xToc - MEDIO_TOC >= vistaX && xToc + MEDIO_TOC <= vistaX + anchoVisible;

  // Gatitos que piden algo pero quedan fuera de la vista: un bocadillo pequeño en ese borde.
  const fuera = fase === "casa" ? gatitos.map((mundo, indice) => {
    const pide = bocadilloDe(casa.gatitos[mundo]);
    if (!pide || !conBocadillo.has(mundo)) return null;
    const lado = !fueraDeVista(sitios[indice]) ? null : sitios[indice] < vistaX + anchoVisible / 2 ? "izquierda" : "derecha";
    return lado ? { mundo, lado, objeto: OBJETO_DE[pide] } : null;
  }).filter((aviso): aviso is { mundo: number; lado: "izquierda" | "derecha"; objeto: Herramienta | "mano" } => aviso !== null) : [];
  // Mirando la jaula de hámsters, la bandeja ofrece lo suyo.
  const mirada = { enJardin, bajoTierra, vistaX, anchoVisible };
  const mirandoJaula = MIRANDO.jaula(mirada);
  // La pista del hámster escondido: sobre su escondite o, si no se ve, en el borde.
  const pistaX = pistaHamster && !enJardin ? ESCONDITES[pistaHamster].x : null;
  const pistaLado = pistaX === null ? null : pistaX < vistaX + 40 ? "izquierda" : pistaX > vistaX + anchoVisible - 40 ? "derecha" : null;
  /** La flecha del borde: la vista pasa a lo siguiente, deslizándose. */
  const deslizar = (hacia: -1 | 1) => {
    marcarPaso();
    deslizarVista(hacia);
  };
  // Mirando la madriguera, la bandeja ofrece lo suyo.
  const mirandoMadriguera = MIRANDO.madriguera(mirada);

  // Un gatito sentado delante de la pecera mira los peces, y los peces se juntan a mirarlo (x del dibujo de la pecera).
  const sitioPecera = HABITACION.sitios.pecera;
  const mirandoLaPecera = enJardin ? undefined : lista.find((andante) => !andando(andante) && andante.pose === "sentarse" && Math.hypot(andante.x - sitioPecera.x, andante.y - sitioPecera.y) < 60);
  // Con nieve, el primer gatito sentado en la ventana se queda mirando moviendo la cola.
  const ventanaSitio = HABITACION.sitios.ventana;
  const mirandoLaNieve = clima === "nieve" && !enJardin && ventanaSitio
    ? lista.findIndex((andante) => !andando(andante) && andante.pose === "sentarse" && Math.hypot(andante.x - ventanaSitio.x, andante.y - ventanaSitio.y) < 6) : -1;
  // Cómo se ve cada gatito en casa ahora mismo: lo usan el dibujo y las fotos.
  const aspectos = gatitos.map((mundo, indice): AspectoGatito => {
    const quieto = lista[indice];
    const enBrazos = cogido?.indice === indice;
    const andante = enBrazos ? { ...quieto, x: cogido!.x, y: cogido!.y + COGIDO_PIES, destino: null } : quieto;
    const llegando = llegan.includes(mundo) && fase === "entrando";
    const gatito = casa.gatitos[mundo];
    const pide = fase === "casa" ? bocadilloDe(gatito) : null;
    const respuesta = respuestas.find((r) => r.gatito === indice);
    // Jugando con la pelota manda su fase, no la respuesta ni la vida propia.
    const jugando = jugada?.mundo === mundo ? jugada.fase : null;
    // Con movimiento tranquilo, siempre el primer cuadro de la fase.
    const pose = jugando ? poseDeJuego(jugando, reduceMotion ? 0 : Math.max(0, ahora - jugada!.desde)) : null;
    const hojaJuego = pose?.deJuego ? hojaPelotaDe(mundo) : undefined;
    const deJuego = hojaJuego ? pose!.deJuego : undefined;
    const anda = andando(andante);
    const tapado = arropados.includes(mundo) && !enBrazos;
    const dormido = tapado || (!anda && andante.pose === "dormir" && !respuesta);
    // Anda o hace su pose; si pide algo y está quieto, lloriquea. El bocadillo se ve también andando.
    const animacion: AnimacionGato = pose ? pose.animacion : respuesta ? animacionDeRespuesta(respuesta)
      : anda ? "andar" : dormido ? "dormir" : pide ? "pedir" : mirandoLaNieve === indice ? "cola" : ANIMACION_DE_VIDA[andante.pose];
    const desde = respuesta?.desde ?? andante.desde;
    const { fila } = ANIMACIONES_GATO[animacion];
    const cuadro = pose ? (reduceMotion ? ANIMACIONES_GATO[animacion].cuadros - 1 : pose.cuadro) : reduceMotion ? 0 : cuadroDe(animacion, (ahora - desde) / 1000);
    const hoja = hojaDe(mundo);
    const mira = andante.mira;
    const escala = escalaDe(andante.y);
    return { mundo, indice, enBrazos, andante, llegando, pide, respuesta, jugando, tapado, dormido, animacion, fila, cuadro, hoja, mira, escala, deJuego, hojaJuego };
  });

  const mostrarTablero = medidas.retrato && fase === "casa";
  const elegirQuien = () => abrirEleccion();

  // La caja espera en la habitación mientras no se decora ni se acuesta a nadie.
  const hayCaja = fase === "casa" && !enJardin && !decorando && !acostando && regaloEsperando(regalos);

  // El gatito del menú abierto, si sigue aquí y despierto.
  const conMenu = fase === "casa" && !decorando && !cogido ? aspectos.find((aspecto) => aspecto.mundo === menu && !aspecto.dormido) : undefined;

  /** El marco de la bandeja: guarda como foto lo que se ve ahora (el trozo de habitación y sus gatitos). */
  const hacerFoto = () => {
    const margen = 80;
    // La foto guarda al menos una ventana 4:3 de la habitación, centrada en lo que se ve: en una pantalla estrecha no sale
    // solo un trozo de puerta (issue 332).
    const anchoFoto = Math.min(ESCENA_CASA.ancho, Math.max(anchoVisible, ANCHO_VERTICAL_CASA));
    // En el jardín la foto llega también hasta el portillo.
    const xFoto = limitarVista(vistaX + anchoVisible / 2 - anchoFoto / 2, anchoFoto, vistaMin, vistaMax);
    const foto: FotoCasa = {
      hecha: new Date().toISOString(),
      vista: { x: Math.round(xFoto), ancho: Math.round(anchoFoto) },
      decoracion,
      noche,
      apagada: noche && lamparaApagada,
      ...(clima !== "sol" ? { clima } : {}),
      gatitos: aspectos
        .filter(({ andante }) => andante.x >= xFoto - margen && andante.x <= xFoto + anchoFoto + margen)
        .map(({ mundo, andante, animacion, cuadro, mira, tapado }) => {
          const variante = variantes.find((v) => v.mundo === mundo);
          const ropa = ropaDe(casa, mundo);
          return { mundo, x: Math.round(andante.x), y: Math.round(andante.y), animacion, cuadro, mira, sucio: variante?.sucio ?? false, mejorAmigo: variante?.mejorAmigo ?? false, arropado: tapado,
            ...(!tapado && Object.keys(ropa).length ? { ropa } : {}), ...(!tapado && delPuesto.arcoiris[mundo] !== undefined ? { arcoiris: delPuesto.arcoiris[mundo] } : {}) };
        }),
      ...(noaVisible && noa.x >= xFoto - margen && noa.x <= xFoto + anchoFoto + margen
        ? { noa: { x: Math.round(noa.x), y: Math.round(noa.y), cuadro: cuadroDeNoa(noa, performance.now()), mira: noa.mira, ropa: ropaDeNoa, ...(enCama && noaEnCasa.arropada ? { arropada: true } : {}) } }
        : {}),
      ...(funciones.puesto ? { puesto: { juguetes: [...juguetes], tren: Math.round(delPuesto.msDeViaje(performance.now())), estrellas: delPuesto.estrellas } } : {}),
      ...(!enJardin && recuerdos ? { recuerdos: [...recuerdos] } : {}),
      // En el jardín, la foto guarda cómo estaba cada macetero.
      ...(enJardin ? { jardin: { maceteros: jardinDe(casa).maceteros.map(celdaDeMacetero), ...(visita ? { visitante: { animal: visita.animal, ...piesVisitante } } : {}) } } : {}),
    };
    guardar(guardarFoto(casaRef.current, foto));
    sonidoRef.current?.clic();
    setFlash((veces) => veces + 1);
  };

  // Los botones de modo: en vertical van en su fila, encima del tablero, con rótulo; en apaisado, en la bandeja.
  const modos: ModoCasa[] = [
    ...(horaDeDormir ? [{ id: "dormir", etiqueta: "casa.dormir.empezar.oculto" as const, rotulo: "casa.modos.dormir.rotulo" as const, dibujo: <Pictograma nombre="estrella" />, usar: () => empezarADormir() }] : []),
    // Decorar, solo en la habitación.
    ...(!enJardin ? [{ id: "decorar", etiqueta: "casa.decorar.boton.oculto" as const, rotulo: "casa.modos.decorar.rotulo" as const, dibujo: <Pictograma nombre="flor" />, usar: cambiarDecorar }] : []),
    { id: "foto", etiqueta: "casa.foto.boton.oculto" as const, rotulo: "casa.modos.foto.rotulo" as const, dibujo: <Pictograma nombre="marco" />, usar: hacerFoto },
    !enJardin
      ? { id: "hamsters", etiqueta: "casa.hamsters.ver.oculto" as const, rotulo: "casa.modos.hamsters.rotulo" as const, dibujo: <CaraHamster />, usar: () => centrar(CENTRO_JAULA) }
      : { id: "conejos", etiqueta: "casa.madriguera.ver.oculto" as const, rotulo: "casa.modos.conejos.rotulo" as const, dibujo: <CaraConejo />, usar: () => setVista(-AMPLIACION_JARDIN) },
  ];
  const pideEnBosque = portilloAbierto ? quienPide(casa.bosque) : null;
  const bandejaDeCuidar = fase === "casa" && bano === null && !decorando && !acostando && !mirandoJaula && !mirandoMadriguera;

  const estiloMarco = { ...ACENTO_CASA, "--caricia": cssAssetUrl("./assets/sprites/casa-caricia-v1.webp"), "--corazon": cssAssetUrl("./assets/sprites/ui-heart-v1.webp"), "--zanahoria": cssAssetUrl(HOJA_ZANAHORIA), "--comidas-conejo": cssAssetUrl(ARTE_MEJORAS.comidas), "--objetos": cssAssetUrl("./assets/sprites/casa-objetos-v1.webp"), "--banera-icono": cssAssetUrl("./assets/sprites/casa-banera-atras-v1.webp"), "--pelota": cssAssetUrl("./assets/sprites/casa-pelota-v1.webp"), "--comidas": cssAssetUrl(HOJA_COMIDAS), "--regadera": cssAssetUrl(REGADERA), "--pluma": cssAssetUrl(HOJA_PLUMA), "--comidas-amigos": cssAssetUrl(HOJA_COMIDAS_AMIGOS), "--hoja-mantita": cssAssetUrl(HOJA_MANTITA), "--objeto": `${Math.max(56, ajustes.objeto * medidas.escala)}px` } as CSSProperties;
  const estiloEscena = { "--objeto-escena": `${ajustes.objeto}px`, "--maceteros": cssAssetUrl(HOJA_MACETEROS), "--regadera": cssAssetUrl(REGADERA), "--comidas-amigos": cssAssetUrl(HOJA_COMIDAS_AMIGOS), "--mariposa": cssAssetUrl("./assets/sprites/casa-mariposa-v1.webp"), "--lampara": `${HABITACION.lampara.x + HABITACION.ampliacion}px ${HABITACION.lampara.y}px`, width: HABITACION.ancho, height: HABITACION.alto, transform: `translate(${-camara.x * medidas.escala}px, ${-camara.y * medidas.escala}px) scale(${medidas.escala})` } as CSSProperties;

  // Pantalla de baño: el gatito que se ha llevado a la bañera, con su hoja pintada. Al terminar, el baño cuenta como cuidado.
  const hojaBano = bano !== null ? hojaDe(bano) : undefined;
  const hojaLimpia = useHojaLimpia(casa, bano);
  /** Sonido del baño: bucle de agua o secador, golpes cortos y maullidos del gatito que se baña. */
  const sonarBano = (evento: Parameters<typeof sonidoDelBano>[0], utensilio: Parameters<typeof sonidoDelBano>[1]) => {
    const sonido = sonidoRef.current;
    if (!sonido || bano === null) return;
    const { bucle, golpe, maullido, cantar } = sonidoDelBano(evento, utensilio);
    if (bucle !== undefined) sonido.bucleBano(bucle);
    if (golpe) sonido.golpeBano(golpe);
    if (maullido) sonido.maullar(bano, maullido);
    if (cantar) sonido.cantar(bano);
  };
  const sonarCepillado = useCallback((sonido: SonidoCepillado) => sonidoRef.current?.cepillado(sonido), [sonidoRef]);
  /** Sonidos de la pecera: burbujas, ñam, chapoteo, el globo y la luz. */
  /** Sonidos de la madriguera: bajar y subir, zanahoria, caricia, juegos y los de «Buscar a los conejos». */
  const sonarConejos = useCallback((sonido: SonidoConejos) => sonidoRef.current?.conejos(sonido), [sonidoRef]);
  const sonarPecera = useCallback((sonido: SonidoPecera) => sonidoRef.current?.pecera(sonido), [sonidoRef]);
  /** «¡LISTO!» en el vestidor: se queda con lo que lleva y, de vuelta en la habitación, ronronea (sin corazón). */
  const salirDelVestidor = (ropa: Ropa) => {
    const mundo = vestidor;
    setVestidor(null);
    if (mundo === null) return;
    guardar(vestir(casaRef.current, mundo, ropa));
    const indice = gatitos.indexOf(mundo);
    if (indice < 0) return;
    responder({ gatito: indice, tipo: "gracias", cuidado: "acariciar", corazon: false, desde: performance.now() }, RESPUESTA_MS);
  };
  const terminarBano = () => {
    const indice = bano === null ? -1 : gatitos.indexOf(bano);
    setBano(null);
    if (indice >= 0) atender(indice, "esponja");
  };

  return <section ref={seccionRef} onPointerDownCapture={despertar} className={`casa-gatitos${reduceMotion ? " is-quieta" : ""}${arrastre ? " is-arrastrando" : ""}${medidas.vertical ? " is-vertical" : " is-lado"}`} aria-label={t("casa.titulo.oculto")}>
    {enBosque && <Suspense fallback={null}><BosqueCasa casa={casa} onCambiar={guardarBosque} levelStats={levelStats} noche={noche} acostando={acostando} puedeDormir={horaDeDormir}
      clima={clima} reduceMotion={reduceMotion} muted={muted} musicVolume={musicVolume} medidas={medidas} estiloMarco={estiloMarco} irA={enBosque.irA} vistaInicial={enBosque.vista}
      hora={() => relojCasa(ajustes)} regalos={regalos} onDormir={() => empezarADormir(true)} onSalir={salirDelBosque}
      sonar={(sonido) => { if (sonido === "campanita") sonidoRef.current?.golpeBano("campanita"); else if (sonido === "clic") sonidoRef.current?.clic(); else sonidoRef.current?.bosque(sonido); }}
      onFoto={(foto) => guardar(guardarFoto(casaRef.current, { ...foto, decoracion, gatitos: [], apagada: false }))}
      avisos={llamando && visita && <button type="button" className="casa-aviso casa-aviso-visita is-derecha" aria-label={t("casa.visitante.llama.oculto", { nombre: nombreDeAmigo(visita.animal) })}
        onClick={salirDelBosque}><DibujoAmigo animal={visita.animal} size={64} /></button>} /></Suspense>}
    {/* Mientras Noa está en el bosque, la casa se oculta sin desmontarse: sus gatitos y hámsters siguen donde estaban. */}
    <div style={{ display: enBosque ? "none" : "contents" }}>
    <BotonControl className="casa-salir" pictograma="mapa" etiqueta="casa.salir.oculto" onClick={salir} disabled={fase === "hola"} />
    {mostrarTablero && <TableroGatitos casa={casa} estancia={estancia} acostando={acostando} hojaDe={hojaDe} modos={bandejaDeCuidar ? modos : []}
      visita={llamando && visita ? visita.animal : null} onFicha={tocarFicha} onElegir={elegirQuien}
      onVisita={() => { if (!enJardin) cruzarPuerta(); else centrar(VISITANTE_ASOMA.x, 0); }} />}
    <div className="casa-marco game-frame" style={estiloMarco}>
      <div className="casa-visor" ref={visorRef} style={{ width: medidas.anchoVisor, height: ESCENA_CASA.alto * medidas.escala }}>
        <div className={`casa-escena${paso && !reduceMotion ? " is-bajando" : ""}${noche ? " is-noche" : ""}${enJardin ? " is-jardin" : ""}${noche && lamparaApagada ? " is-apagada" : ""}`} ref={escenaRef} style={estiloEscena}
          onPointerDown={empezarDedo} onPointerMove={moverDedo} onPointerUp={acabarDedo} onPointerCancel={acabarDedo}>
          <img className="casa-fondo" src={enJardin ? JARDIN.fondo : fondo} alt="" draggable={false} />
          {enJardin && <>
            {[FONDO_PRADERA, FONDO_CORTE].map((zona) => <img key={zona.imagen} className="casa-madriguera" src={zona.imagen} alt="" draggable={false}
              style={{ left: zona.x, top: zona.y, width: zona.ancho, height: zona.alto }} />)}
            {fase === "casa" && !bajoTierra && <FlechaMadriguera sentido="bajar" etiqueta={t("casa.madriguera.bajar.oculto")} onUsar={() => mirarMadriguera(true)} />}
            {bajoTierra && <FlechaMadriguera sentido="subir" etiqueta={t("casa.madriguera.subir.oculto")} onUsar={() => mirarMadriguera(false)} />}
          </>}
          {enJardin && <>
            <canvas ref={portilloRef} className="casa-portillo" width={AMPLIACION_PORTILLO} height={ESCENA_CASA.alto} aria-hidden="true" style={{ left: ESCENA_CASA.ancho }} />
            {fase === "casa" && !acostando && !bajoTierra && <button type="button" className={`casa-portillo-zona${portilloAbierto ? " is-abierto" : ""}`} disabled={!portilloAbierto}
              aria-label={t(portilloAbierto ? "casa.bosque.portillo.oculto" : "casa.bosque.cerrado.oculto")}
              style={{ left: PORTILLO.zona.izquierda, top: PORTILLO.zona.arriba, width: PORTILLO.zona.derecha - PORTILLO.zona.izquierda, height: PORTILLO.zona.abajo - PORTILLO.zona.arriba }}
              onClick={(event) => { if (event.detail === 0) entrarAlBosque(); }} />}
            {anuncio && !bajoTierra && <span key={anuncio.id} className="casa-anuncio texto-noa" aria-hidden={anuncio.tipo !== "lobo"} aria-label={anuncio.tipo === "lobo" ? t("casa.bosque.lobo.oculto") : undefined}
              style={{ left: PORTILLO.x, top: PORTILLO.zona.arriba - 40, display: anuncio.tipo === "lobo" ? "none" : undefined }}>
              <Texto clave={anuncio.tipo === "buho" ? "casa.bosque.ulular.rotulo" : "casa.bosque.aullido.rotulo"} /></span>}
            {pideEnBosque && !acostando && !bajoTierra && <button type="button" className="casa-aviso-bosque" aria-label={t("casa.bosque.aviso.oculto", { nombre: tClave(`casa.bosque.animal.${pideEnBosque}.rotulo`) })}
              style={{ left: PORTILLO.x, top: PORTILLO.zona.arriba - 10 }} onPointerDown={(event) => event.stopPropagation()} onClick={() => entrarAlBosque(pideEnBosque)}>
              <RetratoAnimal id={pideEnBosque} lado={72} /></button>}
          </>}
          <ConejosCasa ref={conejosRef} visible={enJardin && !enBosque} vista={bajoTierra ? "abajo" : "arriba"} noche={nocheReloj} onBaja={bajarConEllos} onSonido={sonarConejos}
            guardado={casa.madriguera} onCambiar={guardarMadriguera} arrastrando={arrastre !== null} reducido={reduceMotion} decorando={decorandoCuevas && bajoTierra} parte={parteCueva} onElegirParte={setParteCueva} />
          {/* De noche, bajo tierra, una luz cálida y tenue. */}
          {enJardin && noche && <div className="casa-luz-cueva" aria-hidden="true"
            style={{ left: FONDO_CORTE.x, top: FONDO_CORTE.y, width: FONDO_CORTE.ancho, height: FONDO_CORTE.alto, "--luz": `${NODOS_TUNEL.dormitorio.x - FONDO_CORTE.x}px ${NODOS_TUNEL.dormitorio.y - FONDO_CORTE.y}px` } as CSSProperties} />}
          {/* La alcoba de Noa, a la derecha, con su cama y sus cuentos; no se decora. */}
          {!enJardin && <>
            <img className="casa-alcoba" src={fondoAlcoba} alt="" draggable={false} style={{ left: ALCOBA.left, width: ALCOBA.width }} />
            <CamaNoa ocupada={noaVisible && enCama} arropada={noaEnCasa.arropada} />
            {fase === "casa" && !enLaCama && !decorando && <button type="button" className="casa-estanteria-noa" aria-label={t("casa.noa.estanteria.oculto")}
              style={{ left: ESTANTERIA_NOA.izquierda, top: ESTANTERIA_NOA.arriba, width: ESTANTERIA_NOA.derecha - ESTANTERIA_NOA.izquierda, height: ESTANTERIA_NOA.abajo - ESTANTERIA_NOA.arriba }}
              onClick={(event) => { if (event.detail === 0) { centrar(LEE_EN.x); leerCuento(); } }} />}
          </>}
          {/* Muebles, cada uno en la versión elegida, sobre la habitación vacía. */}
          {!enJardin && MUEBLES_DE_LAMINA.map((mueble) => {
            const dibujo = MUEBLES_CASA[mueble].dibujo!;
            return <i key={mueble} className={`casa-mueble${esMuebleMagico(mueble, decoracion[mueble]) ? " is-magica" : ""}`} aria-hidden="true"
              style={{ left: dibujo.x, top: dibujo.y, width: dibujo.ancho, height: dibujo.alto, ...celdaDeMueble(mueble, decoracion[mueble]) }} />;
          })}
          <PeceraCasa ref={peceraRef} noche={noche} reduceMotion={reduceMotion} gatoMirando={mirandoLaPecera ? mirandoLaPecera.x - PECERA.left : null} onSonido={sonarPecera} fondo={dibujoPecera} adorno={PECERA.adornos[decoracion.adornoPecera]} decorando={decorando}
            puertas={dibujoPuertas}
            escondite={{ abierto: escondite.abierto, gatito: escondite.gatito, sucio: variantes.some((v) => v.mundo === escondite.gatito && v.sucio), brilla: cogido !== null && gatitos[cogido.indice] !== undefined && cabeEnElMueble(gatitos[cogido.indice]) }}
            onPuertas={() => abrirOCerrar(performance.now())} onEsconder={fase === "casa" && !acostando ? esconderConTeclado : null} onFocoMueble={verElMueble} />
          <JaulaHamsters ref={jaulaRef} guardado={inicial.hamsters} visible={!enJardin && !enBosque} reduceMotion={reduceMotion}
            onGuardar={guardarHamsters} onSonido={sonarJaula} onPista={setPistaHamster} onAviso={avisarHamster}
            base={dibujoJaula} tubos={JUEGOS_TUBOS[decoracion.tubos]} casita={decoracion.casita} />
          {decorando && <>
            <button type="button" className={`casa-mueble-zona is-pared${elegido === "pared" ? " is-elegido" : ""}`} style={{ left: -HABITACION.ampliacion, top: 0, width: HABITACION.ancho + HABITACION.ampliacion + HABITACION.ampliacionDerecha, height: PARED_HASTA }}
              aria-label={tClave("casa.decorar.mueble.pared.oculto")} onClick={(event) => { if (event.detail === 0) setElegido("pared"); }} />
            {ZONAS_DE_DECORAR.map(({ mueble, caja, trozo }) => <button key={`${mueble}-${trozo}`} type="button" className={`casa-mueble-zona${elegido === mueble ? " is-elegido" : ""}`}
              style={{ left: caja.x, top: caja.y, width: caja.ancho, height: caja.alto }} tabIndex={trozo ? -1 : undefined} aria-hidden={trozo ? true : undefined}
              aria-label={tClave(`casa.decorar.mueble.${mueble}.oculto`)} onClick={(event) => { if (event.detail === 0) setElegido(mueble); }} />)}
          </>}
          {destello && (() => {
            const caja = MUEBLES_CASA[destello.mueble].caja ?? { x: 0, y: 0, ancho: HABITACION.ancho, alto: PARED_HASTA };
            return <i key={`destello-${destello.id}`} className="casa-destello" aria-hidden="true" style={{ left: caja.x + caja.ancho / 2, top: caja.y + caja.alto / 2 }} />;
          })()}
          {!enJardin && cogido && !noaCogida && variantes.some((v) => v.mundo === gatitos[cogido.indice] && v.sucio) && <i className="casa-banera-brillo" aria-hidden="true"
            style={{ left: HABITACION.zonaBanera.izquierda - 8, top: HABITACION.zonaBanera.arriba - 55, width: HABITACION.zonaBanera.derecha - HABITACION.zonaBanera.izquierda + 16, height: HABITACION.zonaBanera.abajo - HABITACION.zonaBanera.arriba + 20 }} />}
          {!enJardin && <><img className={`casa-armario${cogido && !noaCogida ? " is-brilla" : ""}`} src={HABITACION.armario.imagen} alt="" draggable={false}
            style={{ left: HABITACION.armario.left, top: HABITACION.armario.top, width: HABITACION.armario.width, height: HABITACION.armario.height }} />
          <img className="casa-ventana-noche" src={VENTANA.imagen} alt="" draggable={false} style={{ left: VENTANA.left, top: VENTANA.top, width: VENTANA.width, height: VENTANA.height }} /></>}
          <canvas key={clima} ref={climaLienzoRef} className="casa-clima" width={ESCENA_CASA.ancho + (enJardin ? AMPLIACION_JARDIN + AMPLIACION_PORTILLO : 0)} height={ESCENA_CASA.alto} aria-hidden="true" />
          {/* La puerta del corazón lleva a la otra estancia; con el dedo se toca en la escena, aquí para el teclado. */}
          {fase === "casa" && !acostando && !bajoTierra && <button type="button" className={`casa-puerta${cogido || (llamando && !enJardin) ? " is-brilla" : ""}${llamando && !enJardin ? " is-llama" : ""}`} aria-label={tClave(enJardin ? "casa.puerta.casa.oculto" : "casa.puerta.jardin.oculto")}
            style={{ left: zonaPuertaDe(estancia).izquierda, top: zonaPuertaDe(estancia).arriba, width: zonaPuertaDe(estancia).derecha - zonaPuertaDe(estancia).izquierda, height: zonaPuertaDe(estancia).abajo - zonaPuertaDe(estancia).arriba }}
            onClick={(event) => { if (event.detail === 0) cruzarPuerta(); }} />}
          {(fase === "entrando" || luzPuerta > 0) && <div key={`luz-${luzPuerta}`} className="casa-luz-puerta" style={{ left: porcentajeX(enJardin ? JARDIN.sitios.puerta.x : PUERTA_X) }} />}
          {enJardin && funciones.puesto && <PuestoJardin onAbrir={() => { if (!acostando) delPuesto.abrir(); }} />}
          {!enJardin && recuerdos && <EstanteriaCasa recuerdos={recuerdos} onAbrir={fase === "casa" && !decorando && !acostando ? () => setMirandoRecuerdos(true) : null} />}
          {!enJardin && juguetes.length > 0 && <JuguetesCasa juguetes={juguetes} ms={delPuesto.viaje ? delPuesto.msDeViaje(ahora) : 0} onUsar={fase === "casa" && !decorando ? (juguete) => delPuesto.tocarJuguete(juguete, performance.now()) : null} />}
          {delPuesto.tarta && <TartaEnElSuelo centro={delPuesto.tarta.centro} faltan={delPuesto.tarta.faltan.length} total={delPuesto.tarta.total} />}
          {delPuesto.estrenado && !enJardin && <i key={delPuesto.estrenado.id} className="casa-estreno" aria-hidden="true" style={{ left: CENTRO_JUGUETE[delPuesto.estrenado.juguete].x, top: CENTRO_JUGUETE[delPuesto.estrenado.juguete].y }} />}
          {enJardin && <img className={`casa-colchoneta${cogido ? " is-brilla" : ""}${botando.length ? " is-bota" : ""}`} src={JARDIN.colchoneta.imagen} alt="" draggable={false}
            style={{ left: JARDIN.colchoneta.left, top: JARDIN.colchoneta.top, width: JARDIN.colchoneta.width, height: JARDIN.colchoneta.height, "--bote": `${BOTAR_MS / BOTES}ms` } as CSSProperties} />}
          {enJardin && jardinDe(casa).maceteros.map((macetero, indice) => {
            const caja = JARDIN.maceteros[indice];
            return <i key={indice} role="img" aria-label={tClave(`casa.jardin.macetero.${macetero.etapa}.oculto`)}
              className={`casa-macetero${arrastre?.herramienta === "regadera" ? " is-brilla" : ""}`}
              style={{ left: caja.left, top: caja.top, width: caja.width, height: caja.height, backgroundPositionX: `${(celdaDeMacetero(macetero) / (CELDAS_MACETEROS - 1)) * 100}%` }}>
              {riego?.indice === indice && <i key={riego.id} className="casa-riego" aria-hidden="true" />}
            </i>;
          })}
          {enJardin && riego && riego.efecto !== "espera" && <i key={`destello-${riego.id}`} className="casa-destello" aria-hidden="true"
            style={{ left: JARDIN.maceteros[riego.indice].left + JARDIN.maceteros[riego.indice].width / 2, top: JARDIN.maceteros[riego.indice].top + 30 }} />}
          {/* El visitante: en el jardín, asomando por la valla o dentro; en la habitación, su bocadillo sobre la puerta. */}
          {enJardin && visita && <VisitanteJardin visita={visita} reaccion={reaccion} espera={arrastre?.herramienta === "plato"} pies={piesVisitante} />}
          {!enJardin && !mostrarTablero && cabeElToc && visita?.fase === "llama" && <div key={visita.llamadas} className="casa-toc-puerta" role="img" aria-label={t("casa.visitante.llama.oculto", { nombre: nombreDeAmigo(visita.animal) })}
            style={{ left: xToc, top: zonaPuertaDe("habitacion").arriba + 30 }}>
            <DibujoAmigo animal={visita.animal} size={150} />
            <span className="casa-toc texto-noa"><Texto clave="casa.visitante.toc.rotulo" /></span>
          </div>}
          {/* De noche en el jardín, luciérnagas por encima de la capa de noche. */}
          {enJardin && noche && luciernagasDelJardin((indice) => reduceMotion ? indice * 7000 : ahora).map(({ x, y }, indice) =>
            <i key={indice} className="casa-luciernaga" aria-hidden="true" style={{ left: x, top: y, animationDelay: `${-indice * 0.37}s` }} />)}
          {mariposasVisibles && !bajoTierra && mariposasEn(ahora).map((mariposa, indice) => <button key={indice} type="button" aria-label={t("casa.jardin.mariposa.oculto")}
            className={`casa-mariposa${mariposa.quieta ? " is-posada" : ""}${indice % 2 ? " is-otra" : ""}`} style={{ left: mariposa.x, top: mariposa.y }}
            data-indice={indice} onClick={mariposaConTeclado} />)}
          {!enJardin && casa.huellas.map((huella, indice) => <i key={`${huella.x}-${indice}`} className={`casa-objeto casa-huella is-${indice % 2 ? "huella-2" : "huella"}`} style={{ left: porcentajeX(huella.x), top: porcentajeY(ESCENA_CASA.suelo + 22 + (indice % 2) * 18) }} />)}
          {aspectos.map((aspecto) => <GatitoEnEscena key={aspecto.mundo} aspecto={aspecto} ropa={ropaDe(casa, aspecto.mundo)} favorita={favoritaDescubierta(casa, aspecto.mundo)}
            arropado={aspecto.tapado ? arropadoHoja(aspecto.mundo) : undefined} botando={botando.includes(aspecto.mundo)} delEscondite={delEscondite?.mundo === aspecto.mundo} hueco={HUECO_ESCONDITE}
            conMenu={conMenu?.mundo === aspecto.mundo} saluda={saludo?.mundo === aspecto.mundo}
            // Quien queda fuera de la vista no pinta bocadillo (sale el aviso del borde); junto al borde derecho, hacia el otro lado.
            bocadillo={conMenu?.mundo === aspecto.mundo || fueraDeVista(aspecto.andante.x) ? null : conBocadillo.has(aspecto.mundo) ? "grande" : "pequeno"}
            bocadilloIzquierda={aspecto.andante.x + FIN_BOCADILLO * aspecto.escala > vistaX + anchoVisible} z={zDeGatito(aspecto.mundo, aspecto.andante)}
            voltea={delPuesto.voltean.includes(aspecto.mundo)} brilla={delPuesto.brillan.includes(aspecto.mundo)} />)}
          {noaVisible && <NoaEnEscena noa={noaALaVista} ropa={ropaDeNoa} cuadro={cuadroDeNoa(noaALaVista, reduceMotion ? noaALaVista.desde : ahora)} estancia={estancia} cogida={noaCogida} onSaludar={noaEnCasa.saludar}
            onArropar={acostando && enCama && !noaEnCasa.arropada ? arroparNoa : undefined} />}
          {leyendo && <CuentoNoa key={noa.desde} noa={noa} onPagina={() => sonidoRef.current?.noa("pagina")} />}
          <div className="casa-luz-noche" aria-hidden="true" />
          {noche && !enJardin && delPuesto.estrellas && juguetes.includes("proyector") && <EstrellasProyector />}
          {noche && !enJardin && <button type="button" className={`casa-lampara${lamparaApagada ? " is-apagada" : ""}`} aria-pressed={!lamparaApagada}
            aria-label={t("casa.dormir.lampara.oculto")} style={{ left: LAMPARA.x, top: LAMPARA.y, width: LAMPARA.ancho, height: LAMPARA.alto }}
            onClick={(event) => { if (event.detail === 0) cambiarLampara(); }} />}
          {noche && !enJardin && !lamparaApagada && <i className="casa-lamparita" aria-hidden="true" style={{ left: LAMPARITA.x, top: LAMPARITA.y }} />}
          {hayCaja && <CajaRegalo onAbrir={abrirCaja} />}
          {confeti && !enJardin && <ConfetiRegalo key={confeti.id} />}
          {jugada && <div ref={pelotaCapaRef} className={`casa-pelota${jugada.fase === "empuja" ? " is-se-va" : ""}`} aria-hidden="true">
            <i className="casa-pelota-sombra" /><b className="casa-pelota-bola"><i className="casa-objeto is-pelota" /></b>
          </div>}
          {arrastre?.herramienta === "pluma" && <CapaPluma capaRef={capaPlumaRef} ancho={ESCENA_CASA.ancho + (enJardin ? 0 : HABITACION.ampliacionDerecha)} alto={ESCENA_CASA.alto} />}
          {arrastre?.especial && <DibujoEspecial especial={arrastre.especial} className="casa-arrastrado" style={{ left: porcentajeX(arrastre.x), top: porcentajeY(arrastre.y) }} />}
          {arrastre && arrastre.herramienta !== "pluma" && !arrastre.especial && <i className={`${arrastre.comidaAmigo ? `casa-comida-amigo is-${arrastre.comidaAmigo}` : arrastre.comidaConejo && arrastre.comidaConejo !== "zanahoria" ? `casa-comida-conejo ${COMIDA_ICONO[arrastre.comidaConejo]}` : arrastre.comida ? `casa-comida is-${arrastre.comida}` : `casa-objeto is-${arrastre.herramienta}`} casa-arrastrado`} style={{ left: porcentajeX(arrastre.x), top: porcentajeY(arrastre.y) }} />}
        </div>
        {paso && reduceMotion && <span key={String(bajoTierra)} className="casa-fundido" aria-hidden="true" />}
        {conMenu && !bajoTierra && <MenuGatito nombre={nombreDe(conMenu.mundo)} x={(conMenu.andante.x - vistaX) * medidas.escala} y={conMenu.andante.y * medidas.escala}
          alto={PIES_GATITO * conMenu.escala * medidas.escala} anchoVisor={medidas.anchoVisor} onAcariciar={() => acariciar(conMenu.indice)} />}
        {quedaIzquierda && <span className="casa-borde is-izquierda" aria-hidden="true"><button type="button" tabIndex={-1} className="casa-flecha" onClick={() => deslizar(-1)} /></span>}
        {quedaDerecha && <span className="casa-borde is-derecha" aria-hidden="true"><button type="button" tabIndex={-1} className="casa-flecha" onClick={() => deslizar(1)} /></span>}
        {llamando && !mostrarTablero && !bajoTierra && visita && (enJardin ? VISITANTE_ASOMA.x > vistaX + anchoVisible - 40 : !cabeElToc) &&
          <button type="button" key={`visita-${visita.llamadas}`} className={`casa-aviso casa-aviso-visita is-${enJardin || xToc > vistaX + anchoVisible / 2 ? "derecha" : "izquierda"}`}
            aria-label={t("casa.visitante.llama.oculto", { nombre: nombreDeAmigo(visita.animal) })}
            onClick={() => centrar(enJardin ? VISITANTE_ASOMA.x : xToc, 0)}><DibujoAmigo animal={visita.animal} size={64} /></button>}
        {pistaX !== null && (pistaLado
          ? <button type="button" className={`casa-aviso casa-aviso-visita is-${pistaLado}`} aria-label={t("casa.hamsters.pista.oculto")} onClick={() => centrar(pistaX)}><CaraHamster /></button>
          : <span className="casa-pista" role="img" aria-label={t("casa.hamsters.pista.oculto")} style={{ left: (pistaX - vistaX) * medidas.escala, top: (ESCONDITES[pistaHamster!].y - 110) * medidas.escala }}>⬇</span>)}
        {/* «¡CUCU!» va a tamaño de pantalla, sobre el mueble (o en el borde, si no se ve). */}
        {cucu && !enJardin && <p key={cucu.id} className="casa-cucu texto-noa" role="status"
          style={{ left: Math.max(90, Math.min(medidas.anchoVisor - 90, (HUECO_ESCONDITE.x - vistaX) * medidas.escala)), top: (PECERA.top + PECERA.puertas.arriba - 70) * medidas.escala }}><Texto clave="casa.escondite.cucu.rotulo" /></p>}
        {avisoHamster && <p className="casa-hamsters-rotulo" role="status"><Texto clave={`casa.hamsters.${avisoHamster.aviso}.rotulo`} /></p>}
        {!bajoTierra && fuera.map((aviso) => <span key={aviso.mundo} className={`casa-aviso is-${aviso.lado}`} aria-hidden="true"><i className={`casa-objeto is-${aviso.objeto}`} /></span>)}
        {flash > 0 && <span key={flash} className="casa-flash" aria-hidden="true"><i className="casa-foto-vuela" /></span>}
      </div>
      {fase === "casa" && bano === null && decorando && <BandejaDecorar elegido={elegido} decoracion={decoracion} regalos={regalos} meneo={meneo}
        onCuidar={cambiarDecorar} onMenear={(mueble, version) => menear({ mueble, version }, MENEO_MS)} onVersion={ponerVersion} />}
      {fase === "casa" && bano === null && !decorando && acostando && <BandejaDormir llevaMantita={arrastre?.herramienta === "mantita"} lamparaApagada={lamparaApagada}
        onSalir={terminarDeDormir} onFoto={hacerFoto} onCogerMantita={(event) => cogerObjeto("mantita")(event)} onLampara={cambiarLampara}
        onArroparSiguiente={() => {
          const indice = gatitos.findIndex((mundo) => !arropados.includes(mundo));
          if (indice >= 0) taparGatito(indice);
          else arroparNoa();
        }} />}
      {fase === "casa" && bano === null && !decorando && !acostando && mirandoJaula && <BandejaJaula onVolver={() => centrar(SITIOS_CASA[1])}
        onDecorar={cambiarDecorar} onFoto={hacerFoto} onRellenar={(que) => jaulaRef.current?.rellenar(que)} />}
      {fase === "casa" && bano === null && !decorando && !acostando && mirandoMadriguera && <BandejaMadriguera bajoTierra={bajoTierra} noche={nocheReloj} horaDeDormir={horaDeDormir}
        decorandoCuevas={decorandoCuevas} parteCueva={parteCueva} decoracionCuevas={decoracionCuevasDe(casa.madriguera)} regalos={regalos}
        abanicoConejos={abanicoConejos} comidaCogida={arrastre?.comidaConejo}
        onSubir={() => mirarMadriguera(false)} onVolver={() => setVista(0)} onFoto={hacerFoto} onDormir={() => empezarADormir()}
        onDecorarCuevas={() => setDecorandoCuevas((antes) => !antes)} onParte={setParteCueva}
        onVersionCueva={(version) => {
          guardarMadriguera(cambiarDecoracion(casaRef.current.madriguera, parteCueva, version));
          sonidoRef.current?.golpeBano("campanita");
          conejosRef.current?.estrenar(parteCueva);
        }}
        onAbanico={() => setAbanicoConejos((abierto) => !abierto)}
        onCogerComida={(comida, event) => { setAbanicoConejos(false); cogerObjeto("zanahoria", undefined, undefined, comida)(event); }}
        onComidaConTeclado={(comida) => { setAbanicoConejos(false); conejosRef.current?.comidaAlCercano(camara.x + anchoVisible / 2, comida); }} />}
      {bandejaDeCuidar && <BandejaCuidar brilla={!!brilla} modos={mostrarTablero ? null : modos} enJardin={enJardin} visitaDentro={visita?.fase === "dentro"}
        herramientas={HERRAMIENTAS} llevado={arrastre} abanico={abanico} abanicoAmigos={abanicoAmigos} onElegir={elegirQuien}
        onAbanico={() => setAbanico((abierto) => !abierto)} onAbanicoAmigos={() => setAbanicoAmigos((abierto) => !abierto)}
        coger={cogerObjeto} usarConTeclado={usarConTeclado} plumaConTeclado={plumaConTeclado} platoConTeclado={platoConTeclado} regarConTeclado={regarConTeclado}
        cesta={cesta} abanicoCesta={abanicoCesta} onCesta={() => setAbanicoCesta((abierto) => !abierto)}
        onCogerEspecial={(especial) => cogerObjeto("especial", undefined, undefined, undefined, especial)} onEspecialConTeclado={especialConTeclado} />}
    </div>
    </div>
    {vestidor !== null && <Suspense fallback={null}><VestidorGatito nombre={nombreDe(vestidor)} mundo={vestidor} reduceMotion={reduceMotion} ropa={ropaDe(casa, vestidor)}
      variante={variantes.find((v) => v.mundo === vestidor) ?? { sucio: false, mejorAmigo: false }}
      onToque={() => sonidoRef.current?.golpeBano("campanita")} onListo={salirDelVestidor} /></Suspense>}
    {bano !== null && <Suspense fallback={null}><BanoGatito nombre={nombreDe(bano)} mundo={bano} hoja={hojaBano} hojaLimpia={hojaLimpia} reduceMotion={reduceMotion} onSalir={() => { sonidoRef.current?.bucleBano(null); setBano(null); }} onTerminar={terminarBano} onSonido={sonarBano} onSonidoCepillado={sonarCepillado} /></Suspense>}
    {delPuesto.abierto && <Suspense fallback={null}><VentanaPuesto puesto={puestoGuardado} total={manzanas} onComprar={comprarEnElPuesto} onCerrar={delPuesto.cerrar} /></Suspense>}
    {mirandoRecuerdos && recuerdos && fase === "casa" && <Suspense fallback={null}><VentanaRecuerdos recuerdos={recuerdos} nuevo={recuerdoNuevo}
      onCerrar={() => { setMirandoRecuerdos(false); if (recuerdoNuevo) centrar(ESTANTERIA.left + ESTANTERIA.width / 2); setRecuerdoNuevo(false); }} /></Suspense>}
    {buenasNoches === "ventana" && <VentanaBuenasNoches onCerrar={cerrarBuenasNoches} />}
    {eligiendo && <VentanaEnCasa casa={casa} orden={eligiendo.orden} llena={llena} hojaDe={hojaDe} onCambiar={cambiarDeSitio} onCerrar={cerrarEleccion} />}
    {premio && <TarjetaRegalo nombre={tClave(`casa.decorar.mueble.${premio.mueble}.oculto`)} que={`casa.regalo.que.${premio.mueble}.rotulo`} onClose={ponerPremio}>
      {esDeLaCueva(premio.mueble)
        ? <MuestraCueva parte={PARTE_DE_PREMIO[premio.mueble]} version={premio.version} lado={96} />
        : esDelNido(premio.mueble)
        ? <IconoNido lado={96} parte={premio.mueble === "nidoLecho" ? "lecho" : "adorno"} nido={{ ...nidoDe(casa.bosque), [premio.mueble === "nidoLecho" ? "lecho" : "adorno"]: premio.version as Nido["lecho"] }} />
        : <Muestra mueble={premio.mueble} version={premio.version} entero />}
    </TarjetaRegalo>}
    {fase === "hola" && <VentanaLlegada llegan={llegan} onSeguir={seguir} />}
  </section>;
}


/** El centro de cada juguete del puesto, para llevar allí la vista al estrenarlo. */
const CENTRO_JUGUETE: Readonly<Record<Juguete, Punto>> = {
  castillo: { x: CASTILLO.left + CASTILLO.width / 2, y: CASTILLO.top + 90 }, proyector: { x: PROYECTOR.left + PROYECTOR.width / 2, y: PROYECTOR.top + 30 }, tren: { x: TREN.via.x, y: TREN.via.y - 20 },
};

/** La lámpara de pie, para tocarla de noche (en px de la escena, alrededor de su luz y su pie). */
const LAMPARA = { x: HABITACION.lampara.x - 50, y: HABITACION.lampara.y - 50, ancho: 100, alto: 250 };
const enLaLampara = (punto: { x: number; y: number }) =>
  punto.x >= LAMPARA.x && punto.x <= LAMPARA.x + LAMPARA.ancho && punto.y >= LAMPARA.y && punto.y <= LAMPARA.y + LAMPARA.alto;
