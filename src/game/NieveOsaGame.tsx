/**
 * «LA NIEVE DE LA OSA BOREAL» (issue 680; reglas en `nieveOsa.ts`): su duelo de la 12-3. Se toca un muro y Noa corre a su
 * carril y lanza (o con las flechas y la barra, o el mando). Lo pinta `nievePintura.ts`.
 */
import "../textos/zonas/minijuegos.nieve";
import { useEffect, useRef, useState } from "react";
import { bossCatalog } from "./bosses";
import { cargarImagen } from "./cargaImagenes";
import { Dialog } from "./Dialog";
import type { SoundKind } from "./GameCanvas";
import { firstConnectedGamepad } from "./gamepad";
import { PantallaPrevia, ResultadoMinijuego } from "./minijuegoComun";
import { avanzar, completado, empezarNieve, meta, pista, PIEZAS, retoConseguido, type EstadoNieve, type Orden, type Suceso } from "./nieveOsa";
import { crearSonidoNieve, type SonidoNieve } from "./nieveOsaSonido";
import { carrilTocado, escenaPara, OSA, pintar, salpicaduraDe, SEGUNDOS_SALPICADURA, type Arte, type Salpicadura } from "./nievePintura";
import { dibujoDeNoa, type TrajeId } from "./trajes";
import { Ventana } from "./Ventana";
import { t, type ClaveTexto } from "../textos/index.ts";
import { Boton, BotonControl, Texto } from "../textos/Texto";
import "./nieveOsa.css";

type Props = {
  paused: boolean; muted: boolean; musicVolume: number; effectsVolume: number; reduceMotion: boolean; levelCompleted: boolean; traje: TrajeId;
  onAbandon: () => void; onWin: (challengeCompleted: boolean) => void; playSound: (kind: SoundKind) => void; friendlyReplay?: boolean;
};

const RUTA = "./assets/sprites/";
const HOJA_OSA = `${RUTA}nieve-osa-v1.webp`;

type Modo = "juego" | "practica";
type Vista = { aciertos: number; total: number; ganado: boolean; reto: boolean };
type Aviso = { clave: ClaveTexto; uy: boolean };
type Dice = "aparta" | "lanza" | null;
const vistaDe = (estado: EstadoNieve): Vista => ({ aciertos: estado.aciertos, total: meta(estado), ganado: completado(estado), reto: retoConseguido(estado) });
const ROTULOS: Partial<Record<Suceso, ClaveTexto>> = {
  acierta: "minijuegos.nieve.compas.bien.rotulo", bolazo: "minijuegos.nieve.compas.uy.rotulo", travesura: "minijuegos.nieve.compas.ojo.rotulo",
};

/** Un muñeco de nieve del marcador: cuerpo, tripa, cabeza y gorro con bufanda, según los aciertos. */
function Muneco({ piezas }: { piezas: number }) {
  const falta = (pieza: number) => piezas < pieza ? "is-falta" : undefined;
  return <svg viewBox="0 0 40 52" stroke="#2f1d33" strokeWidth="2.5" strokeLinejoin="round">
    <circle className={falta(1)} cx="20" cy="39" r="11.5" fill="#fff" />
    <circle className={falta(2)} cx="20" cy="26" r="9" fill="#fff" />
    <g className={falta(3)}><circle cx="20" cy="15" r="7.5" fill="#fff" /><path d="M17 14v1M23 14v1" /><path d="M20 17l5 1-5 1z" fill="#f08a35" strokeWidth="1" /></g>
    <g className={falta(4)}><path d="M12 10h16M15 10V3h10v7z" fill="#3d6fd0" /><path d="M13 21h14v3H13z" fill="#e0483e" /></g>
  </svg>;
}

/** Lo que pide el mando: ir a un lado o lanzar. */
function mandoAhora() {
  const pad = firstConnectedGamepad(), x = pad?.axes[0] ?? 0;
  return { lado: pad?.buttons[14]?.pressed || x < -0.5 ? -1 : pad?.buttons[15]?.pressed || x > 0.5 ? 1 : 0, boton: Boolean(pad?.buttons[0]?.pressed) };
}

export function NieveOsaGame({ paused, muted, musicVolume, effectsVolume, reduceMotion, levelCompleted, traje, onAbandon, onWin, playSound, friendlyReplay = false }: Props) {
  const boss = bossCatalog["polar-bear"];
  const [modo, setModo] = useState<Modo | null>(null);
  const [vista, setVista] = useState<Vista | null>(null);
  const [practicado, setPracticado] = useState(false);
  const [mostrarSalir, setMostrarSalir] = useState(false);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [dice, setDice] = useState<Dice>(null);
  const estadoRef = useRef<EstadoNieve | null>(null);
  const lienzoRef = useRef<HTMLCanvasElement>(null);
  const arteRef = useRef<Arte | null>(null);
  const ordenRef = useRef<Orden>({});
  const salpicadurasRef = useRef<Salpicadura[]>([]);
  const ganado = Boolean(vista?.ganado);
  const jugando = modo !== null && !paused && !mostrarSalir && !ganado;

  useEffect(() => {
    arteRef.current = {
      vertical: cargarImagen("./assets/worlds/nieve-fondo-v1.webp"), apaisado: cargarImagen("./assets/worlds/nieve-fondo-apaisado-v1.webp"),
      osa: cargarImagen(HOJA_OSA), amigos: cargarImagen(`${RUTA}nieve-amigos-v1.webp`), muro: cargarImagen(`${RUTA}nieve-muro-v1.webp`), bola: cargarImagen(`${RUTA}nieve-bola-v1.webp`), bolon: cargarImagen(`${RUTA}nieve-bolon-v1.webp`),
      hoja: cargarImagen(dibujoDeNoa(traje, "hoja").src), tira: cargarImagen(dibujoDeNoa(traje, "papel").src), victoria: cargarImagen(dibujoDeNoa(traje, "victoria").src),
    };
  }, [traje]);

  const sonidoRef = useRef<SonidoNieve | null>(null);
  const ajustesRef = useRef({ silencio: muted, musica: musicVolume / 100, efectos: effectsVolume / 100 });
  useEffect(() => {
    const sonido = crearSonidoNieve(ajustesRef.current);
    sonidoRef.current = sonido;
    return () => { sonido.cerrar(); sonidoRef.current = null; };
  }, []);
  useEffect(() => {
    ajustesRef.current = { silencio: muted, musica: musicVolume / 100, efectos: effectsVolume / 100 };
    sonidoRef.current?.ajustar(ajustesRef.current);
  }, [muted, musicVolume, effectsVolume]);
  // La polca suena mientras se juega: se para con la pausa y al terminar.
  useEffect(() => {
    if (jugando) sonidoRef.current?.empezarMusica();
    else sonidoRef.current?.pararMusica();
  }, [jugando]);

  const empezar = (nuevo: Modo) => {
    sonidoRef.current?.despertar();
    const estado = empezarNieve(nuevo === "practica");
    estadoRef.current = estado;
    salpicadurasRef.current = [];
    setModo(nuevo); setVista(vistaDe(estado)); setAviso(null); setDice(null); setMostrarSalir(false);
  };
  const dejar = () => { estadoRef.current = null; salpicadurasRef.current = []; setModo(null); setVista(null); setPracticado(true); setAviso(null); setDice(null); };

  // Un solo reloj: avanza si se está jugando y pinta. Con la pestaña oculta no llegan cuadros.
  useEffect(() => {
    let cuadro = 0, antes: number | null = null;
    ordenRef.current = {};
    // El botón con el que se cerró la ventana no cuenta como lanzamiento.
    let mando = { lado: 0, boton: true };
    const deFondo = empezarNieve(true);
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
        const nuevo = mandoAhora(), orden = ordenRef.current;
        if (nuevo.lado && nuevo.lado !== mando.lado) orden.ir = estado.destino + nuevo.lado;
        if (nuevo.boton && !mando.boton) orden.lanzar = true;
        mando = nuevo;
        ordenRef.current = {};
        const { bolas } = estado, { estado: siguiente, sucesos } = avanzar(estado, segundos, orden);
        estado = estadoRef.current = siguiente;
        const { tiempo } = estado;
        for (const bola of bolas) if (bola.llega <= tiempo) salpicadurasRef.current.push(salpicaduraDe(escena, bola, tiempo));
        for (const suceso of sucesos) {
          sonidoRef.current?.efecto(suceso);
          const clave = ROTULOS[suceso];
          if (clave) setAviso({ clave, uy: suceso === "bolazo" });
          if (suceso === "acierta" || suceso === "bolazo") setVista(vistaDe(estado));
        }
        salpicadurasRef.current = salpicadurasRef.current.filter((una) => tiempo - una.cuando < SEGUNDOS_SALPICADURA);
        setDice(pista(estado)?.dice ?? null);
      }
      g.setTransform(w / escena.ancho, 0, 0, h / escena.alto, 0, 0);
      pintar(g, escena, estado ?? deFondo, arte, salpicadurasRef.current, reduceMotion);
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
      if (event.key === " " && event.target instanceof Element && event.target.closest("button")) return;
      const lado = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
      if (!lado && event.key !== " " && event.key !== "ArrowUp") return;
      event.preventDefault();
      if (event.repeat || !estadoRef.current) return;
      const orden = ordenRef.current;
      if (lado) orden.ir = (orden.ir ?? estadoRef.current.destino) + lado;
      else orden.lanzar = true;
    };
    window.addEventListener("keydown", pulsar);
    return () => window.removeEventListener("keydown", pulsar);
  }, [jugando]);

  const tocar = (lienzo: HTMLCanvasElement, x: number, y: number) => {
    const escena = escenaPara(lienzo.clientWidth, lienzo.clientHeight), caja = lienzo.getBoundingClientRect();
    ordenRef.current = { ir: carrilTocado(escena, (x - caja.left) / caja.width * escena.ancho, (y - caja.top) / caja.height * escena.alto), lanzar: true };
  };

  const leave = () => friendlyReplay && !modo ? onAbandon() : setMostrarSalir(true);
  const rotulo = aviso?.uy ? aviso.clave : dice ? (dice === "lanza" ? "minijuegos.nieve.compas.lanza.rotulo" : "minijuegos.nieve.compas.aparta.rotulo") : aviso?.clave;
  const osa = (pose: number) => <span className="nieve-retrato" style={{ backgroundImage: `url("${HOJA_OSA}")`, backgroundPositionX: `${pose * 100 / 4}%` }} aria-hidden="true" />;

  return <>
    <Dialog labelledBy="nieve-titulo" backdropClassName="boss-backdrop" className="boss-battle nieve-juego" gamepad={!jugando}>
      <h2 id="nieve-titulo" className="sr-only"><Texto clave="minijuegos.nieve.previa.nombre.rotulo" /></h2>
      <div className="nieve-marco">
        <canvas ref={lienzoRef} role="img" aria-label={t("minijuegos.nieve.escena.oculto", { n: vista?.aciertos ?? 0, total: vista?.total ?? meta({ practica: false }) })}
          onPointerDown={(event) => { if (jugando && event.button === 0) { event.preventDefault(); tocar(event.currentTarget, event.clientX, event.clientY); } }} />
        {vista && <span className="nieve-munecos" aria-hidden="true">{Array.from({ length: vista.total / PIEZAS }, (_, i) => <Muneco key={i} piezas={vista.aciertos - i * PIEZAS} />)}</span>}
        {rotulo && jugando && <span className={`nieve-rotulo${aviso?.uy || dice === "aparta" ? " is-uy" : ""}`} role="status"><Texto clave={rotulo} /></span>}
      </div>

      {modo && <div className="nieve-controles">
        <BotonControl className="nieve-pausa" pictograma="pausa" etiqueta="partida.hud.pausa.oculto" onClick={() => setMostrarSalir(true)} />
        {modo === "practica" && <Boton clave="minijuegos.nieve.practica.termina.rotulo" onClick={dejar} />}
      </div>}
    </Dialog>

    {!modo && !mostrarSalir && <PantallaPrevia id="nieve-previa" nombre="minijuegos.nieve.previa.nombre.rotulo" guardian={osa(OSA.asoma)}
      regla={`${t("minijuegos.nieve.previa.regla.juntos")} ${boss.challenge.label}`}
      practicaPrimero={!levelCompleted && !friendlyReplay && !practicado}
      onPracticar={() => empezar("practica")} onJugar={() => empezar("juego")} onSalir={leave} />}

    {ganado && vista && !mostrarSalir && <ResultadoMinijuego id="nieve-resultado" titulo="minijuegos.nieve.resultado.bravo.rotulo" gano onSalir={leave}
      dibujo={osa(OSA.risa)} frase={t(vista.reto ? "minijuegos.nieve.resultado.reto.juntos" : "minijuegos.nieve.resultado.bravo.juntos")}
      botones={<>
        {modo === "juego" && <Boton tipo="seguir" clave={friendlyReplay ? "minijuegos.nieve.resultado.amigos.rotulo" : "minijuegos.nieve.resultado.sigue.rotulo"} data-gamepad-default
          onClick={() => { playSound("goal"); onWin(vista.reto); }} />}
        {modo === "practica" && <Boton tipo="jugar" clave="minijuegos.comun.previa.jugar.rotulo" data-gamepad-default onClick={() => empezar("juego")} />}
        <Boton clave="minijuegos.nieve.resultado.otraVez.rotulo" onClick={() => empezar(modo ?? "juego")} />
      </>} />}

    {mostrarSalir && <Ventana id="nieve-salir" titulo={modo ? "partida.pausa.titulo.rotulo" : "minijuegos.nieve.salir.titulo.rotulo"} onClose={() => setMostrarSalir(false)}
      botones={<>
        <Boton tipo="seguir" clave="minijuegos.nieve.salir.seguir.rotulo" data-gamepad-default data-gamepad-back onClick={() => setMostrarSalir(false)} />
        <Boton clave={friendlyReplay ? "minijuegos.nieve.resultado.amigos.rotulo" : "minijuegos.nieve.resultado.mapa.rotulo"} onClick={onAbandon} />
      </>}>
      <p className="juntos">{t("minijuegos.nieve.salir.juntos.juntos")}</p>
    </Ventana>}
  </>;
}
