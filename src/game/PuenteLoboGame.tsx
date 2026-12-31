/**
 * «EL PUENTE DEL GRAN LOBO» (issue 671; reglas en `puenteLobo.ts`): su duelo de la 3-3. Noa va a la tabla que se toca (o
 * con las flechas o el mando) y cruza cuando no pasan los lobitos en sus troncos. Lo pinta `puentePintura.ts`.
 */
import "../textos/zonas/minijuegos.puente";
import { useCallback, useEffect, useRef, useState } from "react";
import { bossCatalog } from "./bosses";
import { cargarImagen } from "./cargaImagenes";
import { Dialog } from "./Dialog";
import type { SoundKind } from "./GameCanvas";
import { firstConnectedGamepad } from "./gamepad";
import { PantallaPrevia, ResultadoMinijuego } from "./minijuegoComun";
import { avanzar, completado, empezarPuente, meta, pista, retoConseguido, tablaCercana, type Casilla, type EstadoPuente, type Suceso } from "./puenteLobo";
import { crearSonidoPuente, type SonidoPuente } from "./puenteLoboSonido";
import { aPuente, escenaPara, pintar, vistaPara, type Arte } from "./puentePintura";
import { dibujoDeNoa, type TrajeId } from "./trajes";
import { Ventana } from "./Ventana";
import { t, type ClaveTexto } from "../textos/index.ts";
import { Boton, BotonControl, Texto } from "../textos/Texto";
import "./puenteLobo.css";

type Props = {
  paused: boolean; muted: boolean; musicVolume: number; effectsVolume: number; reduceMotion: boolean; levelCompleted: boolean; traje: TrajeId;
  onAbandon: () => void; onWin: (challengeCompleted: boolean) => void; playSound: (kind: SoundKind) => void; friendlyReplay?: boolean;
};

const RUTA = "./assets/sprites/";
const HOJA_LOBO = `${RUTA}puente-lobo-v1.webp`;
const RISA = 3;

type Modo = "juego" | "practica";
type Vista = { faroles: number; total: number; ganado: boolean; reto: boolean };
type Aviso = { clave: ClaveTexto; uy: boolean };
type Dice = "espera" | "pasa" | null;
const vistaDe = (estado: EstadoPuente): Vista => ({ faroles: estado.faroles, total: meta(estado), ganado: completado(estado), reto: retoConseguido(estado) });
const ROTULOS: Partial<Record<Suceso, ClaveTexto>> = {
  cruza: "minijuegos.puente.compas.bien.rotulo", empuja: "minijuegos.puente.compas.uy.rotulo", farol: "minijuegos.puente.compas.ojo.rotulo",
};
const FLECHAS: Record<string, Casilla> = { ArrowUp: { fila: 1, columna: 0 }, ArrowDown: { fila: -1, columna: 0 }, ArrowLeft: { fila: 0, columna: -1 }, ArrowRight: { fila: 0, columna: 1 } };
/** Lo que se ve la marca del último toque, en segundos. */
const SEGUNDOS_MARCA = 0.6;

function flechaDelMando(): Casilla | null {
  const pad = firstConnectedGamepad();
  if (!pad) return null;
  const x = pad.axes[0] ?? 0, y = pad.axes[1] ?? 0, deLado = Math.abs(x) > Math.abs(y);
  if (pad.buttons[12]?.pressed || (!deLado && y < -0.5)) return FLECHAS.ArrowUp;
  if (pad.buttons[13]?.pressed || (!deLado && y > 0.5)) return FLECHAS.ArrowDown;
  if (pad.buttons[14]?.pressed || (deLado && x < -0.5)) return FLECHAS.ArrowLeft;
  return pad.buttons[15]?.pressed || (deLado && x > 0.5) ? FLECHAS.ArrowRight : null;
}

export function PuenteLoboGame({ paused, muted, musicVolume, effectsVolume, reduceMotion, levelCompleted, traje, onAbandon, onWin, playSound, friendlyReplay = false }: Props) {
  const boss = bossCatalog["great-wolf"];
  const [modo, setModo] = useState<Modo | null>(null);
  const [vista, setVista] = useState<Vista | null>(null);
  const [practicado, setPracticado] = useState(false);
  const [mostrarSalir, setMostrarSalir] = useState(false);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [dice, setDice] = useState<Dice>(null);
  const estadoRef = useRef<EstadoPuente | null>(null);
  const lienzoRef = useRef<HTMLCanvasElement>(null);
  const arteRef = useRef<Arte | null>(null);
  /** La fila por la que va la vista: sigue a Noa sin tirones (`vistaPara`). */
  const camaraRef = useRef(0);
  const tocadaRef = useRef<Casilla | null>(null);
  const marcaRef = useRef<{ casilla: Casilla; hasta: number } | null>(null);
  const teclaRef = useRef<{ flecha: Casilla; sostenida: boolean; dada: boolean } | null>(null);
  const ganado = Boolean(vista?.ganado);
  const jugando = modo !== null && !paused && !mostrarSalir && !ganado;

  useEffect(() => {
    arteRef.current = {
      rio: cargarImagen("./assets/worlds/puente-rio-v1.webp"), lobo: cargarImagen(HOJA_LOBO), farol: cargarImagen(`${RUTA}puente-farol-v1.webp`), madriguera: cargarImagen(`${RUTA}puente-madriguera-v1.webp`),
      tabla: cargarImagen(`${RUTA}puente-tabla-v1.webp`), tablaPaso: cargarImagen(`${RUTA}puente-tabla-paso-v1.webp`), balsa: cargarImagen(`${RUTA}puente-balsa-v1.webp`),
      pino: cargarImagen(`${RUTA}puente-pino-v1.webp`), borde: cargarImagen(`${RUTA}puente-borde-v1.webp`),
      carbon: cargarImagen(`${RUTA}casa-bosque-carbon-v1.webp`), nube: cargarImagen(`${RUTA}casa-bosque-nube-v1.webp`), tronco: cargarImagen(`${RUTA}casa-bosque-tronco-v1.webp`),
      hoja: cargarImagen(dibujoDeNoa(traje, "hoja").src), victoria: cargarImagen(dibujoDeNoa(traje, "victoria").src),
    };
  }, [traje]);

  const sonidoRef = useRef<SonidoPuente | null>(null);
  const ajustesRef = useRef({ silencio: muted, musica: musicVolume / 100, efectos: effectsVolume / 100 });
  useEffect(() => {
    const sonido = crearSonidoPuente(ajustesRef.current);
    sonidoRef.current = sonido;
    return () => { sonido.cerrar(); sonidoRef.current = null; };
  }, []);
  useEffect(() => {
    ajustesRef.current = { silencio: muted, musica: musicVolume / 100, efectos: effectsVolume / 100 };
    sonidoRef.current?.ajustar(ajustesRef.current);
  }, [muted, musicVolume, effectsVolume]);
  // La ronda suena mientras se juega: se para con la pausa y al terminar.
  useEffect(() => {
    if (jugando) sonidoRef.current?.empezarMusica();
    else sonidoRef.current?.pararMusica();
  }, [jugando]);

  const soltarMandos = useCallback(() => { tocadaRef.current = null; teclaRef.current = null; }, []);
  useEffect(() => { if (!jugando) soltarMandos(); }, [jugando, soltarMandos]);

  const empezar = (nuevo: Modo) => {
    sonidoRef.current?.despertar();
    const estado = empezarPuente(nuevo === "practica");
    estadoRef.current = estado;
    camaraRef.current = 0;
    marcaRef.current = null;
    setModo(nuevo); setVista(vistaDe(estado)); setAviso(null); setDice(null); setMostrarSalir(false);
  };
  const dejar = () => { estadoRef.current = null; camaraRef.current = 0; marcaRef.current = null; setModo(null); setVista(null); setPracticado(true); setAviso(null); setDice(null); };

  // Un solo reloj: avanza si se está jugando y pinta. Con la pestaña oculta no llegan cuadros.
  useEffect(() => {
    let cuadro = 0, antes: number | null = null;
    // Detrás de la ventana previa se ve el puente en calma.
    const deFondo = empezarPuente(false, () => 0.3);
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
        const { estado: siguiente, sucesos } = avanzar(estado, segundos, { ir: tocadaRef.current, flecha: teclaRef.current?.flecha ?? flechaDelMando() });
        tocadaRef.current = null;
        // Un toque de flecha es una tabla (también si llega mientras anda); sostenida, sigue andando.
        const tecla = teclaRef.current;
        if (tecla && estado.andado >= 1) teclaRef.current = tecla.sostenida ? { ...tecla, dada: true } : null;
        estado = estadoRef.current = siguiente;
        for (const suceso of sucesos) {
          sonidoRef.current?.efecto(suceso);
          const clave = ROTULOS[suceso];
          if (clave) setAviso({ clave, uy: suceso === "empuja" });
          if (suceso === "farol" || suceso === "final") setVista(vistaDe(estado));
        }
        setDice(pista(estado)?.dice ?? null);
      }
      const visto = estado ?? deFondo, marca = marcaRef.current;
      camaraRef.current += (vistaPara(escena, visto) - camaraRef.current) * (reduceMotion ? 1 : Math.min(1, segundos * 5));
      g.setTransform(w / escena.ancho, 0, 0, h / escena.alto, 0, 0);
      pintar(g, escena, camaraRef.current, visto, arte, marca && marca.hasta > visto.tiempo ? { casilla: marca.casilla, claro: (marca.hasta - visto.tiempo) / SEGUNDOS_MARCA } : null, reduceMotion);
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
      const flecha = FLECHAS[event.key];
      if (!flecha) return;
      event.preventDefault();
      if (!event.repeat) teclaRef.current = { flecha, sostenida: true, dada: false };
    };
    // Al soltarla, si aún no ha dado ese paso, queda pendiente: así no se pierde un toque corto.
    const soltar = (event: KeyboardEvent) => {
      const tecla = teclaRef.current;
      if (tecla && tecla.flecha === FLECHAS[event.key]) teclaRef.current = tecla.dada ? null : { ...tecla, sostenida: false };
    };
    window.addEventListener("keydown", pulsar);
    window.addEventListener("keyup", soltar);
    window.addEventListener("blur", soltarMandos);
    return () => { window.removeEventListener("keydown", pulsar); window.removeEventListener("keyup", soltar); window.removeEventListener("blur", soltarMandos); };
  }, [jugando, soltarMandos]);

  const tocar = (lienzo: HTMLCanvasElement, x: number, y: number) => {
    const estado = estadoRef.current;
    if (!estado) return;
    const escena = escenaPara(lienzo.clientWidth, lienzo.clientHeight), caja = lienzo.getBoundingClientRect();
    const casilla = tablaCercana(estado.filas, aPuente(escena, camaraRef.current, (x - caja.left) / caja.width * escena.ancho, (y - caja.top) / caja.height * escena.alto));
    tocadaRef.current = casilla;
    marcaRef.current = { casilla, hasta: estado.tiempo + SEGUNDOS_MARCA };
  };

  const leave = () => friendlyReplay && !modo ? onAbandon() : setMostrarSalir(true);
  const rotulo = aviso?.uy ? aviso.clave : dice ? (dice === "pasa" ? "minijuegos.puente.compas.pasa.rotulo" : "minijuegos.puente.compas.espera.rotulo") : aviso?.clave;
  const lobo = (pose: number) => <span className="puente-retrato" style={{ backgroundImage: `url("${HOJA_LOBO}")`, backgroundPositionX: `${pose * 100 / 3}%` }} aria-hidden="true" />;

  return <>
    <Dialog labelledBy="puente-titulo" backdropClassName="boss-backdrop" className="boss-battle puente-juego" gamepad={!jugando}>
      <h2 id="puente-titulo" className="sr-only"><Texto clave="minijuegos.puente.previa.nombre.rotulo" /></h2>
      <div className="puente-marco">
        <canvas ref={lienzoRef} role="img" aria-label={t("minijuegos.puente.escena.oculto", { n: vista?.faroles ?? 0, total: vista?.total ?? meta({ practica: false }) })}
          onPointerDown={(event) => { if (jugando && event.button === 0) { event.preventDefault(); tocar(event.currentTarget, event.clientX, event.clientY); } }} />
        {vista && <span className="puente-faroles" aria-hidden="true">{Array.from({ length: vista.total }, (_, i) => <i key={i} className={i < vista.faroles ? "is-si" : ""} />)}</span>}
        {rotulo && jugando && <span className={`puente-rotulo${aviso?.uy || dice === "espera" ? " is-uy" : ""}`} role="status"><Texto clave={rotulo} /></span>}
      </div>

      {modo && <div className="puente-controles">
        <BotonControl className="puente-pausa" pictograma="pausa" etiqueta="partida.hud.pausa.oculto" onClick={() => setMostrarSalir(true)} />
        {modo === "practica" && <Boton clave="minijuegos.puente.practica.termina.rotulo" onClick={dejar} />}
      </div>}
    </Dialog>

    {!modo && !mostrarSalir && <PantallaPrevia id="puente-previa" nombre="minijuegos.puente.previa.nombre.rotulo" guardian={lobo(0)}
      regla={`${t("minijuegos.puente.previa.regla.juntos")} ${boss.challenge.label}`}
      practicaPrimero={!levelCompleted && !friendlyReplay && !practicado}
      onPracticar={() => empezar("practica")} onJugar={() => empezar("juego")} onSalir={leave} />}

    {ganado && vista && !mostrarSalir && <ResultadoMinijuego id="puente-resultado" titulo="minijuegos.puente.resultado.bravo.rotulo" gano onSalir={leave}
      dibujo={lobo(RISA)} frase={t(vista.reto ? "minijuegos.puente.resultado.reto.juntos" : "minijuegos.puente.resultado.bravo.juntos")}
      botones={<>
        {modo === "juego" && <Boton tipo="seguir" clave={friendlyReplay ? "minijuegos.puente.resultado.amigos.rotulo" : "minijuegos.puente.resultado.sigue.rotulo"} data-gamepad-default
          onClick={() => { playSound("goal"); onWin(vista.reto); }} />}
        {modo === "practica" && <Boton tipo="jugar" clave="minijuegos.comun.previa.jugar.rotulo" data-gamepad-default onClick={() => empezar("juego")} />}
        <Boton clave="minijuegos.puente.resultado.otraVez.rotulo" onClick={() => empezar(modo ?? "juego")} />
      </>} />}

    {mostrarSalir && <Ventana id="puente-salir" titulo={modo ? "partida.pausa.titulo.rotulo" : "minijuegos.puente.salir.titulo.rotulo"} onClose={() => setMostrarSalir(false)}
      botones={<>
        <Boton tipo="seguir" clave="minijuegos.puente.salir.seguir.rotulo" data-gamepad-default data-gamepad-back onClick={() => setMostrarSalir(false)} />
        <Boton clave={friendlyReplay ? "minijuegos.puente.resultado.amigos.rotulo" : "minijuegos.puente.resultado.mapa.rotulo"} onClick={onAbandon} />
      </>}>
      <p className="juntos">{t("minijuegos.puente.salir.juntos.juntos")}</p>
    </Ventana>}
  </>;
}
