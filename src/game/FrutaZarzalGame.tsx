/**
 * «LA FRUTA DEL REY ZARZAL» (issue 633; reglas en `frutaZarzal.ts`): su duelo de la 1-3. La fruta va por dos cintas y
 * se lleva a su cesta arrastrando o tocando (la fruta y luego la cesta). El arte sale de
 * `prototypes/tools/fruta-zarzal-recorte.py`; el Rey descansando del final es su pose de siempre.
 */
import "../textos/zonas/minijuegos.fruta";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { cssAssetUrl } from "./assets";
import { bossCatalog } from "./bosses";
import { Dialog } from "./Dialog";
import { avanzar, coger, completado, empezarFruta, entregar, FRUTAS, POR_CESTA, retoConseguido, sentido, soltar, VUELTA, type EstadoFruta, type Fruta } from "./frutaZarzal";
import { crearSonidoFruta, type SonidoFruta } from "./frutaZarzalSonido";
import type { SoundKind } from "./GameCanvas";
import { PantallaPrevia, ResultadoMinijuego } from "./minijuegoComun";
import { Ventana } from "./Ventana";
import { t, type ClaveTexto } from "../textos/index.ts";
import { Boton, BotonControl, Texto } from "../textos/Texto";
import "./frutaZarzal.css";

type Props = {
  paused: boolean; muted: boolean; musicVolume: number; effectsVolume: number; reduceMotion: boolean; levelCompleted: boolean;
  onAbandon: () => void; onWin: (challengeCompleted: boolean) => void; playSound: (kind: SoundKind) => void; friendlyReplay?: boolean;
};

type Caja = { x: number; y: number; ancho: number };
type Disposicion = { ancho: number; alto: number; rey: Caja; cintas: [number, number]; cestas: Caja & { hueco: number; alto: number } };
/** Tableta vertical: el Rey arriba, las cintas en medio y las cestas abajo. Apaisado: el Rey a la izquierda. */
const DISPOSICION: Record<"vertical" | "apaisado", Disposicion> = {
  vertical: { ancho: 720, alto: 1080, rey: { x: 360, y: 390, ancho: 210 }, cintas: [500, 670], cestas: { x: 30, y: 805, ancho: 200, hueco: 30, alto: 245 } },
  apaisado: { ancho: 960, alto: 540, rey: { x: 125, y: 500, ancho: 210 }, cintas: [80, 210], cestas: { x: 290, y: 330, ancho: 180, hueco: 40, alto: 204 } },
};
/** Margen fuera de la cinta por donde la fruta entra y sale. */
const MARGEN = 70;
/** Vuelta en px de la que sale la velocidad de las cintas: así la fruta corre igual en todas las pantallas. */
const VUELTA_BASE = 860;
/** Lo que hay que mover el dedo para que sea arrastrar y no tocar. */
const ARRASTRE = 24;
/** Hojas de casillas iguales en una fila. */
const HOJA_REY = "./assets/sprites/fruta-rey-v1.webp";
const HOJA_CESTAS = "./assets/sprites/fruta-cestas-v1.webp";
const HOJA_FRUTAS = "./assets/sprites/fruta-frutas-v1.webp";
const REY = { quieto: 0, avisa: 1, cambia: 2, aplaude: 3 } as const;
/** Lo que dura el Rey con los brazos cruzados mientras las cestas se mueven. */
const CAMBIO_MS = 1100;
/** Tablillas que caben en la vuelta de una cinta: múltiplo de las frutas por cinta, para que no salte. */
const TRAMOS = 6;
/** Arte que usa la hoja de estilos, con rutas relativas al sitio publicado. */
const arteCss = () => ({ "--fondo": cssAssetUrl("./assets/worlds/fruta-zarzal-fondo-v1.webp"), "--cinta": cssAssetUrl("./assets/sprites/fruta-cinta-v1.webp") }) as CSSProperties;
const celda = (hoja: string, casillas: number, casilla: number): CSSProperties =>
  ({ backgroundImage: `url("${hoja}")`, backgroundSize: `${casillas * 100}% 100%`, backgroundPosition: `${casilla * 100 / (casillas - 1)}% 0` });
const CLAVES: Record<Fruta, { rotulo: ClaveTexto; oculto: ClaveTexto }> = {
  manzana: { rotulo: "minijuegos.fruta.manzana.rotulo", oculto: "minijuegos.fruta.manzana.oculto" },
  pera: { rotulo: "minijuegos.fruta.pera.rotulo", oculto: "minijuegos.fruta.pera.oculto" },
  naranja: { rotulo: "minijuegos.fruta.naranja.rotulo", oculto: "minijuegos.fruta.naranja.oculto" },
};

const Dibujo = ({ clase, hoja, casillas, casilla }: { clase: string; hoja: string; casillas: number; casilla: number }) =>
  <span className={clase} style={celda(hoja, casillas, casilla)} aria-hidden="true" />;

type Modo = "juego" | "practica";
type Arrastre = { dedo: number; desde: { x: number; y: number }; en: { x: number; y: number }; movido: boolean };

export function FrutaZarzalGame({ paused, muted, musicVolume, effectsVolume, reduceMotion, levelCompleted, onAbandon, onWin, playSound, friendlyReplay = false }: Props) {
  const boss = bossCatalog["bramble-king"];
  const [modo, setModo] = useState<Modo | null>(null);
  const [estado, setEstado] = useState<EstadoFruta | null>(null);
  const estadoRef = useRef<EstadoFruta | null>(null);
  const [practicado, setPracticado] = useState(false);
  const [mostrarSalir, setMostrarSalir] = useState(false);
  const [respuesta, setRespuesta] = useState<{ cual: "bien" | "casi"; en: Fruta } | null>(null);
  const [cambiando, setCambiando] = useState(false);
  const [arrastre, setArrastre] = useState<Arrastre | null>(null);
  const arrastreRef = useRef<Arrastre | null>(null);
  const poner = useCallback((siguiente: EstadoFruta | null) => { estadoRef.current = siguiente; setEstado(siguiente); }, []);
  const moverArrastre = useCallback((siguiente: Arrastre | null) => { arrastreRef.current = siguiente; setArrastre(siguiente); }, []);

  const sonidoRef = useRef<SonidoFruta | null>(null);
  const ajustesRef = useRef({ silencio: muted, musica: musicVolume / 100, efectos: effectsVolume / 100 });
  useEffect(() => {
    const sonido = crearSonidoFruta(ajustesRef.current);
    sonidoRef.current = sonido;
    return () => { sonido.cerrar(); sonidoRef.current = null; };
  }, []);
  useEffect(() => {
    ajustesRef.current = { silencio: muted, musica: musicVolume / 100, efectos: effectsVolume / 100 };
    sonidoRef.current?.ajustar(ajustesRef.current);
  }, [muted, musicVolume, effectsVolume]);

  const marcoRef = useRef<HTMLDivElement>(null);
  const escenaRef = useRef<HTMLDivElement>(null);
  const [vertical, setVertical] = useState(() => typeof matchMedia === "function" && matchMedia("(orientation: portrait)").matches);
  const [escala, setEscala] = useState(1);
  // Lo que se ve a cada lado de la escena: las cintas llegan hasta el borde, para que la fruta entre y salga por él.
  const [sobra, setSobra] = useState(0);
  const disposicion = DISPOSICION[vertical ? "vertical" : "apaisado"];
  const vuelta = disposicion.ancho + 2 * (sobra + MARGEN);
  useLayoutEffect(() => {
    const medir = () => {
      const enVertical = typeof matchMedia === "function" && matchMedia("(orientation: portrait)").matches;
      setVertical(enVertical);
      const caja = marcoRef.current?.getBoundingClientRect();
      const d = DISPOSICION[enVertical ? "vertical" : "apaisado"];
      if (!caja) return;
      const nueva = Math.min(caja.width / d.ancho, caja.height / d.alto);
      setEscala(nueva);
      setSobra(nueva > 0 ? Math.max(0, (caja.width / nueva - d.ancho) / 2) : 0);
    };
    medir();
    const observador = typeof ResizeObserver === "function" ? new ResizeObserver(medir) : null;
    if (marcoRef.current) observador?.observe(marcoRef.current);
    window.addEventListener("resize", medir);
    return () => { observador?.disconnect(); window.removeEventListener("resize", medir); };
  }, []);

  const empezar = (nuevo: Modo) => { sonidoRef.current?.despertar(); setModo(nuevo); setRespuesta(null); setCambiando(false); moverArrastre(null); setMostrarSalir(false); poner(empezarFruta(nuevo === "practica")); };
  const dejar = () => { setModo(null); setPracticado(true); moverArrastre(null); poner(null); };
  const ganado = Boolean(estado && completado(estado));
  const detenido = paused || mostrarSalir;

  // El reloj de las cintas: parado con la pausa, con la pestaña oculta (no llegan cuadros) y al terminar.
  useEffect(() => {
    if (!modo || detenido || ganado) return;
    let cuadro = 0, antes: number | null = null;
    const paso = (ahora: number) => {
      const actual = estadoRef.current;
      if (actual && antes !== null) {
        const siguiente = avanzar(actual, Math.min(0.05, (ahora - antes) / 1000), VUELTA_BASE / vuelta);
        if (actual.cambio && !siguiente.cambio) setCambiando(true);
        poner(siguiente);
      }
      antes = ahora;
      cuadro = requestAnimationFrame(paso);
    };
    cuadro = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(cuadro);
  }, [modo, detenido, ganado, poner, vuelta]);

  useEffect(() => {
    if (!cambiando) return;
    const temporizador = window.setTimeout(() => setCambiando(false), CAMBIO_MS);
    return () => window.clearTimeout(temporizador);
  }, [cambiando]);

  useEffect(() => {
    if (!respuesta) return;
    const temporizador = window.setTimeout(() => setRespuesta(null), 700);
    return () => window.clearTimeout(temporizador);
  }, [respuesta]);

  // La marcha suena mientras se juega: se para con la pausa y al terminar.
  useEffect(() => {
    if (modo && !detenido && !ganado) sonidoRef.current?.empezarMusica();
    else sonidoRef.current?.pararMusica();
  }, [modo, detenido, ganado]);
  useEffect(() => { if (ganado) sonidoRef.current?.efecto("final"); }, [ganado]);
  // El aviso suena al anunciar el cambio y el otro cuando las cestas se mueven.
  const avisando = Boolean(estado?.cambio);
  const avisabaRef = useRef(false);
  useEffect(() => {
    if (avisando) sonidoRef.current?.efecto("aviso");
    else if (avisabaRef.current && modo && !ganado) sonidoRef.current?.efecto("cambio");
    avisabaRef.current = avisando;
  }, [avisando, modo, ganado]);

  const punto = (event: { clientX: number; clientY: number }) => {
    const caja = escenaRef.current!.getBoundingClientRect();
    return { x: (event.clientX - caja.left) / escala, y: (event.clientY - caja.top) / escala };
  };
  const cestaX = (sitio: number) => disposicion.cestas.x + sitio * (disposicion.cestas.ancho + disposicion.cestas.hueco);

  const coge = (id: number) => {
    const actual = estadoRef.current;
    if (!actual || detenido) return;
    sonidoRef.current?.efecto("coger");
    poner(coger(actual, id));
  };
  const echa = useCallback((en: Fruta) => {
    const actual = estadoRef.current;
    if (!actual || actual.cogida === null) return;
    const { estado: siguiente, entrega } = entregar(actual, en);
    poner(siguiente);
    if (entrega === "nada") return;
    setRespuesta({ cual: entrega, en });
    sonidoRef.current?.efecto(entrega);
  }, [poner]);

  // Arrastrar: el dedo puede salirse de la fruta, así que se sigue en toda la ventana.
  const arrastrando = arrastre !== null;
  useEffect(() => {
    if (!arrastrando) return;
    const mover = (event: PointerEvent) => {
      const actual = arrastreRef.current;
      if (!actual || event.pointerId !== actual.dedo) return;
      const en = punto(event);
      moverArrastre({ ...actual, en, movido: actual.movido || Math.hypot(en.x - actual.desde.x, en.y - actual.desde.y) > ARRASTRE });
    };
    const levantar = (event: PointerEvent) => {
      const actual = arrastreRef.current;
      if (!actual || event.pointerId !== actual.dedo) return;
      moverArrastre(null);
      // Sin mover el dedo, la fruta se queda cogida y falta tocar la cesta.
      if (!actual.movido) return;
      const en = punto(event);
      const cesta = estadoRef.current?.cestas.find((c) => {
        const x = cestaX(c.sitio);
        return en.x > x - 12 && en.x < x + disposicion.cestas.ancho + 12 && en.y > disposicion.cestas.y - 40 && en.y < disposicion.cestas.y + disposicion.cestas.alto + 40;
      });
      if (cesta && event.type === "pointerup") echa(cesta.fruta);
      else if (estadoRef.current) poner(soltar(estadoRef.current));
    };
    window.addEventListener("pointermove", mover);
    window.addEventListener("pointerup", levantar);
    window.addEventListener("pointercancel", levantar);
    return () => { window.removeEventListener("pointermove", mover); window.removeEventListener("pointerup", levantar); window.removeEventListener("pointercancel", levantar); };
  });

  const leave = () => friendlyReplay && !modo ? onAbandon() : setMostrarSalir(true);
  const rey = avisando ? REY.avisa : cambiando ? REY.cambia : respuesta?.cual === "bien" ? REY.aplaude : REY.quieto;
  const descansa = `${boss.assetPrefix}-4.webp`;
  const rotulo: ClaveTexto | null = !modo || ganado ? null : avisando ? "minijuegos.fruta.compas.ojo.rotulo"
    : respuesta ? (respuesta.cual === "bien" ? "minijuegos.fruta.compas.bien.rotulo" : "minijuegos.fruta.compas.casi.rotulo") : null;
  const retrato = <Dibujo clase="fruta-retrato" hoja={HOJA_REY} casillas={4} casilla={REY.quieto} />;

  return <>
    <Dialog labelledBy="fruta-titulo" backdropClassName="boss-backdrop" className="boss-battle fruta-juego" gamepad={!modo || !detenido}>
      <h2 id="fruta-titulo" className="sr-only"><Texto clave="minijuegos.fruta.previa.nombre.rotulo" /></h2>
      <div className={`fruta-marco${reduceMotion ? " is-quieto" : ""}`} ref={marcoRef} style={arteCss()}>
        <div className="fruta-escena" ref={escenaRef} style={{ width: disposicion.ancho, height: disposicion.alto, transform: `translate(-50%, -50%) scale(${escala})` }}>
          {ganado ? <img className="fruta-rey" src={descansa} alt="" draggable={false} style={{ left: disposicion.rey.x, top: disposicion.rey.y, height: 300 }} />
            : <span className={`fruta-rey${avisando ? " is-avisa" : ""}`} aria-hidden="true"
              style={{ left: disposicion.rey.x, top: disposicion.rey.y, width: disposicion.rey.ancho, height: disposicion.rey.ancho * 389 / 324, ...celda(HOJA_REY, 4, rey) }} />}
          {disposicion.cintas.map((y, i) => {
            const guia = estado?.frutas.find((fruta) => fruta.cinta === i);
            return <div key={i} className="fruta-cinta" aria-hidden="true"
              style={{ left: -sobra, top: y, width: disposicion.ancho + 2 * sobra, backgroundSize: `${vuelta / TRAMOS}px 100%`, backgroundPositionX: (guia ? guia.x / VUELTA * vuelta : 0) - MARGEN }} />;
          })}

          {estado?.cestas.map((cesta) => <button key={cesta.fruta} type="button"
            className={`fruta-cesta${cesta.llevadas >= POR_CESTA ? " is-llena" : ""}${respuesta?.en === cesta.fruta ? ` is-${respuesta.cual}` : ""}${estado.cambio && (estado.cambio.a === cesta.fruta || estado.cambio.b === cesta.fruta) ? " is-avisa" : ""}`}
            style={{ left: cestaX(cesta.sitio), top: disposicion.cestas.y, width: disposicion.cestas.ancho, height: disposicion.cestas.alto }}
            aria-label={t("minijuegos.fruta.cesta.oculto", { fruta: t(CLAVES[cesta.fruta].oculto).toLowerCase(), n: cesta.llevadas, total: POR_CESTA })}
            disabled={detenido} onPointerDown={(event) => { if (event.button === 0) echa(cesta.fruta); }} onClick={(event) => { if (event.detail === 0) echa(cesta.fruta); }}>
            <Dibujo clase="fruta-cesta-dibujo" hoja={HOJA_CESTAS} casillas={3} casilla={FRUTAS.indexOf(cesta.fruta)} />
            <span className="fruta-etiqueta">
            <span className="fruta-puntos" aria-hidden="true">{Array.from({ length: POR_CESTA }, (_, i) => <i key={i} className={i < cesta.llevadas ? "is-si" : ""} />)}</span>
            <span className="fruta-nombre"><Texto clave={CLAVES[cesta.fruta].rotulo} /></span>
            </span>
          </button>)}

          {estado?.frutas.map((fruta) => {
            const cogida = estado.cogida === fruta.id;
            const enDedo = cogida && arrastre?.movido ? arrastre.en : null;
            const x = enDedo ? enDedo.x : fruta.x / VUELTA * vuelta - sobra - MARGEN;
            return <button key={fruta.id} type="button" className={`fruta-pieza${cogida ? " is-cogida" : ""}`}
              style={{ left: x, top: enDedo ? enDedo.y - 40 : disposicion.cintas[fruta.cinta] + 52, "--sentido": sentido(fruta.cinta) } as CSSProperties}
              aria-label={t(CLAVES[fruta.fruta].oculto)} aria-pressed={cogida} disabled={detenido}
              onPointerDown={(event) => {
                if (event.button !== 0) return;
                event.preventDefault();
                coge(fruta.id);
                const en = punto(event);
                moverArrastre({ dedo: event.pointerId, desde: en, en, movido: false });
              }}
              onClick={(event) => { if (event.detail === 0) coge(fruta.id); }}>
              <Dibujo clase="fruta-dibujo" hoja={HOJA_FRUTAS} casillas={3} casilla={FRUTAS.indexOf(fruta.fruta)} />
            </button>;
          })}

          {rotulo && <span className={`fruta-rotulo${respuesta?.cual === "casi" && !avisando ? " is-casi" : ""}`} role="status"><Texto clave={rotulo} /></span>}
        </div>
      </div>

      {modo && <div className="fruta-controles">
        <BotonControl className="fruta-pausa" pictograma="pausa" etiqueta="partida.hud.pausa.oculto" onClick={() => setMostrarSalir(true)} />
        {modo === "practica" && <Boton clave="minijuegos.fruta.practica.termina.rotulo" onClick={dejar} />}
      </div>}
    </Dialog>

    {!modo && !mostrarSalir && <PantallaPrevia id="fruta-previa" nombre="minijuegos.fruta.previa.nombre.rotulo" guardian={retrato}
      regla={`${t("minijuegos.fruta.previa.regla.juntos")} ${boss.challenge.label}`}
      practicaPrimero={!levelCompleted && !friendlyReplay && !practicado}
      onPracticar={() => empezar("practica")} onJugar={() => empezar("juego")} onSalir={leave} />}

    {ganado && estado && !mostrarSalir && <ResultadoMinijuego id="fruta-resultado" titulo="minijuegos.fruta.resultado.bravo.rotulo" gano onSalir={leave}
      dibujo={<img className="fruta-retrato" src={descansa} alt="" draggable={false} />}
      frase={t(retoConseguido(estado) ? "minijuegos.fruta.resultado.reto.juntos" : "minijuegos.fruta.resultado.bravo.juntos")}
      botones={<>
        {modo === "juego" && <Boton tipo="seguir" clave={friendlyReplay ? "minijuegos.fruta.resultado.amigos.rotulo" : "minijuegos.fruta.resultado.sigue.rotulo"} data-gamepad-default
          onClick={() => { playSound("goal"); onWin(retoConseguido(estado)); }} />}
        {modo === "practica" && <Boton tipo="jugar" clave="minijuegos.comun.previa.jugar.rotulo" data-gamepad-default onClick={() => empezar("juego")} />}
        <Boton clave="minijuegos.fruta.resultado.otraVez.rotulo" onClick={() => empezar(modo ?? "juego")} />
      </>} />}

    {mostrarSalir && <Ventana id="fruta-salir" titulo={modo ? "partida.pausa.titulo.rotulo" : "minijuegos.fruta.salir.titulo.rotulo"} onClose={() => setMostrarSalir(false)}
      botones={<>
        <Boton tipo="seguir" clave="minijuegos.fruta.salir.seguir.rotulo" data-gamepad-default data-gamepad-back onClick={() => setMostrarSalir(false)} />
        <Boton clave={friendlyReplay ? "minijuegos.fruta.resultado.amigos.rotulo" : "minijuegos.fruta.resultado.mapa.rotulo"} onClick={onAbandon} />
      </>}>
      <p className="juntos">{t("minijuegos.fruta.salir.juntos.juntos")}</p>
    </Ventana>}
  </>;
}
