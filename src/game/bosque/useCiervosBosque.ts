/** El prado de los ciervos: el aro de flores, el paseo en fila, el arroyo y la corona de margaritas. Las reglas son de `casaPrado.ts`. */
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { azar, instante, type Andarines, type EscenarioRef, type Punto } from "./bosqueEscenario.ts";
import { acariciarBosque, ANIMALES, ARROYO, saltoDelAro, SALTO_ARO_MS, type Andarin, type IdAnimalBosque } from "./casaBosque.ts";
import { acercar, quienVaAJugar } from "./casaBosqueJuegos.ts";
import { duraArroyo, empezarFila, moverDedoDeFila, pasoDeFila, pasosDelArroyo, PASEO_CUENTA_MS, quienVaAlArroyo, RUTA_VEN, type EnElPrado, type Pasos, type SitioArroyo } from "./casaPrado.ts";
import { useEstadoRef } from "../comun/useEstadoRef.ts";

/** Lo que ha de moverse el dedo desde un ciervo para que la fila lo siga. */
const UMBRAL_TIRAR = 24;

export type Aro = { id: IdAnimalBosque; x: number; y: number; de: Punto; a: Punto; fase: "va" | "salta"; desde: number };

export function useCiervosBosque(escenario: EscenarioRef) {
  /** El aro de flores, puesto en el prado, y quien va a saltarlo. */
  const [aro, ponerAro, aroRef] = useEstadoRef<Aro | null>(null);
  /** Se ha pulsado «¡VEN!»: el paseo solo empieza en el siguiente paso del reloj. */
  const [venPedido, setVenPedido] = useState(false);
  /** El arroyo o el paseo en fila: nunca los dos a la vez. */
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

  const enUnTruco = () => { const { aqui, trucos } = escenario.current!; return aqui.some((id) => trucos[id] && trucos[id]!.hasta > instante()); };
  const alaVista = () => escenario.current!.dibujos.filter((d) => ANIMALES[d.id].especie === "ciervo");

  /** Nada del prado empieza de noche, con el aro puesto, en el gran salto o con otra cosa del prado en marcha. */
  const puedeHaberFila = () => {
    const { noche, vista } = escenario.current!;
    return vista === "ciervos" && !noche && !aroRef.current && pradoRef.current?.tipo !== "arroyo" && !enUnTruco();
  };
  const empezarPaseo = (dedo: Punto, ruta?: typeof RUTA_VEN) => {
    const { cerrarMenu, cortar, sonar } = escenario.current!;
    cortar();
    cerrarMenu();
    const desde: Pasos = Object.fromEntries(alaVista().map((d) => [d.id, { x: d.x, y: d.y, pose: d.pose, mira: d.mira }]));
    sonar("berrido");
    ponerPrado(empezarFila(Object.keys(desde) as IdAnimalBosque[], desde, dedo, instante(), ruta));
  };
  /** El dedo sobre un ciervo: si se mueve, la fila lo sigue; si no, es un toque y abre su menú. */
  const tirar = (event: ReactPointerEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (event.button !== 0 || soltarDedoRef.current) return;
    tiradoRef.current = false;
    const desde = { x: event.clientX, y: event.clientY };
    const puede = puedeHaberFila();
    const { enEscena } = escenario.current!;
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
  /** El toque que queda tras tirar de la fila no cuenta. */
  const acabaDeTirar = () => { const tirado = tiradoRef.current; tiradoRef.current = false; return tirado; };

  /** Tocar el arroyo: va el ciervo más cercano; de noche solo hace ondas. */
  const tocarArroyo = (sitio: SitioArroyo) => {
    const { cerrarMenu, clima, cortar, malTiempo, noche, sonar } = escenario.current!;
    cerrarMenu();
    if (aroRef.current || pradoRef.current) return;
    const momento = instante();
    ponerOndas((antes) => [...antes.filter((o) => momento - o.desde < 900), { x: ARROYO[sitio], y: ARROYO.y, desde: momento }]);
    sonar("chapoteo");
    if (noche || enUnTruco()) return;
    const ciervos = alaVista();
    const quienes = quienVaAlArroyo(sitio, ciervos);
    if (!quienes.length) return;
    cortar();
    const desde = quienes.map((id) => { const d = ciervos.find((c) => c.id === id)!; return { x: d.x, y: d.y }; });
    const chapuzon = sitio === "paso" && quienes.length > 1 && !malTiempo && azar() < 0.34;
    ponerPrado({ tipo: "arroyo", sitio, quienes, desde, inicio: momento, hielo: clima === "nieve", chapuzon, pasos: {} });
  };
  /** Tocar una margarita: con las tres se teje la corona (solo una suelta a la vez). */
  const tocarMargarita = (i: number) => {
    const { cerrarMenu, sonar } = escenario.current!;
    cerrarMenu();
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
    const { bosqueRef, cambiar, cortar, cuidados, dormidos, hora, sonar } = escenario.current!;
    ponerCoronas([...coronasRef.current, id]);
    setCoronaSuelta(false);
    sonar("brillo");
    cortar();
    const resultado = acariciarBosque(bosqueRef.current, id, hora());
    cambiar(resultado.bosque);
    if (dormidos) return;
    cuidados.reaccionar(id, { pose: "ladea", corazon: resultado.corazon }, 1600);
    if (resultado.corazon) sonar("campanita");
  };
  /** Soltar la corona sobre un ciervo. */
  const soltarCorona = (punto: Punto) => {
    const ciervo = alaVista().find((d) => Math.hypot(punto.x - d.x, punto.y - (d.y - 70)) <= 105);
    if (ciervo) ponerCorona(ciervo.id);
  };
  /** Con el teclado, al primero que no la lleve. */
  const coronarAlPrimero = () => { const libre = alaVista().find((d) => !coronas.includes(d.id)); if (libre) ponerCorona(libre.id); };
  /** Soltar el aro en el prado: el ciervo con ganas de jugar (o, si no, el más cercano) va a saltarlo. */
  const soltarAro = (punto: Punto) => {
    const { aqui, bosque, cerrarMenu, cortar, noche, posicion, sonar, vista } = escenario.current!;
    if (vista !== "ciervos" || noche || aroRef.current || pradoRef.current) return;
    cortar();
    const id = quienVaAJugar(bosque, aqui.filter((otro) => ANIMALES[otro].especie === "ciervo"), punto.x, posicion);
    if (!id) return;
    const en = { x: Math.max(470, Math.min(810, punto.x)), y: Math.max(505, Math.min(528, punto.y)) };
    cerrarMenu();
    sonar("palo");
    ponerAro({ id, ...en, ...saltoDelAro(en, posicion(id).x), fase: "va", desde: 0 });
  };

  /** Lleva al que va al aro o está en el prado; nada si no es ninguno. */
  const llevar = (id: IdAnimalBosque, andarin: Andarin, ms: number, momento: number): Andarin | undefined => {
    // A los del arroyo y la fila los lleva `paso`.
    if (pradoRef.current?.pasos[id]) return andarin;
    const actual = aroRef.current;
    if (actual?.id !== id) return undefined;
    const { cuidados, reduceMotion, sonar } = escenario.current!;
    if (actual.fase === "va") {
      const paso = acercar(andarin, actual.de, ms, reduceMotion);
      if (!paso.llega) return paso.andarin;
      ponerAro({ ...actual, fase: "salta", desde: momento });
      sonar("pop");
      return { ...paso.andarin, mira: actual.a.x > actual.de.x ? 1 : -1 };
    }
    const p = Math.min(1, (momento - actual.desde) / SALTO_ARO_MS);
    if (p >= 1) { ponerAro(null); cuidados.haJugado(id); }
    return { ...andarin, x: actual.de.x + (actual.a.x - actual.de.x) * p, y: actual.a.y, destino: null, hasta: momento + 2500 };
  };
  /** El arroyo y la fila: dan sus pasos y, al acabar, cuentan como juego. */
  const paso = (actuales: Andarines, ms: number, momento: number) => {
    const { cuidados, noche, reduceMotion, sonar } = escenario.current!;
    if (venPedido) {
      setVenPedido(false);
      if (puedeHaberFila()) empezarPaseo({ x: 0, y: 0 }, RUTA_VEN);
    }
    const enPrado = pradoRef.current;
    if (!enPrado) return;
    if (noche) { ponerPrado(null); return; }
    const dejarlos = (pasos: Pasos) => {
      for (const [id, suPaso] of Object.entries(pasos) as [IdAnimalBosque, NonNullable<Pasos[IdAnimalBosque]>][]) {
        const suyo = actuales[id];
        if (suyo) actuales[id] = { ...suyo, x: suPaso.x, y: suPaso.y, mira: suPaso.mira, destino: null, hasta: momento + 2500 };
      }
    };
    if (enPrado.tipo === "fila") {
      const siguiente = pasoDeFila(enPrado, ms, momento, reduceMotion);
      if (siguiente) { dejarlos(siguiente.pasos); ponerPrado(siguiente); return; }
      ponerPrado(null);
      if ((enPrado.soltado ?? momento) - enPrado.inicio >= PASEO_CUENTA_MS) for (const id of Object.keys(enPrado.pasos) as IdAnimalBosque[]) cuidados.haJugado(id);
      return;
    }
    const pasos = pasosDelArroyo(enPrado, momento, reduceMotion);
    dejarlos(pasos);
    for (const id of enPrado.quienes) if (/^chapoteo/.test(pasos[id]!.pose) && pasos[id]!.pose !== enPrado.pasos[id]?.pose) sonar("chapoteo");
    if (enPrado.chapuzon && pasos.trebol?.pose === "sacude" && enPrado.pasos.trebol?.pose !== "sacude") {
      sonar("chapuzon");
      ponerOndas([{ x: pasos.trebol.x, y: pasos.trebol.y - 14, desde: momento }]);
    }
    if (momento - enPrado.inicio < duraArroyo(enPrado)) { ponerPrado({ ...enPrado, pasos }); return; }
    ponerPrado(null);
    // Beber es solo un gesto.
    if (enPrado.sitio !== "orilla") for (const id of enPrado.quienes) cuidados.haJugado(id);
  };
  const ocupado = () => Boolean(aroRef.current || pradoRef.current);
  const saltaElAro = (id: IdAnimalBosque) => aroRef.current?.id === id;
  const dejar = () => { ponerAro(null); ponerPrado(null); soltarDedoRef.current?.(); };
  return {
    aro, prado, coronas, coronasRef, coronaSuelta, capullos, ondas,
    pedirVen: () => setVenPedido(true), tirar, acabaDeTirar, tocarArroyo, tocarMargarita, soltarCorona, coronarAlPrimero, soltarAro,
    llevar, paso, ocupado, saltaElAro, dejar,
  };
}
