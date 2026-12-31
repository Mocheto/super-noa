/**
 * El reloj de las mejoras del bosque (`docs/casa/bosque.md`, «Mejoras»): escenas, trucos y fiesta, escondite, vuelo de
 * Ulu y linterna, sin que pasen dos cosas a la vez. Las reglas son de `casaBosqueMejoras.ts`; el dibujo, de
 * `casaBosqueArte.ts`.
 */
import { useRef, type RefObject } from "react";
import { animalesDe, ANIMALES, delaVista, esMejorAmigoBosque, presentesEnBosque, vistaDe, type Andarin, type Vista } from "./casaBosque.ts";
import {
  alumbrar, apuntarAnimalito, BAJADA_MS, celebrar, DURA_ESCENA, elegirEscena, esconder, ESCONDITE_SOLO_MS, esperaDeBajada, esperaDeEscena, FIESTA_MS,
  fiestaPendiente, hallazgosDeLaNoche, libresParaEscena, mariposaDe, mariposaEnHocico, narizDe, pasoDeEscena, PISTA_ESCONDITE_MS, PRIMERA_ESCENA_MS, quienCopia, SALUDA_MS,
  sabeTruco, seEsconden, sitioEscondite, TRUCO_MS, VUELO_MS, elegirVecino, esperaDeVisita, pasoDeVisita, VISITA_VUELVE_MS,
  type AnimalitoBosque, type Escena, type Escondite, type Hallazgo, type IdSitio, type PasoEscena, type Punto, type Truco, type FaseDeVisita, type Visita,
} from "./casaBosqueMejoras.ts";
import type { BosqueProgress, IdAnimalBosque } from "../casa/casaProgreso.ts";
import type { SonidoBosque } from "../casa/casaSonido.ts";
import type { Temporizadores } from "../comun/temporizadores";
import { useEstadoRef } from "../comun/useEstadoRef.ts";

/** Si nadie lo busca, sale solo: así no se queda todo esperando. */
const SALE_SOLO_MS = 60_000;
/** La voltereta dura menos que el truco: luego celebra. */
export const VOLTERETA_MS = 1100;

/** La voz de cada especie. */
export const VOCES = { lobo: "aullido", zorro: "ganido", buho: "ulu", ciervo: "berrido", oso: "grunido" } as const;

export type EscenaEnMarcha = Escena & { inicio: number; desde: Punto[]; pasos: Partial<Record<IdAnimalBosque, PasoEscena>>; mariposa: Punto | null; estornudo?: boolean };
export type VisitaEnMarcha = Visita & {
  inicio: number; fase: FaseDeVisita; visitante: PasoEscena; pasos: Partial<Record<IdAnimalBosque, PasoEscena>>;
  /** Cortada: desde cuándo se vuelve y desde dónde. */
  seVa?: { desde: number; x: number; y: number };
};
export type TrucoEnMarcha = { desde: number; hasta: number };
export type Cartel = { tipo: "donde" | "pillado" | "bravo" | "aprendido" | "amigo" | Truco | AnimalitoBosque; id?: IdAnimalBosque; hasta: number };

const instante = () => performance.now();
const azar = () => Math.random();

/** Los animalitos de esta noche: se acuerdan al salir y volver a entrar el mismo día. */
let nocheDeLaSesion: { dia: string; hallazgos: Hallazgo[] } | null = null;
function hallazgosDe(dia: string): Hallazgo[] {
  if (nocheDeLaSesion?.dia !== dia) nocheDeLaSesion = { dia, hallazgos: hallazgosDeLaNoche(azar) };
  return nocheDeLaSesion.hallazgos;
}
function recordarHallazgos(hallazgos: Hallazgo[]) {
  if (nocheDeLaSesion) nocheDeLaSesion = { ...nocheDeLaSesion, hallazgos };
}

type Opciones = {
  bosqueRef: RefObject<BosqueProgress>;
  cambiar: (bosque: BosqueProgress) => void;
  sonar: (sonido: SonidoBosque | "campanita" | "clic") => void;
  temporizadores: Temporizadores;
  reduceMotion: boolean;
  /** El escondido, encontrado: cuenta como jugar. */
  onJugado: (id: IdAnimalBosque) => void;
  hora: () => Date;
};

export type PasoDelBosque = {
  ms: number; momento: number; vista: Vista; noche: boolean; malTiempo: boolean;
  /** Hay un menú abierto, algo cogido, una llegada o un juego en marcha: no empieza nada solo. */
  quieto: boolean;
  /** Hay una ventana de llegada delante. */
  llegando: boolean;
  /** Lo que se ve de la escena, para que quien visita entre desde fuera. */
  camara: { x: number; ancho: number };
  /** Los ciervos que llevan corona. */
  coronas?: readonly IdAnimalBosque[];
  /** Se pueden mover: la escena los lleva. */
  andarines: Partial<Record<IdAnimalBosque, Andarin>>;
};

export function useMejorasBosque({ bosqueRef, cambiar, sonar, temporizadores, reduceMotion, onJugado, hora }: Opciones) {
  const [escena, ponerEscena, escenaRef] = useEstadoRef<EscenaEnMarcha | null>(null);
  const [vecino, ponerVecino, vecinoRef] = useEstadoRef<VisitaEnMarcha | null>(null);
  const [trucos, ponerTrucos, trucosRef] = useEstadoRef<Partial<Record<IdAnimalBosque, TrucoEnMarcha>>>({});
  const [escondite, ponerEscondite, esconditeRef] = useEstadoRef<Escondite | null>(null);
  const [vuelo, ponerVuelo, vueloRef] = useEstadoRef<number | null>(null);
  const [ramaHasta, ponerRama, ramaRef] = useEstadoRef(0);
  const [fiesta, ponerFiesta, fiestaRef] = useEstadoRef(0);
  const [cartel, ponerCartel] = useEstadoRef<Cartel | null>(null);
  const [luz, ponerLuz, luzRef] = useEstadoRef<Punto | null>(null);
  const [hallazgos, ponerHallazgos, hallazgosRef] = useEstadoRef<Hallazgo[]>([]);
  const [saludan, ponerSaludan, saludanRef] = useEstadoRef<Partial<Record<AnimalitoBosque, number>>>({});
  /** Reloj de la visita: cuándo empezó y cuándo toca lo siguiente. */
  const visitaRef = useRef({ empezo: 0, escena: 0, bajada: 0, vista: "claro" as Vista, desde: 0, saludadas: new Set<Vista>(), escondidoSolo: false, saludoNocturno: false, ultimoSitio: undefined as IdSitio | undefined, vecino: 0, vecinoVino: false });

  const decir = (tipo: Cartel["tipo"], id?: IdAnimalBosque, ms = 2400) => ponerCartel({ tipo, id, hasta: instante() + ms });

  /** Lo que pide Noa acaba la escena; quien está de visita se vuelve por donde ha venido. */
  const cortar = () => {
    if (escenaRef.current) ponerEscena(null);
    const visitando = vecinoRef.current;
    if (!visitando || visitando.seVa || visitando.fase === "vuelve") return;
    if (reduceMotion) ponerVecino(null);
    else ponerVecino({ ...visitando, fase: "vuelve", pasos: {}, seVa: { desde: instante(), x: visitando.visitante.x, y: visitando.visitante.y } });
  };
  const despedir = () => { if (vecinoRef.current) ponerVecino(null); };
  const dejarEscondite = () => { if (esconditeRef.current) ponerEscondite(null); };
  const bajarDeLaRama = () => { if (ramaRef.current) ponerRama(0); };

  // --- Trucos ----------------------------------------------------------------------------------------------------------
  const pedirTruco = (id: IdAnimalBosque, despiertos: readonly IdAnimalBosque[]) => {
    const bosque = bosqueRef.current;
    if (!sabeTruco(animalesDe(bosque)[id])) return;
    cortar();
    const momento = instante();
    const copia = quienCopia(bosque, id, despiertos, azar());
    const nuevo = { desde: momento, hasta: momento + TRUCO_MS };
    ponerTrucos({ ...trucosRef.current, [id]: nuevo, ...(copia ? { [copia]: nuevo } : {}) });
    const especie = ANIMALES[id].especie;
    sonar(VOCES[especie]);
    if (copia) temporizadores.despues(250, () => sonar(VOCES[especie]));
    if (esMejorAmigoBosque(animalesDe(bosque)[id]!)) sonar("brillo");
  };

  // --- Ulu vuela -------------------------------------------------------------------------------------------------------
  const volar = () => {
    if (vueloRef.current !== null) return;
    cortar();
    ponerVuelo(instante());
    for (const cuando of [0, 1600, 3600]) temporizadores.despues(cuando, () => sonar("aleteo"));
  };

  // --- Escondite -------------------------------------------------------------------------------------------------------
  const buscar = () => {
    const actual = esconditeRef.current;
    if (actual) { sonar("risita"); decir("donde"); return; }
    const nuevo = esconder(presentesEnBosque(bosqueRef.current), instante(), azar, visitaRef.current.ultimoSitio);
    if (!nuevo) return;
    cortar();
    visitaRef.current.escondidoSolo = true;
    visitaRef.current.ultimoSitio = nuevo.sitio;
    ponerEscondite(nuevo);
    sonar("risita");
    decir("donde");
  };
  /** Mira en un sitio; devuelve dónde sale quien estaba. */
  const mirar = (sitio: IdSitio): { id: IdAnimalBosque; x: number } | null => {
    const actual = esconditeRef.current;
    if (!actual) return null;
    if (actual.sitio !== sitio) { sonar("hojas"); return null; }
    ponerEscondite(null);
    sonar("risita");
    sonar("campanita");
    decir("pillado", actual.id);
    temporizadores.despues(900, () => onJugado(actual.id));
    return { id: actual.id, x: sitioEscondite(actual.id, sitio).x };
  };

  // --- Linterna --------------------------------------------------------------------------------------------------------
  const alumbrarEn = (punto: Punto) => {
    if (!luzRef.current) {
      cortar();
      ponerHallazgos(hallazgosDe(hora().toDateString()));
      sonar("clic");
    }
    ponerLuz(punto);
  };
  const apagar = () => { if (luzRef.current) { ponerLuz(null); ponerSaludan({}); } };

  // --- El reloj --------------------------------------------------------------------------------------------------------
  const paso = ({ ms, momento, vista, noche, malTiempo, quieto, llegando, camara, andarines, coronas }: PasoDelBosque) => {
    const visita = visitaRef.current;
    if (!visita.empezo) {
      visita.empezo = momento;
      visita.escena = momento + PRIMERA_ESCENA_MS;
      visita.vecino = momento + esperaDeVisita(azar());
      visita.bajada = momento + esperaDeBajada(azar());
    }
    if (visita.vista !== vista) {
      // Al cambiar de pantalla se acaba lo que hubiera en la anterior.
      visita.vista = vista;
      visita.desde = momento;
      visita.escena = momento + PRIMERA_ESCENA_MS;
      visita.vecino = momento + esperaDeVisita(azar());
      cortar();
      despedir();
      dejarEscondite();
      bajarDeLaRama();
    }
    if (cartel && cartel.hasta <= momento) ponerCartel(null);
    // Trucos terminados.
    const enMarcha = Object.entries(trucosRef.current).filter(([, truco]) => truco!.hasta > momento);
    if (enMarcha.length !== Object.keys(trucosRef.current).length) ponerTrucos(Object.fromEntries(enMarcha));

    // De día y de noche no caben las mismas cosas.
    if (noche) { cortar(); despedir(); dejarEscondite(); }
    else { bajarDeLaRama(); apagar(); }

    // La linterna.
    if (luzRef.current) {
      const { hallazgos: nuevos, salen } = alumbrar(hallazgosRef.current, vista, luzRef.current, ms);
      ponerHallazgos(nuevos);
      recordarHallazgos(nuevos);
      if (salen.length) {
        const saludando = { ...saludanRef.current };
        for (const id of salen) {
          saludando[id] = momento + SALUDA_MS;
          cambiar(apuntarAnimalito(bosqueRef.current, id));
          sonar(id === "erizo" || id === "rana" || id === "raton" ? id : id === "ardilla" ? "ardilla" : "brillo");
          decir(id);
        }
        ponerSaludan(saludando);
        if (nuevos.every((h) => h.encontrado)) temporizadores.despues(2400, () => { decir("bravo"); sonar("bravo"); });
      }
    }

    // El vuelo.
    if (vueloRef.current !== null && momento - vueloRef.current >= (reduceMotion ? 1500 : VUELO_MS)) { ponerVuelo(null); sonar("ulu"); }
    if (ramaRef.current && momento >= ramaRef.current) { ponerRama(0); sonar("aleteo"); }

    // El escondite que se alarga sale solo.
    const oculto = esconditeRef.current;
    if (oculto && momento - oculto.desde > SALE_SOLO_MS) { ponerEscondite(null); sonar("risita"); }

    // La escena en marcha lleva a los suyos.
    const actual = escenaRef.current;
    if (actual) {
      const p = (momento - actual.inicio) / DURA_ESCENA[actual.tipo];
      if (p >= 1) {
        ponerEscena(null);
        for (const id of actual.quienes) { const a = andarines[id]; if (a) andarines[id] = { ...a, destino: null, hasta: momento + 1200 }; }
      } else {
        const pasos: EscenaEnMarcha["pasos"] = {};
        actual.quienes.forEach((id, i) => {
          const suyo = pasoDeEscena(actual, actual.desde, i, p, malTiempo);
          pasos[id] = suyo;
          const a = andarines[id];
          if (a) andarines[id] = { ...a, x: suyo.x, y: suyo.y, mira: suyo.mira, destino: null, hasta: momento + 1200 };
        });
        const primero = pasos[actual.quienes[0]]!;
        ponerEscena({ ...actual, pasos, mariposa: actual.tipo === "mariposa" ? mariposaDe(primero, p) : actual.tipo === "hocico" ? mariposaEnHocico(primero, p) : actual.tipo === "abejas" ? narizDe(primero) : null });
        // El estornudo de Turrón.
        if (actual.tipo === "abejas" && p >= 0.75 && !actual.estornudo) { sonar("estornudo"); ponerEscena({ ...escenaRef.current!, estornudo: true }); }
      }
    }

    pasoDelVecino(momento, malTiempo, andarines);

    const ocupado = () => Boolean(escenaRef.current || vecinoRef.current || esconditeRef.current || vueloRef.current !== null || ramaRef.current > momento || fiestaRef.current > momento);
    if (quieto || llegando || luzRef.current || ocupado()) return;
    const bosque = bosqueRef.current;

    // La fiesta del mejor amigo va la primera.
    const amigo = fiestaPendiente(bosque);
    if (amigo && (amigo === "ulu" || !noche)) {
      cambiar(celebrar(bosque, amigo));
      ponerFiesta(momento + FIESTA_MS);
      decir("amigo", amigo, FIESTA_MS - 800);
      sonar("bravo");
      temporizadores.despues(900, () => sonar("aullido"));
      temporizadores.despues(1700, () => sonar("ganido"));
      temporizadores.despues(2500, () => sonar("ulu"));
      return;
    }

    if (noche) {
      const hayUlu = presentesEnBosque(bosque).includes("ulu");
      // La primera vez que Noa está en las copas de noche, Ulu saluda volando.
      if (vista === "copas" && hayUlu && !visita.saludoNocturno) { visita.saludoNocturno = true; volar(); }
      else if (vista === "claro" && hayUlu && momento >= visita.bajada) {
        visita.bajada = momento + BAJADA_MS + esperaDeBajada(azar());
        ponerRama(momento + BAJADA_MS);
        sonar("aleteo");
        temporizadores.despues(700, () => sonar("ulu"));
      }
      return;
    }
    const todos = delaVista(vista, presentesEnBosque(bosque));
    if (vista === "copas" || !todos.length) return;

    if (!visita.escondidoSolo && momento - visita.empezo >= ESCONDITE_SOLO_MS && momento - visita.desde >= 4000
      && ANIMALES[todos[0]].especie === seEsconden(presentesEnBosque(bosque))) { buscar(); return; }

    // Alguien de otra pantalla viene a jugar, una vez por visita al bosque.
    if (!visita.vecinoVino && momento >= visita.vecino) {
      const quien = elegirVecino(bosque, vista, azar);
      const anfitriones = quien?.anfitriones.filter((id) => andarines[id]) ?? [];
      if (quien && anfitriones.length) {
        visita.vecinoVino = true;
        const lado = azar() < 0.5 ? -1 : 1;
        const desde = anfitriones.map((id) => ({ x: andarines[id]!.x, y: andarines[id]!.y }));
        const entrada = { x: lado < 0 ? camara.x - 110 : camara.x + camara.ancho + 110, y: desde[0].y };
        const nueva: Visita = { id: quien.id, anfitriones, desde, entrada };
        const primero = pasoDeVisita(nueva, 0, malTiempo, reduceMotion)!;
        ponerVecino({ ...nueva, inicio: momento, fase: primero.fase, visitante: primero.visitante, pasos: {} });
        sonar("pasitos");
        return;
      }
    }

    const saluda = !visita.saludadas.has(vista);
    if (!saluda && momento < visita.escena) return;
    if (saluda && momento - visita.desde < 500) return;
    const libres = libresParaEscena(bosque).filter((id) => andarines[id] && vistaDe(id) === vista);
    let elegida: Escena | null = null;
    if (saluda) { visita.saludadas.add(vista); if (libres.length) elegida = { tipo: "saludo", quienes: libres }; }
    else {
      visita.escena = momento + esperaDeEscena(azar());
      elegida = elegirEscena(libres, malTiempo, azar, coronas);
      // Con movimiento tranquilo, solo las que no van de un lado a otro.
      if (reduceMotion && elegida && (elegida.tipo === "pillapilla" || elegida.tipo === "mariposa" || elegida.tipo === "saltos")) elegida = null;
    }
    if (!elegida) return;
    const desde = elegida.quienes.map((id) => ({ x: andarines[id]!.x, y: andarines[id]!.y }));
    ponerEscena({ ...elegida, inicio: momento, desde, pasos: {}, mariposa: null });
    const { tipo } = elegida;
    sonar(tipo === "coro" ? "aullido" : tipo === "mariposa" ? "ganido" : tipo === "siesta" || tipo === "hocico" ? "brillo" : tipo === "abejas" ? "zumbido" : "pasitos");
    if (tipo === "coro") temporizadores.despues(2000, () => sonar("aullido"));
    if (tipo === "saludo") temporizadores.despues(900, () => sonar(VOCES[ANIMALES[elegida!.quienes[0]].especie]));
  };

  /** Lleva a quien visita y, mientras dura, a sus anfitriones; suena al cambiar de momento. */
  const pasoDelVecino = (momento: number, malTiempo: boolean, andarines: PasoDelBosque["andarines"]) => {
    const actual = vecinoRef.current;
    if (!actual) return;
    const acabar = () => {
      ponerVecino(null);
      visitaRef.current.escena = momento + PRIMERA_ESCENA_MS;
    };
    if (actual.seVa) {
      const p = (momento - actual.seVa.desde) / VISITA_VUELVE_MS;
      if (p >= 1) { acabar(); return; }
      const x = actual.seVa.x + (actual.entrada.x - actual.seVa.x) * p;
      ponerVecino({ ...actual, visitante: { x, y: actual.seVa.y, pose: "andar", mira: actual.entrada.x >= actual.seVa.x ? 1 : -1 } });
      return;
    }
    const suyo = pasoDeVisita(actual, momento - actual.inicio, malTiempo, reduceMotion);
    if (!suyo) {
      for (const id of actual.anfitriones) { const a = andarines[id]; if (a) andarines[id] = { ...a, destino: null, hasta: momento + 1200 }; }
      acabar();
      return;
    }
    const pasos: VisitaEnMarcha["pasos"] = {};
    actual.anfitriones.forEach((id, i) => {
      const paso = suyo.anfitriones[i];
      pasos[id] = paso;
      const a = andarines[id];
      if (a) andarines[id] = { ...a, x: paso.x, y: paso.y, mira: paso.mira, destino: null, hasta: momento + 1200 };
    });
    if (suyo.fase !== actual.fase) {
      const voz = VOCES[ANIMALES[actual.id].especie];
      if (suyo.fase === "saluda") { sonar(voz); temporizadores.despues(600, () => sonar(VOCES[ANIMALES[actual.anfitriones[0]].especie])); }
      else if (suyo.fase === "juega") sonar("pasitos");
      else if (suyo.fase === "adios") sonar(voz);
    }
    ponerVecino({ ...actual, fase: suyo.fase, visitante: suyo.visitante, pasos });
  };

  return {
    escena, vecino, trucos, escondite, vuelo, ramaHasta, fiesta, cartel, luz, hallazgos, saludan,
    pista: escondite ? escondite.desde + PISTA_ESCONDITE_MS : 0,
    paso, cortar, dejarEscondite, bajarDeLaRama, pedirTruco, volar, buscar, mirar, alumbrarEn, apagar, decir,
  };
}
