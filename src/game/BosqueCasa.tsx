import "../textos/zonas/casa";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { estadoDe, type CasaProgress } from "./casa";
import {
  acariciarBosque, ANIMALES, animalesDe, ARDILLA_ESCAPA_MS, bocadilloBosque, cambiarNido, cestaDe, COMIDAS_BOSQUE, darDeComerBosque, DEL_CLARO, delaVista, salidaAbierta, vistaDe, DESPIERTO_MS,
  devolver, ESCENA_BOSQUE, esMejorAmigoBosque, estaListo, guaridaDe, jugarBosque, listosDe, llegadasBosque, MAX_CESTA, meterAnimales, nidoDe, nuevoAndarin,
  pasear, pistaDeComida, saltoDelAro, SALTO_ARO_MS, darMiel, rodar, RODAR_MS, presentesEnBosque, RECARGA_MS, recoger, robar, SITIOS_BOSQUE, sitiosALaVista, SUELO_BOSQUE, uluDespierto,
  type Andarin, type BosqueProgress, type ComidaBosque, type IdAnimalBosque, type NecesidadBosque, type Nido, type ParteNido, type Recogidos, type ResultadoBosque, type SitioBosque, type Vista,
} from "./casaBosque.ts";
import { empezarFila, moverDedoDeFila, pasoDeFila, pasosDelArroyo, duraArroyo, quienVaAlArroyo, PASEO_CUENTA_MS, RUTA_VEN, SITIOS_ARROYO, type EnElPrado, type Pasos, type SitioArroyo } from "./casaPrado.ts";
import { ARROYO, MARGARITAS, MARGARITAS_PIE } from "./casaBosque.ts";
import { ARTE_BOSQUE, DEJADO_EN, pintarClaro, pintarCopas, pintarPantalla, type AnimalDibujo, type CosaEnEscena, type LinternaEnEscena, type PoseBosque } from "./casaBosqueArte.ts";
import { IconoAla, IconoAnimalito, IconoAro, IconoCorona, IconoMiel, IconoTronco, IconoComida, IconoLinterna, IconoLupa, IconoNido, IconoPalo, IconoPelota, IconoPluma, RetratoAnimal } from "./casaBosqueDibujos.tsx";
import {
  ANIMALITOS, CORAZONES_TRUCO, RADIO_LUZ, RAMA_BAJA, sabeTruco, seEsconden, sitiosDe, trayectoriaUlu, TRUCO_MS, trucoDe, VUELO_MS, huellasHacia,
  type IdSitio,
} from "./casaBosqueMejoras.ts";
import { useMejorasBosque, VOCES, VOLTERETA_MS } from "./useMejorasBosque.ts";
import { ANCHO_CLARO, ANCHO_COPAS, bichoVivo, estadoDeRana, estanqueNuevo, pasoEstanque, posicionBicho, tocarRana, ZONA_ESTANQUE, type Estanque } from "./casaEstanque.ts";
import { useEstadoRef } from "./useEstadoRef.ts";
import {
  aguilaEnEscena, aguilaNueva, MUNDO_AGUILA, pasoAguila, pasoTortugas, plumaEnEscena, tocarAguila, tocarTortuga, tortugasEnEscena, tortugasNuevas,
  type IdTortuga,
} from "./casaFauna.ts";
import { mundoCompleto } from "./casaRescate.ts";
import { limitesDe, nuevaBola, nuevoJuego, pasoJuego, quienJuega, type Juego } from "./casaPelota.ts";
import type { Andante } from "./casaDeambular.ts";
import { crearMusicaBosque, type MusicaBosque } from "./casaBosqueMusica.ts";
import type { SonidoBosque } from "./casaSonido.ts";
import type { Clima } from "./casaClima.ts";
import { CORAZONES_MEJOR_AMIGO } from "./casaProgreso.ts";
import { VERSIONES } from "./casaDecoracion.ts";
import type { FotoCasa } from "./casaFoto.ts";
import { tieneVersion, type RegalosProgress } from "./regalos.ts";
import { MenuGatito } from "./MenuGatito";
import { cssAssetUrl } from "./assets";
import { Ventana } from "./Ventana";
import { Boton, BotonControl, Pictograma, Texto } from "../textos/Texto";
import { t, tClave } from "../textos/index.ts";
import { useTemporizadores } from "./useTemporizadores";
import "./casaBosque.css";

const PASO_MS = 80;
const VELOCIDAD_PALO = 260;
const CORO_MS = 3000;
const PAJARITO_FUERA_MS = 6000;
const AVELLANA_LLEGA_MS = 7000;
const VELOCIDAD_AVELLANA = 90;
const UMBRAL_DESLIZAR = 6;
/** Cuánto se ven las respuestas («¡ÑAM!», corazón). */
const RESPUESTA_MS = 1600;

/** Los dibujos de la casa que usan los bocadillos y el menú: la mano, el corazón y los objetos. */
const ICONOS = {
  "--caricia": cssAssetUrl("./assets/sprites/casa-caricia-v1.webp"),
  "--corazon": cssAssetUrl("./assets/sprites/ui-heart-v1.webp"),
  "--objetos": cssAssetUrl("./assets/sprites/casa-objetos-v1.webp"),
  "--hiedra": cssAssetUrl(ARTE_BOSQUE.hiedra),
} as CSSProperties;

/** Cuánto mastica antes de ponerse contento. */
const MASTICA_MS = 2200;

/** El instante del reloj de animación y un número al azar, para los manejadores. */
const instante = () => performance.now();
const azar = () => Math.random();

/** Lo recogido en esta sesión del navegador: no se guarda, pero sobrevive a salir y volver a entrar. */
let recogidosDeLaSesion: Recogidos = {};
function apuntarRecogido(id: string, reloj: number): Recogidos {
  recogidosDeLaSesion = { ...recogidosDeLaSesion, [id]: reloj };
  return recogidosDeLaSesion;
}

/** Un botón invisible sobre algo de la escena: con el dedo y con el teclado. */
const Zona = ({ etiqueta, x, y, ancho, alto, onUsar, onDedo, clase = "" }: { etiqueta: string; x: number; y: number; ancho: number; alto: number; onUsar: () => void; onDedo?: (event: ReactPointerEvent<HTMLButtonElement>) => void; clase?: string }) =>
  <button type="button" className={`bosque-zona ${clase}`} aria-label={etiqueta} style={{ left: x - ancho / 2, top: y - alto / 2, width: ancho, height: alto }} onPointerDown={onDedo} onClick={onUsar} />;

/** Lo que tarda en irse el tarrito de miel cuando un oso dice «ahora no». */
const ADIOS_TARRITO_MS = 2500;
type Reaccion = { pose: PoseBosque; hasta: number; nam?: boolean; corazon?: boolean; ahoraNo?: boolean; comida?: ComidaBosque | "miel"; abrazo?: boolean };
type Palo = { de: { x: number; y: number }; a: { x: number; y: number }; id: IdAnimalBosque; fase: "va" | "vuelve" };
type Hojas = { id: IdAnimalBosque; fase: "va" | "salta" };
type Aro = { id: IdAnimalBosque; x: number; y: number; de: { x: number; y: number }; a: { x: number; y: number }; fase: "va" | "salta"; desde: number };
type Tronco = { x: number; de: number; a: number; rueda: number; id: IdAnimalBosque | null; fase: "quieto" | "va" | "rueda"; desde: number };
type Ardilla = { x: number; fase: "viene" | "lleva"; lleva: ComidaBosque | null };
type Arrastre = { tipo: ComidaBosque | "palo" | "pluma" | "linterna" | "pelota" | "aro" | "corona" | "miel"; x: number; y: number };
/** La linterna va un poco por encima del dedo, para que no la tape. */
const SOBRE_EL_DEDO = 55;
/** Lo que ha de moverse el dedo desde un ciervo para que la fila lo siga. */
const UMBRAL_TIRAR = 24;

export type PropsBosque = {
  casa: CasaProgress;
  onCambiar: (bosque: BosqueProgress) => void;
  levelStats: Record<string, { completed?: boolean } | undefined>;
  /** De noche o a la hora de dormir. */
  noche: boolean;
  /** Se ha pulsado la estrella: todos a dormir. */
  acostando: boolean;
  /** Se enseña la estrella (desde las 19 h). */
  puedeDormir: boolean;
  clima: Clima;
  reduceMotion: boolean;
  muted: boolean;
  musicVolume: number;
  sonar: (sonido: SonidoBosque | "campanita" | "clic") => void;
  medidas: { escala: number; anchoVisor: number; retrato: boolean };
  estiloMarco: CSSProperties;
  /** Animal al que ir al entrar (desde el aviso del portillo). */
  irA?: IdAnimalBosque | null;
  vistaInicial?: Vista;
  hora: () => Date;
  regalos?: RegalosProgress;
  onDormir: () => void;
  onSalir: () => void;
  onFoto: (foto: Omit<FotoCasa, "decoracion" | "gatitos" | "apagada">) => void;
  /** Avisos de la casa que salen en el borde (el visitante que llama). */
  avisos?: ReactNode;
};

const nombreDe = (id: IdAnimalBosque) => tClave(`casa.bosque.animal.${id}.rotulo`);

/** Posición visible de los lobitos y zorritos cuando duermen o cantan al coro. */
const camaDe = (id: IdAnimalBosque) => ESCENA_BOSQUE.camas[id as keyof typeof ESCENA_BOSQUE.camas];

/** Las pantallas a las que se sale por los lados del claro, fijas en la vista. */
const SALIDAS = [{ vista: "lobitos", cara: "nube", lado: "izquierda" }, { vista: "zorritos", cara: "chispa", lado: "derecha" }] as const;
/** Las salidas por los huecos del fondo, dentro de la escena (`dx`: para que se vean con la vista centrada). */
const SENDEROS = [{ vista: "ciervos", cara: "castana", hueco: 0, dx: 80 }, { vista: "osos", cara: "mora", hueco: 1, dx: -80 }] as const;
/** De quién es cada pantalla. */
const ESPECIE_DE = { lobitos: "lobo", zorritos: "zorro", ciervos: "ciervo", osos: "oso" } as const;

/**
 * El bosque de la casa (mapa «El bosque de la casa»): el claro, centro del bosque, las pantallas de los lobitos, los
 * zorritos, los ciervos y los osos y, con la flecha del roble, las copas de Ulu. Las reglas son de `casaBosque.ts`; el dibujo, de `casaBosqueArte.ts`.
 */
export function BosqueCasa({ casa, onCambiar, levelStats, noche, acostando, puedeDormir, clima, reduceMotion, muted, musicVolume, sonar, medidas, estiloMarco, irA, vistaInicial = "claro", hora, regalos, onDormir, onSalir, onFoto, avisos }: PropsBosque) {
  const temporizadores = useTemporizadores();
  const [bosque, setBosque] = useState<BosqueProgress>(() => casa.bosque ?? {});
  const bosqueRef = useRef(bosque);
  // Lo que cambie desde fuera (el paso del tiempo) se adopta.
  useEffect(() => { bosqueRef.current = casa.bosque ?? {}; setBosque(bosqueRef.current); }, [casa.bosque]);
  const cambiar = useCallback((nuevo: BosqueProgress) => {
    if (nuevo === bosqueRef.current) return;
    bosqueRef.current = nuevo;
    setBosque(nuevo);
    onCambiar(nuevo);
  }, [onCambiar]);

  const [vista, setVista] = useState<Vista>(irA ? vistaDe(irA) : vistaInicial);
  /** El claro, con el estanque al fondo, es más largo que las copas y las pantallas. */
  const anchoEscena = vista === "claro" ? ANCHO_CLARO : ANCHO_COPAS;
  const anchoVisible = Math.min(anchoEscena, medidas.anchoVisor / medidas.escala);
  const limitar = useCallback((x: number) => Math.max(0, Math.min(anchoEscena - anchoVisible, x)), [anchoVisible, anchoEscena]);
  /** El centro de la vista del claro (px de escena). */
  const [centro, setCentro] = useState<number>(ESCENA_BOSQUE.roble);
  const camX = limitar((vista === "claro" ? centro : ESCENA_BOSQUE.roble) - anchoVisible / 2);

  const [ahora, setAhora] = useState(() => performance.now());
  // El estanque: tres ranas reactivas (`casaEstanque.ts`) y sus salpicaduras.
  const [estanque, ponerEstanque, estanqueRef] = useEstadoRef<Estanque>(() => estanqueNuevo(performance.now(), Math.random));
  // Las tortugas del estanque y el águila (`casaFauna.ts`): solo se miran y no se guarda nada.
  const [tortugas, ponerTortugas, tortugasRef] = useEstadoRef(() => tortugasNuevas(performance.now(), Math.random));
  const [aguila, ponerAguila, aguilaRef] = useEstadoRef(() => aguilaNueva(performance.now(), Math.random));
  const hayAguila = mundoCompleto(levelStats, MUNDO_AGUILA);
  /** La pelota de los zorritos: la física y las fases son las de los gatitos (`casaPelota.ts`). */
  const [pelota, ponerPelota, pelotaRef] = useEstadoRef<{ juego: Juego; id: IdAnimalBosque | null } | null>(null);
  /** Los últimos puntos del dedo al arrastrar, para el impulso al soltar. */
  const rastroRef = useRef<{ x: number; y: number; t: number }[]>([]);
  const [salpicaduras, ponerSalpicaduras] = useEstadoRef<readonly { x: number; y: number; desde: number }[]>([]);
  /** El reloj de pared, para cuándo vuelven a salir las cosas. */
  const [reloj, setReloj] = useState(() => Date.now());
  const [andarines, setAndarines] = useState<Partial<Record<IdAnimalBosque, Andarin>>>({});
  const andarinesRef = useRef(andarines);
  useEffect(() => { andarinesRef.current = andarines; }, [andarines]);
  const [reacciones, setReacciones] = useState<Partial<Record<IdAnimalBosque, Reaccion>>>({});
  const reaccionesRef = useRef(reacciones);
  useEffect(() => { reaccionesRef.current = reacciones; }, [reacciones]);
  const [menu, setMenu] = useState<IdAnimalBosque | null>(null);
  const menuRef = useRef(menu);
  useEffect(() => { menuRef.current = menu; }, [menu]);
  const [arrastre, setArrastre] = useState<Arrastre | null>(null);
  const [palo, setPalo] = useState<Palo | null>(null);
  const paloRef = useRef(palo);
  const ponerPalo = (nuevo: Palo | null) => { paloRef.current = nuevo; setPalo(nuevo); };
  const [juegoHojas, setJuegoHojas] = useState<Hojas | null>(null);
  const hojasRef = useRef(juegoHojas);
  const ponerHojas = (nuevo: Hojas | null) => { hojasRef.current = nuevo; setJuegoHojas(nuevo); };
  /** El aro de flores, puesto en el prado, y quien va a saltarlo. */
  const [aro, ponerAro, aroRef] = useEstadoRef<Aro | null>(null);
  /** Se ha pulsado «¡VEN!»: el paseo solo empieza en el siguiente paso del reloj. */
  const [venPedido, setVenPedido] = useState(false);
  /** El arroyo o el paseo en fila: nunca los dos a la vez (`casaPrado.ts`). */
  const [prado, ponerPrado, pradoRef] = useEstadoRef<EnElPrado | null>(null);
  /** La corona de flores: quién la lleva y la que espera en la bandeja. Duran hasta salir del bosque. */
  const [coronas, ponerCoronas, coronasRef] = useEstadoRef<readonly IdAnimalBosque[]>([]);
  const [coronaSuelta, setCoronaSuelta] = useState(false);
  const [capullos, setCapullos] = useState<readonly boolean[]>([false, false, false]);
  const [ondas, ponerOndas] = useState<readonly { x: number; y: number; desde: number }[]>([]);
  /** El dedo que acaba de tirar de la fila: su toque no abre el menú. */
  const tiradoRef = useRef(false);
  const soltarDedoRef = useRef<(() => void) | null>(null);
  useEffect(() => () => soltarDedoRef.current?.(), []);
  /** El tronco rodante y el oso que va a subirse. */
  const [tronco, ponerTronco, troncoRef] = useEstadoRef<Tronco>({ x: ESCENA_BOSQUE.tronco.x, de: 0, a: 0, rueda: 0, id: null, fase: "quieto", desde: 0 });
  /** El tarrito que ha dejado Melisa (no se guarda) y hasta cuándo saluda y baila. */
  const [hayTarrito, setHayTarrito] = useState(false);
  const adiosTarritoRef = useRef<unknown>(null);
  const [melisa, setMelisa] = useState<{ desde: number; hasta: number; pose: 2 | 3 }>({ desde: 0, hasta: 0, pose: 2 });
  /** Turrón corriendo a abrazar a Mora. */
  const [abrazo, ponerAbrazo, abrazoRef] = useEstadoRef(false);
  const [recogidos, setRecogidos] = useState<Recogidos>(recogidosDeLaSesion);
  /** Lo que salta a la cesta. */
  const [vuelo, setVuelo] = useState<{ comida: ComidaBosque; x: number; y: number; id: number } | null>(null);
  const [pista, setPista] = useState<{ comida: ComidaBosque; hasta: number } | null>(null);
  const [coroHasta, setCoroHasta] = useState(0);
  const [uluHasta, setUluHasta] = useState(0);
  const [giroUlu, setGiroUlu] = useState(0);
  const vueltaRef = useRef({ angulo: 0, total: 0 });
  const [pajaritosFuera, setPajaritosFuera] = useState<number[]>([0, 0, 0]);
  const [ardilla, setArdilla] = useState<Ardilla | null>(null);
  const ardillaRef = useRef(ardilla);
  const ponerArdilla = (nueva: Ardilla | null) => { ardillaRef.current = nueva; setArdilla(nueva); };
  const [dejado, setDejado] = useState<ComidaBosque | null>(null);
  const dejadoRef = useRef(dejado);
  const ponerDejado = (nuevo: ComidaBosque | null) => { dejadoRef.current = nuevo; setDejado(nuevo); };
  const avellanaVistaRef = useRef(false);
  const [pillada, setPillada] = useState(false);
  const [decorando, setDecorando] = useState(false);
  const [parte, setParte] = useState<ParteNido>("lecho");
  const [meneoNido, setMeneoNido] = useState<number | null>(null);
  const [flash, setFlash] = useState(0);
  const [llegando, setLlegando] = useState<IdAnimalBosque[]>(() => llegadasBosque(casa.bosque, levelStats, irA ? vistaDe(irA) : vistaInicial));

  const presentes = presentesEnBosque(bosque);
  /** Los de la pantalla que se ve (en el claro y las copas, ninguno). */
  const aqui = delaVista(vista, presentes).filter((id) => DEL_CLARO.includes(id));
  const pantalla = vista !== "claro" && vista !== "copas" ? vista : null;
  /** Las pantallas de los cachorros: las de la luna, la linterna y el escondite. */
  const deCachorros = pantalla === "lobitos" || pantalla === "zorritos";
  const especiePantalla = pantalla ? ESPECIE_DE[pantalla] : null;
  const ciervosAbiertos = salidaAbierta(bosque, levelStats, "ciervos");
  const ososAbiertos = salidaAbierta(bosque, levelStats, "osos");
  const ranasEnEscena = estanque.ranas.map((r) => ({ id: r.id, ...estadoDeRana(r, ahora) }));
  const estanqueEnEscena = {
    ranas: ranasEnEscena,
    bichos: estanque.bichos.filter((b) => ahora >= b.nace && bichoVivo(b, ahora)).map((b) => ({ ...posicionBicho(b, ahora), tipo: b.tipo })),
    salpicaduras: salpicaduras.filter((s) => ahora - s.desde < 800).map((s) => ({ x: s.x, y: s.y, p: (ahora - s.desde) / 800 })),
  };
  const tortugasALaVista = vista === "claro" ? tortugasEnEscena(tortugas, ahora, { noche, clima }) : [];
  const aguilaEnElCielo = aguilaEnEscena(aguila, ahora, reduceMotion);
  const cielo = { aguila: aguilaEnElCielo, pluma: plumaEnEscena(aguila, ahora) };
  const hayUlu = presentes.includes("ulu");
  const cesta = cestaDe(bosque);
  const nido = nidoDe(bosque);
  const malTiempo = clima === "lluvia" || clima === "nieve";
  const coro = ahora < coroHasta;
  const dormidos = noche && !coro;
  const uluDespierta = uluDespierto(noche, uluHasta, ahora);

  // --- Música ----------------------------------------------------------------------------------------------------------
  const musicaRef = useRef<MusicaBosque | null>(null);
  useEffect(() => {
    const musica = crearMusicaBosque({ silencio: muted, volumen: musicVolume / 100, noche });
    musicaRef.current = musica;
    musica.empezar();
    return () => { musica.cerrar(); musicaRef.current = null; };
    // Solo al montar: los cambios van por `ajustar`.
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { musicaRef.current?.ajustar({ silencio: muted, volumen: musicVolume / 100, noche }); }, [muted, musicVolume, noche]);

  // --- Llegadas --------------------------------------------------------------------------------------------------------
  const llegadasDe = (en: Vista) => llegadasBosque(bosqueRef.current, levelStats, en);
  const irAVista = (nueva: Vista) => {
    setVista(nueva);
    setMenu(null);
    ponerPalo(null);
    ponerHojas(null);
    ponerAro(null);
    ponerPrado(null);
    soltarDedoRef.current?.();
    ponerTronco({ ...troncoRef.current, fase: "quieto", id: null });
    ponerAbrazo(false);
    ponerPelota(null);
    setCoroHasta(0);
    // La linterna es del claro, las copas y los cachorros.
    if (nueva === "ciervos" || nueva === "osos") { setLinternaFija(false); mejoras.apagar(); }
    setDecorando(false);
    setArrastre(null);
    const nuevas = llegadasDe(nueva);
    if (nuevas.length) setLlegando(nuevas);
  };
  const recibir = () => {
    cambiar(meterAnimales(bosqueRef.current, llegando, hora()));
    sonar(VOCES[ANIMALES[llegando[0]].especie]);
    setLlegando([]);
  };

  // --- Las mejoras: escenas, trucos, escondite, vuelo y linterna -------------------------------------------------------
  const jugadoRef = useRef<(id: IdAnimalBosque) => void>(() => {});
  const mejoras = useMejorasBosque({ bosqueRef, cambiar, sonar, temporizadores, reduceMotion, hora, onJugado: (id) => jugadoRef.current(id) });
  const { escena, vecino, trucos, escondite, vuelo: vueloUlu, ramaHasta, fiesta, cartel, luz, hallazgos, saludan } = mejoras;
  /** Con el teclado, la linterna se queda encendida y se mueve con las flechas. */
  const [linternaFija, setLinternaFija] = useState(false);
  const enFiesta = fiesta > ahora;
  const uluEnRama = vista === "claro" && hayUlu && ramaHasta > ahora;
  const panueloDe = (id: IdAnimalBosque) => { const animal = animalesDe(bosque)[id]; return Boolean(animal && esMejorAmigoBosque(animal)); };
  /** Lo que el truco en marcha hace con quien lo hace. */
  const conTruco = (id: IdAnimalBosque): Partial<AnimalDibujo> => {
    const truco = trucos[id];
    if (!truco || truco.hasta <= ahora) return {};
    const lleva = ahora - truco.desde;
    const estrellas = panueloDe(id);
    if (trucoDe(id) === "pata") return { pose: "pata", estrellas };
    if (trucoDe(id) === "salto") return { pose: "aullar", salto: reduceMotion ? undefined : lleva / TRUCO_MS, petalos: true, estrellas };
    if (trucoDe(id) === "baile") return { pose: "aullar", baile: reduceMotion ? undefined : lleva / TRUCO_MS, estrellas };
    if (trucoDe(id) === "loca") return { giro: Math.sin((lleva / TRUCO_MS) * Math.PI * 6), despierto: true, estrellas };
    return lleva < VOLTERETA_MS ? { pose: "jugar", voltereta: reduceMotion ? undefined : lleva / VOLTERETA_MS, estrellas } : { pose: "feliz", estrellas };
  };
  const alumbrado = (x: number, y: number) => Boolean(luz && Math.hypot(luz.x - x, luz.y - (y - 45)) < RADIO_LUZ * 0.75);

  // --- Dónde está cada uno --------------------------------------------------------------------------------------------
  const poseDe = (id: IdAnimalBosque): PoseBosque => {
    const reaccion = reacciones[id];
    if (reaccion && reaccion.hasta > ahora) return reaccion.pose;
    if (pelota?.id === id) return ({ sola: "sentado", mira: "sentado", corre: "andar", agazapa: "sentado", salta: "jugar", sujeta: "feliz", empuja: "jugar" } as const)[pelota.juego.fase];
    // En la fiesta, cada uno salta o canta a su aire.
    if (enFiesta && !noche) return Math.sin(ahora / 260 + id.length * 2) > 0 ? "jugar" : ANIMALES[id].especie === "lobo" ? "aullar" : "feliz";
    if (coro) return ANIMALES[id].especie === "lobo" ? "aullar" : "feliz";
    if (dormidos) return "dormir";
    const enElPrado = prado?.pasos[id];
    if (enElPrado) return enElPrado.pose;
    const enEscenaSuya = escena?.pasos[id] ?? vecino?.pasos[id];
    if (enEscenaSuya) return enEscenaSuya.pose;
    if (juegoHojas?.id === id && juegoHojas.fase === "salta") return "jugar";
    if (aro?.id === id) return aro.fase === "salta" ? "jugar" : "andar";
    if (tronco.id === id && tronco.fase !== "quieto") return "andar";
    if (abrazo && id === "turron") return "andar";
    const andarin = andarines[id];
    return andarin?.destino ? "andar" : "sentado";
  };
  const dibujos: AnimalDibujo[] = aqui.flatMap((id, indice): AnimalDibujo[] => {
    // El escondido no está a la vista.
    if (escondite?.id === id) return [];
    const andarin = andarines[id] ?? nuevoAndarin(id, indice, 0);
    const enCama = noche;
    const enElPrado = enCama ? undefined : prado?.pasos[id];
    const { x, y: suelo } = enCama ? camaDe(id) : enElPrado ?? andarin;
    const enSuEscena = escena?.pasos[id];
    const llevaCorona = coronas.includes(id);
    // Encima del tronco, haciendo equilibrio.
    const encima = !enCama && tronco.id === id && tronco.fase === "rueda";
    const y = encima ? ESCENA_BOSQUE.tronco.y - 66 + (reduceMotion ? 0 : Math.abs(Math.sin(ahora / 160)) * -5) : suelo;
    // Un dormido alumbrado abre un ojo y se menea.
    const ojo = dormidos && alumbrado(x, y);
    return [{
      id, x: x + (ojo ? Math.sin(ahora / 70) * 2 : 0), y, pose: poseDe(id), mira: enCama ? (id === "carbon" || id === "mandarina" ? -1 : 1) : (enElPrado ?? andarin).mira,
      brinco: enElPrado?.salto, corona: llevaCorona ? (enSuEscena?.coronaCaida ? "caida" as const : true as const) : undefined,
      palo: palo?.id === id && palo.fase === "vuelve", abrazo: Boolean(reacciones[id]?.abrazo && reacciones[id]!.hasta > ahora), comida: reacciones[id] && reacciones[id]!.hasta > ahora ? reacciones[id]!.comida : undefined, hojas: juegoHojas?.id === id && juegoHojas.fase === "salta",
      panuelo: panueloDe(id), ojo,
      salto: aro?.id === id && aro.fase === "salta" ? Math.min(1, (ahora - aro.desde) / SALTO_ARO_MS) : undefined, ...conTruco(id),
    }];
  });
  const enVuelo = vueloUlu !== null;
  const trayecto = vueloUlu !== null && !reduceMotion ? trayectoriaUlu({ x: ESCENA_BOSQUE.nido.x, y: ESCENA_BOSQUE.nido.y + 20 }, (ahora - vueloUlu) / VUELO_MS) : null;
  const uluEnNido: AnimalDibujo | null = hayUlu ? {
    id: "ulu", x: ESCENA_BOSQUE.nido.x, y: ESCENA_BOSQUE.nido.y + 20, pose: reacciones.ulu && reacciones.ulu.hasta > ahora ? reacciones.ulu.pose : "sentado", mira: 1,
    despierto: uluDespierta, esponjado: malTiempo,
    comida: reacciones.ulu && reacciones.ulu.hasta > ahora ? reacciones.ulu.comida : undefined,
    // «Ahora no»: mueve la cabeza de lado a lado.
    // Con el águila en el cielo de las copas, la sigue con la cabeza.
    giro: reacciones.ulu?.ahoraNo && reacciones.ulu.hasta > ahora ? Math.sin(ahora / 110)
      : vista === "copas" && aguilaEnElCielo && uluDespierta && !arrastre ? Math.max(-1, Math.min(1, (aguilaEnElCielo.x - ESCENA_BOSQUE.nido.x) / 250)) : giroUlu,
    panuelo: panueloDe("ulu"), ...(enFiesta ? { pose: "jugar" as const, despierto: true } : {}), ...conTruco("ulu"),
  } : null;
  // Volando va por su recorrido; con movimiento tranquilo desaparece un momento y vuelve.
  const ulu: AnimalDibujo | null = !uluEnNido ? null : !enVuelo ? uluEnNido
    : trayecto ? { ...uluEnNido, ...trayecto, vuela: true, despierto: true } : null;
  const uluAbajo: AnimalDibujo | null = uluEnRama && uluEnNido ? { ...uluEnNido, x: RAMA_BAJA.x, y: RAMA_BAJA.y, despierto: true, rama: true } : null;
  const enElSuelo = uluAbajo ? [...dibujos, uluAbajo] : dibujos;
  /** Quien está de visita solo se mira: se pinta y sale en las fotos, pero no se toca ni pide. */
  const visitante: AnimalDibujo | null = vecino ? { id: vecino.id, ...vecino.visitante, panuelo: panueloDe(vecino.id) } : null;
  const enElSueloConVisita = visitante ? [...enElSuelo, visitante] : enElSuelo;
  const posicion = (id: IdAnimalBosque) => id === "ulu"
    ? (uluEnRama ? RAMA_BAJA : { x: ESCENA_BOSQUE.nido.x, y: ESCENA_BOSQUE.nido.y + 20 })
    : dibujos.find((d) => d.id === id) ?? guaridaDe(id);
  const linterna: LinternaEnEscena | null = luz ? {
    luz, hallazgos: hallazgos.filter((h) => h.vista === vista),
    saludan: ANIMALITOS.filter((id) => (saludan[id] ?? 0) > ahora),
  } : null;

  const cosasDe = (en: Vista): CosaEnEscena[] => {
    const brilla = pista && pista.hasta > ahora ? pistaDeComida(recogidos, pista.comida, reloj) : null;
    // Con la cesta llena de algo, eso no sale.
    return SITIOS_BOSQUE.filter((sitio) => sitio.vista === en && cesta[sitio.comida] < MAX_CESTA).flatMap((sitio): CosaEnEscena[] => {
      const listo = estaListo(recogidos, sitio, reloj);
      if (!listo) return brilla?.brote === sitio.id ? [{ comida: sitio.comida, x: sitio.x, y: sitio.y, brote: true }] : [];
      // Recién salido, crece un momento.
      const hace = reloj - ((recogidos[sitio.id] ?? -Infinity) + RECARGA_MS);
      const creciendo = hace < 600 ? 0.4 + (hace / 600) * 0.6 : 1;
      return [{ comida: sitio.comida, x: sitio.x, y: sitio.y, brilla: brilla?.brillan.includes(sitio.id), creciendo }];
    });
  };

  const dejadoALaVista = dejado && cesta[dejado] < MAX_CESTA ? dejado : null;

  // --- El lienzo -------------------------------------------------------------------------------------------------------
  const lienzoRef = useRef<HTMLCanvasElement>(null);
  // Los pajaritos se apartan cuando Ulu vuela.
  const pajaritos = [0, 1, 2].filter((i) => !enVuelo && ahora >= pajaritosFuera[i]).map((i) => {
    const s = (reduceMotion ? i * 7000 : ahora) / 1000;
    const x = ESCENA_BOSQUE.roble + Math.sin(s * 0.34 + i * 2.2) * 300;
    return { i, color: i, x, y: 120 + i * 55 + Math.sin(s * 0.9 + i) * 24, mira: (Math.cos(s * 0.34 + i * 2.2) >= 0 ? 1 : -1) as 1 | -1 };
  });
  useEffect(() => {
    const g = lienzoRef.current?.getContext("2d");
    if (!g) return;
    const comun = { noche, clima, t: ahora / 1000, calma: reduceMotion };
    const confeti = enFiesta && !reduceMotion;
    if (vista === "claro") {
      pintarClaro(g, { ...comun, animales: enElSuelo, cosas: cosasDe("claro"), confeti, linterna, estanque: { ...estanqueEnEscena, tortugas: tortugasALaVista }, aguila: cielo, ciervos: ciervosAbiertos, osos: ososAbiertos });
    } else if (pantalla) {
      pintarPantalla(g, {
        ...comun, vista: pantalla, animales: enElSueloConVisita, palo: palo?.fase === "va" ? palo.a : null, revuelo: juegoHojas?.fase === "salta", aro: aro && { x: aro.x, y: aro.y },
        prado: pantalla === "ciervos" ? { capullos, ondas: ondas.filter((o) => ahora - o.desde < 900).map((o) => ({ x: o.x, y: o.y, p: (ahora - o.desde) / 900 })) } : null,
        osos: pantalla === "osos" ? {
          tronco: { x: tronco.x, rueda: tronco.rueda }, tarrito: hayTarrito && arrastre?.tipo !== "miel",
          melisa: noche ? null : melisa.hasta > ahora ? (reduceMotion || Math.floor((ahora - melisa.desde) / 300) % 2 === 0 ? melisa.pose : 4) : 0,
          nariz: escena?.tipo === "abejas" ? escena.mariposa : null,
        } : undefined,
        escondite: escondite && vistaDe(escondite.id) === pantalla ? { ...escondite, huellas: huellasHacia(escondite), pista: ahora >= mejoras.pista } : null,
        pelota: pelota ? { ...pelota.juego.bola, detras: pelota.juego.fase === "sujeta" } : null, mariposa: escena?.tipo === "abejas" ? null : escena?.mariposa, confeti, linterna,
      });
    } else {
      pintarCopas(g, { ...comun, aguila: cielo, ulu, nido, cosas: cosasDe("copas"), ardilla: ardilla ? { x: ardilla.x, mira: 1, lleva: ardilla.lleva } : null, dejado: dejadoALaVista, pajaritos, confeti, linterna });
    }
  });

  // --- Cuidados --------------------------------------------------------------------------------------------------------
  const reaccionar = (id: IdAnimalBosque, reaccion: Omit<Reaccion, "hasta">, ms = RESPUESTA_MS) => {
    const hasta = instante() + ms;
    setReacciones((antes) => ({ ...antes, [id]: { ...reaccion, hasta } }));
    reaccionesRef.current = { ...reaccionesRef.current, [id]: { ...reaccion, hasta } };
  };
  const vozDe = (id: IdAnimalBosque): SonidoBosque => VOCES[ANIMALES[id].especie];
  const aplicar = (id: IdAnimalBosque, resultado: ResultadoBosque, pose: PoseBosque) => {
    cambiar(resultado.bosque);
    const ahoraNo = resultado.respuesta === "ahoraNo" || resultado.respuesta === "noQueda";
    reaccionar(id, { pose: ahoraNo ? "sentado" : pose, nam: resultado.favorita, corazon: resultado.corazon, ahoraNo });
    if (ahoraNo) sonar("nada");
    else if (resultado.respuesta === "gracias") sonar(vozDe(id));
    if (resultado.favorita || resultado.corazon) sonar("campanita");
  };
  const terminarJuego = (id: IdAnimalBosque, momento: number) => {
    void momento;
    aplicar(id, jugarBosque(bosqueRef.current, id, hora()), "feliz");
  };
  const acariciar = (id: IdAnimalBosque) => {
    setMenu(null);
    mejoras.cortar();
    aplicar(id, acariciarBosque(bosqueRef.current, id, hora()), "feliz");
  };
  /** Come: primero mastica con la comida delante (y «¡ÑAM!» si es su favorita) y luego se pone contento, con su corazón. */
  const darDeComer = (id: IdAnimalBosque, comida: ComidaBosque) => {
    mejoras.cortar();
    const resultado = darDeComerBosque(bosqueRef.current, id, comida, hora());
    if (resultado.respuesta !== "gracias") { aplicar(id, resultado, "comer"); return; }
    masticar(id, comida, resultado);
  };
  const masticar = (id: IdAnimalBosque, comida: ComidaBosque | "miel", resultado: ResultadoBosque) => {
    cambiar(resultado.bosque);
    setMenu(null);
    reaccionar(id, { pose: "comer", comida, nam: resultado.favorita }, MASTICA_MS);
    for (const cuando of [0, 500, 1000, 1500]) temporizadores.despues(cuando, () => sonar("palo"));
    temporizadores.despues(MASTICA_MS, () => {
      reaccionar(id, { pose: "feliz", corazon: resultado.corazon });
      sonar(vozDe(id));
      if (resultado.favorita || resultado.corazon) sonar("campanita");
    });
  };
  /** Tocar a un animal sin mover: Ulu dormido se despierta un rato; el resto abre su menú. */
  const tocarAnimal = (id: IdAnimalBosque) => {
    if (tiradoRef.current) { tiradoRef.current = false; return; }
    if (id === "ulu" && !uluDespierta) {
      setUluHasta(instante() + DESPIERTO_MS);
      sonar("ulu");
      return;
    }
    if (id !== "ulu" && dormidos) return;
    if (id === "ulu" && enVuelo) return;
    mejoras.cortar();
    setMenu(id);
    // Si Noa toca a Mora, Turrón corre a abrazarla.
    if (id === "mora" && aqui.includes("turron") && !troncoRef.current.id) ponerAbrazo(true);
    // Trébol imita a su madre: cuando Noa toca a Castaña, da un brinco detrás.
    if (id === "castana" && aqui.includes("trebol") && aroRef.current?.id !== "trebol") {
      temporizadores.despues(500, () => { reaccionar("trebol", { pose: "jugar" }, 900); sonar("berrido"); });
    }
  };
  /** Los botones del menú además de la caricia: el vuelo de Ulu (en las copas) y el truco, si ya lo sabe. */
  const extrasDelMenu = (id: IdAnimalBosque) => [
    ...(vista === "ciervos" && !noche && !aro && prado?.tipo !== "arroyo" && !aqui.some((otro) => trucos[otro] && trucos[otro]!.hasta > ahora) ? [{ clave: "ven", etiqueta: t("casa.bosque.ven.oculto"), dibujo: <span className="texto-noa pequeno" aria-hidden="true"><Texto clave="casa.bosque.ven.rotulo" /></span>, onUsar: () => { setMenu(null); setVenPedido(true); } }] : []),
    ...(id === "ulu" && vista === "copas" ? [{ clave: "vuela", etiqueta: t("casa.bosque.vuela.oculto"), dibujo: <IconoAla />, onUsar: () => { setMenu(null); mejoras.volar(); } }] : []),
    ...(sabeTruco(animalesDe(bosque)[id]) ? [{
      clave: "truco", etiqueta: t("casa.bosque.truco.oculto", { nombre: nombreDe(id) }), dibujo: <span className="bosque-estrella" aria-hidden="true"><Pictograma nombre="estrella" /></span>,
      onUsar: () => {
        setMenu(null);
        mejoras.pedirTruco(id, dibujos.filter((d) => d.pose !== "dormir").map((d) => d.id));
        mejoras.decir(trucoDe(id), id, TRUCO_MS);
      },
    }] : []),
  ];
  /** Mirar en un sitio del escondite: si estaba, sale de un salto. */
  const mirarSitio = (sitio: IdSitio) => {
    const sale = mejoras.mirar(sitio);
    if (!sale) return;
    const andarin = andarinesRef.current[sale.id];
    if (andarin) {
      const nuevos = { ...andarinesRef.current, [sale.id]: { ...andarin, x: sale.x, y: 522, destino: null, hasta: instante() + 2500 } };
      andarinesRef.current = nuevos;
      setAndarines(nuevos);
    }
    reaccionar(sale.id, { pose: "jugar" }, 900);
  };
  useEffect(() => { jugadoRef.current = (id) => terminarJuego(id, instante()); });
  // Con dos corazones recién ganados, se enseña la tarjeta del truco (cuando acaba lo que estuviera haciendo).
  const corazonesRef = useRef<Partial<Record<IdAnimalBosque, number>>>(Object.fromEntries(presentesEnBosque(casa.bosque).map((id) => [id, animalesDe(casa.bosque)[id]!.corazones])));
  useEffect(() => {
    for (const id of presentesEnBosque(bosque)) {
      const ahoraTiene = animalesDe(bosque)[id]!.corazones;
      const antes = corazonesRef.current[id];
      corazonesRef.current[id] = ahoraTiene;
      if (antes !== undefined && antes < CORAZONES_TRUCO && ahoraTiene >= CORAZONES_TRUCO) {
        temporizadores.despues(1800, () => { mejoras.decir("aprendido", id, 3200); sonar("brillo"); });
      }
    }
  }, [bosque]); // eslint-disable-line react-hooks/exhaustive-deps
  const lanzarPalo = (punto: { x: number; y: number }) => {
    if (paloRef.current) return;
    mejoras.cortar();
    const lobos = aqui.filter((id) => ANIMALES[id].especie === "lobo" && escondite?.id !== id);
    if (!lobos.length || noche) return;
    const id = lobos.reduce((mejor, otro) => Math.abs(posicion(otro).x - punto.x) < Math.abs(posicion(mejor).x - punto.x) ? otro : mejor);
    const de = posicion(id);
    setMenu(null);
    sonar("palo");
    ponerPalo({ id, de: { x: de.x, y: de.y }, a: { x: Math.max(320, Math.min(960, punto.x)), y: Math.max(500, Math.min(535, punto.y)) }, fase: "va" });
  };
  const saltarHojas = () => {
    if (hojasRef.current || noche) return;
    mejoras.cortar();
    const zorros = aqui.filter((id) => ANIMALES[id].especie === "zorro" && paloRef.current?.id !== id && escondite?.id !== id);
    if (!zorros.length) { sonar("hojas"); return; }
    const id = zorros.reduce((mejor, otro) => Math.abs(posicion(otro).x - ESCENA_BOSQUE.hojas.x) < Math.abs(posicion(mejor).x - ESCENA_BOSQUE.hojas.x) ? otro : mejor);
    setMenu(null);
    ponerHojas({ id, fase: "va" });
  };
  /** Nada del prado empieza de noche, con el aro puesto, en el gran salto o con otra cosa del prado en marcha. */
  const puedeHaberFila = () => vista === "ciervos" && !noche && !aroRef.current && pradoRef.current?.tipo !== "arroyo"
    && !aqui.some((id) => trucos[id] && trucos[id]!.hasta > instante());
  const ciervosALaVista = () => dibujos.filter((d) => ANIMALES[d.id].especie === "ciervo");
  const pasosDeAhora = (): Pasos => Object.fromEntries(ciervosALaVista().map((d) => [d.id, { x: d.x, y: d.y, pose: d.pose, mira: d.mira }]));
  const empezarPaseo = (dedo: { x: number; y: number }, ruta?: typeof RUTA_VEN) => {
    mejoras.cortar();
    setMenu(null);
    const desde = pasosDeAhora();
    sonar("berrido");
    ponerPrado(empezarFila(Object.keys(desde) as IdAnimalBosque[], desde, dedo, instante(), ruta));
  };
  /** El dedo sobre un ciervo: si se mueve, la fila lo sigue; si no, es un toque y abre su menú. */
  const tirarDelCiervo = (event: ReactPointerEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (event.button !== 0 || soltarDedoRef.current) return;
    tiradoRef.current = false;
    const desde = { x: event.clientX, y: event.clientY };
    const puede = puedeHaberFila();
    let tirando = false;
    const mover = (e: PointerEvent) => {
      if (!tirando) {
        if (!puede || Math.hypot(e.clientX - desde.x, e.clientY - desde.y) <= UMBRAL_TIRAR) return;
        tirando = true;
        tiradoRef.current = true;
        empezarPaseo(enEscena(e.clientX, e.clientY));
      }
      const actual = pradoRef.current;
      if (actual?.tipo === "fila") ponerPrado(moverDedoDeFila(actual, enEscena(e.clientX, e.clientY)));
    };
    const fin = () => {
      soltarDedoRef.current?.();
      const actual = pradoRef.current;
      if (tirando && actual?.tipo === "fila") ponerPrado({ ...actual, soltado: instante() });
    };
    soltarDedoRef.current = () => {
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerup", fin);
      window.removeEventListener("pointercancel", fin);
      soltarDedoRef.current = null;
    };
    window.addEventListener("pointermove", mover);
    window.addEventListener("pointerup", fin);
    window.addEventListener("pointercancel", fin);
  };
  /** Tocar el arroyo: va el ciervo más cercano; de noche solo hace ondas. */
  const tocarElArroyo = (sitio: SitioArroyo) => {
    setMenu(null);
    if (aroRef.current || pradoRef.current) return;
    const momento = instante();
    ponerOndas((antes) => [...antes.filter((o) => momento - o.desde < 900), { x: ARROYO[sitio], y: ARROYO.y, desde: momento }]);
    sonar("chapoteo");
    if (noche || aqui.some((id) => trucos[id] && trucos[id]!.hasta > momento)) return;
    const ciervos = ciervosALaVista();
    const quienes = quienVaAlArroyo(sitio, ciervos);
    if (!quienes.length) return;
    mejoras.cortar();
    const desde = quienes.map((id) => { const d = ciervos.find((c) => c.id === id)!; return { x: d.x, y: d.y }; });
    const chapuzon = sitio === "paso" && quienes.length > 1 && !malTiempo && azar() < 0.34;
    ponerPrado({ tipo: "arroyo", sitio, quienes, desde, inicio: momento, hielo: clima === "nieve", chapuzon, pasos: {} });
  };
  /** Tocar una margarita: con las tres se teje la corona (solo una suelta a la vez). */
  const tocarMargarita = (i: number) => {
    setMenu(null);
    if (coronaSuelta || capullos[i]) { sonar("nada"); return; }
    const nuevos = capullos.map((c, indice) => c || indice === i);
    if (!nuevos.every(Boolean)) { sonar("pop"); setCapullos(nuevos); return; }
    sonar("campanita");
    setCapullos([false, false, false]);
    setCoronaSuelta(true);
  };
  /** Ponerle la corona: la aceptan siempre, y cuenta como una caricia. Dormidos, sin despertarlos. */
  const ponerCorona = (id: IdAnimalBosque) => {
    if (ANIMALES[id].especie !== "ciervo" || coronasRef.current.includes(id)) return;
    ponerCoronas([...coronasRef.current, id]);
    setCoronaSuelta(false);
    sonar("brillo");
    mejoras.cortar();
    const resultado = acariciarBosque(bosqueRef.current, id, hora());
    cambiar(resultado.bosque);
    if (dormidos) return;
    reaccionar(id, { pose: "ladea", corazon: resultado.corazon }, 1600);
    if (resultado.corazon) sonar("campanita");
  };
  /** Soltar el aro en el prado: el ciervo con ganas de jugar (o, si no, el más cercano) va a saltarlo. */
  const ponerElAro = (punto: { x: number; y: number }) => {
    if (vista !== "ciervos" || noche || aroRef.current || pradoRef.current) return;
    mejoras.cortar();
    const ciervos = aqui.filter((id) => ANIMALES[id].especie === "ciervo");
    if (!ciervos.length) return;
    const conGanas = ciervos.filter((id) => estadoDe(animalesDe(bosque)[id]!.necesidades.jugar) !== "bien");
    const id = (conGanas.length ? conGanas : ciervos).reduce((mejor, otro) => Math.abs(posicion(otro).x - punto.x) < Math.abs(posicion(mejor).x - punto.x) ? otro : mejor);
    const en = { x: Math.max(470, Math.min(810, punto.x)), y: Math.max(505, Math.min(528, punto.y)) };
    setMenu(null);
    sonar("palo");
    ponerAro({ id, ...en, ...saltoDelAro(en, posicion(id).x), fase: "va", desde: 0 });
  };
  /** Empujar el tronco: rueda y el oso con ganas de jugar (o, si no, el más cercano) se sube. */
  const empujarTronco = (dir: 1 | -1) => {
    const actual = troncoRef.current;
    if (vista !== "osos" || actual.fase !== "quieto") return;
    mejoras.cortar();
    setMenu(null);
    ponerAbrazo(false);
    const osos = noche ? [] : aqui.filter((id) => ANIMALES[id].especie === "oso");
    const conGanas = osos.filter((id) => estadoDe(animalesDe(bosque)[id]!.necesidades.jugar) !== "bien");
    const candidatos = conGanas.length ? conGanas : osos;
    const id = candidatos.length ? candidatos.reduce((mejor, otro) => Math.abs(posicion(otro).x - actual.x) < Math.abs(posicion(mejor).x - actual.x) ? otro : mejor) : null;
    sonar("palo");
    ponerTronco({ x: actual.x, de: actual.x, a: rodar(actual.x, dir), rueda: actual.rueda, id, fase: id ? "va" : "rueda", desde: instante() });
  };
  /** El dedo sobre el tronco: hacia donde se arrastre; un toque, hacia el lado con más sitio. */
  const tocarTronco = (event: ReactPointerEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (event.button !== 0) return;
    const desde = event.clientX;
    window.addEventListener("pointerup", (suelta) => {
      const dx = suelta.clientX - desde;
      empujarTronco(Math.abs(dx) > 20 ? (dx > 0 ? 1 : -1) : troncoRef.current.x > ESCENA_BOSQUE.roble ? -1 : 1);
    }, { once: true });
  };
  /** Tocar el panal: Melisa saluda y deja un tarrito (uno cada vez). */
  const tocarPanal = () => {
    setMenu(null);
    sonar("zumbido");
    if (noche || hayTarrito) return;
    setMelisa({ desde: instante(), hasta: instante() + 1600, pose: 3 });
    temporizadores.despues(700, () => { setHayTarrito(true); sonar("campanita"); });
  };
  const tocarMelisa = () => {
    setMenu(null);
    sonar("zumbido");
    setMelisa({ desde: instante(), hasta: instante() + 2500, pose: 2 });
  };
  /** Tras un «ahora no», el tarrito se va solo; el panal deja otro. */
  const retirarTarrito = () => {
    temporizadores.cancelar(adiosTarritoRef.current);
    adiosTarritoRef.current = temporizadores.despues(ADIOS_TARRITO_MS, () => setHayTarrito(false));
  };
  /** La miel: sin hambre, «ahora no» y el tarrito se va a los pocos segundos. */
  const darTarrito = (id: IdAnimalBosque) => {
    mejoras.cortar();
    const resultado = darMiel(bosqueRef.current, id, hora());
    if (resultado.respuesta !== "gracias") { aplicar(id, resultado, "comer"); retirarTarrito(); return; }
    temporizadores.cancelar(adiosTarritoRef.current);
    setHayTarrito(false);
    masticar(id, "miel", resultado);
  };
  /** Tocar una rana: salta al agua (o, con hielo, da un saltito) y croa. */
  const tocarLaRana = (id: number) => {
    setMenu(null);
    const hecho = tocarRana(estanqueRef.current, id, instante(), { noche, clima, quieto: reduceMotion }, azar);
    ponerEstanque(hecho.estanque);
    const ahoraMs = instante();
    for (const v of hecho.eventos) {
      sonar(v.tipo === "chapuzon" ? "chapuzon" : "croac");
      if (v.tipo === "chapuzon") ponerSalpicaduras([...salpicadurasRef.current.filter((s) => ahoraMs - s.desde < 800), { x: v.en.x, y: v.en.y, desde: ahoraMs }]);
    }
  };
  const tocarLaTortuga = (id: IdTortuga) => {
    setMenu(null);
    ponerTortugas(tocarTortuga(tortugasRef.current, id, instante()));
    sonar(id === "agua" && clima !== "nieve" ? "chapoteo" : "pop");
  };
  /** Al águila se la saluda: ranas, pajaritos y Ulu, que se despierta a mirarla. */
  const tocarElAguila = () => {
    setMenu(null);
    const momento = instante();
    ponerAguila(tocarAguila(aguilaRef.current, momento, reduceMotion));
    sonar("chillido");
    temporizadores.despues(500, () => sonar(vistaRef.current === "claro" ? "croac" : "pio"));
    if (vista === "claro") ponerEstanque({ ...estanqueRef.current, ranas: estanqueRef.current.ranas.map((r) => ({ ...r, croaHasta: momento + 1400 })) });
    if (hayUlu) { setUluHasta(momento + 6000); if (vista === "copas" || uluEnRama) reaccionar("ulu", { pose: "feliz" }, 1200); }
  };
  /** Soltar la pelota: sale con el impulso del dedo y el zorrito con ganas de jugar (o el más cercano) va a por ella. */
  const lanzarPelota = (punto: { x: number; y: number }, dedo: { vx: number; vy: number }) => {
    if (vista !== "zorritos" || noche) return;
    mejoras.cortar();
    setMenu(null);
    const limites = limitesDe({ izquierda: 330, derecha: 950, fondo: SUELO_BOSQUE.arriba, delante: SUELO_BOSQUE.abajo }, { x: camX, ancho: anchoVisible });
    const bola = nuevaBola(punto, dedo, limites);
    const candidatos = dibujos.filter((d) => ANIMALES[d.id].especie === "zorro" && d.pose !== "dormir").map((d) => ({
      clave: d.id, pies: { x: d.x, y: d.y }, despierto: true, ganas: estadoDe(animalesDe(bosque)[d.id]!.necesidades.jugar) !== "bien",
    }));
    const id = quienJuega(bola, candidatos);
    ponerPelota({ juego: nuevoJuego(bola, limites, id !== null, 24), id });
    sonar("palo");
  };
  const buscarEscondido = () => { setMenu(null); mejoras.buscar(); };
  /** En su pantalla, los de allí contestan a la luna; en el claro solo se les oye a lo lejos. */
  const tocarLuna = () => {
    if (!noche) return;
    if (!pantalla) { sonar("aullido"); return; }
    setCoroHasta(instante() + CORO_MS);
    const voz: SonidoBosque = pantalla === "lobitos" ? "aullido" : "ganido";
    for (const cuando of [0, 600, 1300]) temporizadores.despues(cuando, () => sonar(voz));
  };

  // --- Recoger ---------------------------------------------------------------------------------------------------------
  const recogerSitio = (sitio: SitioBosque) => {
    if (!estaListo(recogidos, sitio, reloj)) return;
    const { bosque: nuevo, cabe } = recoger(bosqueRef.current, sitio.comida);
    if (!cabe) return;
    cambiar(nuevo);
    setRecogidos(apuntarRecogido(sitio.id, reloj));
    sonar("pop");
    const id = azar();
    setVuelo({ comida: sitio.comida, x: sitio.x, y: sitio.y, id });
    temporizadores.despues(600, () => setVuelo((actual) => actual?.id === id ? null : actual));
  };
  const recogerDejado = () => {
    const comida = dejadoRef.current;
    if (!comida) return;
    ponerDejado(null);
    cambiar(devolver(bosqueRef.current, comida));
    sonar("pop");
  };
  const tocarArdilla = () => {
    const a = ardillaRef.current;
    if (!a?.lleva) { sonar("ardilla"); return; }
    robadoRef.current = null;
    cambiar(devolver(bosqueRef.current, a.lleva));
    ponerArdilla(null);
    sonar("ardilla");
    sonar("campanita");
    setPillada(true);
    temporizadores.despues(1600, () => setPillada(false));
  };
  const tocarPajarito = (i: number) => {
    setPajaritosFuera((antes) => antes.map((hasta, indice) => indice === i ? performance.now() + PAJARITO_FUERA_MS : hasta));
    sonar("pio");
  };

  // --- El tiempo: paseos, juegos y Avellana ---------------------------------------------------------------------------
  const acostandoRef = useRef(acostando);
  useEffect(() => { acostandoRef.current = acostando; }, [acostando]);
  const nocheRef = useRef(noche);
  useEffect(() => { nocheRef.current = noche; }, [noche]);
  const malTiempoRef = useRef(malTiempo);
  useEffect(() => { malTiempoRef.current = malTiempo; }, [malTiempo]);
  const vistaRef = useRef(vista);
  useEffect(() => { vistaRef.current = vista; }, [vista]);
  const climaRef = useRef(clima);
  useEffect(() => { climaRef.current = clima; }, [clima]);
  const camRef = useRef({ x: 0, ancho: 720 });
  useEffect(() => { camRef.current = { x: camX, ancho: anchoVisible }; }, [camX, anchoVisible]);
  const salpicadurasRef = useRef(salpicaduras);
  useEffect(() => { salpicadurasRef.current = salpicaduras; }, [salpicaduras]);
  /** Si no se la pilla, deja lo robado en la rama. */
  const robadoRef = useRef<ComidaBosque | null>(null);
  const soltar = (comida: ComidaBosque) => { if (robadoRef.current === comida) { robadoRef.current = null; ponerDejado(comida); } };
  const pasoRef = useRef<(ms: number, momento: number) => void>(() => {});
  useEffect(() => {
    pasoRef.current = (ms, momento) => {
      const actuales = { ...andarinesRef.current };
      const trucosAhora = trucos;
      presentesEnBosque(bosqueRef.current).filter((id) => DEL_CLARO.includes(id)).forEach((id, indice) => {
        let andarin = actuales[id] ?? nuevoAndarin(id, indice, momento);
        const juega = paloRef.current?.id === id ? paloRef.current : null;
        const aLasHojas = hojasRef.current?.id === id ? hojasRef.current : null;
        const alAro = aroRef.current?.id === id ? aroRef.current : null;
        const alTronco = troncoRef.current.id === id && troncoRef.current.fase !== "quieto" ? troncoRef.current : null;
        const abraza = id === "turron" && abrazoRef.current && actuales.mora ? actuales.mora : null;
        const enElPrado = pradoRef.current?.pasos[id];
        if (enElPrado) {
          // Lo lleva el prado (más abajo).
        } else if (juega) {
          const meta = juega.fase === "va" ? juega.a : juega.de;
          const dx = meta.x - andarin.x;
          const dy = meta.y - andarin.y;
          const d = Math.hypot(dx, dy);
          const avance = (VELOCIDAD_PALO * ms) / 1000;
          if (d <= avance || reduceMotion) {
            andarin = { ...andarin, x: meta.x, y: meta.y, destino: null };
            if (juega.fase === "va") { ponerPalo({ ...juega, fase: "vuelve" }); sonar("palo"); }
            else { ponerPalo(null); andarin = { ...andarin, hasta: momento + 2500 }; terminarJuego(id, momento); }
          } else andarin = { ...andarin, x: andarin.x + (dx / d) * avance, y: andarin.y + (dy / d) * avance, mira: dx > 0 ? 1 : -1, destino: meta };
        } else if (aLasHojas) {
          const meta = { x: ESCENA_BOSQUE.hojas.x, y: ESCENA_BOSQUE.hojas.y - 6 };
          const dx = meta.x - andarin.x;
          const d = Math.hypot(dx, meta.y - andarin.y);
          const avance = (VELOCIDAD_PALO * ms) / 1000;
          if (aLasHojas.fase === "va") {
            if (d <= avance || reduceMotion) {
              andarin = { ...andarin, ...meta, destino: null };
              ponerHojas({ ...aLasHojas, fase: "salta" });
              sonar("hojas");
              temporizadores.despues(900, () => {
                ponerHojas(null);
                terminarJuego(id, instante());
              });
            } else andarin = { ...andarin, x: andarin.x + (dx / d) * avance, y: andarin.y + ((meta.y - andarin.y) / d) * avance, mira: dx > 0 ? 1 : -1, destino: meta };
          }
        } else if (alAro) {
          if (alAro.fase === "va") {
            const dx = alAro.de.x - andarin.x;
            const dy = alAro.de.y - andarin.y;
            const d = Math.hypot(dx, dy);
            const avance = (VELOCIDAD_PALO * ms) / 1000;
            if (d <= avance || reduceMotion) {
              andarin = { ...andarin, ...alAro.de, destino: null, mira: alAro.a.x > alAro.de.x ? 1 : -1 };
              ponerAro({ ...alAro, fase: "salta", desde: momento });
              sonar("pop");
            } else andarin = { ...andarin, x: andarin.x + (dx / d) * avance, y: andarin.y + (dy / d) * avance, mira: dx > 0 ? 1 : -1, destino: alAro.de };
          } else {
            const p = Math.min(1, (momento - alAro.desde) / SALTO_ARO_MS);
            andarin = { ...andarin, x: alAro.de.x + (alAro.a.x - alAro.de.x) * p, y: alAro.a.y, destino: null, hasta: momento + 2500 };
            if (p >= 1) { ponerAro(null); terminarJuego(id, momento); }
          }
        } else if (alTronco) {
          if (alTronco.fase === "va") {
            const dx = alTronco.x - andarin.x;
            const avance = (VELOCIDAD_PALO * ms) / 1000;
            if (Math.abs(dx) <= avance || reduceMotion) {
              andarin = { ...andarin, x: alTronco.x, destino: null, mira: alTronco.a > alTronco.de ? 1 : -1 };
              ponerTronco({ ...alTronco, fase: "rueda", desde: momento });
              sonar("pasitos");
            } else andarin = { ...andarin, x: andarin.x + Math.sign(dx) * avance, mira: dx > 0 ? 1 : -1, destino: { x: alTronco.x, y: andarin.y } };
          } else andarin = { ...andarin, x: alTronco.x, destino: null, hasta: momento + 2500 };
        } else if (abraza) {
          const meta = { x: abraza.x + (andarin.x < abraza.x ? -70 : 70), y: abraza.y + 3 };
          const dx = meta.x - andarin.x;
          const d = Math.hypot(dx, meta.y - andarin.y);
          const avance = (VELOCIDAD_PALO * ms) / 1000;
          if (d <= avance || reduceMotion) {
            andarin = { ...andarin, ...meta, destino: null, hasta: momento + 3000 };
            ponerAbrazo(false);
            reaccionar("turron", { pose: "jugar", abrazo: true }, 1800);
            reaccionar("mora", { pose: "jugar", abrazo: true }, 1800);
            sonar("grunido");
          } else andarin = { ...andarin, x: andarin.x + (dx / d) * avance, y: andarin.y + ((meta.y - andarin.y) / d) * avance, mira: dx > 0 ? 1 : -1, destino: meta };
        } else if (pelotaRef.current?.id === id) {
          // Va tras la pelota: lo lleva su juego (más abajo).
        } else if (!nocheRef.current && menuRef.current !== id && !(reaccionesRef.current[id] && reaccionesRef.current[id]!.hasta > momento) && !(trucosAhora[id] && trucosAhora[id]!.hasta > momento) && fiesta <= momento) {
          andarin = pasear(id, andarin, reduceMotion ? 10_000 : ms, momento, Math.random, malTiempoRef.current, actuales.castana);
        }
        actuales[id] = andarin;
      });
      // El tronco que rueda; al parar, el oso baja y cuenta como jugar.
      const rodando = troncoRef.current;
      if (rodando.fase === "rueda") {
        const p = reduceMotion ? 1 : Math.min(1, (momento - rodando.desde) / RODAR_MS);
        const x = rodando.de + (rodando.a - rodando.de) * p;
        ponerTronco(p < 1 ? { ...rodando, x, rueda: (x - rodando.de) * 0.8 } : { ...rodando, x, rueda: 0, id: null, fase: "quieto" });
        const oso = rodando.id ? actuales[rodando.id] : undefined;
        if (rodando.id && oso) {
          actuales[rodando.id] = { ...oso, x, hasta: momento + 2500 };
          if (p >= 1) terminarJuego(rodando.id, momento);
        }
      }
      if (venPedido) {
        setVenPedido(false);
        if (puedeHaberFila()) empezarPaseo({ x: 0, y: 0 }, RUTA_VEN);
      }
      // El arroyo y la fila: dan sus pasos y, al acabar, cuentan como juego.
      const enPrado = pradoRef.current;
      if (enPrado && nocheRef.current) ponerPrado(null);
      else if (enPrado) {
        const dejarlos = (pasos: Pasos) => {
          for (const [id, paso] of Object.entries(pasos) as [IdAnimalBosque, NonNullable<Pasos[IdAnimalBosque]>][]) {
            const suyo = actuales[id];
            if (suyo) actuales[id] = { ...suyo, x: paso.x, y: paso.y, mira: paso.mira, destino: null, hasta: momento + 2500 };
          }
        };
        if (enPrado.tipo === "arroyo") {
          const pasos = pasosDelArroyo(enPrado, momento, reduceMotion);
          dejarlos(pasos);
          for (const id of enPrado.quienes) if (/^chapoteo/.test(pasos[id]!.pose) && pasos[id]!.pose !== enPrado.pasos[id]?.pose) sonar("chapoteo");
          if (enPrado.chapuzon && pasos.trebol?.pose === "sacude" && enPrado.pasos.trebol?.pose !== "sacude") {
            sonar("chapuzon");
            ponerOndas([{ x: pasos.trebol.x, y: pasos.trebol.y - 14, desde: momento }]);
          }
          if (momento - enPrado.inicio >= duraArroyo(enPrado)) {
            ponerPrado(null);
            // Beber es solo un gesto.
            if (enPrado.sitio !== "orilla") for (const id of enPrado.quienes) jugadoRef.current(id);
          } else ponerPrado({ ...enPrado, pasos });
        } else {
          const siguiente = pasoDeFila(enPrado, ms, momento, reduceMotion);
          if (siguiente) { dejarlos(siguiente.pasos); ponerPrado(siguiente); }
          else {
            ponerPrado(null);
            if ((enPrado.soltado ?? momento) - enPrado.inicio >= PASEO_CUENTA_MS) for (const id of Object.keys(enPrado.pasos) as IdAnimalBosque[]) jugadoRef.current(id);
          }
        }
      }
      // Las escenas, el escondite, el vuelo y la linterna.
      // El estanque: sus croares, saltos y bocados suenan; fuera de la vista, el croar llega de lejos.
      if (vistaRef.current === "claro") {
        const paso = pasoEstanque(estanqueRef.current, momento, { noche: nocheRef.current, clima: climaRef.current, quieto: reduceMotion }, Math.random);
        ponerEstanque(paso.estanque);
        const aLaVista = camRef.current.x + camRef.current.ancho > ZONA_ESTANQUE.desde + 60;
        const nuevas = paso.eventos.filter((v) => v.tipo === "chapuzon").map((v) => ({ x: v.en.x, y: v.en.y, desde: momento }));
        if (nuevas.length) ponerSalpicaduras([...salpicadurasRef.current.filter((s) => momento - s.desde < 800), ...nuevas]);
        for (const v of paso.eventos) sonar(v.tipo === "croa" ? (aLaVista ? "croac" : "croacLejos") : v.tipo === "nam" ? "nam" : v.tipo === "hielo" ? "croac" : "chapuzon");
        const nado = pasoTortugas(tortugasRef.current, ms, momento, { noche: nocheRef.current, clima: climaRef.current, quieto: reduceMotion }, Math.random);
        ponerTortugas(nado.tortugas);
        if (nado.chapoteo && aLaVista) sonar("chapoteo");
      }
      // El águila, por el cielo del claro y de las copas.
      const enVista = vistaRef.current === "claro" || vistaRef.current === "copas" ? vistaRef.current : null;
      const pasada = pasoAguila(aguilaRef.current, momento, { vista: enVista, ancho: enVista === "claro" ? ANCHO_CLARO : ANCHO_COPAS, noche: nocheRef.current, quieto: reduceMotion, presente: hayAguila }, Math.random);
      ponerAguila(pasada.aguila);
      if (pasada.sale) sonar("chillido");
      // La pelota: la mueve, y al zorrito que va a por ella, con las reglas de los gatitos.
      const bola = pelotaRef.current;
      if (bola) {
        const suyo = bola.id ? actuales[bola.id] : undefined;
        const andante: Andante | null = suyo ? { x: suyo.x, y: suyo.y, destino: null, pose: "sentarse", hasta: momento + 1500, desde: momento, mira: suyo.mira } : null;
        const hecho = pasoJuego(bola.juego, andante, ms, momento);
        if (hecho.acaba) {
          ponerPelota(null);
          if (bola.id && suyo) actuales[bola.id] = { ...suyo, destino: null, hasta: momento + 2000 };
        } else {
          ponerPelota({ juego: hecho.juego, id: bola.id });
          if (bola.id && hecho.gatito && suyo) actuales[bola.id] = { ...suyo, x: hecho.gatito.x, y: hecho.gatito.y, mira: hecho.gatito.mira, destino: null, hasta: momento + 1500 };
          if (hecho.boto) sonar("palo");
          if (hecho.atrapa && bola.id) { sonar("pop"); jugadoRef.current(bola.id); }
        }
      }
      mejoras.paso({
        ms, momento, vista: vistaRef.current, coronas: coronasRef.current, noche: nocheRef.current, malTiempo: malTiempoRef.current, andarines: actuales, camara: camRef.current,
        quieto: Boolean(menuRef.current || arrastre || paloRef.current || hojasRef.current || aroRef.current || troncoRef.current.fase !== "quieto" || abrazoRef.current || pelotaRef.current || pradoRef.current || decorando || coro), llegando: llegando.length > 0,
      });
      andarinesRef.current = actuales;
      setAndarines(actuales);
      // Cerca del borde, la linterna arrastra la vista.
      if (luz && arrastre && vistaRef.current === "claro") {
        const margen = 110;
        const empuje = luz.x - camX < margen ? -1 : camX + anchoVisible - luz.x < margen ? 1 : 0;
        if (empuje) setCentro(limitar(camX + empuje * 24) + anchoVisible / 2);
      }

      const a = ardillaRef.current;
      if (a) {
        const x = a.x + (VELOCIDAD_AVELLANA * ms) / 1000;
        if (a.fase === "viene" && x >= ESCENA_BOSQUE.roble + 60) {
          const robo = robar(bosqueRef.current, Math.random());
          if (robo) { robadoRef.current = robo.comida; cambiar(robo.bosque); ponerArdilla({ x, fase: "lleva", lleva: robo.comida }); sonar("ardilla"); temporizadores.despues(ARDILLA_ESCAPA_MS, () => soltar(robo.comida)); }
          else ponerArdilla({ ...a, x });
        } else if (x > ESCENA_BOSQUE.rama.hasta) ponerArdilla(null);
        else ponerArdilla({ ...a, x });
      }
      setAhora(momento);
      setReloj(Date.now());
    };
  });
  useEffect(() => {
    let anterior = performance.now();
    const reloj = window.setInterval(() => {
      const momento = performance.now();
      pasoRef.current(Math.min(400, momento - anterior), momento);
      anterior = momento;
    }, PASO_MS);
    return () => window.clearInterval(reloj);
  }, []);
  // Al salir del bosque, lo que Avellana tenga vuelve a la cesta: no hay castigo.
  const cambiarRef = useRef(cambiar);
  useEffect(() => { cambiarRef.current = cambiar; });
  useEffect(() => () => {
    const pendiente = robadoRef.current ?? dejadoRef.current;
    if (pendiente) cambiarRef.current(devolver(bosqueRef.current, pendiente));
  }, []);

  // Avellana: una vez por visita, a los pocos segundos de estar en las copas y con algo en la cesta.
  useEffect(() => {
    if (vista !== "copas" || avellanaVistaRef.current || llegando.length || enVuelo) return;
    const espera = window.setTimeout(() => {
      if (!COMIDAS_BOSQUE.some((c) => cestaDe(bosqueRef.current)[c] > 0)) return;
      avellanaVistaRef.current = true;
      ponerArdilla({ x: ESCENA_BOSQUE.rama.desde, fase: "viene", lleva: null });
      sonar("ardilla");
    }, AVELLANA_LLEGA_MS);
    return () => window.clearTimeout(espera);
  }, [vista, llegando.length, enVuelo]); // eslint-disable-line react-hooks/exhaustive-deps


  // --- Dedo ------------------------------------------------------------------------------------------------------------
  const visorRef = useRef<HTMLDivElement>(null);
  const dedoRef = useRef<{ clienteX: number; vista: number; movido: boolean } | null>(null);
  const enEscena = (clienteX: number, clienteY: number) => {
    const caja = visorRef.current!.getBoundingClientRect();
    return { x: camX + (clienteX - caja.left) / medidas.escala, y: (clienteY - caja.top) / medidas.escala };
  };
  const empezarDedo = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    musicaRef.current?.empezar();
    dedoRef.current = { clienteX: event.clientX, vista: camX, movido: false };
  };
  const moverDedo = (event: ReactPointerEvent<HTMLDivElement>) => {
    const dedo = dedoRef.current;
    if (!dedo || vista === "copas" || arrastre) return;
    const distancia = event.clientX - dedo.clienteX;
    if (dedo.movido || Math.abs(distancia) > UMBRAL_DESLIZAR) {
      dedo.movido = true;
      setMenu(null);
      setCentro(limitar(dedo.vista - distancia / medidas.escala) + anchoVisible / 2);
    }
  };
  /** Tras deslizar, el toque que queda no cuenta. */
  const sinDeslizar = (event: ReactMouseEvent) => {
    if (dedoRef.current?.movido) { event.stopPropagation(); event.preventDefault(); }
    dedoRef.current = null;
  };

  /** La linterna alumbra donde va el dedo (dentro de la escena). */
  const alumbrarCon = (clienteX: number, clienteY: number) => {
    const caja = visorRef.current?.getBoundingClientRect();
    if (!caja || clienteY > caja.bottom + 20) { mejoras.apagar(); return; }
    const punto = enEscena(clienteX, clienteY);
    mejoras.alumbrarEn({ x: Math.max(0, Math.min(anchoEscena, punto.x)), y: Math.max(40, Math.min(520, punto.y - SOBRE_EL_DEDO)) });
  };

  // El objeto cogido de la bandeja sigue al dedo por toda la pantalla.
  useEffect(() => {
    if (!arrastre) return;
    const mover = (event: PointerEvent) => {
      setArrastre((actual) => actual && { ...actual, x: event.clientX, y: event.clientY });
      rastroRef.current = [...rastroRef.current.slice(-5), { x: event.clientX, y: event.clientY, t: instante() }];
      if (arrastre.tipo === "linterna") { alumbrarCon(event.clientX, event.clientY); return; }
      // La pluma delante de Ulu dormido lo despierta.
      if (arrastre.tipo === "pluma" && vista === "copas" && hayUlu && !uluDespierta) {
        const punto = enEscena(event.clientX, event.clientY);
        if (Math.hypot(punto.x - ESCENA_BOSQUE.nido.x, punto.y - (ESCENA_BOSQUE.nido.y - 40)) < 150) { setUluHasta(instante() + DESPIERTO_MS); sonar("ulu"); }
      }
      if (arrastre.tipo === "pluma" && vista === "copas" && hayUlu && uluDespierta) {
        const punto = enEscena(event.clientX, event.clientY);
        const centro = { x: ESCENA_BOSQUE.nido.x, y: ESCENA_BOSQUE.nido.y - 60 };
        const angulo = Math.atan2(punto.y - centro.y, punto.x - centro.x);
        const vuelta = vueltaRef.current;
        let delta = angulo - vuelta.angulo;
        if (delta > Math.PI) delta -= Math.PI * 2;
        if (delta < -Math.PI) delta += Math.PI * 2;
        vueltaRef.current = { angulo, total: vuelta.total + delta };
        setGiroUlu(Math.max(-1, Math.min(1, Math.cos(angulo))));
        if (Math.abs(vueltaRef.current.total) >= Math.PI * 2) {
          vueltaRef.current = { angulo, total: 0 };
          sonar("ulu");
          reaccionar("ulu", { pose: "jugar" }, 900);
          terminarJuego("ulu", performance.now());
        }
      }
    };
    const soltarObjeto = (event: PointerEvent) => {
      setArrastre(null);
      setGiroUlu(0);
      if (arrastre.tipo === "linterna") { mejoras.apagar(); return; }
      const caja = visorRef.current?.getBoundingClientRect();
      if (!caja || event.clientX < caja.left || event.clientX > caja.right || event.clientY < caja.top || event.clientY > caja.bottom) return;
      const punto = enEscena(event.clientX, event.clientY);
      if (arrastre.tipo === "palo") { lanzarPalo(punto); return; }
      if (arrastre.tipo === "aro") { ponerElAro(punto); return; }
      if (arrastre.tipo === "pelota") {
        // El impulso es lo que se movía el dedo en los últimos instantes (px de escena por segundo).
        const rastro = rastroRef.current.filter((r) => instante() - r.t < 140);
        const primero = rastro[0];
        const ultimo = rastro.at(-1);
        const dt = primero && ultimo ? Math.max(30, ultimo.t - primero.t) : 0;
        lanzarPelota(punto, dt && primero && ultimo ? { vx: ((ultimo.x - primero.x) / dt) * 1000 / medidas.escala, vy: ((ultimo.y - primero.y) / dt) * 1000 / medidas.escala } : { vx: 0, vy: 0 });
        return;
      }
      if (arrastre.tipo === "pluma") return;
      if (arrastre.tipo === "corona") {
        const ciervo = ciervosALaVista().find((d) => Math.hypot(punto.x - d.x, punto.y - (d.y - 70)) <= 105);
        if (ciervo) ponerCorona(ciervo.id);
        return;
      }
      const candidatos: IdAnimalBosque[] = vista === "copas" ? (ulu && !enVuelo ? ["ulu"] : []) : enElSuelo.map((d) => d.id);
      const sobre = candidatos.find((id) => {
        const { x, y } = posicion(id);
        return Math.hypot(punto.x - x, punto.y - (y - 50)) <= 95;
      });
      if (!sobre) return;
      if (sobre === "ulu") { if (!uluDespierta && !uluEnRama) setUluHasta(instante() + DESPIERTO_MS); }
      else if (dormidos) { reaccionar(sobre, { pose: "dormir", ahoraNo: true }); sonar("nada"); if (arrastre.tipo === "miel") retirarTarrito(); return; }
      if (arrastre.tipo === "miel") darTarrito(sobre);
      else darDeComer(sobre, arrastre.tipo);
    };
    window.addEventListener("pointermove", mover);
    window.addEventListener("pointerup", soltarObjeto);
    window.addEventListener("pointercancel", soltarObjeto);
    return () => {
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerup", soltarObjeto);
      window.removeEventListener("pointercancel", soltarObjeto);
    };
  });

  const coger = (tipo: Arrastre["tipo"], event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return;
    musicaRef.current?.empezar();
    if (tipo !== "palo" && tipo !== "pluma" && tipo !== "linterna" && tipo !== "pelota" && tipo !== "aro" && tipo !== "corona" && tipo !== "miel" && cesta[tipo] <= 0) {
      // Sin ninguna: los sitios donde la hay brillan un rato.
      setPista({ comida: tipo, hasta: ahora + 3000 });
      if (vista !== "claro" && !listosDe(recogidos, tipo, reloj).some((s) => s.vista === vista)) irAVista("claro");
      sonar("nada");
      return;
    }
    event.preventDefault();
    setMenu(null);
    mejoras.cortar();
    setLinternaFija(false);
    rastroRef.current = [];
    if (tipo === "pluma") vueltaRef.current = { angulo: 0, total: 0 };
    setArrastre({ tipo, x: event.clientX, y: event.clientY });
  };
  /** Con el teclado, la comida va al que tiene hambre (o al primero); el palo y la pluma juegan. */
  const usarConTeclado = (tipo: Arrastre["tipo"], event: ReactMouseEvent<HTMLButtonElement>) => {
    if (event.detail !== 0) return;
    if (tipo === "linterna") {
      if (linternaFija) mejoras.apagar();
      else mejoras.alumbrarEn({ x: camX + anchoVisible / 2, y: 430 });
      setLinternaFija(!linternaFija);
      return;
    }
    if (tipo === "pelota") { lanzarPelota({ x: camX + anchoVisible / 2, y: 470 }, { vx: 0, vy: 0 }); return; }
    if (tipo === "palo") { lanzarPalo({ x: ESCENA_BOSQUE.palo.x, y: ESCENA_BOSQUE.palo.y }); return; }
    if (tipo === "aro") { ponerElAro({ x: ESCENA_BOSQUE.roble, y: 515 }); return; }
    if (tipo === "corona") { const libre = ciervosALaVista().find((d) => !coronas.includes(d.id)); if (libre) ponerCorona(libre.id); return; }
    if (tipo === "pluma") { if (hayUlu && uluDespierta) { reaccionar("ulu", { pose: "jugar" }, 900); sonar("ulu"); terminarJuego("ulu", instante()); } return; }
    const candidatos: IdAnimalBosque[] = vista === "copas" ? (hayUlu ? ["ulu"] : []) : dormidos ? [] : enElSuelo.map((d) => d.id);
    const conHambre = candidatos.find((id) => estadoDe(animalesDe(bosque)[id]!.necesidades.comer) !== "bien") ?? candidatos[0];
    if (!conHambre) return;
    if (tipo === "miel") darTarrito(conHambre);
    else darDeComer(conHambre, tipo);
  };

  // --- Teclado ---------------------------------------------------------------------------------------------------------
  const linternaFijaRef = useRef(linternaFija);
  useEffect(() => { linternaFijaRef.current = linternaFija; }, [linternaFija]);
  const moverLuzRef = useRef<(tecla: string) => void>(() => {});
  useEffect(() => {
    moverLuzRef.current = (tecla) => {
      if (!luz) return;
      const x = Math.max(0, Math.min(anchoEscena, luz.x + (tecla === "ArrowLeft" ? -45 : tecla === "ArrowRight" ? 45 : 0)));
      const y = Math.max(40, Math.min(520, luz.y + (tecla === "ArrowUp" ? -45 : tecla === "ArrowDown" ? 45 : 0)));
      mejoras.alumbrarEn({ x, y });
      if (vista === "claro") setCentro(limitar(x - anchoVisible / 2) + anchoVisible / 2);
    };
  });
  const atrasRef = useRef<() => void>(() => {});
  useEffect(() => {
    atrasRef.current = () => {
      if (linternaFija) { setLinternaFija(false); mejoras.apagar(); }
      else if (menu) setMenu(null);
      else if (decorando) setDecorando(false);
      else if (vista !== "claro") irAVista("claro");
      else onSalir();
    };
  });
  useEffect(() => {
    const tecla = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !document.querySelector("[role=dialog]")) { event.preventDefault(); event.stopPropagation(); atrasRef.current(); }
      else if (linternaFijaRef.current && nocheRef.current && event.key.startsWith("Arrow")) {
        event.preventDefault();
        event.stopPropagation();
        moverLuzRef.current(event.key);
      } else if ((event.key === "ArrowLeft" || event.key === "ArrowRight") && vistaRef.current === "claro") {
        setCentro((actual) => limitar(actual - anchoVisible / 2 + (event.key === "ArrowLeft" ? -160 : 160)) + anchoVisible / 2);
      }
    };
    window.addEventListener("keydown", tecla, true);
    return () => window.removeEventListener("keydown", tecla, true);
  }, [limitar, anchoVisible]);

  // --- Fotos -----------------------------------------------------------------------------------------------------------
  const hacerFoto = () => {
    const anchoFoto = vista !== "claro" ? ESCENA_BOSQUE.anchoPantalla : Math.min(ESCENA_BOSQUE.ancho, Math.max(anchoVisible, ESCENA_BOSQUE.anchoPantalla));
    const x = vista !== "claro" ? ESCENA_BOSQUE.roble - anchoFoto / 2 : Math.max(0, Math.min(anchoEscena - anchoFoto, camX + anchoVisible / 2 - anchoFoto / 2));
    const animales = (vista === "copas" ? (ulu ? [ulu] : []) : enElSueloConVisita).map((d) => ({
      id: d.id, x: Math.round(d.x), y: Math.round(d.y), pose: d.pose, mira: d.mira, ...(d.id === "ulu" ? { despierto: d.despierto } : {}),
      ...(d.vuela ? { vuela: true } : {}), ...(d.rama ? { rama: true } : {}), ...(d.panuelo ? { panuelo: true } : {}), ...(d.corona ? { corona: true as const } : {}),
    }));
    onFoto({
      hecha: new Date().toISOString(),
      vista: { x: Math.round(x), ancho: Math.round(anchoFoto) },
      noche,
      ...(clima !== "sol" ? { clima } : {}),
      bosque: { vista, animales, nido, ...(vista === "claro" && ciervosAbiertos ? { ciervos: true as const } : {}), ...(vista === "claro" && ososAbiertos ? { osos: true as const } : {}) },
    });
    sonar("clic");
    setFlash((veces) => veces + 1);
  };

  // --- Nido ------------------------------------------------------------------------------------------------------------
  const ganada = (version: number, cual: ParteNido) => !regalos || tieneVersion(regalos, cual === "lecho" ? "nidoLecho" : "nidoAdorno", version as Nido[ParteNido]);
  const ponerVersion = (version: Nido[ParteNido]) => {
    if (!ganada(version, parte)) { setMeneoNido(version); temporizadores.despues(500, () => setMeneoNido(null)); return; }
    if (nido[parte] === version) return;
    cambiar(cambiarNido(bosqueRef.current, parte, version));
    sonar("campanita");
    // Ulu estrena el nido acomodándose.
    if (hayUlu) { setUluHasta(instante() + 4000); reaccionar("ulu", { pose: "feliz" }, 1200); }
  };

  // --- Tablero y ayudas ------------------------------------------------------------------------------------------------
  const verAnimal = (id: IdAnimalBosque) => {
    if (vista !== vistaDe(id)) irAVista(vistaDe(id));
    reaccionar(id, { pose: "feliz" }, 900);
    sonar(vozDe(id));
  };
  const iconoDeNecesidad = (id: IdAnimalBosque, necesidad: NecesidadBosque) => {
    if (necesidad === "mimos") return <i className="casa-objeto is-mano" />;
    if (necesidad === "jugar") return ANIMALES[id].especie === "oso" ? <IconoTronco /> : ANIMALES[id].especie === "ciervo" ? <IconoAro lado={44} /> : ANIMALES[id].especie === "lobo" ? <IconoPalo lado={44} /> : id === "ulu" ? <IconoPluma lado={44} /> : <i className="casa-objeto is-pelota" />;
    const animal = animalesDe(bosque)[id];
    const favorita = ANIMALES[id].favorita;
    return animal?.favoritaDescubierta ? (favorita === "miel" ? <IconoMiel lado={44} /> : <IconoComida comida={favorita} lado={44} />) : <i className="casa-objeto is-cuenco" />;
  };
  const enPantalla = (x: number, y: number) => ({ left: (x - camX) * medidas.escala, top: y * medidas.escala });
  const llegadaTexto = llegando.length === 1 && llegando[0] === "ulu" ? "buho"
    : llegando.every((id) => ANIMALES[id].especie === "lobo") ? "lobos"
      : llegando.every((id) => ANIMALES[id].especie === "ciervo") ? "ciervos" : llegando.every((id) => ANIMALES[id].especie === "oso") ? "osos" : "zorros";

  const mostrarTablero = medidas.retrato;

  return <>
    <BotonControl className="casa-salir" pictograma="vuelve" etiqueta="casa.bosque.volver.oculto" onClick={onSalir} />
    {mostrarTablero && <div className="casa-modos" />}
    {mostrarTablero && <nav className={`casa-tablero bosque-tablero${presentes.length > 6 ? " is-lleno" : ""}`} aria-label={t("casa.bosque.tablero.oculto")}
      style={ICONOS}>
      {presentes.map((id) => {
        const animal = animalesDe(bosque)[id]!;
        const pide = acostando ? null : bocadilloBosque(animal);
        return <button key={id} type="button" className="casa-tablero-ficha" onClick={() => verAnimal(id)}
          aria-label={t("casa.bosque.ficha.oculto", { nombre: nombreDe(id), corazones: animal.corazones })}>
          <span className="casa-tablero-cara bosque-cara" aria-hidden="true"><RetratoAnimal id={id} lado={80} /></span>
          {pide && <span className="casa-tablero-pide" role="img" aria-label={t("casa.bosque.pide.oculto")}>{iconoDeNecesidad(id, pide)}</span>}
          <span className="texto-noa pequeno casa-tablero-nombre" aria-hidden="true">{nombreDe(id)}</span>
          <span className="casa-tablero-corazones" aria-hidden="true">
            {esMejorAmigoBosque(animal) ? <Pictograma nombre="reto" /> : Array.from({ length: CORAZONES_MEJOR_AMIGO }, (_, indice) => <i key={indice} className={indice < animal.corazones ? "is-lleno" : ""} />)}
          </span>
        </button>;
      })}
    </nav>}
    <div className="casa-marco game-frame" style={estiloMarco}>
      <div className="casa-visor" ref={visorRef} style={{ width: medidas.anchoVisor, height: ESCENA_BOSQUE.alto * medidas.escala }}>
        <div className={`casa-escena bosque-escena${reduceMotion ? " is-quieta" : ""}`} role="group" aria-label={t(`casa.bosque.${vista}.oculto`)}
          style={{ width: anchoEscena, height: ESCENA_BOSQUE.alto, transform: `translate(${-camX * medidas.escala}px, 0) scale(${medidas.escala})`, ...ICONOS }}
          onPointerDown={empezarDedo} onPointerMove={moverDedo} onClickCapture={sinDeslizar}>
          <canvas ref={lienzoRef} className="bosque-lienzo" width={anchoEscena} height={ESCENA_BOSQUE.alto} aria-hidden="true" />
          {vista === "claro" && <>
            <Zona etiqueta={t("casa.bosque.subir.oculto")} x={ESCENA_BOSQUE.flechaSubir.x} y={ESCENA_BOSQUE.flechaSubir.y} ancho={96} alto={96} onUsar={() => irAVista("copas")} clase="bosque-flecha is-subir" />
            <Zona etiqueta={t("casa.bosque.volver.oculto")} x={ESCENA_BOSQUE.volver.x} y={ESCENA_BOSQUE.volver.y} ancho={90} alto={90} onUsar={onSalir} clase="bosque-casita" />
            {noche && <Zona etiqueta={t("casa.bosque.luna.oculto")} x={ESCENA_BOSQUE.luna.x} y={ESCENA_BOSQUE.luna.y} ancho={120} alto={120} onUsar={tocarLuna} />}
            {ranasEnEscena.filter((r) => !r.agua).map((r) => <Zona key={`rana-${r.id}`} etiqueta={t("casa.bosque.rana.oculto")} x={r.x} y={r.y - 22} ancho={64} alto={58} onUsar={() => tocarLaRana(r.id)} />)}
          </>}
          {tortugasALaVista.filter((d) => !d.hundida).map((d) => <Zona key={`tortuga-${d.id}`} etiqueta={t(`casa.bosque.tortuga.${d.id}.oculto`)} x={d.x} y={d.y - 26} ancho={84} alto={56} onUsar={() => tocarLaTortuga(d.id)} />)}
          {(vista === "claro" || vista === "copas") && aguilaEnElCielo && aguilaEnElCielo.x > 0 && aguilaEnElCielo.x < anchoEscena &&
            <Zona etiqueta={t("casa.bosque.aguila.oculto")} x={aguilaEnElCielo.x} y={aguilaEnElCielo.y - 46} ancho={150} alto={100} onUsar={tocarElAguila} />}
          {vista === "claro" && SENDEROS.map((sendero) => {
            const abierto = salidaAbierta(bosque, levelStats, sendero.vista);
            return <button key={sendero.vista} type="button" className={`bosque-sendero${abierto ? "" : " is-tapado"}${llegadasBosque(bosque, levelStats, sendero.vista).length ? " bosque-brilla" : ""}`}
              style={{ left: ESCENA_BOSQUE.huecos[sendero.hueco].x + sendero.dx, top: ESCENA_BOSQUE.huecos[sendero.hueco].y - 8 }} disabled={!abierto}
              aria-label={t(`casa.bosque.salida.${sendero.vista}.${abierto ? "ir" : "tapada"}.oculto`)} onClick={() => irAVista(sendero.vista)}>
              {abierto && <><RetratoAnimal id={sendero.cara} lado={56} /><span className="texto-noa pequeno" aria-hidden="true"><Texto clave={`casa.bosque.salida.${sendero.vista}.rotulo`} /></span></>}
            </button>;
          })}
          {pantalla === "osos" && <>
            <Zona etiqueta={t("casa.bosque.panal.oculto")} x={ESCENA_BOSQUE.panal.x} y={ESCENA_BOSQUE.panal.y} ancho={110} alto={130} onUsar={tocarPanal} />
            {!noche && <Zona etiqueta={t("casa.bosque.melisa.oculto")} x={ESCENA_BOSQUE.melisa.x} y={ESCENA_BOSQUE.melisa.y} ancho={130} alto={140} onUsar={tocarMelisa} />}
            <button type="button" className="bosque-zona" aria-label={t("casa.bosque.tronco.oculto")} style={{ left: tronco.x - 115, top: ESCENA_BOSQUE.tronco.y - 74, width: 230, height: 80 }}
              onPointerDown={tocarTronco} onClick={(event) => { if (event.detail === 0) empujarTronco(tronco.x > ESCENA_BOSQUE.roble ? -1 : 1); }} />
          </>}
          {pantalla && <>
            {noche && deCachorros && <Zona etiqueta={t("casa.bosque.luna.oculto")} x={ESCENA_BOSQUE.lunaPantalla.x} y={ESCENA_BOSQUE.lunaPantalla.y} ancho={120} alto={120} onUsar={tocarLuna} />}
            {pantalla === "zorritos" && <Zona etiqueta={t("casa.bosque.hojas.oculto")} x={ESCENA_BOSQUE.hojas.x} y={ESCENA_BOSQUE.hojas.y - 20} ancho={150} alto={90} onUsar={() => escondite ? mirarSitio("hojas") : saltarHojas()} />}
            {escondite && vistaDe(escondite.id) === pantalla && sitiosDe(especiePantalla as "lobo" | "zorro").map((s) => <Zona key={s.id} etiqueta={t("casa.bosque.escondite.sitio.oculto", { sitio: tClave(`casa.bosque.escondite.${s.id}.oculto`) })} x={s.x} y={s.y - 36} ancho={s.id === "roble" ? 100 : 130} alto={100} onUsar={() => mirarSitio(s.id)} />)}
          </>}
          {pantalla === "ciervos" && SITIOS_ARROYO.map((sitio) => <Zona key={sitio} etiqueta={t(`casa.bosque.arroyo.${sitio}.oculto`)} x={ARROYO[sitio]} y={ARROYO.y} ancho={140} alto={66} onUsar={() => tocarElArroyo(sitio)} />)}
          {dibujos.map((d) => <Zona key={d.id} etiqueta={t("casa.bosque.animal.oculto", { nombre: nombreDe(d.id) })} x={d.x - 10} y={d.y - 48} ancho={120} alto={110} onUsar={() => tocarAnimal(d.id)}
            onDedo={ANIMALES[d.id].especie === "ciervo" ? tirarDelCiervo : undefined} />)}
          {pantalla === "ciervos" && MARGARITAS.map((x, i) => <Zona key={x} etiqueta={t("casa.bosque.margarita.oculto", { numero: i + 1 })} x={x} y={MARGARITAS_PIE - 40} ancho={70} alto={80} onUsar={() => tocarMargarita(i)} />)}
          {uluAbajo && <Zona etiqueta={t("casa.bosque.animal.oculto", { nombre: nombreDe("ulu") })} x={uluAbajo.x} y={uluAbajo.y - 70} ancho={130} alto={130} onUsar={() => tocarAnimal("ulu")} />}
          {vista === "copas" && <>
            <Zona etiqueta={t("casa.bosque.bajar.oculto")} x={ESCENA_BOSQUE.flechaBajar.x} y={ESCENA_BOSQUE.flechaBajar.y} ancho={96} alto={90} onUsar={() => irAVista("claro")} clase="bosque-flecha is-bajar" />
            <Zona etiqueta={t("casa.bosque.nido.oculto")} x={ESCENA_BOSQUE.nido.x} y={ESCENA_BOSQUE.nido.y + 36} ancho={230} alto={70} onUsar={() => setDecorando((v) => !v)} />
            {ulu && !enVuelo && <Zona etiqueta={t("casa.bosque.animal.oculto", { nombre: nombreDe("ulu") })} x={ulu.x} y={ulu.y - 70} ancho={130} alto={130} onUsar={() => tocarAnimal("ulu")} />}
            {!noche && pajaritos.map((p) => <Zona key={p.i} etiqueta={t("casa.bosque.pajarito.oculto")} x={p.x} y={p.y} ancho={70} alto={60} onUsar={() => tocarPajarito(p.i)} />)}
            {ardilla && <Zona etiqueta={t("casa.bosque.ardilla.oculto")} x={ardilla.x} y={ESCENA_BOSQUE.rama.y - 40} ancho={110} alto={100} onUsar={tocarArdilla} />}
            {dejadoALaVista && <Zona etiqueta={t("casa.bosque.dejado.oculto")} x={DEJADO_EN.x} y={DEJADO_EN.y} ancho={80} alto={80} onUsar={recogerDejado} clase="bosque-brilla" />}
          </>}
          {sitiosALaVista(recogidos, bosque, vista, reloj).map((s) =>
            <Zona key={s.id} etiqueta={t("casa.bosque.recoger.oculto", { comida: tClave(`casa.bosque.comida.${s.comida}.oculto`) })} x={s.x} y={s.y} ancho={74} alto={66} onUsar={() => recogerSitio(s)} />)}
          {pantalla === "osos" && hayTarrito && <button type="button" className="bosque-zona" aria-label={t("casa.bosque.tarrito.oculto")} style={{ left: ESCENA_BOSQUE.tarrito.x - 40, top: ESCENA_BOSQUE.tarrito.y - 68, width: 80, height: 76 }}
            onPointerDown={(event) => { event.stopPropagation(); coger("miel", event); }} onClick={(event) => usarConTeclado("miel", event)} />}
          {/* Bocadillos, respuestas y rótulos, sobre cada uno. */}
          {(vista !== "copas" ? enElSuelo : ulu && !enVuelo ? [ulu] : []).map((d) => {
            const reaccion = reacciones[d.id] && reacciones[d.id]!.hasta > ahora ? reacciones[d.id] : undefined;
            const dormido = d.id === "ulu" ? !uluDespierta && !d.rama : dormidos;
            // De noche, los del claro duermen aunque el coro los despierte un momento: no piden.
            const pide = !acostando && !dormido && !(noche && d.id !== "ulu") && menu !== d.id && !reaccion && !luz ? bocadilloBosque(animalesDe(bosque)[d.id]) : null;
            const arriba = d.y - (d.id === "ulu" || d.id === "castana" || d.id === "mora" ? 190 : 135);
            return <div key={d.id} className="bosque-sobre" style={{ left: d.x, top: arriba }}>
              {pide && <span className="casa-bocadillo bosque-bocadillo" aria-hidden="true">{iconoDeNecesidad(d.id, pide)}</span>}
              {reaccion?.nam && <span className="casa-nam texto-noa" aria-hidden="true"><Texto clave="casa.comida.nam.rotulo" /></span>}
              {reaccion?.ahoraNo && <span className="bosque-no" aria-hidden="true"><Pictograma nombre="espera" /></span>}
              {reaccion?.corazon && <span className="casa-corazon" aria-hidden="true" />}
              {coro && ANIMALES[d.id].especie === "lobo" && <span className="bosque-grito texto-noa pequeno" aria-hidden="true"><Texto clave="casa.bosque.aullido.rotulo" /></span>}
              {d.id === "ulu" && reaccion?.pose === "jugar" && <span className="bosque-grito texto-noa pequeno" aria-hidden="true"><Texto clave="casa.bosque.ulular.rotulo" /></span>}
            </div>;
          })}
          {vecino && <p className="sr-only" role="status">{t("casa.bosque.visita.oculto", { nombre: nombreDe(vecino.id) })}</p>}
          {pillada && <p className="bosque-pillada texto-noa" role="status" style={{ left: ESCENA_BOSQUE.roble, top: 120 }}><Texto clave="casa.bosque.pillada.rotulo" /></p>}
          {vuelo && <span key={vuelo.id} className="bosque-salto" style={{ left: vuelo.x, top: vuelo.y }} aria-hidden="true"><IconoComida comida={vuelo.comida} lado={60} /></span>}
        </div>
        {menu && <div style={ICONOS}><MenuGatito nombre={nombreDe(menu)} x={enPantalla(posicion(menu).x, 0).left} y={posicion(menu).y * medidas.escala} alto={110 * medidas.escala} anchoVisor={medidas.anchoVisor} onAcariciar={() => acariciar(menu)} extras={extrasDelMenu(menu)} /></div>}
        {cartel && cartel.hasta > ahora && <div className={`bosque-cartel${cartel.tipo === "amigo" || cartel.tipo === "aprendido" ? " is-tarjeta" : ""}${luz ? " is-bajo" : ""}`} role="status">
          {(cartel.tipo === "amigo" || cartel.tipo === "aprendido") && cartel.id && <RetratoAnimal id={cartel.id} lado={72} />}
          <p className="texto-noa"><Texto clave={cartel.tipo === "donde" ? "casa.bosque.escondite.donde.rotulo" : cartel.tipo === "pillado" ? "casa.bosque.escondite.pillado.rotulo"
            : cartel.tipo === "amigo" ? "casa.bosque.mejorAmigo.rotulo" : cartel.tipo === "aprendido" ? "casa.bosque.truco.aprendido.rotulo"
              : cartel.tipo === "pata" || cartel.tipo === "voltereta" || cartel.tipo === "loca" || cartel.tipo === "salto" || cartel.tipo === "baile" ? `casa.bosque.truco.${cartel.tipo}.rotulo` : `casa.bosque.linterna.${cartel.tipo}.rotulo`} /></p>
        </div>}
        {luz && <div className="bosque-coleccion" role="img" aria-label={t("casa.bosque.linterna.coleccion.oculto", { vistos: bosque.linterna?.length ?? 0, total: ANIMALITOS.length })}>
          {ANIMALITOS.map((id) => <span key={id} className={bosque.linterna?.includes(id) ? "is-visto" : ""}><IconoAnimalito id={id} lado={44} /></span>)}
        </div>}
        {vista === "claro" && camX > 1 && <span className="casa-borde is-izquierda" aria-hidden="true"><button type="button" tabIndex={-1} className="casa-flecha" onClick={() => setCentro(limitar(camX - anchoVisible * 0.6) + anchoVisible / 2)} /></span>}
        {vista === "claro" && camX < anchoEscena - anchoVisible - 1 && <span className="casa-borde is-derecha" aria-hidden="true"><button type="button" tabIndex={-1} className="casa-flecha" onClick={() => setCentro(limitar(camX + anchoVisible * 0.6) + anchoVisible / 2)} /></span>}
        {vista === "claro" && SALIDAS.map((salida) => {
          const abierta = salidaAbierta(bosque, levelStats, salida.vista);
          const nueva = llegadasBosque(bosque, levelStats, salida.vista).length > 0;
          return <button key={salida.vista} type="button" className={`bosque-salida is-${salida.lado}${abierta ? "" : " is-tapada"}${nueva ? " bosque-brilla" : ""}`} style={ICONOS}
            disabled={!abierta} aria-label={t(`casa.bosque.salida.${salida.vista}.${abierta ? "ir" : "tapada"}.oculto`)} onClick={() => irAVista(salida.vista)}>
            {abierta && <><RetratoAnimal id={salida.cara} lado={56} /><span className="texto-noa pequeno" aria-hidden="true"><Texto clave={`casa.bosque.salida.${salida.vista}.rotulo`} /></span></>}
          </button>;
        })}
        {pantalla && <BotonControl className="bosque-al-claro" pictograma="vuelve" etiqueta="casa.bosque.alClaro.oculto" onClick={() => irAVista("claro")} />}
        {avisos}
        {flash > 0 && <span key={flash} className="casa-flash" aria-hidden="true"><i className="casa-foto-vuela" /></span>}
      </div>
      {decorando && vista === "copas" ? <div className="casa-bandeja is-decorar bosque-nido-bandeja" role="toolbar" aria-label={t("casa.bosque.nido.bandeja.oculto")}>
        <span className="bosque-partes">
          <BotonControl className="casa-bandeja-modo" pictograma="vuelve" etiqueta="casa.bosque.nido.salir.oculto" onClick={() => setDecorando(false)} />
          {(["lecho", "adorno"] as const).map((cual) => <button key={cual} type="button" className={`casa-bandeja-objeto casa-version${parte === cual ? " is-puesta" : ""}`} aria-pressed={parte === cual}
            aria-label={tClave(`casa.bosque.nido.${cual}.oculto`)} onClick={() => setParte(cual)}><IconoNido nido={nido} parte={cual} /></button>)}
        </span>
        {VERSIONES.map((version) => {
          const falta = !ganada(version, parte);
          return <button key={`${parte}-${version}`} type="button" className={`casa-bandeja-objeto casa-version${nido[parte] === version ? " is-puesta" : ""}${falta ? " is-por-ganar" : ""}${meneoNido === version ? " is-meneo" : ""}`}
            aria-pressed={nido[parte] === version} aria-label={t(falta ? "casa.bosque.nido.porGanar.oculto" : "casa.bosque.nido.version.oculto", { parte: tClave(`casa.bosque.nido.${parte}.oculto`), numero: version + 1 })}
            onClick={() => ponerVersion(version)}><IconoNido nido={{ ...nido, [parte]: version }} parte={parte} /></button>;
        })}
      </div> : <div className="casa-bandeja bosque-bandeja" role="toolbar" aria-label={t("casa.bosque.bandeja.oculto")}>
        <span className="casa-bandeja-modos">
          {vista !== "copas" && puedeDormir && !acostando && <button type="button" className="boton-control casa-bandeja-modo casa-dormir" aria-label={t("casa.dormir.empezar.oculto")} onClick={onDormir}><Pictograma nombre="estrella" /></button>}
          {vista === "copas" && <BotonControl className="casa-bandeja-modo" pictograma="flor" etiqueta="casa.bosque.nido.boton.oculto" onClick={() => { setDecorando(true); setMenu(null); }} />}
          <BotonControl className="casa-bandeja-modo" pictograma="marco" etiqueta="casa.bosque.foto.oculto" onClick={hacerFoto} />
          {vista !== "claro" ? <button type="button" className="boton-control casa-bandeja-modo" aria-label={t(vista === "copas" ? "casa.bosque.bajar.oculto" : "casa.bosque.alClaro.oculto")} onClick={() => irAVista("claro")}><Pictograma nombre="vuelve" /></button>
            : <BotonControl className="casa-bandeja-modo" pictograma="inicio" etiqueta="casa.bosque.volver.oculto" onClick={onSalir} />}
        </span>
        {(vista !== "copas" ? COMIDAS_BOSQUE : (["bellota"] as const)).map((comida) => <button key={comida} type="button" className={`casa-bandeja-objeto bosque-cesta${arrastre?.tipo === comida ? " is-cogido" : ""}${cesta[comida] ? "" : " is-vacia"}`}
          aria-label={t("casa.bosque.cesta.oculto", { comida: tClave(`casa.bosque.comida.${comida}.oculto`), cuantas: cesta[comida] })} onPointerDown={(event) => coger(comida, event)} onClick={(event) => usarConTeclado(comida, event)}>
          <IconoComida comida={comida} apagada={!cesta[comida]} />
          <b className="bosque-cuantas" data-lleno={cesta[comida] >= MAX_CESTA}>{cesta[comida]}</b>
        </button>)}
        {noche && vista !== "ciervos" && vista !== "osos" ? <button type="button" className={`casa-bandeja-objeto${arrastre?.tipo === "linterna" || linternaFija ? " is-cogido" : ""}`} aria-label={t("casa.bosque.linterna.oculto")} aria-pressed={linternaFija} onPointerDown={(event) => coger("linterna", event)} onClick={(event) => usarConTeclado("linterna", event)}><IconoLinterna /></button>
          : !noche && deCachorros && aqui.length > 0 && seEsconden(presentes) === especiePantalla && <button type="button" className="casa-bandeja-objeto" aria-label={t("casa.bosque.escondite.lupa.oculto")} onClick={buscarEscondido}><IconoLupa /></button>}
        {vista === "zorritos" && !noche && aqui.length > 0 && <button type="button" className={`casa-bandeja-objeto${arrastre?.tipo === "pelota" ? " is-cogido" : ""}`} aria-label={t("casa.bosque.pelota.oculto")} onPointerDown={(event) => coger("pelota", event)} onClick={(event) => usarConTeclado("pelota", event)}><IconoPelota /></button>}
        {vista === "ciervos" && !noche && aqui.length > 0 && <button type="button" className={`casa-bandeja-objeto${arrastre?.tipo === "aro" ? " is-cogido" : ""}`} aria-label={t("casa.bosque.aro.oculto")} onPointerDown={(event) => coger("aro", event)} onClick={(event) => usarConTeclado("aro", event)}><IconoAro /></button>}
        {vista === "ciervos" && coronaSuelta && <button type="button" className={`casa-bandeja-objeto${arrastre?.tipo === "corona" ? " is-cogido" : ""}`} aria-label={t("casa.bosque.corona.oculto")} onPointerDown={(event) => coger("corona", event)} onClick={(event) => usarConTeclado("corona", event)}><IconoCorona /></button>}
        {vista === "lobitos" && <button type="button" className={`casa-bandeja-objeto${arrastre?.tipo === "palo" ? " is-cogido" : ""}`} aria-label={t("casa.bosque.palo.oculto")} onPointerDown={(event) => coger("palo", event)} onClick={(event) => usarConTeclado("palo", event)}><IconoPalo /></button>}
        {vista === "copas" && <button type="button" className={`casa-bandeja-objeto${arrastre?.tipo === "pluma" ? " is-cogido" : ""}`} aria-label={t("casa.bosque.pluma.oculto")} onPointerDown={(event) => coger("pluma", event)} onClick={(event) => usarConTeclado("pluma", event)}><IconoPluma /></button>}
      </div>}
    </div>
    {arrastre && <span className="bosque-arrastrado" style={{ left: arrastre.x, top: arrastre.y }} aria-hidden="true">
      {arrastre.tipo === "miel" ? <IconoMiel lado={72} /> : arrastre.tipo === "aro" ? <IconoAro lado={64} /> : arrastre.tipo === "corona" ? <IconoCorona lado={72} /> : arrastre.tipo === "pelota" ? <IconoPelota lado={64} /> : arrastre.tipo === "linterna" ? <IconoLinterna lado={72} /> : arrastre.tipo === "palo" ? <IconoPalo lado={64} /> : arrastre.tipo === "pluma" ? <IconoPluma lado={64} /> : <IconoComida comida={arrastre.tipo} lado={64} />}
    </span>}
    {llegando.length > 0 && <Ventana id="bosque-llegada" titulo="casa.bosque.llegada.titulo.rotulo" celebracion onClose={recibir}
      botones={<Boton tipo="seguir" clave="casa.bosque.llegada.sigue.rotulo" data-gamepad-default onClick={recibir} />}>
      <div className="ventana-dibujo bosque-llegada-dibujo">{llegando.map((id) => <RetratoAnimal key={id} id={id} lado={110} />)}</div>
      <p className="juntos">{tClave(`casa.bosque.llegada.${llegadaTexto}.juntos`)}</p>
    </Ventana>}
  </>;
}
