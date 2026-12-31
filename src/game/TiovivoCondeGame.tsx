/**
 * «EL TIOVIVO DEL CONDE VAMPIRO» (issue 649; reglas en `tiovivoConde.ts`): su duelo de la 6-3. El tiovivo gira y Noa salta
 * lo que llega tocando la pantalla (o con la barra, la flecha de arriba o el mando). Lo pinta `tiovivoPintura.ts`.
 */
import "../textos/zonas/minijuegos.tiovivo";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { bossCatalog } from "./bosses";
import { cargarImagen } from "./cargaImagenes";
import { Dialog } from "./Dialog";
import type { SoundKind } from "./GameCanvas";
import { firstConnectedGamepad } from "./gamepad";
import { PantallaPrevia, ResultadoMinijuego } from "./minijuegoComun";
import { avanzar, completado, empezarTiovivo, hayPista, meta, retoConseguido, SALTOS_POR_LUNA, type EstadoTiovivo, type Suceso } from "./tiovivoConde";
import { crearSonidoTiovivo, type SonidoTiovivo } from "./tiovivoCondeSonido";
import { CONDE, escenaPara, pintar, type Arte } from "./tiovivoPintura";
import { dibujoDeNoa, type TrajeId } from "./trajes";
import { Ventana } from "./Ventana";
import { t, type ClaveTexto } from "../textos/index.ts";
import { Boton, BotonControl, Texto } from "../textos/Texto";
import "./tiovivoConde.css";

type Props = {
  paused: boolean; muted: boolean; musicVolume: number; effectsVolume: number; reduceMotion: boolean; levelCompleted: boolean; traje: TrajeId;
  onAbandon: () => void; onWin: (challengeCompleted: boolean) => void; playSound: (kind: SoundKind) => void; friendlyReplay?: boolean;
};

const HOJA_CONDE = "./assets/sprites/tiovivo-conde-v1.webp";

type Modo = "juego" | "practica";
type Vista = { saltos: number; total: number; ganado: boolean; reto: boolean };
type Aviso = { clave: ClaveTexto; uy: boolean; cuando: number };
const vistaDe = (estado: EstadoTiovivo): Vista => ({ saltos: estado.saltos, total: meta(estado), ganado: completado(estado), reto: retoConseguido(estado) });
const ROTULOS: Partial<Record<Suceso, ClaveTexto>> = {
  pasa: "minijuegos.tiovivo.compas.bien.rotulo", choca: "minijuegos.tiovivo.compas.uy.rotulo", travesura: "minijuegos.tiovivo.compas.ojo.rotulo",
};

export function TiovivoCondeGame({ paused, muted, musicVolume, effectsVolume, reduceMotion, levelCompleted, traje, onAbandon, onWin, playSound, friendlyReplay = false }: Props) {
  const boss = bossCatalog["vampire-count"];
  const [modo, setModo] = useState<Modo | null>(null);
  const [vista, setVista] = useState<Vista | null>(null);
  const [practicado, setPracticado] = useState(false);
  const [mostrarSalir, setMostrarSalir] = useState(false);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [pista, setPista] = useState(false);
  const estadoRef = useRef<EstadoTiovivo | null>(null);
  const lienzoRef = useRef<HTMLCanvasElement>(null);
  const arteRef = useRef<Arte | null>(null);
  const saltarRef = useRef(false);
  const mandoRef = useRef(false);
  /** El gesto del Conde y hasta cuándo dura, en el reloj de la partida. */
  const gestoRef = useRef<{ pose: number; hasta: number }>({ pose: CONDE.quieto, hasta: 0 });
  const ganado = Boolean(vista?.ganado);
  const jugando = modo !== null && !paused && !mostrarSalir && !ganado;

  useEffect(() => {
    arteRef.current = {
      vertical: cargarImagen("./assets/worlds/tiovivo-fondo-v1.webp"), apaisado: cargarImagen("./assets/worlds/tiovivo-fondo-apaisado-v1.webp"),
      conde: cargarImagen(HOJA_CONDE), techo: cargarImagen("./assets/sprites/tiovivo-techo-v1.webp"), tarima: cargarImagen("./assets/sprites/tiovivo-tarima-v1.webp"),
      montura: cargarImagen("./assets/sprites/tiovivo-montura-v1.webp"), cosas: cargarImagen("./assets/sprites/tiovivo-cosas-v1.webp"),
      hoja: cargarImagen(dibujoDeNoa(traje, "hoja").src), salto: cargarImagen(dibujoDeNoa(traje, "salto").src), victoria: cargarImagen(dibujoDeNoa(traje, "victoria").src),
    };
  }, [traje]);

  const sonidoRef = useRef<SonidoTiovivo | null>(null);
  const ajustesRef = useRef({ silencio: muted, musica: musicVolume / 100, efectos: effectsVolume / 100 });
  useEffect(() => {
    const sonido = crearSonidoTiovivo(ajustesRef.current);
    sonidoRef.current = sonido;
    return () => { sonido.cerrar(); sonidoRef.current = null; };
  }, []);
  useEffect(() => {
    ajustesRef.current = { silencio: muted, musica: musicVolume / 100, efectos: effectsVolume / 100 };
    sonidoRef.current?.ajustar(ajustesRef.current);
  }, [muted, musicVolume, effectsVolume]);
  // El vals suena mientras se juega: se para con la pausa y al terminar.
  useEffect(() => {
    if (jugando) sonidoRef.current?.empezarMusica();
    else sonidoRef.current?.pararMusica();
  }, [jugando]);

  const empezar = (nuevo: Modo) => {
    sonidoRef.current?.despertar();
    const estado = empezarTiovivo(nuevo === "practica");
    estadoRef.current = estado;
    gestoRef.current = { pose: CONDE.quieto, hasta: 0 };
    setModo(nuevo); setVista(vistaDe(estado)); setAviso(null); setPista(false); setMostrarSalir(false);
  };
  const dejar = () => { estadoRef.current = null; setModo(null); setVista(null); setPracticado(true); setAviso(null); setPista(false); };

  // Un solo reloj: avanza si se está jugando y pinta. Con la pestaña oculta no llegan cuadros.
  useEffect(() => {
    let cuadro = 0, antes: number | null = null;
    saltarRef.current = false;
    // El botón con el que se cerró la ventana no cuenta como salto.
    mandoRef.current = true;
    const deFondo: EstadoTiovivo = { ...empezarTiovivo(true), cosas: [] };
    const paso = (ahora: number) => {
      cuadro = requestAnimationFrame(paso);
      const segundos = antes === null ? 0 : Math.min(0.05, (ahora - antes) / 1000);
      antes = ahora;
      const lienzo = lienzoRef.current, arte = arteRef.current, g = lienzo?.getContext("2d");
      if (!lienzo || !arte || !g || !lienzo.clientWidth) return;
      const escena = escenaPara(lienzo.clientWidth, lienzo.clientHeight);
      const densidad = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(lienzo.clientWidth * densidad), h = Math.round(lienzo.clientHeight * densidad);
      if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; }
      let estado = estadoRef.current;
      if (estado && jugando) {
        const boton = Boolean(firstConnectedGamepad()?.buttons[0]?.pressed);
        const saltar = saltarRef.current || (boton && !mandoRef.current);
        mandoRef.current = boton;
        saltarRef.current = false;
        const { estado: siguiente, sucesos } = avanzar(estado, segundos, saltar);
        estado = estadoRef.current = siguiente;
        for (const suceso of sucesos) {
          sonidoRef.current?.efecto(suceso);
          if (suceso === "pasa") gestoRef.current = { pose: CONDE.bien, hasta: estado.tiempo + 0.7 };
          if (suceso === "travesura") gestoRef.current = { pose: CONDE.travesura, hasta: estado.tiempo + 1.6 };
          const clave = ROTULOS[suceso];
          if (clave) setAviso({ clave, uy: suceso === "choca", cuando: estado.tiempo });
          if (suceso !== "salta") setVista(vistaDe(estado));
        }
        setPista(hayPista(estado));
      }
      g.setTransform(w / escena.ancho, 0, 0, h / escena.alto, 0, 0);
      const gesto = gestoRef.current;
      pintar(g, escena, estado ?? deFondo, arte, estado && estado.tiempo < gesto.hasta ? gesto.pose : CONDE.quieto, reduceMotion);
    };
    cuadro = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(cuadro);
  }, [jugando, reduceMotion]);

  useEffect(() => {
    if (!aviso) return;
    const temporizador = window.setTimeout(() => setAviso(null), 1000);
    return () => window.clearTimeout(temporizador);
  }, [aviso]);

  useEffect(() => {
    if (!jugando) return;
    const pulsar = (event: KeyboardEvent) => {
      // Con el foco en la pausa o en TERMINA, la barra pulsa ese botón.
      const enOtroBoton = event.key === " " && event.target instanceof Element && event.target.closest("button:not(.tiovivo-salta)");
      if ((event.key !== " " && event.key !== "ArrowUp") || enOtroBoton) return;
      event.preventDefault();
      if (!event.repeat) saltarRef.current = true;
    };
    window.addEventListener("keydown", pulsar);
    return () => window.removeEventListener("keydown", pulsar);
  }, [jugando]);

  const leave = () => friendlyReplay && !modo ? onAbandon() : setMostrarSalir(true);
  const rotulo = pista ? "minijuegos.tiovivo.compas.salta.rotulo" : aviso?.clave;
  const conde = (pose: number) => <span className="tiovivo-retrato" style={{ backgroundImage: `url("${HOJA_CONDE}")`, backgroundPositionX: `${pose * 100 / 3}%` }} aria-hidden="true" />;

  return <>
    <Dialog labelledBy="tiovivo-titulo" backdropClassName="boss-backdrop" className="boss-battle tiovivo-juego" gamepad={!jugando}>
      <h2 id="tiovivo-titulo" className="sr-only"><Texto clave="minijuegos.tiovivo.previa.nombre.rotulo" /></h2>
      <div className="tiovivo-marco">
        <canvas ref={lienzoRef} role="img" aria-label={t("minijuegos.tiovivo.escena.oculto", { n: vista?.saltos ?? 0, total: vista?.total ?? meta({ practica: false }) })}
          onPointerDown={(event) => { if (jugando && event.button === 0) { event.preventDefault(); saltarRef.current = true; } }} />
        {vista && <span className="tiovivo-lunas" aria-hidden="true">{Array.from({ length: vista.total / SALTOS_POR_LUNA }, (_, i) =>
          <i key={i} style={{ "--llena": Math.max(0, Math.min(SALTOS_POR_LUNA, vista.saltos - i * SALTOS_POR_LUNA)) } as CSSProperties} />)}</span>}
        {rotulo && jugando && <span className={`tiovivo-rotulo${!pista && aviso?.uy ? " is-uy" : ""}`} role="status"><Texto clave={rotulo} /></span>}
      </div>

      {modo && <div className="tiovivo-controles">
        <BotonControl className="tiovivo-pausa" pictograma="pausa" etiqueta="partida.hud.pausa.oculto" onClick={() => setMostrarSalir(true)} />
        {modo === "practica" && <Boton clave="minijuegos.tiovivo.practica.termina.rotulo" onClick={dejar} />}
        <Boton tipo="jugar" className="tiovivo-salta" clave="minijuegos.tiovivo.controles.salta.rotulo"
          onPointerDown={(event) => { if (event.button === 0) saltarRef.current = true; }}
          onClick={(event) => { if (event.detail === 0) saltarRef.current = true; }} />
      </div>}
    </Dialog>

    {!modo && !mostrarSalir && <PantallaPrevia id="tiovivo-previa" nombre="minijuegos.tiovivo.previa.nombre.rotulo" guardian={conde(CONDE.quieto)}
      regla={`${t("minijuegos.tiovivo.previa.regla.juntos")} ${boss.challenge.label}`}
      practicaPrimero={!levelCompleted && !friendlyReplay && !practicado}
      onPracticar={() => empezar("practica")} onJugar={() => empezar("juego")} onSalir={leave} />}

    {ganado && vista && !mostrarSalir && <ResultadoMinijuego id="tiovivo-resultado" titulo="minijuegos.tiovivo.resultado.bravo.rotulo" gano onSalir={leave}
      dibujo={conde(CONDE.risa)} frase={t(vista.reto ? "minijuegos.tiovivo.resultado.reto.juntos" : "minijuegos.tiovivo.resultado.bravo.juntos")}
      botones={<>
        {modo === "juego" && <Boton tipo="seguir" clave={friendlyReplay ? "minijuegos.tiovivo.resultado.amigos.rotulo" : "minijuegos.tiovivo.resultado.sigue.rotulo"} data-gamepad-default
          onClick={() => { playSound("goal"); onWin(vista.reto); }} />}
        {modo === "practica" && <Boton tipo="jugar" clave="minijuegos.comun.previa.jugar.rotulo" data-gamepad-default onClick={() => empezar("juego")} />}
        <Boton clave="minijuegos.tiovivo.resultado.otraVez.rotulo" onClick={() => empezar(modo ?? "juego")} />
      </>} />}

    {mostrarSalir && <Ventana id="tiovivo-salir" titulo={modo ? "partida.pausa.titulo.rotulo" : "minijuegos.tiovivo.salir.titulo.rotulo"} onClose={() => setMostrarSalir(false)}
      botones={<>
        <Boton tipo="seguir" clave="minijuegos.tiovivo.salir.seguir.rotulo" data-gamepad-default data-gamepad-back onClick={() => setMostrarSalir(false)} />
        <Boton clave={friendlyReplay ? "minijuegos.tiovivo.resultado.amigos.rotulo" : "minijuegos.tiovivo.resultado.mapa.rotulo"} onClick={onAbandon} />
      </>}>
      <p className="juntos">{t("minijuegos.tiovivo.salir.juntos.juntos")}</p>
    </Ventana>}
  </>;
}
