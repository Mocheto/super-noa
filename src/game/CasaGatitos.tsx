import "../textos/zonas/casa";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from "react";
import { avanzar, barrer, bocadilloDe, CORAZONES_MEJOR_AMIGO, LANZAMIENTOS_PARA_JUGAR, casaLimpia, cuidar, decoracionDe, dejarHuella, dePaseoDe, enCasaDe, esDeNoche, llegadasDePaseo, mandarDePaseo, MAX_EN_CASA, traerACasa, esMejorAmigo, estadoDe, llegadasPendientes, NECESIDADES, prepararCasa, presentar, type CasaProgress, type Cuidado, type EstadoVida, type NecesidadId, type RespuestaCuidado } from "./casa";
import {
  aEscena, ANCHO_VERTICAL_CASA, autodeslizar, centrarEn, CUIDADO_DE, ESCENA_CASA, escalaCasa, HERRAMIENTAS, huellaEn, leerAjustesCasa, limitarVista, VISTA_MINIMA_HABITACION,
  MOVER_PARA_COGER, relojCasa, SITIOS_CASA, type Herramienta,
} from "./casaInteraccion";
import { crearSonidoCasa, sonidoDelBano, type SonidoCasa } from "./casaSonido";
import { crearNana, type Nana } from "./casaNana";
import { ANIMACIONES_GATO, COLUMNAS_GATO, CUADRO_GATO, cuadroDe, FILAS_GATO, FILAS_PELOTA, hojaDeGatito, hojaDePelota, modeloDibujado, type AnimacionGato } from "./casaGatoArte";
import { andando, avanzarAndante, decidir, gatitoBajo, ir, nuevoAndante, parar, VELOCIDAD_GATITO, type Andante } from "./casaDeambular";
import { aterrizar, escalaEnSuelo, HABITACION_CASA, sobreElArmario, sobreElEscondite, sobreLaBanera } from "./casaHabitacion";
import { enLaPecera, PECERA, zonaDe, type SonidoPecera } from "./casaPecera";
import { cuandoSeCuela, ENTRADA_ESCONDITE, esconder, esconditeVacio, pasarRato, puedeEsconderse, sacar, tocarPuertas, type Escondite } from "./casaEscondite";
import { PeceraCasa, type ToquePecera } from "./PeceraCasa";
import { JaulaHamsters, type MandosJaula } from "./JaulaHamsters";
import { ARTE_JAULA, casitaDe } from "./casaHamstersArte";
import { ESCONDITES, SITIO_JAULA, type EsconditeId, type HamstersProgress, type SonidoJaula } from "./casaHamsters";
import { apuntarVisita, comidaFavoritaDe, OLER_TRAS_ENTRAR_MS, SITIOS_PARA_OLER, COMIDAS_AMIGOS, cuerpoDelVisitante, darDeComerAlVisitante, DESPEDIDA_MS, elegirVisitante, HOJA_COMIDAS_AMIGOS, LLAMA_A_LOS_MS, SE_VA_SIN_COMER_MS, SE_VA_TRAS_COMER_MS, TOC_CADA_MS, tocaVisita, TOQUE_VISITANTE, VISITANTE_ASOMA, VISITANTE_SITIO } from "./casaVisitante";
import { DibujoAmigo } from "./DibujoAmigo";
import { friendCatalog, type FriendFood } from "./friends";
import { AMPLIACION_JARDIN, CORTE, NODOS_TUNEL, type SonidoConejos } from "./casaConejos";
import { COMIDA_ICONO, ConejosCasa, type MandosConejos } from "./ConejosCasa";
import { cambiarDecoracion, COMIDAS_CONEJO, decoracionDe as decoracionCuevasDe, VERSIONES_CUEVA, type ComidaConejo } from "./casaMadrigueraMejoras";
import { PARTES_CUEVA, type ParteCueva } from "./casaProgreso";
import { ARTE_MEJORAS, CELDA_PARTE, FLECHA_BAJAR, FLECHA_SUBIR, FONDO_CORTE, FONDO_PRADERA, HOJA_ZANAHORIA, sobreFlecha } from "./casaMadrigueraArte";
import { BAJA_EN, BOTA_EN, botar, BOTAR_MS, BOTES, cambiaSolo, celdaDeMacetero, CELDAS_MACETEROS, HOJA_MACETEROS, jardinDe, luciernagasDelJardin, maceteroBajo, maceteroPorRegar, regar, REGADERA, dondeSePosa, estanciaDe, JARDIN, jugarDeUnaVez, llevarA, MARIPOSAS, mariposaBajo, masCercano, POSARSE_MS, posicionPosada, vueloDeMariposa, type Posada, sobreLaColchoneta, puertaDe, sobreLaPuerta, todosALaHabitacion, zonaPuertaDe, type Estancia } from "./casaJardin";
import { ropaDe, vestir, type Ropa } from "./casaRopa";
import { VestidorGatito } from "./VestidorGatito";
import { piezasEnCuadro } from "./casaVestidorArte";
import { conComplemento } from "./casaComplementos";
import { PiezaAccesorio } from "./PiezaAccesorio";
import { arropadosDe, arropar, puedeDormir, todosArropados } from "./casaDormir";
import { arropadoDe, CUADROS_ARROPADO, HOJA_MANTITA } from "./casaDormirArte";
import { guardarFoto, type FotoCasa } from "./casaFoto";
import { cajasDe, cambiarMueble, esMuebleMagico, JUEGOS_TUBOS, MADERA_DESDE, muebleEn, MUEBLES_CASA, PARED_HASTA, TONOS_PARED, VERSIONES, type MuebleId, type Version } from "./casaDecoracion";
import { fondoConPared } from "./casaDecoracionArte";
import { useDibujoDeColor } from "./useDibujoDeColor";
import { cssAssetUrl } from "./assets";
import { Ventana } from "./Ventana";
import { BanoGatito } from "./BanoGatito";
import { worldCatalog } from "./worldMapData";
import { t, tClave } from "../textos/index.ts";
import { Boton, BotonControl, Pictograma, Texto } from "../textos/Texto";
import { MenuGatito } from "./MenuGatito";
import { COMIDAS, darDeComer, favoritaDescubierta, HOJA_COMIDAS, type Comida } from "./casaComida";
import { DESCANSO_MS, HUECO_PERSEGUIR, moverPluma, nuevaPluma, perseguir, plumaSoltada, puntaDeCana, quienAtrapa, quiereLaPluma, type Pluma } from "./casaPluma";
import { CapaPluma, HOJA_PLUMA, IconoCanaPluma, pintarPluma } from "./casaPlumaArte";
import { climaDeAhora, climaDePrueba, climaQueSeVe, miranPorLaVentana } from "./casaClima";
import { pintarClima, ZONA_HABITACION, ZONA_JARDIN } from "./casaClimaArte";
import { useEfimero, useRespuestas, useTemporizadores } from "./useTemporizadores";
import { funciones } from "./funciones";
import { abrirRegalo, regaloEsperando, regalosDe, tieneVersion, type Premio, type RegalosProgress } from "./regalos";
import { CajaRegalo, ConfetiRegalo, ConfetiVentana, enLaCajaDeRegalo, TarjetaRegalo } from "./RegaloCasa";
import { ALTO_ABRAZO, mirarPelota, poseDeJuego, quienJuega } from "./casaPelota";
import { useJuegoPelota } from "./useJuegoPelota";
import { BosqueCasa } from "./BosqueCasa";
import { anunciar, ASOMA_MS, bosqueAbierto, presentesEnBosque, quienPide, nidoDe, cambiarNido, type BosqueProgress, type IdAnimalBosque, type Nido, type Anuncio } from "./casaBosque.ts";
import { AMPLIACION_PORTILLO, cargarArteBosque, pintarPortillo, PORTILLO } from "./casaBosqueArte.ts";
import { IconoNido, RetratoAnimal } from "./casaBosqueDibujos.tsx";
import { esDeLaCueva, esDelNido } from "./regalos";
import "./casa.css";

type Props = {
  casa: CasaProgress | undefined;
  levelStats: Record<string, { completed?: boolean } | undefined>;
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
  /** Un visitante gana un corazón de amistad (en el progreso de amigos). */
  onAmistad?: (animal: string) => void;
  onSalir: () => void;
};

const HABITACION = HABITACION_CASA;
const PUERTA_X = HABITACION.sitios.puerta.x;
/** Ventana de la habitación dibujada, donde se pone la ventana de noche. */
const VENTANA = HABITACION.ventanaNoche;
/** Cada cuánto se redibujan las animaciones de los gatitos. */
const PASO_ANIMACION_MS = 100;
/** Fila de los pies dentro del cuadro de 160 × 160 de la hoja del gato. */
const PIES_GATITO = 152;
/** Cuánto brilla la bandeja tras la primera llegada. */
const BRILLO_BANDEJA_MS = 3000;
/** Duración de la llegada: la puerta se abre y los gatitos entran hasta su sitio. */
const LLEGADA_MS = 2000;
/** Lo reciente del dedo que cuenta como impulso al lanzar la pelota. */
const IMPULSO_MS = 100;
/** Cada cuánto deja huella un gatito sucio y cada cuánto pasa el tiempo de la casa. */
const HUELLA_CADA_MS = 6000;
const TIEMPO_CADA_MS = 60_000;
/** Cuánto se ve la respuesta del gatito a un cuidado. */
const RESPUESTA_MS = 1400;
/** Lo que dura el destello al cambiar un mueble, y lo que se queda el gatito oliéndolo. */
const DESTELLO_MS = 900;
const OLER_S = 4;
/** Al salir de paseo y volver: cada cuánto sale o entra uno, y cuánto más deprisa anda que al deambular. */
const PASO_PUERTA_MS = 900;
const RAPIDO_PUERTA = 3;
/** Velocidad con que se desliza sola la vista al llevar un objeto al borde, en px de escena por fotograma. */
const AUTODESLIZAR_PX = 9;
/** Cada cuánto mira la casa el escondite (maullidos y el minuto), cuánto dura el salto al salir y «¡CUCU!». */
const PASO_ESCONDITE_MS = 250;
const SALTO_ESCONDITE_MS = 700;
const CUCU_MS = 1600;
/** Hueco del mueble de la pecera (pies del gatito que salta desde dentro) y su centro, en px de escena. */
const HUECO_ESCONDITE = { x: PECERA.left + (PECERA.puertas.izquierda + PECERA.puertas.derecha) / 2, y: PECERA.top + PECERA.puertas.abajo };
/** Un arrastre que empieza fuera de un gatito desliza la habitación a partir de este movimiento, en px de pantalla. */
const UMBRAL_DESLIZAR = 6;
/** Marco caramelo neutro de la casa, color miel. */
const ACENTO_CASA = { "--acento": "#e0a452", "--acento-oscuro": "#a8693a", "--acento-claro": "#f6d08f" };
/** Espacio de pantalla que no es habitación: botón de salir arriba, márgenes y marco. */
const MARGEN_ARRIBA = 64;
const MARCO_MOVIL = 16;
/** En el móvil vertical la bandeja va debajo de la habitación. */
const ALTO_BANDEJA_VERTICAL = 130;
/** Con la ventana más baja que esto (móvil apaisado), la bandeja va al lado de la habitación, sin taparla. */
const ALTO_PARA_BANDEJA_DEBAJO = 500;
/** En vertical, lo que ocupan la fila de modos y el tablero encima de la habitación (móvil, fichas pequeñas). */
const ALTO_TABLERO = 430;
const ALTO_TABLERO_MOVIL = 280;
/** Lo que dura el saltito del gatito al tocar su ficha. */
const SALUDO_MS = 900;
/** Bocadillos grandes que se ven a la vez en la habitación. */
const MAX_BOCADILLOS = 2;
/** Más cerca del borde que esto, el gatito cuenta como fuera de la vista. */
const MARGEN_VISTA = 40;
/** Hasta dónde llega el bocadillo a la derecha de los pies, y media anchura del «TOC TOC» con su punta (px de escena). */
const FIN_BOCADILLO = 100;
const MEDIO_TOC = 120;
/** Ancho que ocupa la bandeja al lado de la habitación (dos columnas de botones y su margen). */
const ANCHO_BANDEJA_LADO = 150;

/** Cuánto se ve el rótulo de la escapada o de la vuelta de un hámster. */
const AVISO_HAMSTER_MS = 2200;
/** Centro de la jaula de hámsters, para llevar la vista allí. */
const CENTRO_JAULA = (SITIO_JAULA.zona.desde + SITIO_JAULA.zona.hasta) / 2;
/** En desarrollo, `?prueba=casa&bosque=1` abre el claro del bosque y `&copas=1`, las copas. */
const verBosque = import.meta.env.DEV && new URLSearchParams(window.location.search).has("bosque");
const verCopas = import.meta.env.DEV && new URLSearchParams(window.location.search).has("copas");
/** Cuánto se ve el aullido o el ululato del jardín. */
const ANUNCIO_MS = 2400;
/** En desarrollo, `?prueba=casa&jaula=1` abre la casa mirando la jaula de hámsters. */
const verJaula = import.meta.env.DEV && new URLSearchParams(window.location.search).has("jaula");

/** Cara de hámster (Perla asomada, la séptima pose de su hoja), para el botón que lleva a la jaula y la pista. */
/** La cara de un conejo para el botón de la bandeja que lleva a la madriguera. */
const CaraConejo = () => <i className="casa-cara-conejo" aria-hidden="true" style={{ backgroundImage: cssAssetUrl(HOJA_ZANAHORIA) }} />;
/** La flecha para bajar a la madriguera o subir; el dedo la toca en la escena y el botón es para el teclado. */
const FlechaMadriguera = ({ sentido, etiqueta, onUsar }: { sentido: "bajar" | "subir"; etiqueta: string; onUsar: () => void }) => {
  const { x, y } = sentido === "bajar" ? FLECHA_BAJAR : FLECHA_SUBIR;
  return <button type="button" className={`casa-flecha-madriguera is-${sentido}`} style={{ left: x, top: y }} aria-label={etiqueta}
    onClick={(event) => { if (event.detail === 0) onUsar(); }}>
    <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M13 4h14v16h9L20 37 4 20h9z" fill="#ffd76a" stroke="#2f1d33" strokeWidth="3" /></svg>
  </button>;
};
const CaraHamster = () => <i className="casa-cara-hamster" aria-hidden="true" style={{ backgroundImage: cssAssetUrl(ARTE_JAULA.hamsters.perla) }} />;

/** Necesidad que enseña cada objeto en el bocadillo. */
const OBJETO_DE: Record<NecesidadId, Herramienta | "mano"> = { comer: "cuenco", mimos: "mano", bano: "esponja", jugar: "pelota" };

// Los ajustes de prueba también se leen en la web publicada, para probar la casa con Noa en su móvil.
/** Lo que tarda la vista en bajar o subir (o el fundido, con movimiento tranquilo). */
const PASO_MADRIGUERA_MS = 600;
/** El confeti del regalo y lo que tarda en salir su tarjeta. */
const CONFETI_MS = 1100;
const TARJETA_REGALO_MS = 500;
const MENEO_MS = 500;
const ajustes = leerAjustesCasa(window.location.search);
/** `?casaClima=lluvia|nieve|arcoiris|sol` fuerza el clima (mapa «Idea: clima en la ventana»). */
const climaForzado = climaDePrueba(window.location.search);

const sobrePortillo = ({ x, y }: { x: number; y: number }) =>
  x >= PORTILLO.zona.izquierda && x <= PORTILLO.zona.derecha && y >= PORTILLO.zona.arriba && y <= PORTILLO.zona.abajo;
const porcentajeX = (x: number) => `${(x / ESCENA_CASA.ancho) * 100}%`;
const porcentajeY = (y: number) => `${(y / ESCENA_CASA.alto) * 100}%`;
const nombreDe = (mundo: number) => tClave(`mundos.${mundo}.gato.rotulo`);
const nombreDeAmigo = (animal: string) => friendCatalog.find((amigo) => amigo.kind === animal)?.name ?? animal;

/** «MIEL», «MIEL y BRUMA» o «MIEL, BRUMA y PINO». */
function nombresJuntos(mundos: readonly number[]): string {
  const nombres = mundos.map(nombreDe);
  if (nombres.length < 2) return nombres[0] ?? "";
  return t("casa.llegada.union.juntos", { primeros: nombres.slice(0, -1).join(", "), ultimo: nombres[nombres.length - 1] });
}

/** Con `?casaRegalo=1` espera un regalo, para probarlo (con `funciones=regalos`). */
function conRegaloDePrueba(regalos: RegalosProgress): RegalosProgress {
  if (new URLSearchParams(window.location.search).get("casaRegalo") !== "1" || regaloEsperando(regalos)) return regalos;
  return { ...regalos, recibidos: regalos.recibidos + 1 };
}

/** Con `?casaNecesidades=pide|senota`, los gatitos piden o dan pistas para probar los cuidados. */
function conNecesidadesDePrueba(casa: CasaProgress): CasaProgress {
  if (!ajustes.necesidades) return casa;
  const valor = ajustes.necesidades === "pide" ? 1 : 0.6;
  return { ...casa, gatitos: Object.fromEntries(Object.entries(casa.gatitos).map(([mundo, gatito]) =>
    [mundo, { ...gatito, necesidades: Object.fromEntries(NECESIDADES.map((id) => [id, valor])) as Record<NecesidadId, number> }])),
    ...(casa.bosque?.animales ? { bosque: { ...casa.bosque, animales: Object.fromEntries(Object.entries(casa.bosque.animales).map(([id, animal]) =>
      [id, { ...animal, necesidades: { comer: valor, mimos: valor, jugar: valor } }])) } } : {}) };
}

type Arrastre = { herramienta: Herramienta | "mantita" | "regadera" | "plato" | "pluma" | "zanahoria"; /** Con la comida de los conejos: la elegida en su abanico. */ comidaConejo?: ComidaConejo; /** Con el plato: la comida de los amigos elegida. */ comidaAmigo?: FriendFood; x: number; y: number; /** Con el cuenco: la comida elegida en el abanico. */ comida?: Comida };
/** Gatito cogido con el dedo: cuelga del dedo (`x`, `y` en la escena) hasta que se suelta. */
type Cogido = { indice: number; x: number; y: number };
/** Distancia del dedo a los pies del gatito que cuelga. */
const COGIDO_PIES = 130;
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
type Desliz = { clienteX: number; vista: number; moviendo: boolean; punto?: { x: number; y: number } };
type Medidas = { escala: number; anchoVisor: number; vertical: boolean; retrato: boolean; medido: boolean };

/**
 * La casa de los gatitos: la llegada de los gatitos rescatados y los cuidados con la bandeja (arrastrar el cuenco,
 * acariciar desde el menú del gatito, lanzar la pelota y barrer las huellas) en una habitación de 1280 × 540 que se
 * desliza con el dedo. La habitación, los objetos y los gatitos son provisionales hasta que llegue su arte.
 */
export function CasaGatitos({ casa: guardada, levelStats, reduceMotion, muted, effectsVolume, musicVolume, onGuardar, regalos: regalosGuardados, onGuardarRegalos, onAmistad, onSalir }: Props) {
  const inicial = useMemo(() => conNecesidadesDePrueba(prepararCasa(guardada, levelStats, new Date())), [guardada, levelStats]);
  const [casa, setCasa] = useState(inicial);
  const [llegan] = useState(() => llegadasPendientes(inicial));
  // La primera llegada a la casa (nadie presentado aún): al cerrarla, la bandeja brilla una vez.
  const [estreno] = useState(() => inicial.presentados.length === 0 && llegadasPendientes(inicial).length > 0);
  // Todo lo que se programa para luego se cancela al cerrar la casa (issue 309).
  const temporizadores = useTemporizadores();
  const [brilla, ponerBrillo] = useEfimero<{ bandeja: true }>(temporizadores);
  const [fase, setFase] = useState<"entrando" | "hola" | "casa">(llegan.length ? "entrando" : "casa");
  const [nocheReloj, setNocheReloj] = useState(() => esDeNoche(relojCasa(ajustes)));
  // Hora de dormir: desde las 19 h la bandeja enseña la estrella; al pulsarla, la habitación se pone de noche, los
  // gatitos van a dormir y la bandeja da la mantita. La lámpara se apaga tocándola.
  const [horaDeDormir, setHoraDeDormir] = useState(() => puedeDormir(relojCasa(ajustes)));
  const [acostando, setAcostando] = useState(false);
  const [lamparaApagada, setLamparaApagada] = useState(false);
  const [buenasNoches, setBuenasNoches] = useState<"no" | "ventana" | "vista">("no");
  // Foto recién hecha: destello y miniatura que vuela a la bandeja.
  const [flash, setFlash] = useState(0);
  const noche = nocheReloj || acostando;
  const nocheRef = useRef(noche);
  useEffect(() => { nocheRef.current = noche; }, [noche]);
  const [fechaCasa, setFechaCasa] = useState(() => relojCasa(ajustes));
  // El clima (mapa «Idea: clima en la ventana»): cambia cada pocos minutos con la hora (el reloj de la casa lo vuelve a
  // mirar cada minuto); de noche, sin arcoíris.
  const clima = climaQueSeVe(climaForzado ?? climaDeAhora(fechaCasa), noche);
  const arropados = noche ? arropadosDe(casa, fechaCasa) : [];
  // Pose «arropado» de cada gatito, con su paleta y la mantita del color de su collar.
  const [poseArropado, setPoseArropado] = useState<Record<string, string>>({});
  const [arrastre, setArrastre] = useState<Arrastre | null>(null);
  const { respuestas, responder } = useRespuestas<Respuesta>(temporizadores);
  /** Gatito (por mundo) con el menú abierto: se abre con un toque y se queda quieto hasta cerrarlo. */
  const [menu, setMenu] = useState<number | null>(null);
  const menuRef = useRef<number | null>(null);
  useEffect(() => { menuRef.current = menu; }, [menu]);
  // El menú se cierra al tocar fuera de él.
  useEffect(() => {
    if (menu === null) return;
    const cerrar = (event: PointerEvent) => {
      if ((event.target as Element | null)?.closest?.(".casa-menu")) return;
      setMenu(null);
    };
    document.addEventListener("pointerdown", cerrar, true);
    return () => document.removeEventListener("pointerdown", cerrar, true);
  }, [menu]);
  const [cogido, setCogido] = useState<Cogido | null>(null);
  const cogidoRef = useRef<Cogido | null>(null);
  /** Dedo apoyado en un gatito: si se mueve, lo coge; si se levanta sin moverse, abre su menú. */
  const pendienteRef = useRef<{ clienteX: number; clienteY: number; indice: number } | null>(null);
  /** Gatito que está en la pantalla de baño, o `null`. */
  const [bano, setBano] = useState<number | null>(null);
  // Abanico de comidas sobre el cuenco de la bandeja (se abre al tocarlo).
  const [abanico, setAbanico] = useState(false);
  /** Estancia que se ve: la habitación o el jardín (mapa «Jardín de la casa»). */
  const [estancia, setEstancia] = useState<Estancia>("habitacion");
  const enJardin = estancia === "jardin";
  /** El bosque (mapa «El bosque de la casa»): abierto con el mundo 3; `enBosque` es la visita en curso. */
  const portilloAbierto = verBosque || bosqueAbierto(levelStats);
  const [enBosque, setEnBosque] = useState<{ irA?: IdAnimalBosque | null; vista?: "claro" | "copas" } | null>(() => verBosque || verCopas ? { vista: verCopas ? "copas" : "claro" } : null);
  const [anuncio, ponerAnuncio, quitarAnuncio] = useEfimero<{ tipo: Anuncio }>(temporizadores);
  const portilloRef = useRef<HTMLCanvasElement | null>(null);
  // La madriguera (mapa «La madriguera de los conejos»): si se está viendo bajo tierra, y el paso entre una vista y otra.
  const [bajoTierra, setBajoTierra] = useState(false);
  const [paso, ponerPaso] = useEfimero<{ visto: true }>(temporizadores);
  const conejosRef = useRef<MandosConejos | null>(null);
  /** El abanico de comidas de los conejos y el modo de decorar las cuevas (con la parte elegida). */
  const [abanicoConejos, setAbanicoConejos] = useState(false);
  const [decorandoCuevas, setDecorandoCuevas] = useState(false);
  const [parteCueva, setParteCueva] = useState<ParteCueva>("cama");
  /** Gatitos que van solos hacia la puerta para cambiar de estancia. */
  const seVanRef = useRef(new Set<number>());
  /** Gatitos que botan en la colchoneta del jardín ahora mismo. */
  const [botando, setBotando] = useState<number[]>([]);
  // El escondite del mueble de la pecera (issue 436): no se guarda, cada visita empieza vacío.
  const [escondite, setEscondite] = useState<Escondite>(esconditeVacio);
  const esconditeRef = useRef(escondite);
  const ponerEscondite = useCallback((nuevo: Escondite) => { esconditeRef.current = nuevo; setEscondite(nuevo); }, []);
  const [cucu, ponerCucu] = useEfimero<{ visto: true }>(temporizadores);
  /** Gatito que acaba de salir del mueble (salta o aparece). */
  const [delEscondite, ponerDelEscondite] = useEfimero<{ mundo: number }>(temporizadores);
  /** Gatito que anda hacia el mueble para colarse él solo. */
  const colandoRef = useRef<number | null>(null);
  const botandoRef = useRef<number[]>([]);
  /** Mariposas del jardín que Noa ha hecho posarse junto a un gatito. */
  /** El último riego: a qué macetero y qué ha pasado (crece, brillitos en flor, o ya regado hoy). */
  const [riego, ponerRiego] = useEfimero<{ indice: number; efecto: "crece" | "brilla" | "espera" }>(temporizadores);
  /** El visitante de hoy (mapa «Visitas de los amigos a la casa»): llamando a la puerta o ya en el jardín. */
  const [visita, setVisita] = useState<{ animal: string; fase: "llama" | "dentro" | "seva"; llamadas: number; comio?: boolean; corazon?: boolean } | null>(null);
  /** Reacción del visitante: saludo (bocadillo con su comida favorita) o comida (con su favorita, «¡ÑAM!» y corazón). */
  const [reaccion, ponerReaccion] = useEfimero<{ tipo: "saluda" | "come" | "favorita"; corazon: boolean }>(temporizadores);
  const [abanicoAmigos, setAbanicoAmigos] = useState(false);
  // El abanico abierto se cierra al tocar fuera de él o de su cuenco, por ejemplo otro botón de la bandeja (issue 330).
  useEffect(() => {
    if (!abanico && !abanicoAmigos) return;
    const cerrar = (event: PointerEvent) => {
      const tocado = event.target as Element | null;
      if (tocado?.closest?.(".casa-abanico, .casa-bandeja-objeto[aria-expanded]")) return;
      setAbanico(false);
      setAbanicoAmigos(false);
    };
    document.addEventListener("pointerdown", cerrar, true);
    return () => document.removeEventListener("pointerdown", cerrar, true);
  }, [abanico, abanicoAmigos]);
  const visitaPensadaRef = useRef(false);
  const [toqueMariposa, setToqueMariposa] = useState<{ punto: { x: number; y: number }; ms: number } | null>(null);
  const [posadas, setPosadas] = useState<(Posada | null)[]>(() => Array.from({ length: MARIPOSAS }, () => null));
  useEffect(() => { botandoRef.current = botando; }, [botando]);
  // Gatito en el vestidor (se le lleva al armario).
  // En desarrollo, `?prueba=casa&vestidor=1` lo abre directamente con el gatito de ese mundo.
  const [vestidor, setVestidor] = useState<number | null>(() => import.meta.env.DEV ? Number(new URLSearchParams(window.location.search).get("vestidor")) || null : null);
  // La caña de pluma: la pluma vive en una referencia (la capa se mueve en cada cuadro sin volver a pintar la casa).
  const plumaRef = useRef<Pluma | null>(null);
  const capaPlumaRef = useRef<SVGSVGElement | null>(null);
  /** Hasta cuándo descansa cada gatito (por mundo) tras atrapar la pluma. */
  const descansoRef = useRef(new Map<number, number>());
  /** Lienzo del clima, sobre el fondo; y si con este clima los gatitos van a mirar por la ventana. */
  const climaLienzoRef = useRef<HTMLCanvasElement | null>(null);
  const miranFueraRef = useRef(false);
  const [medidas, setMedidas] = useState<Medidas>({ escala: 0.75, anchoVisor: 600, vertical: false, retrato: false, medido: false });
  const [vista, setVista] = useState<number | null>(null);
  const [andantes, setAndantes] = useState<Record<number, Andante>>({});
  const [hojas, setHojas] = useState<Record<string, string>>({});
  const [hojasPelota, setHojasPelota] = useState<Record<string, string>>({});
  const [ahora, setAhora] = useState(() => performance.now());
  // Decorar: la bandeja cambia a los muebles; `elegido` es el mueble tocado, cuyas versiones salen en la bandeja.
  const [decorando, setDecorando] = useState(false);
  // El regalo (mapa «Ganar decoraciones de la casa»): lo que se tiene, lo que acaba de salir y su confeti.
  const [regalos, setRegalos] = useState(() => funciones.regalos ? conRegaloDePrueba(regalosDe(regalosGuardados, decoracionDe(inicial))) : undefined);
  const [premio, setPremio] = useState<Premio | null>(null);
  const [confeti, ponerConfeti] = useEfimero<{ visto: true }>(temporizadores);
  /** La versión por ganar que acaba de tocar. */
  const [meneo, ponerMeneo] = useEfimero<{ mueble: MuebleId; version: Version }>(temporizadores);
  const [elegido, setElegido] = useState<MuebleId | null>(null);
  const [destello, ponerDestello] = useEfimero<{ mueble: MuebleId }>(temporizadores);
  // Tocar una ficha del tablero: el gatito maúlla y da un saltito; si estaba en la otra estancia, se va allí y luego a él.
  const [saludo, ponerSaludo] = useEfimero<{ mundo: number }>(temporizadores);
  const [irConGatito, setIrConGatito] = useState<number | null>(null);
  const [fondo, setFondo] = useState(HABITACION.fondo);
  // Ventana de quién está en casa, y el parpadeo de las huellas cuando ya no cabe nadie más.
  // Orden de las fichas, fijado al abrir (en casa primero, luego de paseo) para que no salten al tocarlas.
  const [eligiendo, setEligiendo] = useState<{ orden: number[]; antes: number[] } | null>(null);
  // Al cerrar la ventana: los que se van andan hasta la puerta y salen; los que vuelven esperan su turno y entran.
  const [saliendo, setSaliendo] = useState<number[]>([]);
  const [esperando, setEsperando] = useState<number[]>([]);
  const [luzPuerta, setLuzPuerta] = useState(0);
  const saliendoRef = useRef<number[]>([]);
  const rapidosRef = useRef(new Set<number>());
  useEffect(() => { saliendoRef.current = saliendo; }, [saliendo]);
  const [llena, setLlena] = useState(0);
  const seccionRef = useRef<HTMLElement>(null);
  const visorRef = useRef<HTMLDivElement>(null);
  const escenaRef = useRef<HTMLDivElement>(null);
  const casaRef = useRef(casa);
  const deslizRef = useRef<Desliz | null>(null);
  const autoRef = useRef<-1 | 0 | 1>(0);
  const sonidoRef = useRef<SonidoCasa | null>(null);
  /** El último toque de Noa sobre la pecera (en px de su dibujo) y cuántos van. */
  const [toquePecera, setToquePecera] = useState<ToquePecera | null>(null);
  const toquesPeceraRef = useRef(0);
  const estadosRef = useRef<Record<number, EstadoVida>>({});
  // La jaula de hámsters: lleva su propio estado; aquí van sus mandos, el hámster cogido, la pista y el rótulo.
  const jaulaRef = useRef<MandosJaula>(null);
  const llevaHamsterRef = useRef<{ clienteX: number; clienteY: number } | null>(null);
  const [llevaHamster, setLlevaHamster] = useState(false);
  const [pistaHamster, setPistaHamster] = useState<EsconditeId | null>(null);
  const [avisoHamster, ponerAvisoHamster] = useEfimero<{ aviso: "escapa" | "vuelve" }>(temporizadores);
  useEffect(() => { casaRef.current = casa; }, [casa]);

  // Sonido: se crea al entrar, sigue el silencio y el volumen del juego y se cierra al salir.
  useEffect(() => {
    const sonido = crearSonidoCasa({ silencio: muted, volumen: effectsVolume / 100 });
    sonidoRef.current = sonido;
    return () => { sonido.cerrar(); sonidoRef.current = null; };
    // Solo al montar: los cambios de volumen van por `ajustar`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { sonidoRef.current?.ajustar({ silencio: muted, volumen: effectsVolume / 100 }); }, [muted, effectsVolume]);

  // Música de fondo: la nana de la casa, que empieza con el primer toque, sigue la noche y para al salir.
  const nanaRef = useRef<Nana | null>(null);
  useEffect(() => {
    const nana = crearNana({ silencio: muted, volumen: musicVolume / 100, noche: esDeNoche(new Date()), lluvia: clima === "lluvia" });
    nanaRef.current = nana;
    return () => { nana.cerrar(); nanaRef.current = null; };
    // Solo al montar: los cambios van por `ajustar`.
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // Durante el baño, la nana suena a la mitad para que se oigan el agua y el secador.
  // Tras «¡BUENAS NOCHES!», más bajita todavía.
  useEffect(() => { nanaRef.current?.ajustar({ silencio: muted, volumen: (musicVolume / 100) * (bano !== null ? 0.5 : 1) * (buenasNoches !== "no" ? 0.4 : 1) * (enBosque ? 0 : 1), noche, lluvia: clima === "lluvia" && !enBosque }); }, [muted, musicVolume, noche, bano, buenasNoches, clima, enBosque]);

  // Anuncios del bosque en el jardín: cada 40 a 90 s asoma un lobo o se oye un aullido o un ululato.
  const hayAnuncios = portilloAbierto && enJardin && fase === "casa" && !bajoTierra && !enBosque;
  const sonarAnuncioRef = useRef<(tipo: Anuncio) => void>(() => {});
  useEffect(() => {
    sonarAnuncioRef.current = (tipo) => {
      ponerAnuncio({ tipo }, tipo === "lobo" ? ASOMA_MS : ANUNCIO_MS);
      sonidoRef.current?.bosque(tipo === "buho" ? "ulu" : "aullido");
    };
  });
  /** Cuántos anuncios van: cada uno programa el siguiente. */
  const [turnoAnuncio, setTurnoAnuncio] = useState(0);
  const proximoAnuncioRef = useRef<number | null>(null);
  useEffect(() => {
    if (!hayAnuncios) return;
    const espera = window.setTimeout(() => {
      const nuevo = anunciar(Math.random, nocheRef.current);
      proximoAnuncioRef.current = nuevo.esperaMs;
      sonarAnuncioRef.current(nuevo.tipo);
      setTurnoAnuncio((turno) => turno + 1);
    }, proximoAnuncioRef.current ?? anunciar(Math.random, nocheRef.current).esperaMs / 4);
    return () => window.clearTimeout(espera);
  }, [hayAnuncios, turnoAnuncio]);

  // Las mariposas revolotean por el jardín de día; de noche, las luciérnagas.
  const mariposasVisibles = enJardin && !noche && fase === "casa" && clima !== "lluvia" && clima !== "nieve";
  // Solo los gatitos en casa (cinco como mucho) que están en esta estancia; los de paseo no están.
  // El escondido en el mueble no está a la vista: ni se toca, ni anda, ni sale en las fotos.
  const presentes = [...new Set([...enCasaDe(casa).filter((mundo) => !esperando.includes(mundo) && mundo !== escondite.gatito && estanciaDe(casa, mundo) === estancia), ...(enJardin ? [] : saliendo)])].sort((a, b) => a - b).join(",");
  const gatitos = useMemo(() => presentes ? presentes.split(",").map(Number) : [], [presentes]);
  // Dónde está cada gatito ahora (deambulan por todo el suelo); sin andante aún, en su sitio de día.
  // Cada gatito en casa tiene su sitio de día y de noche, por su orden entre los de casa.
  const ordenEnCasa = enCasaDe(casa);
  const sitioDia = (mundo: number, donde: Estancia = estanciaDe(casa, mundo)) => {
    const sitios = donde === "jardin" ? JARDIN.sitiosDia : HABITACION.sitiosDia;
    return sitios[Math.max(0, ordenEnCasa.indexOf(mundo)) % sitios.length];
  };
  // En el jardín (de noche, antes de la hora de dormir), duermen sobre la hierba, en su sitio de día.
  const sitioNocheEnCasa = (mundo: number) => HABITACION.sitiosNoche[Math.max(0, ordenEnCasa.indexOf(mundo)) % HABITACION.sitiosNoche.length];
  const sitioNoche = (mundo: number) => estanciaDe(casa, mundo) === "jardin" ? sitioDia(mundo, "jardin") : sitioNocheEnCasa(mundo);
  const lista = gatitos.map((mundo) => andantes[mundo] ?? nuevoAndante(llegan.includes(mundo) && fase === "entrando" ? HABITACION.sitios.puerta : sitioDia(mundo), 0));
  const sitios = lista.map((andante) => andante.x);
  const escalaDe = (y: number) => escalaEnSuelo(HABITACION, y);
  const tocar = (punto: { x: number; y: number }) => gatitoBajo(punto, lista, escalaDe, ajustes.toque);
  const pararGatito = useCallback((indice: number) => {
    const mundo = gatitos[indice];
    if (mundo === undefined) return;
    setAndantes((actuales) => actuales[mundo] && andando(actuales[mundo]) ? { ...actuales, [mundo]: parar(actuales[mundo], performance.now()) } : actuales);
  }, [gatitos]);
  const anchoVisible = medidas.anchoVisor / medidas.escala;
  // Las dos estancias se deslizan también por su ampliación de la izquierda (x negativas).
  const vistaMin = enJardin ? -AMPLIACION_JARDIN : VISTA_MINIMA_HABITACION;
  // El jardín se amplía por la derecha con el portillo del bosque.
  const vistaMax = ESCENA_CASA.ancho + (enJardin ? AMPLIACION_PORTILLO : 0);
  const vistaX = limitarVista(vista ?? 0, anchoVisible, vistaMin, vistaMax);

  // La habitación cabe a lo alto; en pantallas estrechas no baja de 0,75 y se desliza.
  useLayoutEffect(() => {
    const seccion = seccionRef.current;
    if (!seccion) return;
    const medir = () => {
      // La bandeja va debajo de la habitación, en fila, salvo en pantallas bajas (móvil apaisado): ahí, al lado.
      const vertical = window.innerHeight >= ALTO_PARA_BANDEJA_DEBAJO || window.matchMedia("(orientation: portrait)").matches;
      // El margen real de la sección: en pantallas bajas deja sitio al botón de volver (más ancho a la izquierda).
      const estilo = getComputedStyle(seccion);
      const margen = parseFloat(estilo.paddingLeft) + parseFloat(estilo.paddingRight);
      const ancho = seccion.clientWidth - margen - MARCO_MOVIL - (vertical ? 0 : ANCHO_BANDEJA_LADO);
      // La sección crece con su contenido: el alto disponible es el de la ventana desde donde empieza.
      // En vertical, el tablero de los gatitos va encima de la habitación.
      const retrato = window.matchMedia("(orientation: portrait)").matches;
      const alto = window.innerHeight - Math.max(0, seccion.getBoundingClientRect().top) - MARGEN_ARRIBA - MARCO_MOVIL - (vertical ? ALTO_BANDEJA_VERTICAL : 0) - (retrato ? (window.innerWidth < 600 ? ALTO_TABLERO_MOVIL : ALTO_TABLERO) : 0);
      const escala = escalaCasa(ancho, alto, retrato);
      setMedidas({ escala, anchoVisor: Math.min(ancho, ESCENA_CASA.ancho * escala), vertical, retrato, medido: true });
    };
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(seccion);
    window.addEventListener("resize", medir);
    return () => { observador.disconnect(); window.removeEventListener("resize", medir); };
  }, []);

  // Al entrar, la vista va al gatito que pide algo, o al centro de la alfombra.
  useEffect(() => {
    if (vista !== null || !medidas.medido) return;
    const pide = gatitos.findIndex((mundo) => bocadilloDe(casaRef.current.gatitos[mundo]));
    setVista(centrarEn(verJaula ? CENTRO_JAULA : pide >= 0 ? sitios[pide] : SITIOS_CASA[1], anchoVisible, vistaMin));
  }, [vista, medidas, gatitos, sitios, anchoVisible, vistaMin]);

  const guardar = useCallback((nueva: CasaProgress) => {
    casaRef.current = nueva;
    setCasa(nueva);
    onGuardar(nueva);
  }, [onGuardar]);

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
  useEffect(() => {
    let vivo = true;
    void fondoConPared(HABITACION.fondo, decoracion.pared).then((url) => { if (vivo) setFondo(url); });
    return () => { vivo = false; };
  }, [decoracion.pared]);

  // La primera vez se guarda enseguida lo que lleva puesto: así no lo pierde al cambiarlo.
  useEffect(() => { if (regalos && !regalosGuardados) onGuardarRegalos?.(regalos); }, [regalos, regalosGuardados, onGuardarRegalos]);

  /** Abre la caja: confeti y, enseguida, la tarjeta con lo que ha tocado. */
  const abrirCaja = () => {
    // El nido no sale mientras Ulu no haya llegado.
    const hayUlu = presentesEnBosque(casaRef.current.bosque).includes("ulu");
    const abierto = regalos && abrirRegalo(regalos, Math.random(), (premio) => hayUlu || !esDelNido(premio.mueble));
    if (!abierto) return;
    setRegalos(abierto.regalos);
    onGuardarRegalos?.(abierto.regalos);
    sonidoRef.current?.golpeBano("campanita");
    ponerConfeti({ visto: true }, CONFETI_MS);
    if (reduceMotion) setPremio(abierto.premio);
    else temporizadores.despues(TARJETA_REGALO_MS, () => setPremio(abierto.premio));
  };
  /** Al cerrar la tarjeta, lo ganado se pone en su sitio y la vista va hasta él. */
  const ponerPremio = () => {
    if (!premio) return;
    setPremio(null);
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
    if (caja) setVista(centrarEn(caja.x + caja.ancho / 2, anchoVisible, vistaMin));
  };

  const cambiarDecorar = () => {
    setDecorando((antes) => !antes);
    setElegido(null);
    setArrastre(null);
  };
  /** En la ventana de quién está en casa: tocar a un gatito lo manda de paseo o lo trae, si cabe. */
  const cambiarDeSitio = (mundo: number) => {
    const actual = casaRef.current;
    if (enCasaDe(actual).includes(mundo)) { guardar(mandarDePaseo(actual, mundo)); return; }
    const traida = traerACasa(actual, mundo);
    if (traida === actual) { setLlena((veces) => veces + 1); return; }
    guardar(traida);
  };

  /** Lleva a un gatito a la otra estancia: allí entra por la puerta, con su luz, y va hacia su sitio. */
  const cambiarDeEstancia = (mundo: number, momento: number) => {
    const actual = casaRef.current;
    const otra: Estancia = estanciaDe(actual, mundo) === "jardin" ? "habitacion" : "jardin";
    guardar(llevarA(actual, mundo, otra));
    setAndantes((actuales) => ({ ...actuales, [mundo]: ir(nuevoAndante(puertaDe(otra, HABITACION), momento), sitioDia(mundo, otra), "sentarse", 2, momento) }));
    setLuzPuerta((veces) => veces + 1);
  };
  /**
   * Soltado en la colchoneta: da unos botes y baja de un salto a la hierba de al lado. Al bajar cuenta como jugar: con
   * ganas, contento y su corazón; sin ganas, ha botado igual.
   */
  const empezarABotar = (mundo: number, momento: number) => {
    setBotando((antes) => [...antes, mundo]);
    setAndantes((actuales) => ({ ...actuales, [mundo]: { ...(actuales[mundo] ?? nuevoAndante(BOTA_EN, momento)), ...BOTA_EN, destino: null, pose: "sentarse", desde: momento, hasta: momento + BOTAR_MS } }));
    const duracion = reduceMotion ? 400 : BOTAR_MS;
    Array.from({ length: BOTES }, (_, bote) => temporizadores.despues((duracion / BOTES) * (bote + 0.5), () => sonidoRef.current?.bote()));
    temporizadores.despues(duracion, () => {
      setBotando((antes) => antes.filter((otro) => otro !== mundo));
      const resultado = botar(casaRef.current, mundo, new Date());
      guardar(resultado.casa);
      if (resultado.respuesta === "gracias") sonidoRef.current?.maullar(mundo, "gracias");
      const ya = performance.now();
      setAndantes((actuales) => actuales[mundo] ? { ...actuales, [mundo]: ir({ ...actuales[mundo], ...BOTA_EN, destino: null }, BAJA_EN, "sentarse", 2, ya) } : actuales);
      const indice = gatitos.indexOf(mundo);
      if (indice < 0) return;
      responder({ gatito: indice, tipo: resultado.respuesta, cuidado: "pelota", corazon: resultado.corazon, desde: ya }, RESPUESTA_MS);
    });
  };
  /** Entrar en el bosque por el portillo (con la vista en el animal que pide, si se viene de su aviso). */
  const entrarAlBosque = (irA: IdAnimalBosque | null = null) => {
    if (!portilloAbierto || fase !== "casa") return;
    quitarAnuncio();
    setAbanico(false);
    setAbanicoAmigos(false);
    setArrastre(null);
    setMenu(null);
    setEnBosque({ irA });
  };
  const salirDelBosque = () => {
    setEnBosque(null);
    // De vuelta, el jardín se mira junto al portillo.
    if (enJardin) setVista(centrarEn(PORTILLO.x, anchoVisible, vistaMin, vistaMax));
    else { setEstancia("jardin"); setVista(centrarEn(PORTILLO.x, anchoVisible, -AMPLIACION_JARDIN, ESCENA_CASA.ancho + AMPLIACION_PORTILLO)); }
  };

  /** Tocar la puerta del corazón: pasa a la otra estancia, con la vista junto a la puerta. */
  const cruzarPuerta = () => {
    // Mientras uno bota en la colchoneta, se espera a que baje.
    if (acostando || botando.length) return;
    // Si llamaba un visitante, al abrir pasa al jardín.
    if (!enJardin && visita?.fase === "llama") setVisita({ ...visita, fase: "dentro" });
    setEstancia(enJardin ? "habitacion" : "jardin");
    setBajoTierra(false);
    // El jardín se abre mirando a los gatitos que hay (o a la colchoneta y el árbol), no a la pared junto a la puerta.
    const enElJardin = enCasaDe(casaRef.current).filter((mundo) => estanciaDe(casaRef.current, mundo) === "jardin").map((mundo) => sitioDia(mundo, "jardin").x);
    const centro = enElJardin.length ? enElJardin.reduce((suma, x) => suma + x, 0) / enElJardin.length : (JARDIN.sitios.colchoneta.x + JARDIN.sitios.arbol.x) / 2;
    setVista(enJardin ? 0 : centrarEn(centro, anchoVisible));
    setAbanico(false);
    setArrastre(null);
    setLuzPuerta((veces) => veces + 1);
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
  const tocarMariposa = (punto: { x: number; y: number }, ms: number) => {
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
      responder({ gatito: cercano, tipo: resultado.respuesta, cuidado: "pelota", corazon: resultado.corazon, desde: performance.now() }, RESPUESTA_MS);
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

  // Una vez por visita a la casa, a los pocos segundos: si toca, un amigo llama a la puerta (y queda apuntado hoy).
  useEffect(() => {
    if (fase !== "casa" || visitaPensadaRef.current) return;
    const espera = window.setTimeout(() => {
      // Solo se piensa una vez por visita a la casa (apuntado al vencer la espera, para que el modo estricto no la pierda).
      if (visitaPensadaRef.current) return;
      visitaPensadaRef.current = true;
      const actual = casaRef.current;
      const reloj = relojCasa(ajustes);
      const forzada = ajustes.visita && friendCatalog.some((amigo) => amigo.kind === ajustes.visita) ? ajustes.visita : null;
      if (!forzada && !tocaVisita(actual, reloj)) return;
      const animal = forzada ?? elegirVisitante(actual, levelStats);
      if (!animal) return;
      guardar(apuntarVisita(actual, animal, reloj));
      sonidoRef.current?.toc();
      setVisita({ animal, fase: "llama", llamadas: 1 });
    }, LLAMA_A_LOS_MS);
    return () => window.clearTimeout(espera);
  }, [fase]); // eslint-disable-line react-hooks/exhaustive-deps
  // Mientras espera, vuelve a llamar cada 10 s.
  const llamando = visita?.fase === "llama";
  useEffect(() => {
    if (!llamando) return;
    const reloj = window.setInterval(() => {
      sonidoRef.current?.toc();
      setVisita((actual) => actual?.fase === "llama" ? { ...actual, llamadas: actual.llamadas + 1 } : actual);
    }, TOC_CADA_MS);
    return () => window.clearInterval(reloj);
  }, [llamando]);
  // Cuando el visitante ha entrado en el jardín, los gatitos de allí se acercan a olerlo y luego siguen a lo suyo.
  const visitanteDentro = enJardin && visita?.fase === "dentro";
  useEffect(() => {
    if (!visitanteDentro || noche) return;
    const espera = window.setTimeout(() => {
      const momento = performance.now();
      setAndantes((actuales) => {
        const siguientes = { ...actuales };
        gatitos.filter((mundo, indice) => actuales[mundo] && cogidoRef.current?.indice !== indice && !botandoRef.current.includes(mundo))
          .slice(0, SITIOS_PARA_OLER.length)
          .forEach((mundo, orden) => { siguientes[mundo] = ir(actuales[mundo], SITIOS_PARA_OLER[orden], "sentarse", OLER_S, momento); });
        return siguientes;
      });
    }, reduceMotion ? 0 : OLER_TRAS_ENTRAR_MS);
    return () => window.clearTimeout(espera);
  }, [visitanteDentro]); // eslint-disable-line react-hooks/exhaustive-deps
  // Si nadie le abre o no come, a los 3 minutos se va (y vuelve otro día); 20 s después de comer, se despide.
  // Al despedirse dice adiós, vuelve andando a la valla y se va.
  useEffect(() => {
    if (!visita) return;
    if (visita.fase === "seva") {
      const reloj = window.setTimeout(() => { setVisita(null); setAbanicoAmigos(false); }, DESPEDIDA_MS);
      return () => window.clearTimeout(reloj);
    }
    const espera = visita.comio ? SE_VA_TRAS_COMER_MS : SE_VA_SIN_COMER_MS;
    const reloj = window.setTimeout(() => setVisita((actual) => actual && (actual.fase === "llama" ? null : { ...actual, fase: "seva" })), espera);
    return () => window.clearTimeout(reloj);
  }, [visita?.animal, visita?.fase, visita?.comio]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Con el teclado (o un lector de pantalla), la mariposa elegida se posa igual que al tocarla. */
  const mariposaConTeclado = (event: ReactMouseEvent<HTMLButtonElement>) => {
    if (event.detail !== 0) return;
    const mariposa = mariposasEn(event.timeStamp)[Number(event.currentTarget.dataset.indice)];
    if (mariposa) tocarMariposa(mariposa, event.timeStamp);
  };

  /** Regar un macetero: cae el agua y, una vez al día, crece; en flor, brillitos. */
  const regarMacetero = (indice: number) => {
    const resultado = regar(casaRef.current, indice, new Date());
    if (resultado.casa !== casaRef.current) guardar(resultado.casa);
    if (resultado.crecio || resultado.brillitos) sonidoRef.current?.golpeBano("campanita");
    ponerRiego({ indice, efecto: resultado.crecio ? "crece" : resultado.brillitos ? "brilla" : "espera" }, 1400);
  };
  /** Con el teclado, la regadera riega el primer macetero que aún se puede regar hoy. */
  const regarConTeclado = (event: ReactMouseEvent<HTMLButtonElement>) => {
    if (event.detail !== 0) return;
    regarMacetero(maceteroPorRegar(casaRef.current, new Date()));
  };

  /** Dónde está el visitante en el jardín: asomando por la valla mientras llama, o dentro. */
  const piesVisitante = visita?.fase === "dentro" ? VISITANTE_SITIO : VISITANTE_ASOMA;
  const sobreVisitante = (punto: { x: number; y: number }) => {
    if (!visita || !enJardin) return false;
    const cuerpo = cuerpoDelVisitante(piesVisitante);
    return Math.hypot(punto.x - cuerpo.x, punto.y - cuerpo.y) <= TOQUE_VISITANTE;
  };
  /** Tocar al visitante: si llamaba desde la valla, entra. */
  const tocarVisitante = () => {
    if (visita?.fase === "llama") { setVisita({ ...visita, fase: "dentro" }); return; }
    if (visita?.fase !== "dentro") return;
    // Saludo: da un saltito y enseña su comida favorita.
    ponerReaccion({ tipo: "saluda", corazon: false }, 2200);
  };
  /** Darle una comida del plato: siempre se la come; con su favorita, «¡ÑAM!» y su corazón (uno por visita). */
  const darleDeComer = (comida: FriendFood) => {
    setAbanicoAmigos(false);
    if (!visita || visita.fase !== "dentro") return;
    const resultado = darDeComerAlVisitante(visita.animal, comida, Boolean(visita.corazon));
    if (resultado.corazon) onAmistad?.(visita.animal);
    if (resultado.favorita) sonidoRef.current?.golpeBano("campanita");
    else sonidoRef.current?.bote();
    setVisita({ ...visita, comio: true, corazon: visita.corazon || resultado.corazon });
    ponerReaccion({ tipo: resultado.favorita ? "favorita" : "come", corazon: resultado.corazon }, 2200);
  };
  const platoConTeclado = (event: ReactMouseEvent<HTMLButtonElement>) => {
    if (event.detail !== 0) return;
    darleDeComer(event.currentTarget.dataset.comida as FriendFood);
  };

  /** La estrella de la bandeja: empieza la hora de dormir y cada gatito en casa va a su sitio de noche a dormir. */
  const empezarADormir = (enElBosque = false) => {
    // A la hora de dormir, todos vuelven del jardín a la habitación.
    if (casaRef.current.enJardin) guardar(todosALaHabitacion(casaRef.current));
    seVanRef.current.clear();
    sacarADormir(performance.now());
    // Desde el bosque, la noche cae en toda la casa sin salir de él.
    if (!enElBosque) {
      setEstancia("habitacion");
      setBajoTierra(false);
      // Desde la madriguera, la vista no se queda en la ampliación: en la habitación ahí está la pecera.
      if (enJardin) setVista((actual) => actual === null ? actual : Math.max(0, actual));
    }
    setAcostando(true);
    setDecorando(false);
    setElegido(null);
    const momento = performance.now();
    setAndantes((actuales) => Object.fromEntries(Object.entries(actuales).map(([mundo, andante]) =>
      [mundo, ir({ ...andante, destino: null }, sitioNocheEnCasa(Number(mundo)), "dormir", 30, momento)])));
  };
  /** Con todos los de casa arropados y la lámpara apagada, una vez: «¡BUENAS NOCHES!». */
  const comprobarBuenasNoches = (actual: CasaProgress, apagada: boolean) => {
    if (acostando && apagada && buenasNoches === "no" && todosArropados(actual, relojCasa(ajustes))) setBuenasNoches("ventana");
  };
  const cambiarLampara = () => {
    const apagada = !lamparaApagada;
    setLamparaApagada(apagada);
    comprobarBuenasNoches(casaRef.current, apagada);
  };
  /**
   * Salir de la hora de dormir. Si por el reloj sigue siendo de noche, la lámpara se queda como estaba (apagada tras
   * «¡BUENAS NOCHES!») y la ventana no vuelve a salir esta vez; de día, la lámpara vuelve a estar encendida.
   */
  const terminarDeDormir = () => {
    setAcostando(false);
    if (!nocheReloj) setLamparaApagada(false);
    setBuenasNoches((actual) => actual === "no" ? "no" : "vista");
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
    comprobarBuenasNoches(resultado.casa, lamparaApagada);
    const momento = performance.now();
    setAndantes((actuales) => actuales[mundo] ? { ...actuales, [mundo]: { ...actuales[mundo], destino: null, pose: "dormir", desde: momento, hasta: momento + 60_000 } } : actuales);
    if (resultado.corazon) {
      responder({ gatito: indice, tipo: "gracias", cuidado: "acariciar", corazon: true, desde: momento, dormido: true }, RESPUESTA_MS);
    }
  };

  /**
   * Al cerrar la ventana de quién está en casa: los que se han ido de paseo andan hasta la puerta y salen, uno tras
   * otro; luego los que vuelven entran por la puerta, con su luz, y van a su sitio. Todo el camino lo hacen deprisa.
   */
  const cerrarEleccion = () => {
    const antes = eligiendo?.antes ?? [];
    setEligiendo(null);
    const ahoraEnCasa = enCasaDe(casaRef.current);
    const salen = antes.filter((mundo) => !ahoraEnCasa.includes(mundo));
    const entran = ahoraEnCasa.filter((mundo) => !antes.includes(mundo));
    if (!salen.length && !entran.length) return;
    const puerta = { x: PUERTA_X, y: HABITACION.sitios.puerta.y };
    const paso = reduceMotion ? 0 : PASO_PUERTA_MS;
    const recorrido = (desde: { x: number; y: number }, hasta: { x: number; y: number }) =>
      reduceMotion ? 0 : (Math.hypot(hasta.x - desde.x, hasta.y - desde.y) / (VELOCIDAD_GATITO * RAPIDO_PUERTA)) * 1000 + 300;
    setSaliendo((actuales) => [...actuales, ...salen]);
    setEsperando((actuales) => [...actuales, ...entran]);
    salen.forEach((mundo, orden) => temporizadores.despues(orden * paso, () => {
      const desde = andantes[mundo] ?? puerta;
      rapidosRef.current.add(mundo);
      setAndantes((actuales) => actuales[mundo] ? { ...actuales, [mundo]: ir({ ...actuales[mundo], destino: null }, puerta, "sentarse", 0, performance.now()) } : actuales);
      temporizadores.despues(recorrido(desde, puerta), () => {
        rapidosRef.current.delete(mundo);
        setSaliendo((actuales) => actuales.filter((otro) => otro !== mundo));
        setAndantes((actuales) => { const { [mundo]: _fuera, ...resto } = actuales; return resto; }); // eslint-disable-line @typescript-eslint/no-unused-vars
      });
    }));
    const empieza = salen.length ? salen.length * paso + (reduceMotion ? 0 : 1200) : 0;
    entran.forEach((mundo, orden) => temporizadores.despues(empieza + orden * paso, () => {
      const destino = noche ? sitioNoche(mundo) : sitioDia(mundo);
      rapidosRef.current.add(mundo);
      setAndantes((actuales) => ({ ...actuales, [mundo]: ir(nuevoAndante(puerta, performance.now()), destino, noche ? "dormir" : "sentarse", 2, performance.now()) }));
      setEsperando((actuales) => actuales.filter((otro) => otro !== mundo));
      setLuzPuerta((veces) => veces + 1);
      temporizadores.despues(recorrido(puerta, destino), () => rapidosRef.current.delete(mundo));
    }));
  };

  /** Cambia el mueble elegido a `version` en el momento `momento` (el del toque): destello, campanita y, de día, el gatito más cercano va a olerlo. */
  const ponerVersion = (mueble: MuebleId, version: Version, momento: number) => {
    if (decoracionDe(casaRef.current)[mueble] === version) return;
    guardar({ ...casaRef.current, decoracion: cambiarMueble(decoracionDe(casaRef.current), mueble, version) });
    ponerDestello({ mueble }, DESTELLO_MS);
    sonidoRef.current?.golpeBano("campanita");
    // En la jaula va un hámster, también de noche.
    if (mueble === "casita" || mueble === "baseJaula" || mueble === "tubos") jaulaRef.current?.estrenar(mueble);
    const { oler } = MUEBLES_CASA[mueble];
    // De noche duermen (y los arropados llevan su mantita): nadie se levanta a olerlo.
    if (noche || !oler) return;
    setAndantes((actuales) => {
      const libres = gatitos.filter((mundo, indice) => actuales[mundo] && cogidoRef.current?.indice !== indice && bano !== mundo);
      const cerca = libres.sort((a, b) => Math.hypot(actuales[a].x - oler.x, actuales[a].y - oler.y) - Math.hypot(actuales[b].x - oler.x, actuales[b].y - oler.y))[0];
      return cerca === undefined ? actuales : { ...actuales, [cerca]: ir(actuales[cerca], oler, "sentarse", OLER_S, momento) };
    });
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
  }, [gatitos, guardar, pararGatito, responder, temporizadores]);

  /** El gatito se mete en el mueble y las puertas se cierran. Se queda apuntado delante, para cuando salga. */
  const meterEnElMueble = (mundo: number, momento: number) => {
    colandoRef.current = null;
    seVanRef.current.delete(mundo);
    rapidosRef.current.delete(mundo);
    if (menuRef.current === mundo) setMenu(null);
    ponerEscondite(esconder(esconditeRef.current, mundo, momento));
    setAndantes((actuales) => ({ ...actuales, [mundo]: { ...nuevoAndante(HABITACION.salidaEscondite, momento), mira: 1 } }));
    sonidoRef.current?.escondite("cierra");
  };
  /**
   * Salta fuera el que estaba dentro. Jugando (Noa abre o se le acaba el minuto), con «¡CUCU!» y, si tenía ganas, cuenta
   * como una pelota atrapada; a la hora de dormir sale sin más.
   */
  const salirDelMueble = (mundo: number, momento: number, jugando: boolean) => {
    ponerDelEscondite({ mundo }, SALTO_ESCONDITE_MS);
    setAndantes((actuales) => ({ ...actuales, [mundo]: { ...nuevoAndante(HABITACION.salidaEscondite, momento), hasta: momento + 2500 } }));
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
    responder({ gatito: indice, tipo: resultado.respuesta, cuidado: "pelota", corazon: resultado.corazon, desde: momento }, RESPUESTA_MS);
  };
  const abrirOCerrar = (momento: number) => {
    if (fase !== "casa" || decorando) return;
    const resultado = tocarPuertas(esconditeRef.current);
    ponerEscondite(resultado.escondite);
    sonidoRef.current?.escondite(resultado.escondite.abierto ? "abre" : "cierra");
    if (resultado.sale !== null) salirDelMueble(resultado.sale, momento, true);
  };
  /** A la hora de dormir, el escondido sale (y nadie se cuela ya). */
  const sacarADormir = (momento: number) => {
    if (colandoRef.current !== null) rapidosRef.current.delete(colandoRef.current);
    colandoRef.current = null;
    const resultado = sacar(esconditeRef.current);
    if (resultado.sale === null) return;
    ponerEscondite(resultado.escondite);
    sonidoRef.current?.escondite("abre");
    salirDelMueble(resultado.sale, momento, false);
  };
  /** ¿Cabe en el mueble el gatito `mundo`? Nunca dormido ni arropado. */
  const cabeEnElMueble = (mundo: number) => puedeEsconderse(esconditeRef.current, {
    dormido: andantes[mundo] !== undefined && !andando(andantes[mundo]) && andantes[mundo].pose === "dormir",
    arropado: arropados.includes(mundo),
    horaDeDormir: acostando,
  });
  /** Con el teclado, se esconde el primer gatito despierto que haya en la habitación. */
  const esconderConTeclado = () => {
    if (fase !== "casa" || decorando) return;
    const mundo = gatitos.find((candidato) => cabeEnElMueble(candidato) && !botando.includes(candidato) && !saliendo.includes(candidato));
    if (mundo !== undefined) meterEnElMueble(mundo, performance.now());
  };
  /** El foco del teclado en el mueble lleva allí la vista (y deshace el desplazamiento propio del navegador). */
  const verElMueble = () => {
    if (visorRef.current) visorRef.current.scrollLeft = 0;
    setVista(centrarEn(PECERA.left + PECERA.ancho / 2, anchoVisible, vistaMin));
  };

  // El escondite: maúlla de vez en cuando y al minuto sale solo (no mientras Noa tiene un gatito en el dedo).
  const salirRef = useRef(salirDelMueble);
  useEffect(() => { salirRef.current = salirDelMueble; });
  const ocupado = escondite.gatito !== null;
  useEffect(() => {
    if (!ocupado) return;
    const reloj = window.setInterval(() => {
      const momento = performance.now();
      const rato = pasarRato(esconditeRef.current, momento, Math.random);
      esconditeRef.current = rato.escondite;
      if (rato.maulla && !enJardin && document.visibilityState !== "hidden") sonidoRef.current?.escondite("miau", rato.escondite.gatito!);
      if (!rato.seAcabo || cogidoRef.current || pendienteRef.current) return;
      const resultado = sacar(rato.escondite);
      ponerEscondite(resultado.escondite);
      if (!enJardin) sonidoRef.current?.escondite("abre");
      if (resultado.sale !== null) salirRef.current(resultado.sale, momento, true);
    }, PASO_ESCONDITE_MS);
    return () => window.clearInterval(reloj);
  }, [ocupado, enJardin, ponerEscondite]);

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
      const candidatos = gatitos.filter((mundo) => andantes[mundo] && cabeEnElMueble(mundo) && menu !== mundo && bano !== mundo && vestidor !== mundo
        && !botando.includes(mundo) && !saliendo.includes(mundo) && !seVanRef.current.has(mundo) && jugada?.mundo !== mundo);
      const mundo = candidatos[Math.floor(Math.random() * candidatos.length)];
      if (mundo === undefined) return false;
      colandoRef.current = mundo;
      rapidosRef.current.add(mundo);
      const momento = performance.now();
      setAndantes((actuales) => ({ ...actuales, [mundo]: ir(actuales[mundo], ENTRADA_ESCONDITE, "sentarse", 30, momento) }));
      return true;
    };
  });
  useEffect(() => {
    if (fase !== "casa" || esperaColarse === null) return;
    let reintento: number | undefined;
    const espera = window.setTimeout(() => {
      // Si ahora no puede (Noa está en otra cosa), se mira otra vez un poco más tarde.
      if (colarseRef.current()) return;
      reintento = window.setInterval(() => { if (colarseRef.current()) window.clearInterval(reintento); }, 5000);
    }, esperaColarse);
    return () => { window.clearTimeout(espera); window.clearInterval(reintento); };
  }, [fase, esperaColarse]);
  // Al llegar al mueble se mete; si Noa lo para o lo coge por el camino, se le quita la idea.
  useEffect(() => {
    const mundo = colandoRef.current;
    if (mundo === null) return;
    const andante = andantes[mundo];
    if (!andante || andando(andante)) return;
    colandoRef.current = null;
    rapidosRef.current.delete(mundo);
    if (Math.hypot(andante.x - ENTRADA_ESCONDITE.x, andante.y - ENTRADA_ESCONDITE.y) < 2 && !noche && gatitos.includes(mundo) && cogidoRef.current === null) meterEnElMueble(mundo, performance.now());
  }, [andantes]); // eslint-disable-line react-hooks/exhaustive-deps

  // Si se hace de noche con la casa abierta, el escondido sale y va a dormir.
  useEffect(() => {
    if (nocheReloj) sacarADormir(performance.now());
  }, [nocheReloj]); // eslint-disable-line react-hooks/exhaustive-deps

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
  }, [andantes, fase, gatitos, casa, noche]);

  // Reloj de las animaciones de la hoja del gato.
  useEffect(() => {
    if (reduceMotion) return;
    const reloj = window.setInterval(() => setAhora(performance.now()), PASO_ANIMACION_MS);
    return () => window.clearInterval(reloj);
  }, [reduceMotion]);

  // Hoja pintada de cada gatito, con su barro y su lazo de mejor amigo.
  // Hojas de todos los gatitos de la casa (también los de paseo, para la ventana de quién está en casa).
  // Con algo en la cabeza (accesorio o complemento), el lazo queda debajo: la hoja se pinta sin él (`lazo`); arropado,
  // sin sombrero, sí se ve.
  const variantes = Object.keys(casa.gatitos).map(Number).sort((a, b) => a - b).map((mundo) => {
    const gatito = casa.gatitos[mundo];
    const mejorAmigo = esMejorAmigo(gatito);
    return { mundo, sucio: estadoDe(gatito.necesidades.bano) !== "bien", mejorAmigo, lazo: mejorAmigo && !conComplemento(ropaDe(casa, mundo), mundo).sombrero };
  });
  const claveVariantes = variantes.map((v) => `${v.mundo}-${v.sucio}-${v.mejorAmigo}`).join(",");
  const claveHojas = variantes.map((v) => `${v.mundo}-${v.sucio}-${v.lazo}`).join(",");
  useEffect(() => {
    let vivo = true;
    for (const clave of claveVariantes.split(",").filter(Boolean)) {
      const [mundo, sucio, mejorAmigo] = clave.split("-");
      void arropadoDe(Number(mundo), { sucio: sucio === "true", mejorAmigo: mejorAmigo === "true" })
        .then((url) => { if (vivo) setPoseArropado((actuales) => actuales[clave] === url ? actuales : { ...actuales, [clave]: url }); });
    }
    return () => { vivo = false; };
  }, [claveVariantes]);
  const arropadoHoja = (mundo: number) => {
    const variante = variantes.find((v) => v.mundo === mundo);
    return variante && poseArropado[`${variante.mundo}-${variante.sucio}-${variante.mejorAmigo}`];
  };
  const hojaDe = (mundo: number) => {
    const variante = variantes.find((v) => v.mundo === mundo);
    return variante && hojas[`${variante.mundo}-${variante.sucio}-${variante.lazo}`];
  };
  const hojaPelotaDe = (mundo: number) => {
    const variante = variantes.find((v) => v.mundo === mundo);
    return variante && hojasPelota[`${variante.mundo}-${variante.sucio}-${variante.lazo}`];
  };
  useEffect(() => {
    let vivo = true;
    for (const clave of claveHojas.split(",").filter(Boolean)) {
      const [mundo, sucio, lazo] = clave.split("-");
      void hojaDeGatito(Number(mundo), { sucio: sucio === "true", mejorAmigo: lazo === "true" })
        .then((url) => { if (vivo) setHojas((actuales) => actuales[clave] === url ? actuales : { ...actuales, [clave]: url }); });
      void hojaDePelota(Number(mundo), { sucio: sucio === "true", mejorAmigo: lazo === "true" })
        .then((url) => { if (vivo) setHojasPelota((actuales) => actuales[clave] === url ? actuales : { ...actuales, [clave]: url }); });
    }
    return () => { vivo = false; };
  }, [claveHojas]);

  // El portillo del jardín: cerrado con hiedra o abierto, con el lobo asomando cuando toca.
  const asoma = anuncio?.tipo === "lobo" ? 1 : 0;
  useEffect(() => {
    const g = portilloRef.current?.getContext("2d");
    if (!g || !enJardin) return;
    let vivo = true;
    const pintar = () => {
      if (!vivo) return;
      g.setTransform(1, 0, 0, 1, -ESCENA_CASA.ancho, 0);
      pintarPortillo(g, { abierto: portilloAbierto, asoma });
    };
    pintar();
    void cargarArteBosque().then(pintar);
    return () => { vivo = false; };
  }, [enJardin, portilloAbierto, asoma, enBosque]);

  // El clima: en la ventana de la habitación o sobre el jardín, pintado en su lienzo. Lluvia y nieve se mueven en cada
  // cuadro (salvo con «movimiento tranquilo»); el arcoíris se pinta una vez.
  useEffect(() => {
    miranFueraRef.current = miranPorLaVentana(clima) && !enJardin;
    const lienzo = climaLienzoRef.current;
    const contexto = lienzo?.getContext("2d");
    if (!lienzo || !contexto) return;
    const zona = enJardin ? ZONA_JARDIN : ZONA_HABITACION;
    const pintar = (segundos: number) => {
      contexto.clearRect(zona.caida.x, zona.caida.y, zona.caida.ancho, zona.caida.alto);
      pintarClima(contexto, clima, zona, segundos, reduceMotion);
    };
    // En el jardín el lienzo empieza en la ampliación (x negativas).
    contexto.setTransform(1, 0, 0, 1, 0, 0);
    contexto.clearRect(0, 0, lienzo.width, lienzo.height);
    if (enJardin) contexto.setTransform(1, 0, 0, 1, AMPLIACION_JARDIN, 0);
    pintar(0);
    if (reduceMotion || (clima !== "lluvia" && clima !== "nieve")) return;
    let fotograma = requestAnimationFrame(function paso(momento) {
      pintar(momento / 1000);
      fotograma = requestAnimationFrame(paso);
    });
    return () => cancelAnimationFrame(fotograma);
  }, [clima, enJardin, reduceMotion, enBosque]);

  // La pelota: su juego mueve al gatito que va a por ella y pinta la pelota en su capa.
  const pelotaCapaRef = useRef<HTMLDivElement>(null);
  /** Lo último que hizo el dedo con la pelota, para su impulso. */
  const dedoPelotaRef = useRef<{ x: number; y: number; t: number }[]>([]);
  const atraparPelotaRef = useRef<(mundo: number) => void>(() => {});
  const pelota = useJuegoPelota(pelotaCapaRef, {
    reduceMotion,
    seSigue: () => fase === "casa" && estancia === estanciaPelotaRef.current && !acostando && !decorando && !bajoTierra,
    puede: (mundo) => gatitos.includes(mundo) && gatitos[cogidoRef.current?.indice ?? -1] !== mundo && menuRef.current !== mundo
      && bano !== mundo && vestidor !== mundo && !botandoRef.current.includes(mundo) && !saliendoRef.current.includes(mundo),
    mover: (mundo, gatito) => setAndantes((actuales) => ({ ...actuales, [mundo]: gatito })),
    atrapa: (mundo) => atraparPelotaRef.current(mundo),
    bote: () => sonidoRef.current?.bote(),
    escalaDe,
  });
  const { jugada, enMarchaRef: pelotaRef } = pelota;
  const estanciaPelotaRef = useRef<Estancia>(estancia);

  // Deambular: cada paso, los gatitos que andan avanzan hacia su destino y los que acaban lo que hacían deciden otra
  // cosa (andar a un punto libre, ir a un sitio de interés, pedir…). Al llegar, los recién rescatados entran por la puerta.
  useEffect(() => {
    let anterior = performance.now();
    const paso = window.setInterval(() => {
      const momento = performance.now();
      const ms = reduceMotion ? 60_000 : momento - anterior;
      anterior = momento;
      const actual = casaRef.current;
      const alguienPide = gatitos.some((mundo) => bocadilloDe(actual.gatitos[mundo]));
      setAndantes((previos) => {
        const siguientes = { ...previos };
        gatitos.forEach((mundo, indice) => {
          let andante = siguientes[mundo];
          if (!andante) {
            // Primera vez: los recién rescatados entran por la puerta; los demás están en su sitio.
            andante = llegan.includes(mundo) && fase === "entrando"
              ? ir(nuevoAndante({ x: PUERTA_X, y: HABITACION.sitios.puerta.y }, momento), sitioDia(mundo), "sentarse", 2, momento)
              : nuevoAndante(noche ? sitioNoche(mundo) : sitioDia(mundo), momento, noche ? "dormir" : "sentarse");
          }
          if (cogidoRef.current?.indice === indice || menuRef.current === mundo || bano === mundo || botandoRef.current.includes(mundo)) { siguientes[mundo] = andante; return; }
          // El que juega con la pelota lo mueve su juego; los demás despiertos se paran a mirarla.
          const juego = pelotaRef.current;
          if (juego && juego.mundo === mundo) return;
          if (juego && fase === "casa" && !noche && !seVanRef.current.has(mundo) && !saliendoRef.current.includes(mundo) && andante.pose !== "dormir") {
            siguientes[mundo] = mirarPelota(andante, juego.juego.bola.x, momento);
            return;
          }
          // Con la caña fuera, los que tienen ganas de jugar corren tras la pluma; los demás la miran.
          const pluma = plumaRef.current;
          if (pluma && fase === "casa" && !seVanRef.current.has(mundo) && !saliendoRef.current.includes(mundo)) {
            if (quiereLaPluma(actual.gatitos[mundo]) && (descansoRef.current.get(mundo) ?? 0) <= momento) {
              siguientes[mundo] = perseguir(andante, pluma, (enJardin ? JARDIN : HABITACION).suelo, ms, momento, (indice - (gatitos.length - 1) / 2) * HUECO_PERSEGUIR);
              return;
            }
            if (!andando(andante) && Math.abs(pluma.x - andante.x) > 4) andante = { ...andante, mira: pluma.x > andante.x ? 1 : -1 };
          }
          andante = avanzarAndante(andante, rapidosRef.current.has(mundo) ? ms * RAPIDO_PUERTA : ms, momento);
          if (fase === "casa" && !andando(andante) && momento >= andante.hasta && !saliendoRef.current.includes(mundo)) {
            const otros = gatitos.filter((otro) => otro !== mundo).map((otro) => siguientes[otro]).filter((otro): otro is Andante => Boolean(otro));
            // De vez en cuando, uno se va solo a la otra estancia: anda hasta la puerta y sale.
            if (!seVanRef.current.has(mundo) && cambiaSolo(Math.random, noche)) {
              seVanRef.current.add(mundo);
              siguientes[mundo] = ir(andante, puertaDe(enJardin ? "jardin" : "habitacion", HABITACION), "sentarse", 0.2, momento);
              return;
            }
            if (seVanRef.current.has(mundo)) { siguientes[mundo] = andante; return; }
            andante = decidir(andante, actual.gatitos[mundo], otros, {
              habitacion: enJardin ? JARDIN : HABITACION, noche, casaLimpia: casaLimpia(actual), alguienPide, sitioNoche: sitioNoche(mundo), azar: Math.random, ahora: momento,
              miranFuera: miranFueraRef.current,
            });
          }
          siguientes[mundo] = andante;
        });
        return siguientes;
      });
    }, PASO_ANIMACION_MS);
    return () => window.clearInterval(paso);
    // `sitioDia`, `sitioNoche` y `llegan` no cambian durante la visita.
  }, [fase, gatitos, noche, reduceMotion, bano, enJardin]); // eslint-disable-line react-hooks/exhaustive-deps

  // Los que se iban solos, al llegar a la puerta, pasan a la otra estancia.
  useEffect(() => {
    for (const mundo of seVanRef.current) {
      const andante = andantes[mundo];
      if (!andante || andando(andante) || !gatitos.includes(mundo)) continue;
      seVanRef.current.delete(mundo);
      cambiarDeEstancia(mundo, performance.now());
    }
  }, [andantes, gatitos]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (fase !== "entrando") return;
    const espera = window.setTimeout(() => setFase("hola"), reduceMotion ? 0 : LLEGADA_MS);
    return () => window.clearTimeout(espera);
  }, [fase, reduceMotion]);

  // El tiempo sigue pasando con la casa abierta, un gatito sucio va dejando huellas y se nota si se hace de noche.
  // Con la pestaña oculta el reloj y las huellas se paran, para que una casa olvidada no guarde sola cada minuto encima
  // de lo jugado en otra pestaña; al volver, `avanzar` pone las necesidades al día desde `calculadoEn`.
  const [pestanaVisible, setPestanaVisible] = useState(() => typeof document === "undefined" || document.visibilityState !== "hidden");
  useEffect(() => {
    const cambiar = () => setPestanaVisible(document.visibilityState !== "hidden");
    document.addEventListener("visibilitychange", cambiar);
    return () => document.removeEventListener("visibilitychange", cambiar);
  }, []);
  const estuvoOcultaRef = useRef(false);
  useEffect(() => {
    if (!pestanaVisible) estuvoOcultaRef.current = true;
    if (fase !== "casa" || !pestanaVisible) return;
    const pasarElTiempo = () => {
      guardar(avanzar(casaRef.current, new Date()));
      setNocheReloj(esDeNoche(relojCasa(ajustes)));
      setHoraDeDormir(puedeDormir(relojCasa(ajustes)));
      // Por la mañana la lámpara vuelve a estar encendida para la noche siguiente.
      if (!puedeDormir(relojCasa(ajustes))) setLamparaApagada(false);
      setFechaCasa(relojCasa(ajustes));
    };
    if (estuvoOcultaRef.current) {
      estuvoOcultaRef.current = false;
      pasarElTiempo();
    }
    const huellas = window.setInterval(() => {
      let siguiente = casaRef.current;
      gatitos.forEach((mundo, indice) => { siguiente = dejarHuella(siguiente, mundo, sitios[indice] + (Math.random() - 0.5) * 240); });
      if (siguiente !== casaRef.current) guardar(siguiente);
    }, HUELLA_CADA_MS);
    const reloj = window.setInterval(pasarElTiempo, TIEMPO_CADA_MS);
    return () => { window.clearInterval(huellas); window.clearInterval(reloj); };
  }, [fase, gatitos, sitios, guardar, pestanaVisible]);

  /** Los conejos ya escondidos: la vista baja con ellos. */
  const bajarConEllos = useCallback(() => {
    setBajoTierra(true);
    setAbanicoConejos(false);
    setDecorandoCuevas(false);
    setAbanico(false);
    setAbanicoAmigos(false);
    ponerPaso({ visto: true }, PASO_MADRIGUERA_MS);
  }, [ponerPaso]);
  /** La flecha: baja a ver la madriguera en corte o vuelve arriba. */
  const mirarMadriguera = (abajo: boolean) => {
    if (fase !== "casa" || abajo === bajoTierra || arrastre || conejosRef.current?.entrando()) return;
    setBajoTierra(abajo);
    setAbanicoConejos(false);
    setDecorandoCuevas(false);
    setAbanico(false);
    setAbanicoAmigos(false);
    setMenu(null);
    ponerPaso({ visto: true }, PASO_MADRIGUERA_MS);
  };
  // Con teclado, el foco pasa a la flecha de la vista a la que se llega.
  const flechaRef = useRef(bajoTierra);
  useEffect(() => {
    if (flechaRef.current === bajoTierra) return;
    flechaRef.current = bajoTierra;
    seccionRef.current?.querySelector<HTMLButtonElement>(".casa-flecha-madriguera")?.focus({ preventScroll: true });
  }, [bajoTierra]);

  useEffect(() => {
    // El «atrás» (Escape en el teclado) vuelve al mapa guardando la casa, salvo con la ventana de llegada abierta.
    const alPulsar = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || fase === "hola") return;
      // Bajo tierra, «atrás» sube.
      if (bajoTierra) { setBajoTierra(false); ponerPaso({ visto: true }, PASO_MADRIGUERA_MS); return; }
      onGuardar(casaRef.current);
      onSalir();
    };
    window.addEventListener("keydown", alPulsar);
    return () => window.removeEventListener("keydown", alPulsar);
  }, [fase, onGuardar, onSalir, bajoTierra, ponerPaso]);

  const enEscena = (event: { clientX: number; clientY: number }) => {
    const caja = escenaRef.current?.getBoundingClientRect();
    return caja ? aEscena(event.clientX, event.clientY, caja) : null;
  };

  /** La pelota cae donde se suelta, con el impulso del dedo, y va a por ella un gatito despierto. */
  const lanzar = (x: number, y: number, dedo = { vx: 0, vy: 0 }) => {
    const candidatos = gatitos.map((mundo, indice) => ({
      clave: mundo, pies: lista[indice], ganas: quiereLaPluma(casaRef.current.gatitos[mundo]),
      despierto: !noche && !arropados.includes(mundo) && (andando(lista[indice]) || lista[indice].pose !== "dormir")
        && menu !== mundo && !botando.includes(mundo) && !saliendo.includes(mundo),
    }));
    const mundo = quienJuega({ x, y }, candidatos);
    estanciaPelotaRef.current = estancia;
    pelota.lanzar({
      punto: { x, y }, dedo, mundo, suelo: (enJardin ? JARDIN : HABITACION).suelo, vista: { x: vistaX, ancho: anchoVisible },
      abrazoDe: (quien) => ALTO_ABRAZO[modeloDibujado(quien)],
      andanteDe: (quien) => {
        // Se le olvida adonde iba: ahora va a por la pelota.
        seVanRef.current.delete(quien);
        rapidosRef.current.delete(quien);
        if (colandoRef.current === quien) colandoRef.current = null;
        return lista[gatitos.indexOf(quien)];
      },
    });
  };

  useEffect(() => {
    atraparPelotaRef.current = (mundo) => {
      const indice = gatitos.indexOf(mundo);
      if (indice >= 0) atender(indice, "pelota");
    };
  });

  /** Atrapar la pluma: salta (animación de la pelota), maúlla y cuenta como una pelota atrapada; luego descansa un poco. */
  const atraparLaPluma = (indice: number, momento: number) => {
    const mundo = gatitos[indice];
    if (mundo === undefined) return;
    descansoRef.current.set(mundo, momento + DESCANSO_MS);
    // El maullido de «gracias» ya lo pone `atender` en la tercera; en las otras, uno aquí.
    if ((casaRef.current.gatitos[mundo]?.lanzamientos ?? 0) + 1 < LANZAMIENTOS_PARA_JUGAR) sonidoRef.current?.maullar(mundo, "gracias");
    atender(indice, "pelota");
  };
  /** Con el teclado, la caña juega con el primer gatito que tiene ganas (o el primero). */
  const plumaConTeclado = () => {
    if (fase !== "casa" || !gatitos.length) return;
    const indice = Math.max(0, gatitos.findIndex((mundo) => quiereLaPluma(casaRef.current.gatitos[mundo])));
    setVista(centrarEn(sitios[indice], anchoVisible, vistaMin));
    atraparLaPluma(indice, performance.now());
  };

  // La caña de pluma, mientras se arrastra: la pluma sigue al dedo con su hilo (en cada cuadro, sin volver a pintar la
  // casa), suena un «fiu» al moverla deprisa, y con la pluma quieta al alcance de un gatito que la persigue, la atrapa.
  const conPluma = arrastre?.herramienta === "pluma";
  const dedoPlumaRef = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => { dedoPlumaRef.current = conPluma && arrastre ? { x: arrastre.x, y: arrastre.y } : null; });
  const atraparRef = useRef(atraparLaPluma);
  useEffect(() => { atraparRef.current = atraparLaPluma; });
  const listaRef = useRef(lista);
  useEffect(() => { listaRef.current = lista; });
  useEffect(() => {
    if (!conPluma) { plumaRef.current = null; return; }
    let anterior = performance.now();
    let ultimoFiu = -Infinity;
    let fotograma = 0;
    const paso = () => {
      const momento = performance.now();
      const ms = momento - anterior;
      anterior = momento;
      const dedo = dedoPlumaRef.current;
      if (dedo) {
        const punta = puntaDeCana(dedo);
        const antes = plumaRef.current;
        const pluma = antes ? moverPluma(antes, punta, reduceMotion ? 10_000 : ms, momento) : nuevaPluma(punta, momento);
        if (antes && ms > 0 && Math.hypot(pluma.x - antes.x, pluma.y - antes.y) / ms > 0.8 && momento - ultimoFiu > 350) {
          ultimoFiu = momento;
          sonidoRef.current?.fiu();
        }
        const candidatos = gatitos.flatMap((mundo, indice) => quiereLaPluma(casaRef.current.gatitos[mundo]) && (descansoRef.current.get(mundo) ?? 0) <= momento && listaRef.current[indice]
          ? [{ clave: indice, pies: listaRef.current[indice] }] : []);
        const atrapa = quienAtrapa(pluma, candidatos, momento);
        plumaRef.current = atrapa === null ? pluma : plumaSoltada(pluma, momento);
        if (atrapa !== null) atraparRef.current(atrapa, momento);
        pintarPluma(capaPlumaRef.current, dedo, punta, plumaRef.current);
      }
      fotograma = requestAnimationFrame(paso);
    };
    fotograma = requestAnimationFrame(paso);
    return () => { cancelAnimationFrame(fotograma); plumaRef.current = null; };
  }, [conPluma, gatitos, reduceMotion]);

  // Con un objeto cerca del borde de la vista, la habitación se desliza sola hacia ese lado.
  const arrastrando = arrastre !== null || llevaHamster || cogido !== null;
  /** Dónde está en pantalla el dedo que lleva a un gatito. */
  const dedoCogidoRef = useRef<{ clienteX: number; clienteY: number } | null>(null);
  useEffect(() => {
    if (!arrastrando) return;
    let fotograma = 0;
    const paso = () => {
      // Llevando algo, en el jardín la vista no se desliza sola a la ampliación: allí no hay nada que hacer con ello.
      if (autoRef.current) setVista((actual) => limitarVista((actual ?? 0) + autoRef.current * AUTODESLIZAR_PX, anchoVisible, enJardin ? Math.min(0, actual ?? 0) : vistaMin, Math.max(ESCENA_CASA.ancho, (actual ?? 0) + anchoVisible)));
      // Con un hámster en el dedo quieto en el borde, sigue bajo el dedo mientras la habitación se desliza.
      const dedo = llevaHamsterRef.current;
      const caja = escenaRef.current?.getBoundingClientRect();
      if (dedo && caja && autoRef.current) jaulaRef.current?.mover(aEscena(dedo.clienteX, dedo.clienteY, caja));
      // Y lo mismo con un gatito cogido, para poder llevarlo hasta el mueble de la pecera o el armario.
      const conGatito = dedoCogidoRef.current;
      if (conGatito && cogidoRef.current && caja && autoRef.current) llevar({ ...cogidoRef.current, ...aEscena(conGatito.clienteX, conGatito.clienteY, caja) });
      fotograma = requestAnimationFrame(paso);
    };
    fotograma = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(fotograma);
  }, [arrastrando, anchoVisible, vistaMin, enJardin]);

  // Arrastrar un objeto de la bandeja: se sigue al dedo por toda la pantalla, aunque salga de la escena.
  useEffect(() => {
    if (!arrastre) return;
    const mover = (event: PointerEvent) => {
      const caja = visorRef.current?.getBoundingClientRect();
      autoRef.current = caja ? autodeslizar(event.clientX, caja.left, caja.right) : 0;
      const punto = enEscena(event);
      if (!punto) return;
      setArrastre((actual) => actual && { ...actual, ...punto });
      if (arrastre.herramienta === "pelota") {
        dedoPelotaRef.current = [...dedoPelotaRef.current.filter((antes) => event.timeStamp - antes.t < IMPULSO_MS), { ...punto, t: event.timeStamp }];
      }
      if (arrastre.herramienta === "escoba") {
        const huella = huellaEn(punto.x, punto.y, casaRef.current.huellas);
        if (huella >= 0) guardar(barrer(casaRef.current, huella));
      }
    };
    const soltar = (event: PointerEvent) => {
      const punto = enEscena(event);
      const caja = visorRef.current?.getBoundingClientRect();
      const dentro = Boolean(caja && event.clientX >= caja.left && event.clientX <= caja.right && event.clientY >= caja.top && event.clientY <= caja.bottom);
      autoRef.current = 0;
      setArrastre(null);
      if (!punto || !dentro) return;
      if (arrastre.herramienta === "mantita") {
        const indice = tocar(punto);
        if (indice >= 0) taparGatito(indice);
      } else if (arrastre.herramienta === "cuenco") {
        setAbanico(false);
        const indice = tocar(punto);
        if (indice >= 0) {
          if (arrastre.comida) atenderComida(indice, arrastre.comida);
          else atender(indice, "comer");
        }
      } else if (arrastre.herramienta === "pelota") {
        const antes = dedoPelotaRef.current.find((muestra) => event.timeStamp - muestra.t < IMPULSO_MS);
        const s = antes ? Math.max(16, event.timeStamp - antes.t) / 1000 : 0;
        lanzar(punto.x, punto.y, antes ? { vx: (punto.x - antes.x) / s, vy: (punto.y - antes.y) / s } : undefined);
      } else if (arrastre.herramienta === "plato") {
        setAbanicoAmigos(false);
        if (arrastre.comidaAmigo && sobreVisitante(punto)) darleDeComer(arrastre.comidaAmigo);
      } else if (arrastre.herramienta === "zanahoria") {
        conejosRef.current?.comida(punto, arrastre.comidaConejo ?? "zanahoria");
      } else if (arrastre.herramienta === "regadera") {
        const indice = maceteroBajo(punto.x, punto.y);
        if (indice !== null) regarMacetero(indice);
      }
    };
    window.addEventListener("pointermove", mover);
    window.addEventListener("pointerup", soltar);
    window.addEventListener("pointercancel", soltar);
    return () => {
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerup", soltar);
      window.removeEventListener("pointercancel", soltar);
    };
  });

  const cogerObjeto = (herramienta: Arrastre["herramienta"], comida?: Comida, comidaAmigo?: FriendFood, comidaConejo?: ComidaConejo) => (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (fase !== "casa" || event.button !== 0) return;
    event.preventDefault();
    const punto = enEscena(event) ?? { x: 0, y: 0 };
    dedoPelotaRef.current = [];
    setArrastre({ herramienta, ...punto, ...(comida ? { comida } : {}), ...(comidaAmigo ? { comidaAmigo } : {}), ...(comidaConejo ? { comidaConejo } : {}) });
  };

  /** Con el teclado (o un lector de pantalla), el objeto va al gatito que lo pide, o al primero. */
  const usarConTeclado = (herramienta: Herramienta, comida?: Comida) => {
    if (fase !== "casa" || !gatitos.length) return;
    if (herramienta === "escoba") { if (casaRef.current.huellas.length) guardar(barrer(casaRef.current, 0)); return; }
    const cuidado = CUIDADO_DE[herramienta];
    const necesidad = NECESIDADES.find((id) => OBJETO_DE[id] === herramienta)!;
    const indice = Math.max(0, gatitos.findIndex((mundo) => estadoDe(casaRef.current.gatitos[mundo].necesidades[necesidad]) !== "bien"));
    setVista(centrarEn(sitios[indice], anchoVisible, vistaMin));
    if (herramienta === "pelota") lanzar(lista[indice].x, lista[indice].y - 40);
    else if (comida) { setAbanico(false); atenderComida(indice, comida); }
    else atender(indice, cuidado);
  };

  // Con el dedo y sin objeto: sobre un gatito, tocar (menú) o mover (coger); fuera de los gatitos, deslizar la habitación.
  const empezarDedo = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (fase !== "casa" || arrastre || event.button !== 0) return;
    const punto = enEscena(event);
    if (!punto) return;
    // Bajo tierra no se desliza: solo se toca.
    if (bajoTierra) {
      deslizRef.current = { clienteX: event.clientX, vista: vistaX, moviendo: false, punto };
      return;
    }
    // Un hámster escapado se coge al momento, antes que nada.
    if (!decorando && !enJardin && jaulaRef.current?.coger(punto)) {
      try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* sin captura, el arrastre sigue dentro de la escena */ }
      llevaHamsterRef.current = { clienteX: event.clientX, clienteY: event.clientY };
      setLlevaHamster(true);
      return;
    }
    if (decorando) {
      // Decorando, el dedo no toca a los gatitos: desliza la habitación o, si no se mueve, elige el mueble.
      try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* sin captura, el toque sigue funcionando */ }
      deslizRef.current = { clienteX: event.clientX, vista: vistaX, moviendo: false, punto };
      return;
    }
    // Una mariposa delante de un gatito se toca antes que el gatito.
    const sobreMariposa = mariposasVisibles && mariposaBajo(punto, mariposasEn(event.timeStamp).map((m) => m.activa ? null : m)) >= 0;
    // La caja del regalo se dibuja delante de todos: lo que se ve encima es lo que recibe el toque.
    const sobreCaja = hayCaja && enLaCajaDeRegalo(punto);
    const indice = sobreMariposa || sobreCaja || sobreVisitante(punto) ? -1 : tocar(punto);
    if (indice >= 0) pararGatito(indice);
    try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* sin captura, el deslizar sigue funcionando dentro de la escena */ }
    if (indice < 0) {
      deslizRef.current = { clienteX: event.clientX, vista: vistaX, moviendo: false, punto };
      return;
    }
    pendienteRef.current = { clienteX: event.clientX, clienteY: event.clientY, indice };
  };
  /** Pone al gatito en el dedo (o lo mueve): la referencia va al momento, para que soltar enseguida no se pierda. */
  const llevar = (nuevo: Cogido) => {
    cogidoRef.current = nuevo;
    setCogido(nuevo);
  };
  const moverDedo = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (arrastre) return;
    if (llevaHamsterRef.current) {
      llevaHamsterRef.current = { clienteX: event.clientX, clienteY: event.clientY };
      const caja = visorRef.current?.getBoundingClientRect();
      autoRef.current = caja ? autodeslizar(event.clientX, caja.left, caja.right) : 0;
      const punto = enEscena(event);
      if (punto) jaulaRef.current?.mover(punto);
      return;
    }
    const enBrazos = cogidoRef.current;
    if (enBrazos) {
      const caja = visorRef.current?.getBoundingClientRect();
      autoRef.current = caja ? autodeslizar(event.clientX, caja.left, caja.right) : 0;
      dedoCogidoRef.current = { clienteX: event.clientX, clienteY: event.clientY };
      const punto = enEscena(event);
      if (punto) llevar({ ...enBrazos, ...punto });
      return;
    }
    const pendiente = pendienteRef.current;
    if (pendiente) {
      if (Math.hypot(event.clientX - pendiente.clienteX, event.clientY - pendiente.clienteY) < MOVER_PARA_COGER) return;
      const punto = enEscena(event);
      if (!punto) return;
      pendienteRef.current = null;
      llevar({ indice: pendiente.indice, ...punto });
      return;
    }
    const desliz = deslizRef.current;
    if (desliz && !bajoTierra) {
      const distancia = event.clientX - desliz.clienteX;
      if (desliz.moviendo || Math.abs(distancia) > UMBRAL_DESLIZAR) {
        desliz.moviendo = true;
        setVista(limitarVista(desliz.vista - distancia / medidas.escala, anchoVisible, vistaMin, vistaMax));
      }
    }
  };
  const acabarDedo = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (llevaHamsterRef.current) {
      llevaHamsterRef.current = null;
      autoRef.current = 0;
      setLlevaHamster(false);
      jaulaRef.current?.soltar();
      return;
    }
    const tocado = deslizRef.current;
    const toque = tocado && !tocado.moviendo ? tocado.punto : undefined;
    if (bajoTierra) {
      if (toque && sobreFlecha(FLECHA_SUBIR, toque)) mirarMadriguera(false);
      else if (toque) conejosRef.current?.tocar(toque);
    }
    else if (enJardin && toque && sobreFlecha(FLECHA_BAJAR, toque)) mirarMadriguera(true);
    else if (enJardin && toque && sobrePortillo(toque)) { if (asoma) quitarAnuncio(); else entrarAlBosque(); }
    else if (enJardin && toque && conejosRef.current?.tocar(toque)) { /* Un conejo, y nada más. */ }
    else if (hayCaja && toque && enLaCajaDeRegalo(toque)) abrirCaja();
    else if (decorando && tocado?.punto && !tocado.moviendo) setElegido(muebleEn(tocado.punto.x, tocado.punto.y));
    else if (noche && !enJardin && tocado?.punto && !tocado.moviendo && enLaLampara(tocado.punto)) cambiarLampara();
    else if (!enJardin && tocado?.punto && !tocado.moviendo && enLaPecera(tocado.punto.x, tocado.punto.y)) {
      const enElDibujo = enLaPecera(tocado.punto.x, tocado.punto.y)!;
      if (zonaDe(enElDibujo.x, enElDibujo.y) === "puertas") abrirOCerrar(event.timeStamp);
      else {
        toquesPeceraRef.current += 1;
        setToquePecera({ id: toquesPeceraRef.current, ...enElDibujo });
      }
    }
    else if (!enJardin && tocado?.punto && !tocado.moviendo && tocado.punto.x < SITIO_JAULA.zona.hasta) jaulaRef.current?.tocar(tocado.punto);
    else if (tocado?.punto && !tocado.moviendo && sobreVisitante(tocado.punto)) tocarVisitante();
    else if (mariposasVisibles && tocado?.punto && !tocado.moviendo && mariposaBajo(tocado.punto, mariposasEn(event.timeStamp).map((m) => m.activa ? null : m)) >= 0) setToqueMariposa({ punto: tocado.punto, ms: event.timeStamp });
    else if (tocado?.punto && !tocado.moviendo && sobreLaPuerta(estancia, tocado.punto.x, tocado.punto.y)) cruzarPuerta();
    deslizRef.current = null;
    // Un toque sin mover abre el menú del gatito, si está despierto (y no si el sistema cancela el toque).
    const tocadoGatito = pendienteRef.current;
    pendienteRef.current = null;
    if (tocadoGatito && event.type === "pointerup") abrirMenu(tocadoGatito.indice);
    const suelto = cogidoRef.current;
    if (suelto) {
      autoRef.current = 0;
      dedoCogidoRef.current = null;
      soltarGatito(suelto, event.timeStamp);
    }
  };

  /** El menú no se abre con un gatito dormido o arropado, ni con uno que bota o está entrando o saliendo. */
  const abrirMenu = (indice: number) => {
    const aspecto = aspectos[indice];
    if (!aspecto || aspecto.dormido || aspecto.llegando || botando.includes(aspecto.mundo) || saliendo.includes(aspecto.mundo)) return;
    seVanRef.current.delete(aspecto.mundo);
    setMenu(aspecto.mundo);
  };
  /** ACARICIA: se atiende en el acto y el menú se cierra. */
  const acariciar = (indice: number) => {
    setMenu(null);
    atender(indice, "acariciar");
  };

  /** Suelta al gatito cogido: en la bañera, si está sucio, se abre su baño; en el armario, el vestidor; si no, aterriza en el suelo. */
  const soltarGatito = (suelto: Cogido, momento: number) => {
    cogidoRef.current = null;
    setCogido(null);
    const mundo = gatitos[suelto.indice];
    if (mundo === undefined) return;
    // Soltado en la puerta (y fuera de la hora de dormir): se va a la otra estancia.
    if (!acostando && sobreLaPuerta(estancia, suelto.x, suelto.y + COGIDO_PIES)) {
      cambiarDeEstancia(mundo, momento);
      return;
    }
    if (enJardin && sobreLaColchoneta(suelto.x, suelto.y + COGIDO_PIES)) { empezarABotar(mundo, momento); return; }
    // Soltado en el mueble de la pecera (el dedo o los pies encima): se esconde dentro, si cabe.
    if (!enJardin && (sobreElEscondite(HABITACION, suelto.x, suelto.y + COGIDO_PIES) || sobreElEscondite(HABITACION, suelto.x, suelto.y)) && cabeEnElMueble(mundo)) {
      meterEnElMueble(mundo, momento);
      return;
    }
    const enBanera = !enJardin && sobreLaBanera(HABITACION, suelto.x, suelto.y + COGIDO_PIES);
    const enArmario = !enJardin && !enBanera && sobreElArmario(HABITACION, suelto.x, suelto.y + COGIDO_PIES);
    const sucio = estadoDe(casaRef.current.gatitos[mundo].necesidades.bano) !== "bien";
    const dondeCae = enBanera ? aterrizar(HABITACION, HABITACION.zonaBanera.izquierda - 40, HABITACION.suelo.delante - 20)
      : enArmario ? aterrizar(HABITACION, HABITACION.armario.left + HABITACION.armario.width / 2, HABITACION.suelo.fondo + 30)
        : aterrizar(enJardin ? JARDIN : HABITACION, suelto.x, suelto.y + COGIDO_PIES);
    setAndantes((actuales) => ({ ...actuales, [mundo]: { ...(actuales[mundo] ?? nuevoAndante(dondeCae, momento)), ...dondeCae, destino: null, pose: "sentarse", desde: momento, hasta: momento + 1500 } }));
    // En el armario, cualquiera (también sucio) va al vestidor.
    if (enArmario) { setVestidor(mundo); return; }
    if (!enBanera) return;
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
      setEligiendo({ orden: [...dentro, ...fuera, ...dePaseoDe(casaRef.current).filter((mundo) => !fuera.includes(mundo))], antes: dentro });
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

  const fueraDeVista = (x: number) => x < vistaX + MARGEN_VISTA || x > vistaX + anchoVisible - MARGEN_VISTA;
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
  const mirandoJaula = !enJardin && vistaX + anchoVisible / 2 < SITIO_JAULA.zona.hasta;
  // La pista del hámster escondido: sobre su escondite o, si no se ve, en el borde.
  const pistaX = pistaHamster && !enJardin ? ESCONDITES[pistaHamster].x : null;
  const pistaLado = pistaX === null ? null : pistaX < vistaX + 40 ? "izquierda" : pistaX > vistaX + anchoVisible - 40 ? "derecha" : null;
  /** La flecha del borde: la vista pasa a lo siguiente, deslizándose. */
  const deslizar = (hacia: -1 | 1) => {
    ponerPaso({ visto: true }, PASO_MADRIGUERA_MS);
    setVista(limitarVista(vistaX + hacia * anchoVisible * 0.6, anchoVisible, vistaMin, vistaMax));
  };
  const quedaIzquierda = !bajoTierra && vistaX > vistaMin + 1;
  const quedaDerecha = !bajoTierra && vistaX < vistaMax - anchoVisible - 1;
  // Mirando la madriguera, la bandeja ofrece lo suyo. Bajo tierra la cámara se centra en el corte.
  const mirandoMadriguera = enJardin && (bajoTierra || vistaX <= -AMPLIACION_JARDIN / 2);
  const camara = bajoTierra ? { x: CORTE.x + CORTE.ancho / 2 - anchoVisible / 2, y: CORTE.y } : { x: vistaX, y: 0 };

  // Un gatito sentado delante de la pecera mira los peces, y los peces se juntan a mirarlo (x del dibujo de la pecera).
  const sitioPecera = HABITACION.sitios.pecera;
  const mirandoLaPecera = enJardin ? undefined : lista.find((andante) => !andando(andante) && andante.pose === "sentarse" && Math.hypot(andante.x - sitioPecera.x, andante.y - sitioPecera.y) < 60);
  // Con nieve, el primer gatito sentado en la ventana se queda mirando moviendo la cola.
  const ventanaSitio = HABITACION.sitios.ventana;
  const mirandoLaNieve = clima === "nieve" && !enJardin && ventanaSitio
    ? lista.findIndex((andante) => !andando(andante) && andante.pose === "sentarse" && Math.hypot(andante.x - ventanaSitio.x, andante.y - ventanaSitio.y) < 6) : -1;
  // Cómo se ve cada gatito en casa ahora mismo: lo usan el dibujo y las fotos.
  const aspectos = gatitos.map((mundo, indice) => {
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

  /** La vista va hasta el gatito, que maúlla y da un saltito. */
  const saludar = (mundo: number) => {
    const indice = gatitos.indexOf(mundo);
    if (indice < 0) return;
    setVista(centrarEn(lista[indice].x, anchoVisible, vistaMin));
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
    setIrConGatito(null);
    saludar(irConGatito);
    // Solo cuando el gatito ya está en la estancia a la que se ha cruzado.
  }, [irConGatito, gatitos]); // eslint-disable-line react-hooks/exhaustive-deps
  const mostrarTablero = medidas.retrato && fase === "casa";
  const elegirQuien = () => setEligiendo({ orden: [...enCasaDe(casaRef.current), ...dePaseoDe(casaRef.current)], antes: enCasaDe(casaRef.current) });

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
            ...(!tapado && Object.keys(ropa).length ? { ropa } : {}) };
        }),
      // En el jardín, la foto guarda cómo estaba cada macetero.
      ...(enJardin ? { jardin: { maceteros: jardinDe(casa).maceteros.map(celdaDeMacetero), ...(visita ? { visitante: { animal: visita.animal, ...piesVisitante } } : {}) } } : {}),
    };
    guardar(guardarFoto(casaRef.current, foto));
    sonidoRef.current?.clic();
    setFlash((veces) => veces + 1);
  };

  // Los botones de modo: en vertical van en su fila, encima del tablero, con rótulo; en apaisado, en la bandeja.
  const modos = [
    ...(horaDeDormir ? [{ id: "dormir", etiqueta: "casa.dormir.empezar.oculto" as const, rotulo: "casa.modos.dormir.rotulo" as const, dibujo: <Pictograma nombre="estrella" />, usar: () => empezarADormir() }] : []),
    // Decorar, solo en la habitación.
    ...(!enJardin ? [{ id: "decorar", etiqueta: "casa.decorar.boton.oculto" as const, rotulo: "casa.modos.decorar.rotulo" as const, dibujo: <Pictograma nombre="flor" />, usar: cambiarDecorar }] : []),
    { id: "foto", etiqueta: "casa.foto.boton.oculto" as const, rotulo: "casa.modos.foto.rotulo" as const, dibujo: <Pictograma nombre="marco" />, usar: hacerFoto },
    !enJardin
      ? { id: "hamsters", etiqueta: "casa.hamsters.ver.oculto" as const, rotulo: "casa.modos.hamsters.rotulo" as const, dibujo: <CaraHamster />, usar: () => setVista(centrarEn(CENTRO_JAULA, anchoVisible, vistaMin)) }
      : { id: "conejos", etiqueta: "casa.madriguera.ver.oculto" as const, rotulo: "casa.modos.conejos.rotulo" as const, dibujo: <CaraConejo />, usar: () => setVista(-AMPLIACION_JARDIN) },
  ];
  const pideEnBosque = portilloAbierto ? quienPide(casa.bosque) : null;
  const bandejaDeCuidar = fase === "casa" && bano === null && !decorando && !acostando && !mirandoJaula && !mirandoMadriguera;

  const estiloMarco = { ...ACENTO_CASA, "--caricia": cssAssetUrl("./assets/sprites/casa-caricia-v1.webp"), "--corazon": cssAssetUrl("./assets/sprites/ui-heart-v1.webp"), "--zanahoria": cssAssetUrl(HOJA_ZANAHORIA), "--comidas-conejo": cssAssetUrl(ARTE_MEJORAS.comidas), "--objetos": cssAssetUrl("./assets/sprites/casa-objetos-v1.webp"), "--pelota": cssAssetUrl("./assets/sprites/casa-pelota-v1.webp"), "--comidas": cssAssetUrl(HOJA_COMIDAS), "--regadera": cssAssetUrl(REGADERA), "--pluma": cssAssetUrl(HOJA_PLUMA), "--comidas-amigos": cssAssetUrl(HOJA_COMIDAS_AMIGOS), "--hoja-mantita": cssAssetUrl(HOJA_MANTITA), "--objeto": `${Math.max(56, ajustes.objeto * medidas.escala)}px` } as CSSProperties;
  const estiloEscena = { "--objeto-escena": `${ajustes.objeto}px`, "--maceteros": cssAssetUrl(HOJA_MACETEROS), "--regadera": cssAssetUrl(REGADERA), "--comidas-amigos": cssAssetUrl(HOJA_COMIDAS_AMIGOS), "--mariposa": cssAssetUrl("./assets/sprites/casa-mariposa-v1.webp"), "--lampara": `${HABITACION.lampara.x + HABITACION.ampliacion}px ${HABITACION.lampara.y}px`, width: HABITACION.ancho, height: HABITACION.alto, transform: `translate(${-camara.x * medidas.escala}px, ${-camara.y * medidas.escala}px) scale(${medidas.escala})` } as CSSProperties;

  // Pantalla de baño: el gatito que se ha llevado a la bañera, con su hoja pintada. Al terminar, el baño cuenta como cuidado.
  const hojaBano = bano !== null ? hojaDe(bano) : undefined;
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
  /** Sonidos de la pecera: burbujas, ñam, chapoteo, el globo y la luz. */
  /** Sonidos de la madriguera: bajar y subir, zanahoria, caricia, juegos y los de «Buscar a los conejos». */
  const sonarConejos = useCallback((sonido: SonidoConejos) => sonidoRef.current?.conejos(sonido), []);
  const sonarPecera = useCallback((sonido: SonidoPecera) => sonidoRef.current?.pecera(sonido), []);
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

  return <section ref={seccionRef} onPointerDownCapture={() => { sonidoRef.current?.despertar(); nanaRef.current?.empezar(); }} className={`casa-gatitos${reduceMotion ? " is-quieta" : ""}${arrastre ? " is-arrastrando" : ""}${medidas.vertical ? " is-vertical" : " is-lado"}`} aria-label={t("casa.titulo.oculto")}>
    {enBosque && <BosqueCasa casa={casa} onCambiar={guardarBosque} levelStats={levelStats} noche={noche} acostando={acostando} puedeDormir={horaDeDormir}
      clima={clima} reduceMotion={reduceMotion} muted={muted} musicVolume={musicVolume} medidas={medidas} estiloMarco={estiloMarco} irA={enBosque.irA} vistaInicial={enBosque.vista}
      hora={() => relojCasa(ajustes)} regalos={regalos} onDormir={() => empezarADormir(true)} onSalir={salirDelBosque}
      sonar={(sonido) => { if (sonido === "campanita") sonidoRef.current?.golpeBano("campanita"); else if (sonido === "clic") sonidoRef.current?.clic(); else sonidoRef.current?.bosque(sonido); }}
      onFoto={(foto) => guardar(guardarFoto(casaRef.current, { ...foto, decoracion, gatitos: [], apagada: false }))}
      avisos={llamando && visita && <button type="button" className="casa-aviso casa-aviso-visita is-derecha" aria-label={t("casa.visitante.llama.oculto", { nombre: nombreDeAmigo(visita.animal) })}
        onClick={salirDelBosque}><DibujoAmigo animal={visita.animal} size={64} /></button>} />}
    {/* Mientras Noa está en el bosque, la casa se oculta sin desmontarse: sus gatitos y hámsters siguen donde estaban. */}
    <div style={{ display: enBosque ? "none" : "contents" }}>
    <BotonControl className="casa-salir" pictograma="mapa" etiqueta="casa.salir.oculto" onClick={salir} disabled={fase === "hola"} />
    {/* La fila guarda su sitio aunque esté vacía (decorando, a la hora de dormir…), para que la casa no salte. */}
    {mostrarTablero && <div className="casa-modos" style={{ "--objetos": cssAssetUrl("./assets/sprites/casa-objetos-v1.webp") } as CSSProperties}>
      {bandejaDeCuidar && modos.map((modo) => <button key={modo.id} type="button" className={`casa-modo${modo.id === "dormir" ? " casa-dormir" : ""}`} aria-label={t(modo.etiqueta)} onClick={modo.usar}>
        {modo.dibujo}<span className="texto-noa pequeno" aria-hidden="true"><Texto clave={modo.rotulo} /></span>
      </button>)}
    </div>}
    {/* En vertical, el tablero de los gatitos en casa (de las dos estancias) llena el hueco de encima de la habitación. */}
    {mostrarTablero && <nav className="casa-tablero" aria-label={t("casa.tablero.oculto")}
      style={{ "--caricia": cssAssetUrl("./assets/sprites/casa-caricia-v1.webp"), "--corazon": cssAssetUrl("./assets/sprites/ui-heart-v1.webp"), "--objetos": cssAssetUrl("./assets/sprites/casa-objetos-v1.webp"), "--comidas": cssAssetUrl(HOJA_COMIDAS) } as CSSProperties}>
      {enCasaDe(casa).map((mundo) => {
        const gatito = casa.gatitos[mundo];
        if (!gatito) return null;
        const aqui = estanciaDe(casa, mundo) === estancia;
        const pide = acostando ? null : bocadilloDe(gatito);
        const favorita = pide === "comer" ? favoritaDescubierta(casa, mundo) : undefined;
        const hoja = hojaDe(mundo);
        const piezas = piezasEnCuadro(conComplemento(ropaDe(casa, mundo), mundo), "sentado", 0, modeloDibujado(mundo));
        const pintar = ({ tipo, pieza, caja }: (typeof piezas)[number]) => <PiezaAccesorio key={tipo} tipo={tipo} pieza={pieza} caja={caja} />;
        return <button key={mundo} type="button" className={`casa-tablero-ficha${aqui ? "" : " is-otra"}`} onClick={() => tocarFicha(mundo)}
          aria-label={t(aqui ? "casa.tablero.ficha.aqui.oculto" : "casa.tablero.ficha.otra.oculto", { nombre: nombreDe(mundo), corazones: gatito.corazones })}>
          <span className="casa-tablero-cara" aria-hidden="true">
            <span className="casa-tablero-gato">
              {piezas.filter((pieza) => pieza.detras).map(pintar)}
              <b className="casa-gatito-cuerpo" style={{ backgroundImage: hoja ? `url("${hoja}")` : undefined, backgroundSize: `${COLUMNAS_GATO * CUADRO_GATO}px ${FILAS_GATO * CUADRO_GATO}px`, backgroundPosition: `0 ${-ANIMACIONES_GATO.sentado.fila * CUADRO_GATO}px` }} />
              {piezas.filter((pieza) => !pieza.detras).map(pintar)}
            </span>
          </span>
          {pide && <span className="casa-tablero-pide" role="img" aria-label={t("casa.tablero.ficha.pide.oculto")}>
            {favorita ? <i className={`casa-comida is-${favorita}`} /> : <i className={`casa-objeto is-${OBJETO_DE[pide]}`} />}
          </span>}
          {!aqui && <span className="casa-tablero-puerta" aria-hidden="true"><Pictograma nombre="sala" /></span>}
          <span className="texto-noa pequeno casa-tablero-nombre" aria-hidden="true">{nombreDe(mundo)}</span>
          <span className="casa-tablero-corazones" aria-hidden="true">
            {esMejorAmigo(gatito) ? <Pictograma nombre="reto" /> : Array.from({ length: CORAZONES_MEJOR_AMIGO }, (_, indice) => <i key={indice} className={indice < gatito.corazones ? "is-lleno" : ""} />)}
          </span>
        </button>;
      })}
      {/* Mientras llama un visitante, su ficha ocupa el sitio de la de EN CASA: al tocarla se le abre la puerta. */}
      {llamando && visita ? <button type="button" className="casa-tablero-ficha is-visita" aria-label={t("casa.visitante.llama.oculto", { nombre: nombreDeAmigo(visita.animal) })}
        onClick={() => { if (!enJardin) cruzarPuerta(); else setVista(centrarEn(VISITANTE_ASOMA.x, anchoVisible)); }}>
        <DibujoAmigo animal={visita.animal} size={110} />
        <span className="texto-noa pequeno" aria-hidden="true"><Texto clave="casa.visitante.toc.rotulo" /></span>
      </button> : <button type="button" className="casa-tablero-ficha is-en-casa" aria-label={t("casa.enCasa.boton.oculto")}
        onClick={elegirQuien}>
        <i className="casa-objeto is-huella" aria-hidden="true" /><b className="casa-tablero-mas" aria-hidden="true" />
      </button>}
    </nav>}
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
          {/* Muebles, cada uno en la versión elegida, sobre la habitación vacía. */}
          {!enJardin && MUEBLES_DE_LAMINA.map((mueble) => {
            const dibujo = MUEBLES_CASA[mueble].dibujo!;
            return <i key={mueble} className={`casa-mueble${esMuebleMagico(mueble, decoracion[mueble]) ? " is-magica" : ""}`} aria-hidden="true"
              style={{ left: dibujo.x, top: dibujo.y, width: dibujo.ancho, height: dibujo.alto, ...celdaDeMueble(mueble, decoracion[mueble]) }} />;
          })}
          <PeceraCasa toque={toquePecera} noche={noche} reduceMotion={reduceMotion} gatoMirando={mirandoLaPecera ? mirandoLaPecera.x - PECERA.left : null} onSonido={sonarPecera} fondo={dibujoPecera} adorno={PECERA.adornos[decoracion.adornoPecera]} decorando={decorando}
            puertas={dibujoPuertas}
            escondite={{ abierto: escondite.abierto, gatito: escondite.gatito, sucio: variantes.some((v) => v.mundo === escondite.gatito && v.sucio), brilla: cogido !== null && gatitos[cogido.indice] !== undefined && cabeEnElMueble(gatitos[cogido.indice]) }}
            onPuertas={() => abrirOCerrar(performance.now())} onEsconder={fase === "casa" && !acostando ? esconderConTeclado : null} onFocoMueble={verElMueble} />
          <JaulaHamsters ref={jaulaRef} guardado={inicial.hamsters} visible={!enJardin && !enBosque} reduceMotion={reduceMotion}
            onGuardar={guardarHamsters} onSonido={sonarJaula} onPista={setPistaHamster} onAviso={avisarHamster}
            base={dibujoJaula} tubos={JUEGOS_TUBOS[decoracion.tubos]} casita={decoracion.casita} />
          {decorando && <>
            <button type="button" className={`casa-mueble-zona is-pared${elegido === "pared" ? " is-elegido" : ""}`} style={{ left: -HABITACION.ampliacion, top: 0, width: HABITACION.ancho + HABITACION.ampliacion, height: PARED_HASTA }}
              aria-label={tClave("casa.decorar.mueble.pared.oculto")} onClick={(event) => { if (event.detail === 0) setElegido("pared"); }} />
            {ZONAS_DE_DECORAR.map(({ mueble, caja, trozo }) => <button key={`${mueble}-${trozo}`} type="button" className={`casa-mueble-zona${elegido === mueble ? " is-elegido" : ""}`}
              style={{ left: caja.x, top: caja.y, width: caja.ancho, height: caja.alto }} tabIndex={trozo ? -1 : undefined} aria-hidden={trozo ? true : undefined}
              aria-label={tClave(`casa.decorar.mueble.${mueble}.oculto`)} onClick={(event) => { if (event.detail === 0) setElegido(mueble); }} />)}
          </>}
          {destello && (() => {
            const caja = MUEBLES_CASA[destello.mueble].caja ?? { x: 0, y: 0, ancho: HABITACION.ancho, alto: PARED_HASTA };
            return <i key={`destello-${destello.id}`} className="casa-destello" aria-hidden="true" style={{ left: caja.x + caja.ancho / 2, top: caja.y + caja.alto / 2 }} />;
          })()}
          {!enJardin && <><img className={`casa-armario${cogido ? " is-brilla" : ""}`} src={HABITACION.armario.imagen} alt="" draggable={false}
            style={{ left: HABITACION.armario.left, top: HABITACION.armario.top, width: HABITACION.armario.width, height: HABITACION.armario.height }} />
          <img className="casa-ventana-noche" src={VENTANA.imagen} alt="" draggable={false} style={{ left: VENTANA.left, top: VENTANA.top, width: VENTANA.width, height: VENTANA.height }} /></>}
          <canvas key={clima} ref={climaLienzoRef} className="casa-clima" width={ESCENA_CASA.ancho + (enJardin ? AMPLIACION_JARDIN + AMPLIACION_PORTILLO : 0)} height={ESCENA_CASA.alto} aria-hidden="true" />
          {/* La puerta del corazón lleva a la otra estancia; con el dedo se toca en la escena, aquí para el teclado. */}
          {fase === "casa" && !acostando && !bajoTierra && <button type="button" className={`casa-puerta${cogido || (llamando && !enJardin) ? " is-brilla" : ""}${llamando && !enJardin ? " is-llama" : ""}`} aria-label={tClave(enJardin ? "casa.puerta.casa.oculto" : "casa.puerta.jardin.oculto")}
            style={{ left: zonaPuertaDe(estancia).izquierda, top: zonaPuertaDe(estancia).arriba, width: zonaPuertaDe(estancia).derecha - zonaPuertaDe(estancia).izquierda, height: zonaPuertaDe(estancia).abajo - zonaPuertaDe(estancia).arriba }}
            onClick={(event) => { if (event.detail === 0) cruzarPuerta(); }} />}
          {(fase === "entrando" || luzPuerta > 0) && <div key={`luz-${luzPuerta}`} className="casa-luz-puerta" style={{ left: porcentajeX(enJardin ? JARDIN.sitios.puerta.x : PUERTA_X) }} />}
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
          {enJardin && visita && <div className={`casa-visitante is-${visita.fase}${reaccion ? ` is-${reaccion.tipo}` : ""}${arrastre?.herramienta === "plato" ? " is-espera" : ""}`} role="img" aria-label={t(visita.fase === "llama" ? "casa.visitante.llama.oculto" : "casa.visitante.dentro.oculto", { nombre: nombreDeAmigo(visita.animal) })}
            style={{ left: piesVisitante.x, top: piesVisitante.y, zIndex: 900 }}>
            <DibujoAmigo animal={visita.animal} size={200} className="casa-visitante-dibujo" />
            {visita.fase === "llama" && <span key={visita.llamadas} className="casa-toc texto-noa" aria-hidden="true"><Texto clave="casa.visitante.toc.rotulo" /></span>}
            {reaccion?.tipo === "saluda" && <span key={reaccion.id} className="casa-bocadillo casa-bocadillo-visitante" aria-hidden="true"><i className={`casa-comida-amigo is-${comidaFavoritaDe(visita.animal)}`} /></span>}
            {reaccion?.tipo === "favorita" && <span key={reaccion.id} className="casa-nam texto-noa" aria-hidden="true"><Texto clave="casa.comida.nam.rotulo" /></span>}
            {reaccion?.corazon && <span key={`c${reaccion.id}`} className="casa-corazon" aria-hidden="true" />}
            {visita.fase === "seva" && <span className="casa-toc texto-noa" aria-hidden="true"><Texto clave="casa.visitante.adios.rotulo" /></span>}
          </div>}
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
          {aspectos.map(({ mundo, enBrazos, andante, llegando, pide, respuesta, jugando, tapado, dormido, animacion, fila, cuadro, hoja, mira, escala, deJuego, hojaJuego }) => {
            // Arropado: su pose propia (cabeza fuera, mantita de su color); mientras se pinta, la de dormir.
            const arropado = tapado ? arropadoHoja(mundo) : undefined;
            const dibujo = arropado
              ? { backgroundImage: `url("${arropado}")`, backgroundSize: `${CUADROS_ARROPADO * CUADRO_GATO}px ${CUADRO_GATO}px`, backgroundPosition: `${-(cuadro % CUADROS_ARROPADO) * CUADRO_GATO}px 0` }
              : deJuego ? { backgroundImage: `url("${hojaJuego}")`, backgroundSize: `${COLUMNAS_GATO * CUADRO_GATO}px ${FILAS_PELOTA.length * CUADRO_GATO}px`, backgroundPosition: `${-deJuego.cuadro * CUADRO_GATO}px ${-FILAS_PELOTA.indexOf(deJuego.hoja) * CUADRO_GATO}px` }
              : { backgroundImage: hoja ? `url("${hoja}")` : undefined, backgroundSize: `${COLUMNAS_GATO * CUADRO_GATO}px ${FILAS_GATO * CUADRO_GATO}px`, backgroundPosition: `${-cuadro * CUADRO_GATO}px ${-fila * CUADRO_GATO}px` };
            return <div key={mundo} role="img" aria-label={t("casa.gatito.oculto", { nombre: nombreDe(mundo) })}
              className={`casa-gatito${enBrazos ? " is-cogido" : ""}${llegando ? " is-llegando" : ""}${respuesta && !jugando ? ` is-${respuesta.tipo}` : ""}${jugando === "salta" ? " is-salta-pelota" : ""}${respuesta?.favorita ? " is-favorita" : ""}${dormido ? " is-dormido" : ""}${botando.includes(mundo) ? " is-botando" : ""}${animacion === "andar" ? " is-andando" : ""}${ropaDe(casa, mundo).alas ? " con-alas" : ""}${delEscondite?.mundo === mundo ? " is-del-escondite" : ""}${conMenu?.mundo === mundo ? " is-con-menu" : ""}${saludo?.mundo === mundo && !dormido ? " is-saluda" : ""}`}
              style={{ left: andante.x, top: andante.y - PIES_GATITO, zIndex: enBrazos ? 1500 : Math.round(andante.y), "--escala": escala, "--bote": `${BOTAR_MS / BOTES}ms`,
                ...(delEscondite?.mundo === mundo ? { "--dx": `${HUECO_ESCONDITE.x - andante.x}px`, "--dy": `${HUECO_ESCONDITE.y - andante.y}px` } : {}) } as CSSProperties}>
              <span className="casa-gatito-dibujo" style={{ transform: mira < 0 ? "scaleX(-1)" : undefined }}>
                {/* Sus accesorios, en su sitio en este cuadro (alas y capa detrás de él); arropado, no se ven. */}
                {(() => {
                  const piezas = tapado ? [] : piezasEnCuadro(conComplemento(ropaDe(casa, mundo), mundo), animacion, cuadro, modeloDibujado(mundo), deJuego);
                  const pintar = ({ tipo, pieza, caja }: (typeof piezas)[number]) => <PiezaAccesorio key={tipo} tipo={tipo} pieza={pieza} caja={caja} />;
                  return <>{piezas.filter((pieza) => pieza.detras).map(pintar)}<b className="casa-gatito-cuerpo" style={dibujo} />{piezas.filter((pieza) => !pieza.detras).map(pintar)}</>;
                })()}
              </span>
              {/* Quien queda fuera de la vista no pinta bocadillo (sale el aviso del borde); junto al borde derecho, hacia el otro lado. */}
              {pide && !respuesta && !jugando && !dormido && conMenu?.mundo !== mundo && !fueraDeVista(andante.x) &&
                <span className={`casa-bocadillo${conBocadillo.has(mundo) ? "" : " is-pequeno"}${andante.x + FIN_BOCADILLO * escala > vistaX + anchoVisible ? " is-izquierda" : ""}`} aria-hidden="true">{pide === "comer" && favoritaDescubierta(casa, mundo)
                  ? <i className={`casa-comida is-${favoritaDescubierta(casa, mundo)}`} /> : <i className={`casa-objeto is-${OBJETO_DE[pide]}`} />}</span>}
              {respuesta?.favorita && <span className="casa-nam texto-noa" aria-hidden="true"><Texto clave="casa.comida.nam.rotulo" /></span>}
              {respuesta?.corazon && <span className="casa-corazon" aria-hidden="true" />}
            </div>;
          })}
          <div className="casa-luz-noche" aria-hidden="true" />
          {noche && !enJardin && <button type="button" className={`casa-lampara${lamparaApagada ? " is-apagada" : ""}`} aria-pressed={!lamparaApagada}
            aria-label={t("casa.dormir.lampara.oculto")} style={{ left: LAMPARA.x, top: LAMPARA.y, width: LAMPARA.ancho, height: LAMPARA.alto }}
            onClick={(event) => { if (event.detail === 0) cambiarLampara(); }} />}
          {hayCaja && <CajaRegalo onAbrir={abrirCaja} />}
          {confeti && !enJardin && <ConfetiRegalo key={confeti.id} />}
          {jugada && <div ref={pelotaCapaRef} className={`casa-pelota${jugada.fase === "empuja" ? " is-se-va" : ""}`} aria-hidden="true">
            <i className="casa-pelota-sombra" /><b className="casa-pelota-bola"><i className="casa-objeto is-pelota" /></b>
          </div>}
          {arrastre?.herramienta === "pluma" && <CapaPluma capaRef={capaPlumaRef} ancho={ESCENA_CASA.ancho} alto={ESCENA_CASA.alto} />}
          {arrastre && arrastre.herramienta !== "pluma" && <i className={`${arrastre.comidaAmigo ? `casa-comida-amigo is-${arrastre.comidaAmigo}` : arrastre.comidaConejo && arrastre.comidaConejo !== "zanahoria" ? `casa-comida-conejo ${COMIDA_ICONO[arrastre.comidaConejo]}` : arrastre.comida ? `casa-comida is-${arrastre.comida}` : `casa-objeto is-${arrastre.herramienta}`} casa-arrastrado`} style={{ left: porcentajeX(arrastre.x), top: porcentajeY(arrastre.y) }} />}
        </div>
        {paso && reduceMotion && <span key={String(bajoTierra)} className="casa-fundido" aria-hidden="true" />}
        {conMenu && !bajoTierra && <MenuGatito nombre={nombreDe(conMenu.mundo)} x={(conMenu.andante.x - vistaX) * medidas.escala} y={conMenu.andante.y * medidas.escala}
          alto={PIES_GATITO * conMenu.escala * medidas.escala} anchoVisor={medidas.anchoVisor} onAcariciar={() => acariciar(conMenu.indice)} />}
        {quedaIzquierda && <span className="casa-borde is-izquierda" aria-hidden="true"><button type="button" tabIndex={-1} className="casa-flecha" onClick={() => deslizar(-1)} /></span>}
        {quedaDerecha && <span className="casa-borde is-derecha" aria-hidden="true"><button type="button" tabIndex={-1} className="casa-flecha" onClick={() => deslizar(1)} /></span>}
        {llamando && !mostrarTablero && !bajoTierra && visita && (enJardin ? VISITANTE_ASOMA.x > vistaX + anchoVisible - 40 : !cabeElToc) &&
          <button type="button" key={`visita-${visita.llamadas}`} className={`casa-aviso casa-aviso-visita is-${enJardin || xToc > vistaX + anchoVisible / 2 ? "derecha" : "izquierda"}`}
            aria-label={t("casa.visitante.llama.oculto", { nombre: nombreDeAmigo(visita.animal) })}
            onClick={() => setVista(centrarEn(enJardin ? VISITANTE_ASOMA.x : xToc, anchoVisible))}><DibujoAmigo animal={visita.animal} size={64} /></button>}
        {pistaX !== null && (pistaLado
          ? <button type="button" className={`casa-aviso casa-aviso-visita is-${pistaLado}`} aria-label={t("casa.hamsters.pista.oculto")} onClick={() => setVista(centrarEn(pistaX, anchoVisible, vistaMin))}><CaraHamster /></button>
          : <span className="casa-pista" role="img" aria-label={t("casa.hamsters.pista.oculto")} style={{ left: (pistaX - vistaX) * medidas.escala, top: (ESCONDITES[pistaHamster!].y - 110) * medidas.escala }}>⬇</span>)}
        {/* «¡CUCU!» va a tamaño de pantalla, sobre el mueble (o en el borde, si no se ve). */}
        {cucu && !enJardin && <p key={cucu.id} className="casa-cucu texto-noa" role="status"
          style={{ left: Math.max(90, Math.min(medidas.anchoVisor - 90, (HUECO_ESCONDITE.x - vistaX) * medidas.escala)), top: (PECERA.top + PECERA.puertas.arriba - 70) * medidas.escala }}><Texto clave="casa.escondite.cucu.rotulo" /></p>}
        {avisoHamster && <p className="casa-hamsters-rotulo" role="status"><Texto clave={`casa.hamsters.${avisoHamster.aviso}.rotulo`} /></p>}
        {!bajoTierra && fuera.map((aviso) => <span key={aviso.mundo} className={`casa-aviso is-${aviso.lado}`} aria-hidden="true"><i className={`casa-objeto is-${aviso.objeto}`} /></span>)}
        {flash > 0 && <span key={flash} className="casa-flash" aria-hidden="true"><i className="casa-foto-vuela" /></span>}
      </div>
      {fase === "casa" && bano === null && decorando && <div className="casa-bandeja is-decorar" aria-label={t("casa.decorar.bandeja.oculto")} role="toolbar">
        <BotonControl className="casa-bandeja-modo" pictograma="vuelve" etiqueta="casa.decorar.cuidar.oculto" onClick={cambiarDecorar} />
        {elegido && VERSIONES.map((version) => {
          // Por ganar: su silueta con un lazo; al tocarla solo se menea.
          const falta = regalos ? !tieneVersion(regalos, elegido, version) : false;
          const seMenea = meneo?.mueble === elegido && meneo.version === version;
          return <button key={seMenea ? `${version}-${meneo.id}` : version} type="button" className={`casa-bandeja-objeto casa-version${decoracion[elegido] === version ? " is-puesta" : ""}${falta ? " is-por-ganar" : ""}${seMenea ? " is-meneo" : ""}`}
            aria-label={t(falta ? "casa.decorar.porGanar.oculto" : "casa.decorar.version.oculto", { mueble: tClave(`casa.decorar.mueble.${elegido}.oculto`), numero: version + 1 })} aria-pressed={decoracion[elegido] === version}
            onClick={(event) => { if (falta) ponerMeneo({ mueble: elegido, version }, MENEO_MS); else ponerVersion(elegido, version, event.timeStamp); }}>
            <Muestra mueble={elegido} version={version} falta={falta} />
          </button>;
        })}
      </div>}
      {fase === "casa" && bano === null && !decorando && acostando && <div className="casa-bandeja" aria-label={t("casa.dormir.bandeja.oculto")} role="toolbar">
        <span className="casa-bandeja-modos">
          <BotonControl className="casa-bandeja-modo" pictograma="vuelve" etiqueta="casa.dormir.salir.oculto" onClick={terminarDeDormir} />
          <BotonControl className="casa-bandeja-modo" pictograma="marco" etiqueta="casa.foto.boton.oculto" onClick={hacerFoto} />
        </span>
        <button type="button" className={`casa-bandeja-objeto${arrastre?.herramienta === "mantita" ? " is-cogido" : ""}`} aria-label={t("casa.dormir.mantita.oculto")}
          onPointerDown={(event) => cogerObjeto("mantita")(event)} onClick={(event) => {
            if (event.detail !== 0) return;
            const indice = gatitos.findIndex((mundo) => !arropados.includes(mundo));
            if (indice >= 0) taparGatito(indice);
          }}>
          <i className="casa-objeto is-mantita" />
        </button>
        {/* La lámpara también en la bandeja: en apaisado la bandeja tapa la de la habitación. */}
        <button type="button" className="casa-bandeja-objeto" aria-label={t("casa.dormir.lampara.oculto")} aria-pressed={!lamparaApagada} onClick={cambiarLampara}>
          <i className={`casa-objeto is-lampara${lamparaApagada ? " is-apagada" : ""}`} />
        </button>
      </div>}
      {fase === "casa" && bano === null && !decorando && !acostando && mirandoJaula && <div className="casa-bandeja" aria-label={t("casa.hamsters.bandeja.oculto")} role="toolbar">
        <span className="casa-bandeja-modos">
          <BotonControl className="casa-bandeja-modo" pictograma="vuelve" etiqueta="casa.hamsters.volver.oculto" onClick={() => setVista(centrarEn(SITIOS_CASA[1], anchoVisible, vistaMin))} />
          <BotonControl className="casa-bandeja-modo" pictograma="flor" etiqueta="casa.decorar.boton.oculto" onClick={cambiarDecorar} />
          <BotonControl className="casa-bandeja-modo" pictograma="marco" etiqueta="casa.foto.boton.oculto" onClick={hacerFoto} />
        </span>
        <button type="button" className="casa-bandeja-objeto casa-bandeja-hamster" aria-label={t("casa.hamsters.comida.oculto")} onClick={() => jaulaRef.current?.rellenar("comida")}>
          <i className="casa-boton-jaula is-comida" style={{ backgroundImage: cssAssetUrl(ARTE_JAULA.bandeja) }} />
        </button>
        <button type="button" className="casa-bandeja-objeto casa-bandeja-hamster" aria-label={t("casa.hamsters.agua.oculto")} onClick={() => jaulaRef.current?.rellenar("agua")}>
          <i className="casa-boton-jaula is-agua" style={{ backgroundImage: cssAssetUrl(ARTE_JAULA.bandeja) }} />
        </button>
      </div>}
      {fase === "casa" && bano === null && !decorando && !acostando && mirandoMadriguera && <div className="casa-bandeja" aria-label={t("casa.madriguera.bandeja.oculto")} role="toolbar">
        <span className="casa-bandeja-modos is-madriguera">
          {bajoTierra
            ? <BotonControl className="casa-bandeja-modo" pictograma="vuelve" etiqueta="casa.madriguera.subir.oculto" onClick={() => mirarMadriguera(false)} />
            : <>
              <BotonControl className="casa-bandeja-modo" pictograma="vuelve" etiqueta="casa.madriguera.volver.oculto" onClick={() => setVista(0)} />
              <BotonControl className="casa-bandeja-modo" pictograma="marco" etiqueta="casa.foto.boton.oculto" onClick={hacerFoto} />
              {horaDeDormir && <BotonControl className="casa-bandeja-modo casa-dormir" pictograma="estrella" etiqueta="casa.dormir.empezar.oculto" onClick={() => empezarADormir()} />}
            </>}
          {bajoTierra && <BotonControl className="casa-bandeja-modo" pictograma="flor" etiqueta={decorandoCuevas ? "casa.madriguera.decorar.salir.oculto" : "casa.madriguera.decorar.boton.oculto"} onClick={() => setDecorandoCuevas((antes) => !antes)} />}
        </span>
        {/* Decorar las cuevas: las tres partes y las cinco versiones de la elegida (las que falta ganar, en silueta). */}
        {bajoTierra && decorandoCuevas && <>
          <span className="casa-partes-cueva" role="group" aria-label={t("casa.madriguera.decorar.bandeja.oculto")}>
            {PARTES_CUEVA.map((parte) => <button key={parte} type="button" className={`casa-bandeja-objeto casa-version${parteCueva === parte ? " is-puesta" : ""}`} aria-pressed={parteCueva === parte}
              aria-label={tClave(`casa.madriguera.decorar.parte.${parte}.oculto`)} onClick={() => setParteCueva(parte)}><MuestraCueva parte={parte} version={decoracionCuevasDe(casa.madriguera)[parte]} lado={52} /></button>)}
          </span>
          {VERSIONES_CUEVA.map((version) => {
            const falta = regalos ? !tieneVersion(regalos, PREMIO_DE_PARTE[parteCueva], version) : false;
            const nombre = tClave(`casa.madriguera.decorar.parte.${parteCueva}.oculto`);
            return <button key={`${parteCueva}-${version}`} type="button" className={`casa-bandeja-objeto casa-version${decoracionCuevasDe(casa.madriguera)[parteCueva] === version ? " is-puesta" : ""}${falta ? " is-por-ganar" : ""}`}
              aria-pressed={decoracionCuevasDe(casa.madriguera)[parteCueva] === version} aria-label={t(falta ? "casa.madriguera.decorar.porGanar.oculto" : "casa.madriguera.decorar.version.oculto", { parte: nombre, numero: version + 1 })}
              onClick={() => {
                if (falta) return;
                if (decoracionCuevasDe(casa.madriguera)[parteCueva] === version) return;
                guardarMadriguera(cambiarDecoracion(casaRef.current.madriguera, parteCueva, version));
                sonidoRef.current?.golpeBano("campanita");
                conejosRef.current?.estrenar(parteCueva);
              }}><MuestraCueva parte={parteCueva} version={version} lado={56} /></button>;
          })}
        </>}
        {/* La comida de los conejos, solo arriba y de día: de noche duermen. Al tocarla se abre el abanico de las cuatro. */}
        {!bajoTierra && !nocheReloj && <span className="casa-cuenco-sitio">
          {abanicoConejos && <span className="casa-abanico is-plato" role="group" aria-label={t("casa.madriguera.comida.abanico.oculto")}>
            {COMIDAS_CONEJO.map((comida, orden) => <button key={comida} type="button" className={`casa-abanico-comida${arrastre?.comidaConejo === comida ? " is-cogido" : ""}`}
              style={{ "--orden": orden } as CSSProperties} aria-label={tClave(`casa.madriguera.comida.${comida}.oculto`)}
              onPointerDown={(event) => { setAbanicoConejos(false); cogerObjeto("zanahoria", undefined, undefined, comida)(event); }}
              onClick={(event) => { if (event.detail === 0) { setAbanicoConejos(false); conejosRef.current?.comidaAlCercano(camara.x + anchoVisible / 2, comida); } }}>
              <i className={`casa-comida-conejo ${COMIDA_ICONO[comida]}`} />
            </button>)}
          </span>}
          <button type="button" className={`casa-bandeja-objeto${abanicoConejos ? " is-abierto" : ""}`} aria-expanded={abanicoConejos} aria-label={t("casa.madriguera.comida.boton.oculto")}
            onClick={() => setAbanicoConejos((abierto) => !abierto)}><i className="casa-objeto is-zanahoria" /></button>
        </span>}
      </div>}
      {bandejaDeCuidar && <div className={`casa-bandeja${brilla ? " is-brilla" : ""}`} aria-label={t("casa.bandeja.oculto")} role="toolbar">
        {!mostrarTablero && <span className="casa-bandeja-modos">
          {modos.map((modo) => <button key={modo.id} type="button" className={`boton-control casa-bandeja-modo${modo.id === "dormir" ? " casa-dormir" : ""}`} aria-label={t(modo.etiqueta)} onClick={modo.usar}>{modo.dibujo}</button>)}
          <BotonControl className="casa-bandeja-modo" pictograma="gato" etiqueta="casa.enCasa.boton.oculto" onClick={elegirQuien} />
        </span>}
        {HERRAMIENTAS.filter((herramienta) => !enJardin || (herramienta !== "escoba" && !(herramienta === "pelota" && visita?.fase === "dentro"))).map((herramienta) => herramienta === "cuenco"
          // El cuenco: al tocarlo se abre encima el abanico de las cuatro comidas, y se arrastra la elegida.
          ? <span key={herramienta} className="casa-cuenco-sitio">
            {abanico && <span className="casa-abanico" role="group" aria-label={t("casa.comida.abanico.oculto")}>
              {COMIDAS.map((comida, orden) => <button key={comida} type="button" className={`casa-abanico-comida${arrastre?.comida === comida ? " is-cogido" : ""}`}
                style={{ "--orden": orden } as CSSProperties} aria-label={tClave(`casa.comida.${comida}.oculto`)}
                onPointerDown={cogerObjeto("cuenco", comida)} onClick={(event) => { if (event.detail === 0) usarConTeclado("cuenco", comida); }}>
                <i className={`casa-comida is-${comida}`} />
              </button>)}
            </span>}
            <button type="button" className={`casa-bandeja-objeto${abanico ? " is-abierto" : ""}`} aria-expanded={abanico}
              aria-label={tClave("casa.objeto.cuenco.oculto")} onClick={() => setAbanico((abierto) => !abierto)}>
              <i className="casa-objeto is-cuenco" />
            </button>
          </span>
          : <button key={herramienta} type="button" className={`casa-bandeja-objeto${arrastre?.herramienta === herramienta ? " is-cogido" : ""}`}
            aria-label={tClave(`casa.objeto.${herramienta}.oculto`)} onPointerDown={cogerObjeto(herramienta)} onClick={(event) => { if (event.detail === 0) usarConTeclado(herramienta); }}>
            <i className={`casa-objeto is-${herramienta}`} />
          </button>)}
        {/* La caña de pluma: se arrastra y los gatitos con ganas de jugar la persiguen. */}
        <button type="button" className={`casa-bandeja-objeto${arrastre?.herramienta === "pluma" ? " is-cogido" : ""}`}
          aria-label={tClave("casa.objeto.pluma.oculto")} onPointerDown={cogerObjeto("pluma")} onClick={(event) => { if (event.detail === 0) plumaConTeclado(); }}>
          <IconoCanaPluma />
        </button>
        {/* Con un visitante en el jardín, el plato (en lugar de la pelota, para que quepa): al tocarlo salen sus tres comidas para arrastrar una. */}
        {enJardin && visita?.fase === "dentro" && <span className="casa-cuenco-sitio">
          {abanicoAmigos && <span className="casa-abanico is-plato" role="group" aria-label={t("casa.visitante.plato.abanico.oculto")}>
            {COMIDAS_AMIGOS.map((comida, orden) => <button key={comida} type="button" className={`casa-abanico-comida${arrastre?.comidaAmigo === comida ? " is-cogido" : ""}`}
              style={{ "--orden": orden } as CSSProperties} aria-label={tClave(`casa.visitante.comida.${comida}.oculto`)} data-comida={comida}
              onPointerDown={cogerObjeto("plato", undefined, comida)} onClick={platoConTeclado}>
              <i className={`casa-comida-amigo is-${comida}`} />
            </button>)}
          </span>}
          <button type="button" className={`casa-bandeja-objeto casa-plato${abanicoAmigos ? " is-abierto" : ""}`} aria-expanded={abanicoAmigos}
            aria-label={tClave("casa.visitante.plato.oculto")} onClick={() => setAbanicoAmigos((abierto) => !abierto)}>
            <i className="casa-comida-amigo is-apple" />
          </button>
        </span>}
        {/* En el jardín, la regadera para los maceteros. */}
        {enJardin && <button type="button" className={`casa-bandeja-objeto${arrastre?.herramienta === "regadera" ? " is-cogido" : ""}`}
          aria-label={tClave("casa.objeto.regadera.oculto")} onPointerDown={cogerObjeto("regadera")} onClick={regarConTeclado}>
          <i className="casa-objeto is-regadera" />
        </button>}
      </div>}
    </div>
    </div>
    {vestidor !== null && <VestidorGatito nombre={nombreDe(vestidor)} mundo={vestidor} reduceMotion={reduceMotion} ropa={ropaDe(casa, vestidor)}
      variante={variantes.find((v) => v.mundo === vestidor) ?? { sucio: false, mejorAmigo: false }}
      onToque={() => sonidoRef.current?.golpeBano("campanita")} onListo={salirDelVestidor} />}
    {bano !== null && <BanoGatito nombre={nombreDe(bano)} hoja={hojaBano} reduceMotion={reduceMotion} onSalir={() => { sonidoRef.current?.bucleBano(null); setBano(null); }} onTerminar={terminarBano} onSonido={sonarBano} />}
    {buenasNoches === "ventana" && <Ventana id="casa-buenas-noches" titulo="casa.dormir.fin.titulo.rotulo" onClose={() => setBuenasNoches("vista")}
      botones={<Boton tipo="seguir" clave="casa.dormir.fin.sigue.rotulo" data-gamepad-default onClick={() => setBuenasNoches("vista")} />}>
      <p className="juntos">{t("casa.dormir.fin.frase.juntos")}</p>
    </Ventana>}
    {eligiendo && <Ventana id="casa-en-casa" titulo="casa.enCasa.titulo.rotulo" className="casa-eligiendo" onClose={cerrarEleccion}
      botones={<Boton tipo="seguir" clave="casa.enCasa.sigue.rotulo" data-gamepad-default onClick={cerrarEleccion} />}>
      <p key={llena} className={`casa-huellas-en-casa${llena ? " is-llena" : ""}`} style={{ "--objetos": cssAssetUrl("./assets/sprites/casa-objetos-v1.webp") } as CSSProperties} role="img" aria-label={t("casa.enCasa.cuantos.oculto", { cuantos: enCasaDe(casa).length, maximo: MAX_EN_CASA })}>
        {Array.from({ length: MAX_EN_CASA }, (_, indice) => <i key={indice} className={`casa-objeto is-huella${indice < enCasaDe(casa).length ? "" : " is-vacia"}`} />)}
      </p>
      <div className="casa-fichas" style={{ "--comidas": cssAssetUrl(HOJA_COMIDAS) } as CSSProperties}>
        {eligiendo.orden.map((mundo) => {
          const dentro = enCasaDe(casa).includes(mundo);
          return <button key={mundo} type="button" className={`casa-ficha${dentro ? "" : " is-de-paseo"}`} aria-pressed={dentro}
            aria-label={t(dentro ? "casa.enCasa.ficha.dentro.oculto" : "casa.enCasa.ficha.paseo.oculto", { nombre: nombreDe(mundo) })} onClick={() => cambiarDeSitio(mundo)}>
            <span className="casa-ficha-dibujo" style={{ backgroundImage: hojaDe(mundo) ? `url("${hojaDe(mundo)}")` : undefined, backgroundSize: `${COLUMNAS_GATO * 100}% ${FILAS_GATO * 100}%`, backgroundPosition: `0 ${(ANIMACIONES_GATO.sentado.fila / (FILAS_GATO - 1)) * 100}%` }} />
            {favoritaDescubierta(casa, mundo) && <i className={`casa-comida casa-ficha-comida is-${favoritaDescubierta(casa, mundo)}`} role="img"
              aria-label={t("casa.comida.favorita.oculto", { comida: tClave(`casa.comida.${favoritaDescubierta(casa, mundo)}.oculto`) })} />}
            {!dentro && <i className="casa-mochila" aria-hidden="true" />}
            <span className="texto-noa pequeno">{nombreDe(mundo)}</span>
          </button>;
        })}
      </div>
      <p className="juntos">{t("casa.enCasa.frase.juntos", { maximo: MAX_EN_CASA })}</p>
    </Ventana>}
    {premio && <TarjetaRegalo nombre={tClave(`casa.decorar.mueble.${premio.mueble}.oculto`)} que={`casa.regalo.que.${premio.mueble}.rotulo`} onClose={ponerPremio}>
      {esDeLaCueva(premio.mueble)
        ? <MuestraCueva parte={PARTE_DE_PREMIO[premio.mueble]} version={premio.version} lado={96} />
        : esDelNido(premio.mueble)
        ? <IconoNido lado={96} parte={premio.mueble === "nidoLecho" ? "lecho" : "adorno"} nido={{ ...nidoDe(casa.bosque), [premio.mueble === "nidoLecho" ? "lecho" : "adorno"]: premio.version as Nido["lecho"] }} />
        : <Muestra mueble={premio.mueble} version={premio.version} entero />}
    </TarjetaRegalo>}
    {fase === "hola" && <Ventana id="casa-llegada" titulo="casa.llegada.titulo.rotulo" celebracion onClose={seguir}
      botones={<Boton tipo="seguir" clave="casa.llegada.sigue.rotulo" data-gamepad-default onClick={seguir} />}>
      <ConfetiVentana />
      <div className={`ventana-dibujo casa-llegada-dibujo${llegan.length > MAX_EN_CASA ? " is-muchos" : ""}`}>{llegan.map((mundo) => <img key={mundo} src={worldCatalog.find((world) => world.id === mundo)?.catAsset} alt="" />)}</div>
      <p className="juntos">{llegan.length === 1 ? t("casa.llegada.uno.juntos", { nombre: nombreDe(llegan[0]) })
        : llegan.length > MAX_EN_CASA ? t("casa.llegada.muchos.juntos", { cuantos: llegan.length })
          : t("casa.llegada.varios.juntos", { nombres: nombresJuntos(llegan) })}</p>
    </Ventana>}
  </section>;
}

/** Los muebles que se dibujan de su lámina, encima de la habitación vacía. */
const MUEBLES_DE_LAMINA = (Object.keys(MUEBLES_CASA) as MuebleId[]).filter((mueble) => MUEBLES_CASA[mueble].dibujo !== null);
/** Lo que brilla al decorar; los tubos van primero, por debajo de las partes que quedan dentro de su caja. */
const ZONAS_DE_DECORAR = (Object.keys(MUEBLES_CASA) as MuebleId[])
  .sort((a, b) => Number(b === "tubos") - Number(a === "tubos"))
  .flatMap((mueble) => cajasDe(mueble).map((caja, trozo) => ({ mueble, caja, trozo })));
const LADO_MUESTRA = 48;
/** El trozo de la capa del adorno donde está el escondite (px del dibujo de la pecera), llevado a la muestra. */
const TROZO_ESCONDITE = { x: PECERA.castillo.x - 45, y: 99, lado: 92 };
const ESCONDITE_EN_MUESTRA: CSSProperties = {
  backgroundSize: `${PECERA.ancho * LADO_MUESTRA / TROZO_ESCONDITE.lado}px ${PECERA.alto * LADO_MUESTRA / TROZO_ESCONDITE.lado}px`,
  backgroundPosition: `${-TROZO_ESCONDITE.x * LADO_MUESTRA / TROZO_ESCONDITE.lado}px ${-TROZO_ESCONDITE.y * LADO_MUESTRA / TROZO_ESCONDITE.lado}px`,
};

/** Fondo de la celda de la versión `version` en la lámina del mueble (cinco celdas en fila). */
function celdaDeMueble(mueble: MuebleId, version: Version): CSSProperties {
  const dibujo = MUEBLES_CASA[mueble].dibujo!;
  return { backgroundImage: `url("${dibujo.imagen}")`, backgroundSize: `${VERSIONES.length * 100}% 100%`, backgroundPosition: `${(version / (VERSIONES.length - 1)) * 100}% 0` };
}

/** Las tres partes que se decoran en la madriguera y el regalo de cada una. */
const PARTE_DE_PREMIO = { cuevaCama: "cama", cuevaEstante: "estante", cuevaJuguete: "juguete" } as const;
const PREMIO_DE_PARTE = { cama: "cuevaCama", estante: "cuevaEstante", juguete: "cuevaJuguete" } as const;
/** Una versión de la cama, el estante o el juguete de las cuevas, en un cuadrado de `lado` px. */
function MuestraCueva({ parte, version, lado }: { parte: ParteCueva; version: number; lado: number }) {
  const celda = CELDA_PARTE[parte];
  const alto = (lado * celda.alto) / celda.ancho;
  return <span className="casa-muestra-cueva" aria-hidden="true" style={{ width: lado, height: alto, backgroundImage: cssAssetUrl(celda.hoja), backgroundSize: `${lado * 5}px ${alto}px`, backgroundPositionX: `${-lado * version}px` }} />;
}

/** Muestra de un dibujo de la pecera o la jaula en el color de una versión: una puerta del mueble o la jaula entera. */
function MuestraDeColor({ parte, version, entero = false }: { parte: "mueblePecera" | "baseJaula"; version: Version; entero?: boolean }) {
  const madera = parte === "mueblePecera";
  const url = useDibujoDeColor(madera ? PECERA.fondo : ARTE_JAULA.jaula, parte, version);
  // En la bandeja basta una puerta; en la tarjeta del regalo (`entero`), el mueble completo.
  const trozo = madera ? { x: 0, y: MADERA_DESDE, ancho: entero ? PECERA.ancho : PECERA.ancho / 2, alto: PECERA.alto - MADERA_DESDE } : null;
  if (!trozo) return <i className="casa-muestra" style={{ backgroundImage: `url("${url}")`, backgroundSize: "contain", backgroundPosition: "center" }} />;
  const escala = LADO_MUESTRA / trozo.ancho;
  return <i className="casa-muestra" style={{ width: LADO_MUESTRA, height: trozo.alto * escala, backgroundImage: `url("${url}")`, backgroundSize: `${PECERA.ancho * escala}px ${PECERA.alto * escala}px`, backgroundPosition: `${-trozo.x * escala}px ${-trozo.y * escala}px` }} />;
}

/** Muestra de una versión en la bandeja: el mueble en esa versión, las rayas de la pared o los colores. */
function Muestra({ mueble, version, entero, falta }: { mueble: MuebleId; version: Version; entero?: boolean; falta?: boolean }) {
  // Por ganar, la silueta tiene que decir qué es: el tubo con su codo, la brocha de la pared o el mueble entero, y no un
  // cuadro de color igual para todo.
  if (falta && (mueble === "tubos" || mueble === "pared")) return <i className={`casa-muestra is-${mueble === "tubos" ? "tubo" : "brocha"}`} />;
  if (mueble === "mueblePecera" || mueble === "baseJaula") return <MuestraDeColor parte={mueble} version={version} entero={entero || falta} />;
  if (mueble === "tubos") {
    const { rojo, azul, amarillo } = JUEGOS_TUBOS[version];
    return <i className="casa-muestra is-pared" style={{ background: `linear-gradient(${rojo} 0 33.4%, ${azul} 0 66.7%, ${amarillo} 0)` }} />;
  }
  // Del adorno, su escondite; de la casita, entera.
  if (mueble === "adornoPecera") return <i className="casa-muestra" style={{ backgroundImage: cssAssetUrl(PECERA.adornos[version]), ...ESCONDITE_EN_MUESTRA }} />;
  if (mueble === "casita") {
    const { hoja, celdas, colocado } = casitaDe(version);
    return <i className="casa-muestra" style={{ backgroundImage: cssAssetUrl(hoja), backgroundSize: `${celdas * LADO_MUESTRA}px ${LADO_MUESTRA}px`, backgroundPosition: `${-colocado.celda * LADO_MUESTRA}px 0` }} />;
  }
  const dibujo = MUEBLES_CASA[mueble].dibujo;
  if (!dibujo) {
    const [claro, oscuro] = TONOS_PARED[version];
    return <i className="casa-muestra is-pared" style={{ background: `repeating-linear-gradient(90deg, ${claro} 0 8px, ${oscuro} 8px 16px)` }} />;
  }
  const escala = LADO_MUESTRA / Math.max(dibujo.ancho, dibujo.alto);
  return <i className="casa-muestra" style={{ width: dibujo.ancho * escala, height: dibujo.alto * escala, ...celdaDeMueble(mueble, version) }} />;
}

/** La lámpara de pie, para tocarla de noche (en px de la escena, alrededor de su luz y su pie). */
const LAMPARA = { x: HABITACION.lampara.x - 50, y: HABITACION.lampara.y - 50, ancho: 100, alto: 250 };
const enLaLampara = (punto: { x: number; y: number }) =>
  punto.x >= LAMPARA.x && punto.x <= LAMPARA.x + LAMPARA.ancho && punto.y >= LAMPARA.y && punto.y <= LAMPARA.y + LAMPARA.alto;
