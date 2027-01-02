import "../../textos/zonas/casa";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { Arrastrado, BandejaBosque, BandejaNido, type Juguete } from "./BosqueBandeja";
import { azar, instante, useEscenario, usePonerEscenario, type Andarines } from "./bosqueEscenario.ts";
import { CartelBosque, ColeccionLinterna, ICONOS, LlegadaBosque, nombreDe, SobreLosAnimales, TableroBosque } from "./BosquePiezas";
import type { CasaProgress } from "../casa/casa";
import {
  ANIMALES, animalesDe, cambiarNido, cestaDe, DEL_CLARO, delaVista, DESPIERTO_MS, ESCENA_BOSQUE, estaListo, listosDe, llegadasBosque, MAX_CESTA, meterAnimales, nidoDe, nuevoAndarin,
  pasear, pistaDeComida, presentesEnBosque, RECARGA_MS, recoger, salidaAbierta, SITIOS_BOSQUE, uluDespierto, vistaDe,
  type BosqueProgress, type ComidaBosque, type IdAnimalBosque, type Nido, type ParteNido, type Recogidos, type SitioBosque, type Vista,
} from "./casaBosque.ts";
import { pintarClaro, pintarCopas, pintarPantalla, type CosaEnEscena, type LinternaEnEscena } from "./casaBosqueArte.ts";
import { IconoAla, IconoComida, RetratoAnimal } from "./casaBosqueDibujos.tsx";
import { elencoDelBosque } from "./casaBosqueElenco.ts";
import { ANIMALITOS, CORAZONES_TRUCO, huellasHacia, RADIO_LUZ, sabeTruco, seEsconden, TRUCO_MS, trucoDe, type IdSitio } from "./casaBosqueMejoras.ts";
import { crearMusicaBosque, type MusicaBosque } from "./casaBosqueMusica.ts";
import type { Clima } from "../casa/casaClima.ts";
import { ANCHO_CLARO, ANCHO_COPAS } from "./casaEstanque.ts";
import { MUNDO_AGUILA } from "./casaFauna.ts";
import type { FotoCasa } from "../casa/casaFoto.ts";
import { mundoCompleto } from "../casa/casaRescate.ts";
import type { SonidoBosque } from "../casa/casaSonido.ts";
import { MenuGatito } from "../casa/MenuGatito";
import type { RegalosProgress } from "../progreso/regalos.ts";
import { useArrastreBosque } from "./useArrastreBosque.ts";
import { useAvellana } from "./useAvellana.ts";
import { useCachorrosBosque } from "./useCachorrosBosque.ts";
import { useCiervosBosque } from "./useCiervosBosque.ts";
import { useCuidadosBosque, vozDe } from "./useCuidadosBosque.ts";
import { useEstanqueBosque } from "./useEstanqueBosque.ts";
import { useMejorasBosque, VOCES } from "./useMejorasBosque.ts";
import { useOsosBosque } from "./useOsosBosque.ts";
import { useTemporizadores } from "../comun/useTemporizadores";
import { ZonasBosque } from "./ZonasBosque";
import { BotonControl, Pictograma, Texto } from "../../textos/Texto";
import { t } from "../../textos/index.ts";
import "./casaBosque.css";

const PASO_MS = 80;
const CORO_MS = 3000;
const PAJARITO_FUERA_MS = 6000;
const UMBRAL_DESLIZAR = 6;

/** Lo recogido en esta sesión del navegador: no se guarda, pero sobrevive a salir y volver a entrar. */
let recogidosDeLaSesion: Recogidos = {};
function apuntarRecogido(id: string, reloj: number): Recogidos {
  recogidosDeLaSesion = { ...recogidosDeLaSesion, [id]: reloj };
  return recogidosDeLaSesion;
}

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

/** Las pantallas a las que se sale por los lados del claro, fijas en la vista. */
const SALIDAS = [{ vista: "lobitos", cara: "nube", lado: "izquierda" }, { vista: "zorritos", cara: "chispa", lado: "derecha" }] as const;

/**
 * El bosque de la casa (mapa «El bosque de la casa»): el claro, centro del bosque, las pantallas de los lobitos, los
 * zorritos, los ciervos y los osos y, con la flecha del roble, las copas de Ulu. Aquí se junta todo: las reglas son de
 * `casaBosque.ts`; los juegos de cada especie, de sus ganchos (`useCachorrosBosque`, `useCiervosBosque`, `useOsosBosque`),
 * y el dibujo, de `casaBosqueArte.ts`.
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
  /** El reloj de pared, para cuándo vuelven a salir las cosas. */
  const [reloj, setReloj] = useState(() => Date.now());
  const malTiempo = clima === "lluvia" || clima === "nieve";
  const camara = { x: camX, ancho: anchoVisible };
  const estanque = useEstanqueBosque({ ahora, vista, noche, clima, reduceMotion, hayAguila: mundoCompleto(levelStats, MUNDO_AGUILA), camara, sonar, temporizadores });
  const [andarines, setAndarines] = useState<Andarines>({});
  const andarinesRef = useRef(andarines);
  useEffect(() => { andarinesRef.current = andarines; }, [andarines]);
  const [menu, setMenu] = useState<IdAnimalBosque | null>(null);
  const cerrarMenu = () => setMenu(null);

  // --- Los juegos de cada especie y los cuidados -----------------------------------------------------------------------
  const escenario = useEscenario();
  const cuidados = useCuidadosBosque(escenario);
  const { reacciones, reaccionesRef, reaccionar } = cuidados;
  const cachorros = useCachorrosBosque(escenario);
  const ciervos = useCiervosBosque(escenario);
  const osos = useOsosBosque(escenario);

  const [recogidos, setRecogidos] = useState<Recogidos>(recogidosDeLaSesion);
  /** Lo que salta a la cesta. */
  const [vuelo, setVuelo] = useState<{ comida: ComidaBosque; x: number; y: number; id: number } | null>(null);
  const [pista, setPista] = useState<{ comida: ComidaBosque; hasta: number } | null>(null);
  const [coroHasta, setCoroHasta] = useState(0);
  const [uluHasta, setUluHasta] = useState(0);
  const [pajaritosFuera, setPajaritosFuera] = useState<number[]>([0, 0, 0]);
  const [decorando, setDecorando] = useState(false);
  const [parte, setParte] = useState<ParteNido>("lecho");
  const [flash, setFlash] = useState(0);
  const [llegando, setLlegando] = useState<IdAnimalBosque[]>(() => llegadasBosque(casa.bosque, levelStats, irA ? vistaDe(irA) : vistaInicial));

  const presentes = presentesEnBosque(bosque);
  /** Los de la pantalla que se ve (en el claro y las copas, ninguno). */
  const aqui = delaVista(vista, presentes).filter((id) => DEL_CLARO.includes(id));
  const pantalla = vista !== "claro" && vista !== "copas" ? vista : null;
  const ciervosAbiertos = salidaAbierta(bosque, levelStats, "ciervos");
  const ososAbiertos = salidaAbierta(bosque, levelStats, "osos");
  const hayUlu = presentes.includes("ulu");
  const cesta = cestaDe(bosque);
  const nido = nidoDe(bosque);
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
    cerrarMenu();
    cachorros.dejar();
    ciervos.dejar();
    osos.dejar();
    setCoroHasta(0);
    // La linterna es del claro, las copas y los cachorros.
    if (nueva === "ciervos" || nueva === "osos") arrastres.apagarFija();
    setDecorando(false);
    arrastres.dejar();
    const nuevas = llegadasDe(nueva);
    if (nuevas.length) setLlegando(nuevas);
  };
  const recibir = () => {
    cambiar(meterAnimales(bosqueRef.current, llegando, hora()));
    sonar(VOCES[ANIMALES[llegando[0]].especie]);
    setLlegando([]);
  };

  // --- Las mejoras: escenas, trucos, escondite, vuelo y linterna -------------------------------------------------------
  const mejoras = useMejorasBosque({ bosqueRef, cambiar, sonar, temporizadores, reduceMotion, hora, onJugado: (id) => escenario.current!.cuidados.haJugado(id) });
  const { escena, vecino, trucos, escondite, vuelo: vueloUlu, ramaHasta, fiesta, cartel, luz, hallazgos, saludan } = mejoras;
  const enFiesta = fiesta > ahora;
  const enVuelo = vueloUlu !== null;
  const uluEnRama = vista === "claro" && hayUlu && ramaHasta > ahora;
  const avellana = useAvellana({ bosque, bosqueRef, cambiar, sonar, temporizadores, puedeVenir: vista === "copas" && !llegando.length && !enVuelo });

  // --- Lo que se coge de la bandeja ------------------------------------------------------------------------------------
  const visorRef = useRef<HTMLDivElement>(null);
  const despertarUlu = (ms = DESPIERTO_MS) => setUluHasta(instante() + ms);
  /** Los del suelo, sin el que se esconde, y Ulu si ha bajado; en las copas, Ulu. */
  const aMano: IdAnimalBosque[] = [...aqui.filter((id) => escondite?.id !== id), ...(uluEnRama ? ["ulu" as const] : [])];
  const arrastres = useArrastreBosque({
    escenario, visorRef, escala: medidas.escala, anchoEscena, cesta, cachorros, ciervos, osos,
    alcance: vista === "copas" ? { dedo: hayUlu && !enVuelo ? ["ulu"] : [], teclado: hayUlu ? ["ulu"] : [] } : { dedo: aMano, teclado: dormidos ? [] : aMano },
    ulu: { hay: hayUlu, despierto: uluDespierta, enRama: uluEnRama, despertar: despertarUlu },
    linterna: { alumbrar: mejoras.alumbrarEn, apagar: mejoras.apagar },
    onToque: () => musicaRef.current?.empezar(),
    // Sin ninguna: los sitios donde la hay brillan un rato.
    onFalta: (comida) => {
      setPista({ comida, hasta: ahora + 3000 });
      if (vista !== "claro" && !listosDe(recogidos, comida, reloj).some((s) => s.vista === vista)) irAVista("claro");
      sonar("nada");
    },
  });
  const { arrastre, linternaFija } = arrastres;

  // --- Dónde está cada uno ---------------------------------------------------------------------------------------------
  const { dibujos, ulu, uluAbajo, enElSuelo, conVisita, posicion } = elencoDelBosque({
    ahora, bosque, vista, aqui, andarines, reacciones, noche, coro, dormidos, malTiempo, reduceMotion,
    palo: cachorros.palo, hojas: cachorros.hojas, pelota: cachorros.pelota, aro: ciervos.aro, prado: ciervos.prado, coronas: ciervos.coronas, tronco: osos.tronco, abrazo: osos.abrazo,
    escena, vecino, trucos, escondite, enFiesta,
    alumbrado: (x, y) => Boolean(luz && Math.hypot(luz.x - x, luz.y - (y - 45)) < RADIO_LUZ * 0.75),
    ulu: { hay: hayUlu, despierto: uluDespierta, vuelaDesde: vueloUlu, enRama: uluEnRama, giro: arrastres.giroUlu, aguila: vista === "copas" && uluDespierta && !arrastre ? estanque.cielo.aguila : null },
  });
  const enEscena = (clienteX: number, clienteY: number) => {
    const caja = visorRef.current!.getBoundingClientRect();
    return { x: camX + (clienteX - caja.left) / medidas.escala, y: (clienteY - caja.top) / medidas.escala };
  };
  usePonerEscenario(escenario, {
    bosque, bosqueRef, cambiar, vista, aqui, dibujos, posicion, noche, dormidos, clima, malTiempo, reduceMotion, camara, enEscena, trucos, escondite, hora, sonar, temporizadores,
    cerrarMenu, cortar: mejoras.cortar, cuidados,
  });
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
      pintarClaro(g, { ...comun, animales: enElSuelo, cosas: cosasDe("claro"), confeti, linterna, estanque: estanque.enEscena, aguila: estanque.cielo, ciervos: ciervosAbiertos, osos: ososAbiertos });
    } else if (pantalla) {
      const { aro, capullos, ondas } = ciervos, { palo, hojas, pelota } = cachorros, { tronco, melisa } = osos;
      pintarPantalla(g, {
        ...comun, vista: pantalla, animales: conVisita, palo: palo?.fase === "va" ? palo.a : null, revuelo: hojas?.fase === "salta", aro: aro && { x: aro.x, y: aro.y },
        prado: pantalla === "ciervos" ? { capullos, ondas: ondas.filter((o) => ahora - o.desde < 900).map((o) => ({ x: o.x, y: o.y, p: (ahora - o.desde) / 900 })) } : null,
        osos: pantalla === "osos" ? {
          tronco: { x: tronco.x, rueda: tronco.rueda }, tarrito: osos.hayTarrito && arrastre?.cosa !== "miel",
          melisa: noche ? null : melisa.hasta > ahora ? (reduceMotion || Math.floor((ahora - melisa.desde) / 300) % 2 === 0 ? melisa.pose : 4) : 0,
          nariz: escena?.tipo === "abejas" ? escena.mariposa : null,
        } : undefined,
        escondite: escondite && vistaDe(escondite.id) === pantalla ? { ...escondite, huellas: huellasHacia(escondite), pista: ahora >= mejoras.pista } : null,
        pelota: pelota ? { ...pelota.juego.bola, detras: pelota.juego.fase === "sujeta" } : null, mariposa: escena?.tipo === "abejas" ? null : escena?.mariposa, confeti, linterna,
      });
    } else {
      const { ardilla } = avellana;
      pintarCopas(g, { ...comun, aguila: estanque.cielo, ulu, nido, cosas: cosasDe("copas"), ardilla: ardilla ? { x: ardilla.x, mira: 1, lleva: ardilla.lleva } : null, dejado: avellana.dejado, pajaritos, confeti, linterna });
    }
  });

  // --- Tocar -----------------------------------------------------------------------------------------------------------
  /** Tocar a un animal sin mover: Ulu dormido se despierta un rato; el resto abre su menú. */
  const tocarAnimal = (id: IdAnimalBosque) => {
    if (ciervos.acabaDeTirar()) return;
    if (id === "ulu" && !uluDespierta) {
      despertarUlu();
      sonar("ulu");
      return;
    }
    if (id !== "ulu" && dormidos) return;
    if (id === "ulu" && enVuelo) return;
    mejoras.cortar();
    setMenu(id);
    if (id === "mora") osos.abrazar();
    // Trébol imita a su madre: cuando Noa toca a Castaña, da un brinco detrás.
    if (id === "castana" && aqui.includes("trebol") && !ciervos.saltaElAro("trebol")) {
      temporizadores.despues(500, () => { reaccionar("trebol", { pose: "jugar" }, 900); sonar("berrido"); });
    }
  };
  /** Los botones del menú además de la caricia: el vuelo de Ulu (en las copas) y el truco, si ya lo sabe. */
  const extrasDelMenu = (id: IdAnimalBosque) => [
    ...(vista === "ciervos" && !noche && !ciervos.aro && ciervos.prado?.tipo !== "arroyo" && !aqui.some((otro) => trucos[otro] && trucos[otro]!.hasta > ahora) ? [{ clave: "ven", etiqueta: t("casa.bosque.ven.oculto"), dibujo: <span className="texto-noa pequeno" aria-hidden="true"><Texto clave="casa.bosque.ven.rotulo" /></span>, onUsar: () => { cerrarMenu(); ciervos.pedirVen(); } }] : []),
    ...(id === "ulu" && vista === "copas" ? [{ clave: "vuela", etiqueta: t("casa.bosque.vuela.oculto"), dibujo: <IconoAla />, onUsar: () => { cerrarMenu(); mejoras.volar(); } }] : []),
    ...(sabeTruco(animalesDe(bosque)[id]) ? [{
      clave: "truco", etiqueta: t("casa.bosque.truco.oculto", { nombre: nombreDe(id) }), dibujo: <span className="bosque-estrella" aria-hidden="true"><Pictograma nombre="estrella" /></span>,
      onUsar: () => {
        cerrarMenu();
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
  /** Al águila se la saluda: Ulu, si está, se despierta a mirarla. */
  const saludarAlAguila = () => {
    cerrarMenu();
    estanque.saludarAlAguila();
    if (hayUlu) { despertarUlu(6000); if (vista === "copas" || uluEnRama) reaccionar("ulu", { pose: "feliz" }, 1200); }
  };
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
  const tocarPajarito = (i: number) => {
    setPajaritosFuera((antes) => antes.map((hasta, indice) => indice === i ? performance.now() + PAJARITO_FUERA_MS : hasta));
    sonar("pio");
  };

  // --- El tiempo -------------------------------------------------------------------------------------------------------
  const pasoRef = useRef<(ms: number, momento: number) => void>(() => {});
  useEffect(() => {
    pasoRef.current = (ms, momento) => {
      const actuales = { ...andarinesRef.current };
      presentesEnBosque(bosqueRef.current).filter((id) => DEL_CLARO.includes(id)).forEach((id, indice) => {
        const andarin = actuales[id] ?? nuevoAndarin(id, indice, momento);
        const llevado = ciervos.llevar(id, andarin, ms, momento) ?? osos.llevar(id, andarin, actuales, ms, momento) ?? cachorros.llevar(id, andarin, ms, momento);
        const quieto = noche || menu === id || (reaccionesRef.current[id]?.hasta ?? 0) > momento || (trucos[id]?.hasta ?? 0) > momento || fiesta > momento;
        actuales[id] = llevado ?? (quieto ? andarin : pasear(id, andarin, reduceMotion ? 10_000 : ms, momento, Math.random, malTiempo, actuales.castana));
      });
      osos.paso(actuales, momento);
      ciervos.paso(actuales, ms, momento);
      estanque.paso(ms, momento);
      cachorros.paso(actuales, ms, momento);
      mejoras.paso({
        ms, momento, vista, coronas: ciervos.coronasRef.current, noche, malTiempo, andarines: actuales, camara,
        quieto: Boolean(menu || arrastre || cachorros.ocupado() || ciervos.ocupado() || osos.ocupado() || decorando || coro), llegando: llegando.length > 0,
      });
      andarinesRef.current = actuales;
      setAndarines(actuales);
      // Cerca del borde, la linterna arrastra la vista.
      if (luz && arrastre && vista === "claro") {
        const margen = 110;
        const empuje = luz.x - camX < margen ? -1 : camX + anchoVisible - luz.x < margen ? 1 : 0;
        if (empuje) setCentro(limitar(camX + empuje * 24) + anchoVisible / 2);
      }
      avellana.paso(ms);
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

  // --- Dedo ------------------------------------------------------------------------------------------------------------
  const dedoRef = useRef<{ clienteX: number; vista: number; movido: boolean } | null>(null);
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
      cerrarMenu();
      setCentro(limitar(dedo.vista - distancia / medidas.escala) + anchoVisible / 2);
    }
  };
  /** Tras deslizar, el toque que queda no cuenta. */
  const sinDeslizar = (event: ReactMouseEvent) => {
    if (dedoRef.current?.movido) { event.stopPropagation(); event.preventDefault(); }
    dedoRef.current = null;
  };

  // --- Teclado ---------------------------------------------------------------------------------------------------------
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
      if (linternaFija) arrastres.apagarFija();
      else if (menu) cerrarMenu();
      else if (decorando) setDecorando(false);
      else if (vista !== "claro") irAVista("claro");
      else onSalir();
    };
  });
  useEffect(() => {
    const tecla = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !document.querySelector("[role=dialog]")) { event.preventDefault(); event.stopPropagation(); atrasRef.current(); }
      else if (linternaFija && noche && event.key.startsWith("Arrow")) {
        event.preventDefault();
        event.stopPropagation();
        moverLuzRef.current(event.key);
      } else if ((event.key === "ArrowLeft" || event.key === "ArrowRight") && vista === "claro") {
        setCentro((actual) => limitar(actual - anchoVisible / 2 + (event.key === "ArrowLeft" ? -160 : 160)) + anchoVisible / 2);
      }
    };
    window.addEventListener("keydown", tecla, true);
    return () => window.removeEventListener("keydown", tecla, true);
  }, [limitar, anchoVisible, linternaFija, noche, vista]);

  // --- Fotos -----------------------------------------------------------------------------------------------------------
  const hacerFoto = () => {
    const anchoFoto = vista !== "claro" ? ESCENA_BOSQUE.anchoPantalla : Math.min(ESCENA_BOSQUE.ancho, Math.max(anchoVisible, ESCENA_BOSQUE.anchoPantalla));
    const x = vista !== "claro" ? ESCENA_BOSQUE.roble - anchoFoto / 2 : Math.max(0, Math.min(anchoEscena - anchoFoto, camX + anchoVisible / 2 - anchoFoto / 2));
    const animales = (vista === "copas" ? (ulu ? [ulu] : []) : conVisita).map((d) => ({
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

  // --- Nido y tablero --------------------------------------------------------------------------------------------------
  const estrenarNido = (cual: ParteNido, version: Nido[ParteNido]) => {
    cambiar(cambiarNido(bosqueRef.current, cual, version));
    sonar("campanita");
    // Ulu estrena el nido acomodándose.
    if (hayUlu) { despertarUlu(4000); reaccionar("ulu", { pose: "feliz" }, 1200); }
  };
  const verAnimal = (id: IdAnimalBosque) => {
    if (vista !== vistaDe(id)) irAVista(vistaDe(id));
    reaccionar(id, { pose: "feliz" }, 900);
    sonar(vozDe(id));
  };
  const juguetes: Juguete[] = [];
  if (vista === "zorritos" && !noche && aqui.length) juguetes.push("pelota");
  if (vista === "ciervos" && !noche && aqui.length) juguetes.push("aro");
  if (vista === "ciervos" && ciervos.coronaSuelta) juguetes.push("corona");
  if (vista === "lobitos") juguetes.push("palo");
  if (vista === "copas") juguetes.push("pluma");
  const especie = vista === "lobitos" ? "lobo" : vista === "zorritos" ? "zorro" : null;

  return <>
    <BotonControl className="casa-salir" pictograma="vuelve" etiqueta="casa.bosque.volver.oculto" onClick={onSalir} />
    {medidas.retrato && <div className="casa-modos"><h2 className="bosque-titulo texto-noa titulo"><Texto clave="casa.bosque.titulo.rotulo" /></h2></div>}
    {medidas.retrato && <TableroBosque bosque={bosque} presentes={presentes} levelStats={levelStats} acostando={acostando} onVer={verAnimal} onVista={irAVista} />}
    <div className="casa-marco game-frame" style={estiloMarco}>
      <div className="casa-visor" ref={visorRef} style={{ width: medidas.anchoVisor, height: ESCENA_BOSQUE.alto * medidas.escala }}>
        <div className={`casa-escena bosque-escena${reduceMotion ? " is-quieta" : ""}`} role="group" aria-label={t(`casa.bosque.${vista}.oculto`)}
          style={{ width: anchoEscena, height: ESCENA_BOSQUE.alto, transform: `translate(${-camX * medidas.escala}px, 0) scale(${medidas.escala})`, ...ICONOS }}
          onPointerDown={empezarDedo} onPointerMove={moverDedo} onClickCapture={sinDeslizar}>
          <canvas ref={lienzoRef} className="bosque-lienzo" width={anchoEscena} height={ESCENA_BOSQUE.alto} aria-hidden="true" />
          <ZonasBosque bosque={bosque} levelStats={levelStats} vista={vista} noche={noche} anchoEscena={anchoEscena} dibujos={dibujos} uluEnNido={enVuelo ? null : ulu} uluAbajo={uluAbajo}
            pajaritos={pajaritos} recogidos={recogidos} reloj={reloj} escondite={escondite} estanque={estanque} avellana={avellana} ciervos={ciervos} osos={osos}
            onVista={irAVista} onSalir={onSalir} onLuna={tocarLuna} onAguila={saludarAlAguila} onRana={(id) => { cerrarMenu(); estanque.tocarLaRana(id); }} onTortuga={(id) => { cerrarMenu(); estanque.tocarLaTortuga(id); }}
            onAnimal={tocarAnimal} onHojas={cachorros.saltarHojas} onMirar={mirarSitio} onNido={() => setDecorando((antes) => !antes)} onPajarito={tocarPajarito} onRecoger={recogerSitio} />
          {pantalla === "osos" && osos.hayTarrito && <button type="button" className="bosque-zona" aria-label={t("casa.bosque.tarrito.oculto")} style={{ left: ESCENA_BOSQUE.tarrito.x - 40, top: ESCENA_BOSQUE.tarrito.y - 68, width: 80, height: 76 }}
            onPointerDown={(event) => { event.stopPropagation(); arrastres.coger("miel", event); }} onClick={(event) => arrastres.usarConTeclado("miel", event)} />}
          {/* De noche, los del claro duermen aunque el coro los despierte un momento: no piden. */}
          <SobreLosAnimales bosque={bosque} animales={vista !== "copas" ? enElSuelo : ulu && !enVuelo ? [ulu] : []} reacciones={reacciones} ahora={ahora} coro={coro}
            duerme={(d) => d.id === "ulu" ? !uluDespierta && !d.rama : noche} puedePedir={(d) => !acostando && menu !== d.id && !luz} />
          {vecino && <p className="sr-only" role="status">{t("casa.bosque.visita.oculto", { nombre: nombreDe(vecino.id) })}</p>}
          {avellana.pillada && <p className="bosque-pillada texto-noa" role="status" style={{ left: ESCENA_BOSQUE.roble, top: 120 }}><Texto clave="casa.bosque.pillada.rotulo" /></p>}
          {vuelo && <span key={vuelo.id} className="bosque-salto" style={{ left: vuelo.x, top: vuelo.y }} aria-hidden="true"><IconoComida comida={vuelo.comida} lado={60} /></span>}
        </div>
        {menu && <div style={ICONOS}><MenuGatito nombre={nombreDe(menu)} x={(posicion(menu).x - camX) * medidas.escala} y={posicion(menu).y * medidas.escala} alto={110 * medidas.escala} anchoVisor={medidas.anchoVisor} onAcariciar={() => cuidados.acariciar(menu)} extras={extrasDelMenu(menu)} /></div>}
        {cartel && cartel.hasta > ahora && <CartelBosque cartel={cartel} bajo={Boolean(luz)} />}
        {luz && <ColeccionLinterna vistos={bosque.linterna} />}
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
      {decorando && vista === "copas"
        ? <BandejaNido nido={nido} parte={parte} onParte={setParte} regalos={regalos} temporizadores={temporizadores} onPoner={estrenarNido} onSalir={() => setDecorando(false)} />
        : <BandejaBosque vista={vista} noche={noche} cesta={cesta} estrella={vista !== "copas" && puedeDormir && !acostando} cogido={arrastre?.cosa ?? null} linternaFija={linternaFija}
          juguetes={juguetes} hayLupa={!noche && especie !== null && aqui.length > 0 && seEsconden(presentes) === especie}
          onCoger={arrastres.coger} onTeclado={arrastres.usarConTeclado} onBuscar={() => { cerrarMenu(); mejoras.buscar(); }} onDormir={onDormir} onDecorar={() => { setDecorando(true); cerrarMenu(); }}
          onFoto={hacerFoto} onAlClaro={() => irAVista("claro")} onSalir={onSalir} />}
    </div>
    {arrastre && <Arrastrado {...arrastre} />}
    {llegando.length > 0 && <LlegadaBosque llegando={llegando} onRecibir={recibir} />}
  </>;
}
