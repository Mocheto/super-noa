/**
 * Canela y Algodón en la casa: lleva el reloj de `casaConejos.ts` mientras se ve el jardín, los dibuja arriba y bajo
 * tierra (dibujo provisional, por código, hasta que llegue su arte) y atiende lo que la casa le pide: tocar y dar la
 * zanahoria. Los botones son para el teclado; con el dedo los toques llegan por la escena.
 */
import "../textos/zonas/casa";
import { memo, useCallback, useEffect, useImperativeHandle, useRef, useState, type CSSProperties, type Ref } from "react";
import {
  abandonar, acariciar, AGUJERO, avanzar, CONEJOS, conejoCercano, conejoEn, CORTE, crearMadriguera, CUEVAS_NUEVAS, cuevasDe, darZanahoria, ESCONDITES_CONEJO, mirar, NODOS_TUNEL,
  pista, ponerCavados, ponerNoche, sitiosDe, tocarAgujero, tocarCueva, tocarEscondite,
  type Conejo, type ConejoId, type CuevaId, type CuevaNueva, type Madriguera, type Nivel, type Punto, type Salida, type SitioConejo, type SonidoConejos,
} from "./casaConejos";
import {
  ADORNO_TESORO, apuntarTesoro, bocadilloDe, cavadosDe, cavarTesoro, CENTRO_CUEVA_NUEVA, comerConejo, cortarEscena, darDeComerAlDirector, decoracionDe, directorNuevo,
  empezarACavar, empezarFiesta, FAVORITA_CONEJO, FIESTA_TESOROS_MS, pasoDirector, reponerTesoros, SITIO_PARTE, SITIOS_TESORO, TESOROS_ID, tesorosIniciales,
  type ComidaConejo, type Director, type MadriguerasProgress, type ParteCueva, type Tesoros,
} from "./casaMadrigueraMejoras";
import { ARTE_MEJORAS, CELDA_PARTE, ESCONDITES_NUEVOS, HOJA_ESCONDITES, HOJAS_CONEJO } from "./casaMadrigueraArte";
import { useEstadoRef } from "./useEstadoRef";
import { cssAssetUrl } from "./assets";
import { tClave } from "../textos/index.ts";
import { Texto } from "../textos/Texto";

/** Lo que la casa les pide; los puntos van en px de la escena del jardín. */
export type MandosConejos = {
  /** Un toque sin mover el dedo: conejo, agujero, cueva o escondite. `false` si ahí no hay nada. */
  tocar: (punto: Punto) => boolean;
  /** Una comida soltada en un punto (la de la bandeja). */
  comida: (punto: Punto, comida: ComidaConejo) => void;
  /** Con teclado, la comida va al conejo más cercano a `x`. */
  comidaAlCercano: (x: number, comida: ComidaConejo) => void;
  /** Al cambiar una parte de las cuevas, un conejo va a estrenarla. */
  estrenar: (parte: ParteCueva) => void;
  /** Mientras se meten para jugar, la vista no se cambia a mano: bajará sola. */
  entrando: () => boolean;
};

type Props = {
  ref: Ref<MandosConejos>;
  /** Se ve el jardín; si no, los conejos esperan como estaban. */
  visible: boolean;
  vista: Nivel;
  noche: boolean;
  /** Los dos ya se han escondido: la vista baja sola. */
  onBaja: () => void;
  /** Lo que suena; solo mientras se ve el jardín. */
  onSonido: (sonido: SonidoConejos) => void;
  /** Lo guardado de la madriguera (`casa.madriguera`) y cómo cambiarlo. */
  guardado?: MadriguerasProgress;
  onCambiar: (madriguera: MadriguerasProgress) => void;
  /** Noa arrastra algo: no empieza nada por su cuenta. */
  arrastrando: boolean;
  /** Con movimiento tranquilo, sin carreras ni saltos solos. */
  reducido: boolean;
  /** Decorando las cuevas: las tres brillan y se eligen. */
  decorando: boolean;
  parte: ParteCueva;
  onElegirParte: (parte: ParteCueva) => void;
};

/** El dedo apunta al cuerpo del conejo y la lógica mide desde sus pies. */
const A_LOS_PIES = 35;
const enLosPies = (p: Punto): Punto => ({ x: p.x, y: p.y + A_LOS_PIES });
/** La boca de cada cueva, para tocarla. */
export const CAJA_CUEVA = { ancho: 216, alto: 136 } as const;
const cuevaEn = (p: Punto, cavados: readonly CuevaNueva[]): CuevaId | undefined => cuevasDe(cavados).find((cueva) =>
  ((p.x - NODOS_TUNEL[cueva].x) / (CAJA_CUEVA.ancho / 2)) ** 2 + ((p.y - NODOS_TUNEL[cueva].y) / (CAJA_CUEVA.alto / 2)) ** 2 <= 1);
/** Cada comida y su dibujo: la zanahoria es la de siempre; las otras, de la hoja nueva. */
export const COMIDA_ICONO: Readonly<Record<ComidaConejo, string>> = { zanahoria: "is-zanahoria", lechuga: "is-lechuga", diente: "is-diente", trebol: "is-trebol" };

/** El dedo coge el agujero o un escondite a esta distancia: los niños no apuntan fino. */
const RADIO_SITIO = 55;
const cerca = (a: Punto, b: Punto) => Math.hypot(a.x - b.x, a.y - b.y) <= RADIO_SITIO;

const TINTA = "#2f1d33";
/** Las poses nuevas (panza arriba, tamborilear) salen de otra hoja de 2 celdas. */
const POSES_NUEVAS: Readonly<Partial<Record<string, string>>> = { panza: "0% 0", tambor: "100% 0" };

type Comiendo = Partial<Record<ConejoId, { comida: ComidaConejo; desde: number }>>;

const DibujoConejo = ({ conejo, enVista, encontrado, celebra, comida, onAcariciar }: { conejo: Conejo; enVista: boolean; encontrado: boolean; celebra: boolean; comida?: ComidaConejo; onAcariciar: () => void }) => {
  const { id, x, y, mira, nivel, hace, gesto } = conejo;
  const nombre = tClave(`casa.madriguera.nombre.${id}.rotulo`);
  const pose = gesto?.tipo ?? (celebra ? "juega" : hace);
  const nueva = POSES_NUEVAS[pose];
  const otra = gesto?.tipo === "come" && comida && comida !== "zanahoria";
  const nam = gesto?.tipo === "come" && comida && (comida === "zanahoria" || FAVORITA_CONEJO[id] === comida);
  return <button type="button" className={`casa-conejo is-${nivel} is-${pose}`} style={{ left: x, top: y }} tabIndex={enVista ? undefined : -1} aria-hidden={enVista ? undefined : true}
    aria-label={tClave("casa.madriguera.conejo.oculto", { nombre })} onClick={(event) => { if (event.detail === 0) onAcariciar(); }}>
    <span className="casa-conejo-dibujo" style={{ scale: `${mira} 1`, backgroundImage: cssAssetUrl(nueva ? ARTE_MEJORAS.nuevas[id] : HOJAS_CONEJO[id]), ...(nueva ? { backgroundSize: "200% 100%", backgroundPosition: nueva } : {}) }} />
    {/* Arriba mordisquea la hierba; la comida es la de Noa o la zanahoria de la despensa. */}
    {(pose === "come" || (pose === "mordisquea" && nivel === "abajo")) && !otra && <i className="casa-objeto is-zanahoria casa-conejo-zanahoria" style={{ left: mira > 0 ? 66 : -12 }} />}
    {otra && <i className={`casa-comida-conejo ${COMIDA_ICONO[comida]} casa-conejo-zanahoria`} style={{ left: mira > 0 ? 62 : -14 }} />}
    {pose === "duerme" && <svg className="casa-conejo-sueno" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4h12L4 16h12" fill="none" stroke="#fff8e9" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" /></svg>}
    {gesto && <i key={gesto.desde} className="casa-corazon casa-conejo-corazon" />}
    {celebra && <i className="casa-corazon casa-conejo-corazon" />}
    {encontrado && !celebra && !gesto && <span className="casa-conejo-nombre texto-noa pequeno" role="status"><Texto clave="casa.madriguera.cucu.rotulo" /></span>}
    {nam && <span key={`nam-${gesto!.desde}`} className="casa-nam"><Texto clave="casa.comida.nam.rotulo" /></span>}
    {gesto?.tipo === "caricia" && <span className="casa-conejo-nombre texto-noa pequeno" role="status">{nombre}</span>}
  </button>;
};

type Aviso = { tipo: "plop" | "uf" | "tesoro" | "bravo"; x: number; y: number; hasta: number; id: number };
const clavePrefijo = (tipo: Aviso["tipo"]) => (tipo === "bravo" ? "casa.madriguera.bravo.rotulo" : (`casa.madriguera.${tipo}.rotulo` as const));

export const ConejosCasa = memo(function ConejosCasa({ ref, visible, vista, noche, onBaja, onSonido, guardado, onCambiar, arrastrando, reducido, decorando, parte, onElegirParte }: Props) {
  const cavados = cavadosDe(guardado);
  const [madriguera, setMadriguera] = useState<Madriguera>(() => crearMadriguera(noche, performance.now(), Math.random, cavados));
  const actualRef = useRef(madriguera);
  const poner = useCallback((nueva: Madriguera) => {
    actualRef.current = nueva;
    setMadriguera(nueva);
  }, []);
  // Lo guardado y lo que pasa en este momento (se leen desde el reloj sin volver a montarlo).
  const guardadoRef = useRef(guardado);
  useEffect(() => { guardadoRef.current = guardado; }, [guardado]);
  const arrastrandoRef = useRef(arrastrando);
  useEffect(() => { arrastrandoRef.current = arrastrando; }, [arrastrando]);
  const reducidoRef = useRef(reducido);
  useEffect(() => { reducidoRef.current = reducido; }, [reducido]);
  const [director, ponerDirector, directorRef] = useEstadoRef<Director>(() => directorNuevo(performance.now(), Math.random));
  const [tesoros, ponerTesoros, tesorosRef] = useEstadoRef<Tesoros>(() => tesorosIniciales(Math.random));
  const [comiendo, ponerComiendo] = useEstadoRef<Comiendo>({});
  const [avisos, ponerAvisos, avisosRef] = useEstadoRef<Aviso[]>([]);
  const [tierra, ponerTierra] = useEstadoRef<{ x: number; y: number; id: number }[]>([]);
  const idRef = useRef(0);
  const avisar = useCallback((tipo: Aviso["tipo"], x: number, y: number, ms = 1800) => {
    const id = ++idRef.current;
    const ahora = performance.now();
    ponerAvisos([...avisosRef.current.filter((a) => a.hasta > ahora), { tipo, x, y, hasta: ahora + ms, id }]);
  }, [ponerAvisos, avisosRef]);

  /** Aplica lo que hace Noa; `true` si ha pasado algo. */
  const aplicar = useCallback((salida: Salida) => {
    if (salida.madriguera === actualRef.current) return false;
    poner(salida.madriguera);
    salida.sonidos.forEach(onSonido);
    return true;
  }, [poner, onSonido]);
  const cambiarProgreso = useCallback((nuevo: MadriguerasProgress | undefined) => { if (nuevo && nuevo !== guardadoRef.current) onCambiar(nuevo); }, [onCambiar]);

  // Las cuevas cavadas que cambian desde fuera (otra pestaña, una partida cargada) se adoptan.
  const cavadasClave = cavados.join();
  useEffect(() => { poner(ponerCavados(actualRef.current, cavadosDe(guardadoRef.current))); }, [cavadasClave, poner]);
  useEffect(() => {
    const salida = mirar(actualRef.current, vista, performance.now(), Math.random);
    // Al salir del jardín la vista vuelve arriba sola: eso no suena.
    aplicar(visible ? salida : { ...salida, sonidos: [] });
  }, [vista, visible, aplicar]);
  useEffect(() => { poner(ponerNoche(actualRef.current, noche, performance.now(), Math.random)); }, [noche, poner]);
  useEffect(() => {
    // Fuera del jardín, el juego se acaba sin más.
    if (!visible) { poner(abandonar(actualRef.current, performance.now(), Math.random)); ponerDirector(cortarEscena(directorRef.current)); return; }
    let fotograma = requestAnimationFrame(function paso() {
      const ahora = performance.now();
      const antes = actualRef.current.vista;
      const { madriguera: avanzada, sonidos } = avanzar(actualRef.current, ahora, Math.random);
      sonidos.forEach(onSonido);
      // Los tesoros que tocaba reponer.
      const repuestos = reponerTesoros(tesorosRef.current, Date.now(), Math.random);
      if (repuestos !== tesorosRef.current) ponerTesoros(repuestos);
      // El director manda sobre los conejos: escenas, cavar, la fiesta y olisquear un tesoro.
      const hecho = pasoDirector(directorRef.current, avanzada, ahora, {
        noche: avanzada.noche, reducido: reducidoRef.current, ocupado: arrastrandoRef.current,
        tesorosEnterrados: tesorosRef.current.enterrados, favoritas: guardadoRef.current?.favoritas ?? [],
      }, Math.random);
      hecho.sonidos.forEach(onSonido);
      if (hecho.director !== directorRef.current) ponerDirector(hecho.director);
      for (const evento of hecho.eventos) {
        if (evento.tipo === "cavada") {
          cambiarProgreso({ ...guardadoRef.current, cavados: [...cavadosDe(guardadoRef.current).filter((c) => c !== evento.sitio), evento.sitio] });
          const nodo = NODOS_TUNEL[evento.sitio];
          avisar("plop", nodo.x, nodo.y - 90);
        }
      }
      poner(hecho.madriguera);
      if (antes === "arriba" && hecho.madriguera.vista === "abajo") onBaja();
      fotograma = requestAnimationFrame(paso);
    });
    return () => cancelAnimationFrame(fotograma);
  }, [visible, poner, onBaja, onSonido, ponerDirector, directorRef, tesorosRef, ponerTesoros, cambiarProgreso, avisar]);

  const cortar = () => { if (directorRef.current.escena || directorRef.current.olfato) ponerDirector(cortarEscena(directorRef.current)); };
  const caricia = useCallback((id: ConejoId) => { cortar(); return aplicar(acariciar(actualRef.current, id, performance.now())); }, [aplicar]); // eslint-disable-line react-hooks/exhaustive-deps
  const llamar = (cueva: CuevaId) => { cortar(); return aplicar(tocarCueva(actualRef.current, cueva, Math.random)); };
  const jugar = () => aplicar(tocarAgujero(actualRef.current, performance.now(), Math.random));
  const buscarEn = (sitio: SitioConejo) => aplicar(tocarEscondite(actualRef.current, sitio, performance.now()));
  const cavar = (sitio: CuevaNueva) => {
    const hecho = empezarACavar(directorRef.current, actualRef.current, sitio, performance.now());
    if (!hecho) return false;
    ponerDirector(hecho.director);
    poner(hecho.madriguera);
    onSonido("cava");
    return true;
  };
  /** Un toque en la tierra con algo enterrado: al tercero, sale el tesoro. */
  const cavarAqui = (id: number) => {
    cortar();
    const sitio = tesorosRef.current.enterrados.find((e) => e.id === id)?.sitio;
    const hecho = cavarTesoro(tesorosRef.current, id, Date.now());
    if (sitio === undefined || hecho.tesoros === tesorosRef.current) return false;
    ponerTesoros(hecho.tesoros);
    const donde = SITIOS_TESORO[sitio];
    const ahora = performance.now();
    ponerTierra([...tierra.filter((t) => t.id > idRef.current - 6), { x: donde.x, y: donde.y, id: ++idRef.current }]);
    if (!hecho.hallado) { onSonido("cava"); return true; }
    const apuntado = apuntarTesoro(guardadoRef.current, hecho.hallado);
    cambiarProgreso(apuntado.progreso);
    ponerDirector(empezarFiesta(directorRef.current, ahora, apuntado.completa ? FIESTA_TESOROS_MS : 2200));
    onSonido("tesoro");
    avisar(apuntado.completa ? "bravo" : "tesoro", donde.x, donde.y - 130, apuntado.completa ? FIESTA_TESOROS_MS : 2200);
    return true;
  };
  /** Una comida a un conejo: la come, queda descubierta su favorita y, tras cinco seguidas, se tumba panza arriba. */
  const dar = (id: ConejoId | null, comida: ComidaConejo) => {
    if (!id) return;
    const salida = darZanahoria(actualRef.current, id, performance.now());
    if (!aplicar(salida)) return;
    const ahora = performance.now();
    ponerComiendo({ ...comiendo, [id]: { comida, desde: ahora } });
    const { progreso } = comerConejo(guardadoRef.current, id, comida);
    cambiarProgreso(progreso);
    const { director: siguiente, llena } = darDeComerAlDirector(directorRef.current, id, ahora);
    ponerDirector(siguiente);
    if (comida === "diente") onSonido("sopla");
    if (llena) {
      const c = actualRef.current.conejos.find((o) => o.id === id)!;
      avisar("uf", c.x, c.y - 120, 2200);
    }
  };

  useImperativeHandle(ref, () => ({
    tocar: (punto) => {
      const id = conejoEn(actualRef.current, enLosPies(punto));
      if (id) return caricia(id);
      const actual = actualRef.current;
      if (actual.busqueda?.fase === "buscan") {
        const sitio = sitiosDe(actual.cavados).find((s) => cerca(ESCONDITES_CONEJO[s], punto));
        return sitio ? buscarEn(sitio) : false;
      }
      if (actual.vista === "arriba") {
        const enterrado = tesorosRef.current.enterrados.find((e) => Math.hypot(SITIOS_TESORO[e.sitio].x - punto.x, SITIOS_TESORO[e.sitio].y - punto.y) <= 44);
        if (enterrado && !actual.noche) return cavarAqui(enterrado.id);
        return cerca(AGUJERO, punto) && jugar();
      }
      const sinCavar = CUEVAS_NUEVAS.find((c) => !actual.cavados.includes(c) && Math.hypot(NODOS_TUNEL[c].x - punto.x, NODOS_TUNEL[c].y - punto.y) <= 62);
      if (sinCavar) return cavar(sinCavar);
      const cueva = cuevaEn(punto, actual.cavados);
      if (!cueva) return false;
      llamar(cueva);
      return true;
    },
    comida: (punto, comida) => dar(conejoEn(actualRef.current, enLosPies(punto)), comida),
    comidaAlCercano: (x, comida) => dar(conejoCercano(actualRef.current, { x, y: 500 }), comida),
    estrenar: (parteNueva) => { cortar(); aplicar(tocarCueva(actualRef.current, SITIO_PARTE[parteNueva].cueva, Math.random)); },
    entrando: () => actualRef.current.busqueda?.fase === "entran",
  }));

  if (!visible) return null;
  const { busqueda, movido } = madriguera;
  const buscando = busqueda?.fase === "buscan";
  const escondido = (id: ConejoId) => busqueda !== null && busqueda.fase !== "entran" && !busqueda.encontrados.includes(id);
  const senalado = pista(madriguera, madriguera.ultimo);
  const ahora = madriguera.ultimo;
  const decoracion = decoracionDe(guardado);
  const sitios = sitiosDe(madriguera.cavados);
  const enFiesta = ahora < director.fiestaHasta;
  return <>
    {vista === "arriba" && !noche && !busqueda && <button type="button" className="casa-agujero" aria-label={tClave("casa.madriguera.agujero.oculto")}
      style={{ left: AGUJERO.x, top: AGUJERO.y }} onClick={(event) => { if (event.detail === 0) jugar(); }} />}
    {/* Los tesoros ya encontrados se quedan de adorno en la pradera. */}
    {(guardado?.tesoros ?? []).map((tesoro) => <span key={tesoro} className="casa-tesoro-adorno" aria-hidden="true"
      style={{ left: ADORNO_TESORO[tesoro].x, top: ADORNO_TESORO[tesoro].y, backgroundImage: cssAssetUrl(ARTE_MEJORAS.tesoros), backgroundPositionX: `${(TESOROS_ID.indexOf(tesoro) / (TESOROS_ID.length - 1)) * 100}%` }} />)}
    {/* Lo que hay enterrado: una grieta y un destello; tocarla tres veces la cava. */}
    {vista === "arriba" && !noche && !busqueda && tesoros.enterrados.map((e) => <button key={e.id} type="button" className={`casa-grieta is-toques-${e.toques}`} aria-label={tClave("casa.madriguera.tesoro.oculto")}
      style={{ left: SITIOS_TESORO[e.sitio].x, top: SITIOS_TESORO[e.sitio].y }} onClick={(event) => { if (event.detail === 0) cavarAqui(e.id); }}>
      <svg viewBox="0 0 40 20" aria-hidden="true"><path d="M2 12 L14 7 L19 13 L27 6 L38 11" fill="none" stroke="#4a2f1c" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" /></svg>
      <i className="casa-destello" aria-hidden="true" />
    </button>)}
    {tierra.map((t) => <span key={t.id} className="casa-tierra-vuela" aria-hidden="true" style={{ left: t.x, top: t.y }} />)}
    {/* Cuevas nuevas (cavadas) y sitios sin excavar. */}
    {CUEVAS_NUEVAS.map((sitio, indice) => madriguera.cavados.includes(sitio)
      ? <span key={sitio} className="casa-cueva-nueva" aria-hidden="true"
        style={{ left: CENTRO_CUEVA_NUEVA[sitio].x - 104, top: CENTRO_CUEVA_NUEVA[sitio].y - 84, backgroundImage: cssAssetUrl(ARTE_MEJORAS.cuevas), backgroundPositionX: `${indice * 100}%` }} />
      : <button key={sitio} type="button" className="casa-tierra-removida" aria-label={tClave("casa.madriguera.cavar.oculto")}
        style={{ left: NODOS_TUNEL[sitio].x - 48, top: NODOS_TUNEL[sitio].y - 52, backgroundImage: cssAssetUrl(ARTE_MEJORAS.tierra) }} onClick={(event) => { if (event.detail === 0) cavar(sitio); }}><i className="casa-destello" aria-hidden="true" /></button>)}
    {/* Lo decorado: la cama, el estante y el juguete de siempre o su versión. */}
    {(["cama", "estante", "juguete"] as const).map((p) => {
      const { x, y, ancho } = SITIO_PARTE[p];
      const celda = CELDA_PARTE[p];
      const alto = (ancho * celda.alto) / celda.ancho;
      const version = decoracion[p];
      return <span key={p} className={`casa-decor-cueva is-${p}${p === "estante" && version > 0 ? " is-tapa" : ""}`} aria-hidden="true"
        style={{ left: x - ancho / 2, top: y - alto, width: ancho, height: alto, backgroundImage: cssAssetUrl(celda.hoja), backgroundSize: `${ancho * 5}px ${alto}px`, backgroundPositionX: `${-ancho * version}px`, ...(version === 0 ? { display: "none" } : {}) }} />;
    })}
    {decorando && vista === "abajo" && (["cama", "estante", "juguete"] as const).map((p) => <button key={p} type="button" className={`casa-decor-cueva-boton${parte === p ? " is-elegida" : ""}`}
      aria-label={tClave(`casa.madriguera.decorar.cueva.${p}.oculto`)} aria-pressed={parte === p} onClick={() => onElegirParte(p)}
      style={{ left: NODOS_TUNEL[SITIO_PARTE[p].cueva as "dormitorio"].x - CAJA_CUEVA.ancho / 2, top: NODOS_TUNEL[SITIO_PARTE[p].cueva as "dormitorio"].y - CAJA_CUEVA.alto / 2, width: CAJA_CUEVA.ancho, height: CAJA_CUEVA.alto }} />)}
    {/* Los escondites: las orejas del escondido asoman por detrás. */}
    {sitios.map((sitio) => {
      const { x, y } = ESCONDITES_CONEJO[sitio];
      const dentro = busqueda && CONEJOS.find((id) => busqueda.sitios[id] === sitio && escondido(id));
      const clase = `casa-guarida${movido?.sitio === sitio ? " is-movido" : ""}`;
      const nuevo = (ESCONDITES_NUEVOS as readonly string[]).indexOf(sitio);
      const dibujo = <>
        {dentro && <span className="casa-guarida-orejas" aria-hidden="true" style={{ backgroundImage: cssAssetUrl(HOJAS_CONEJO[dentro]) }} />}
        <span className="casa-guarida-dibujo" aria-hidden="true" style={nuevo >= 0
          ? { backgroundImage: cssAssetUrl(ARTE_MEJORAS.escondites), backgroundSize: "400% 100%", backgroundPositionX: `${(nuevo / (ESCONDITES_NUEVOS.length - 1)) * 100}%` }
          : { backgroundImage: cssAssetUrl(HOJA_ESCONDITES), backgroundPositionX: `${(["paja", "manta", "zanahorias", "cesta", "caja", "pelota"].indexOf(sitio) / 5) * 100}%` }} />
      </>;
      return buscando
        ? <button key={sitio} type="button" className={clase} style={{ left: x, top: y }} aria-label={tClave(`casa.madriguera.escondite.${sitio}.oculto`)}
          onClick={(event) => { if (event.detail === 0) buscarEn(sitio); }}>{dibujo}</button>
        : <span key={sitio} className={clase} style={{ left: x, top: y }} aria-hidden="true">{dibujo}</span>;
    })}
    {senalado && <svg className="casa-pista-conejo" viewBox="0 0 40 40" role="img" aria-label={tClave("casa.madriguera.pista.oculto")}
      style={{ left: ESCONDITES_CONEJO[senalado].x, top: ESCONDITES_CONEJO[senalado].y - 90 }}><path d="M13 4h14v16h9L20 37 4 20h9z" fill="#ffd76a" stroke={TINTA} strokeWidth="3" /></svg>}
    {vista === "abajo" && !busqueda && cuevasDe(madriguera.cavados).map((cueva) => <button key={cueva} type="button" className="casa-cueva" aria-label={tClave(`casa.madriguera.cueva.${cueva}.oculto`)}
      style={{ left: NODOS_TUNEL[cueva].x - CAJA_CUEVA.ancho / 2, top: NODOS_TUNEL[cueva].y - CAJA_CUEVA.alto / 2, width: CAJA_CUEVA.ancho, height: CAJA_CUEVA.alto }}
      onClick={(event) => { if (event.detail === 0) llamar(cueva); }} />)}
    {madriguera.conejos.filter((conejo) => !escondido(conejo.id)).map((conejo) => <DibujoConejo key={conejo.id} conejo={conejo} enVista={conejo.nivel === vista}
      encontrado={busqueda?.encontrados.includes(conejo.id) ?? false} celebra={(busqueda?.fase === "celebran") || (enFiesta && conejo.nivel === vista)}
      comida={comiendo[conejo.id]?.comida} onAcariciar={() => caricia(conejo.id)} />)}
    {/* Con la favorita descubierta, de vez en cuando la enseña en un bocadillo (sin obligación). */}
    {vista === "arriba" && !noche && madriguera.conejos.filter((c) => c.nivel === "arriba" && guardado?.favoritas?.includes(c.id) && bocadilloDe(director, c.id, ahora)).map((c) =>
      <span key={`pide-${c.id}`} className="casa-conejo-pide" role="img" aria-label={tClave("casa.madriguera.comida.pide.oculto", { nombre: tClave(`casa.madriguera.nombre.${c.id}.rotulo`) })}
        style={{ left: c.x + 18, top: c.y - 150 } as CSSProperties}>
        <i className={`casa-comida-conejo ${COMIDA_ICONO[FAVORITA_CONEJO[c.id]]}`} /></span>)}
    {comiendo.canela?.comida === "diente" && ahora - comiendo.canela.desde < 2600 && <SemillitasDe conejo={madriguera.conejos.find((c) => c.id === "canela")!} />}
    {comiendo.algodon?.comida === "diente" && ahora - comiendo.algodon.desde < 2600 && <SemillitasDe conejo={madriguera.conejos.find((c) => c.id === "algodon")!} />}
    {enFiesta && <ConfetiConejos />}
    {avisos.filter((a) => a.hasta > ahora).map((a) => <p key={a.id} className="casa-conejos-bravo texto-noa" role="status" style={{ left: a.x, top: a.y }}><Texto clave={clavePrefijo(a.tipo)} /></p>)}
    {busqueda?.fase === "celebran" && <p className="casa-conejos-bravo texto-noa" role="status" style={{ left: CORTE.x + CORTE.ancho / 2, top: CORTE.y + 330 }}><Texto clave="casa.madriguera.bravo.rotulo" /></p>}
  </>;
});

/** Las semillitas del diente de león que sopla el conejo: salen volando hacia donde mira. */
const SemillitasDe = ({ conejo }: { conejo: Conejo }) =>
  <span className="casa-semillitas" aria-hidden="true" style={{ left: conejo.x + conejo.mira * 40, top: conejo.y - 50, "--hacia": conejo.mira } as CSSProperties}>
    {[0, 1, 2, 3, 4, 5].map((i) => <i key={i} style={{ animationDelay: `${i * 0.12}s`, "--sube": `${-20 - (i % 3) * 22}px` } as CSSProperties} />)}
  </span>;

const COLORES_CONFETI = ["#ffd76a", "#e4485a", "#6bd0ff", "#8be36b", "#ff9ec4"];
const ConfetiConejos = () => <span className="casa-confeti-conejos" aria-hidden="true" style={{ left: AGUJERO.x - 220, top: 120 }}>
  {Array.from({ length: 26 }, (_, i) => <i key={i} style={{ left: (i * 37) % 440, background: COLORES_CONFETI[i % 5], animationDelay: `${(i % 7) * 0.18}s` }} />)}
</span>;
