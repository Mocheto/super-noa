/**
 * «PILLA AL MAGO» (reglas en `magoPuf.ts`): los duelos de la 18-6, la 18-9 y la 18-13, cada uno en su torre. Es una sala más del Taller, con los mandos de la partida,
 * que se ve siempre entera. No se pierde: solo se tarda más.
 */
import "../../textos/zonas/minijuegos.mago";
import { useCallback, useEffect, useRef, useState } from "react";
import { bossCatalog } from "../duelos/bosses";
import type { SoundKind } from "../partida/GameCanvas";
import { LienzoTaller } from "./LienzoTaller";
import { capturas, empezarMago, ganado, pasoMago, retoDelMago, TORRE, TORRE_ALTA, TORRE_POMPAS, type EstadoMago, type SucesoMago } from "./magoPuf";
import { crearSonidoMago, type SonidoMago } from "./magoPufSonido";
import { PantallaPrevia, ResultadoMinijuego } from "../minijuegos/minijuegoComun";
import { empezarSala, type Mandos } from "./taller";
import type { TrajeId } from "../progreso/trajes";
import { Ventana } from "../interfaz/Ventana";
import { t, type ClaveTexto } from "../../textos/index.ts";
import { Boton, BotonControl, Texto } from "../../textos/Texto";

type Props = {
  paused: boolean; muted: boolean; musicVolume: number; effectsVolume: number; reduceMotion: boolean; levelCompleted: boolean; traje: TrajeId;
  onAbandon: () => void; onWin: (challengeCompleted: boolean) => void; playSound: (kind: SoundKind) => void; friendlyReplay?: boolean;
};
const TORRES = { "mago-puf": TORRE, "mago-puf-2": TORRE_POMPAS, "mago-puf-3": TORRE_ALTA } as const;
const PREVIAS = {
  "mago-puf": { nombre: "minijuegos.mago.previa.nombre.rotulo", regla: "minijuegos.mago.previa.regla.juntos" },
  "mago-puf-2": { nombre: "minijuegos.mago.previa.otraVez.rotulo", regla: "minijuegos.mago.previa.otraVez.juntos" },
  "mago-puf-3": { nombre: "minijuegos.mago.previa.alta.rotulo", regla: "minijuegos.mago.previa.alta.juntos" },
} as const;
type Modo = "juego" | "practica";
type Vista = { pillado: number; total: number; ganado: boolean; reto: boolean };
const vistaDe = (estado: EstadoMago): Vista => ({ pillado: estado.pillado, total: capturas(estado), ganado: ganado(estado), reto: retoDelMago(estado) });
const ROTULOS: Partial<Record<SucesoMago, ClaveTexto>> = {
  pillado: "minijuegos.mago.aviso.pillado.rotulo", huye: "minijuegos.mago.aviso.huye.rotulo", humo: "minijuegos.mago.aviso.humo.rotulo",
};
const RETRATO = `${bossCatalog["mago-puf"].assetPrefix}-0.webp`, RIE = `${bossCatalog["mago-puf"].assetPrefix}-1.webp`;

/** El segundo encuentro, en la torre de las pompas, y el tercero, en la alta. */
export const MagoPufOtraVez = (props: Props) => <MagoPufGame {...props} guardian="mago-puf-2" />;
export const MagoPufTorreAlta = (props: Props) => <MagoPufGame {...props} guardian="mago-puf-3" />;

export function MagoPufGame({ guardian = "mago-puf", paused, muted, musicVolume, effectsVolume, reduceMotion, levelCompleted, traje, onAbandon, onWin, playSound, friendlyReplay = false }: Props & { guardian?: keyof typeof TORRES }) {
  const torre = TORRES[guardian];
  const [modo, setModo] = useState<Modo | null>(null);
  const [vista, setVista] = useState<Vista | null>(null);
  const [practicado, setPracticado] = useState(false);
  const [mostrarSalir, setMostrarSalir] = useState(false);
  const [aviso, setAviso] = useState<{ clave: ClaveTexto } | null>(null);
  // Antes de empezar, la torre de fondo.
  const [deFondo] = useState(() => empezarMago(true, Math.random, torre));
  const estadoRef = useRef(deFondo);
  const jugando = modo !== null && !paused && !mostrarSalir && !vista?.ganado;

  const sonidoRef = useRef<SonidoMago | null>(null);
  const ajustesRef = useRef({ silencio: muted, musica: musicVolume / 100, efectos: effectsVolume / 100 });
  useEffect(() => {
    const sonido = crearSonidoMago(ajustesRef.current);
    sonidoRef.current = sonido;
    return () => { sonido.cerrar(); sonidoRef.current = null; };
  }, []);
  useEffect(() => {
    ajustesRef.current = { silencio: muted, musica: musicVolume / 100, efectos: effectsVolume / 100 };
    sonidoRef.current?.ajustar(ajustesRef.current);
  }, [muted, musicVolume, effectsVolume]);
  useEffect(() => {
    if (jugando) sonidoRef.current?.empezarMusica();
    else sonidoRef.current?.pararMusica();
  }, [jugando]);
  useEffect(() => {
    if (!aviso) return;
    const temporizador = window.setTimeout(() => setAviso(null), 1400);
    return () => window.clearTimeout(temporizador);
  }, [aviso]);

  const empezar = (nuevo: Modo) => {
    sonidoRef.current?.despertar();
    const estado = empezarMago(nuevo === "practica", Math.random, torre);
    estadoRef.current = estado;
    setModo(nuevo); setVista(vistaDe(estado)); setAviso(null); setMostrarSalir(false);
  };
  const dejar = () => { setModo(null); setVista(null); setPracticado(true); setAviso(null); };
  /** Noa vuelve al centro de la torre, sin perder lo pillado, por si se queda en un rincón. */
  const reiniciar = () => {
    const estado = estadoRef.current;
    estado.noa = { ...empezarSala(torre.sala), calderos: estado.noa.calderos };
    playSound("checkpoint");
  };

  const escena = useCallback(() => { const mago = estadoRef.current; return { sala: mago.torre.sala, noa: mago.noa, mago }; }, []);
  const paso = (mandos: Mandos): boolean => {
    const estado = estadoRef.current, sucesos = pasoMago(estado, mandos);
    for (const suceso of sucesos) {
      sonidoRef.current?.efecto(suceso);
      const clave = ROTULOS[suceso];
      if (clave) setAviso({ clave });
    }
    const pilla = sucesos.includes("pillado") || sucesos.includes("gana");
    if (pilla) setVista(vistaDe(estado));
    return pilla || sucesos.includes("forma");
  };

  const leave = () => friendlyReplay && !modo ? onAbandon() : setMostrarSalir(true);
  const retrato = <img className="mago-retrato" src={RETRATO} alt="" aria-hidden="true" />;
  const total = vista?.total ?? 0;

  return <section className="mago-juego" aria-label={t("minijuegos.mago.escena.oculto", { n: vista?.pillado ?? 0, total })}>
    <LienzoTaller running={jugando} escena={escena} onPaso={paso} traje={traje} reduceMotion={reduceMotion} etiqueta={t("minijuegos.mago.escena.oculto", { n: vista?.pillado ?? 0, total })}
      hud={<div className="hud-esquinas">
        <div className="hud-izquierda">{vista && <span className="hud-chip mago-estrellas" aria-hidden="true">{Array.from({ length: total }, (_, i) => <svg key={i} viewBox="0 0 24 24" className={i < vista.pillado ? undefined : "is-falta"}>
          <path d="M12 2l3 7 7 .6-5.3 4.7L18.3 22 12 18l-6.3 4 1.6-7.7L2 9.6 9 9z" fill="#ffd76a" stroke="#2f1d33" strokeWidth="1.5" strokeLinejoin="round" /></svg>)}</span>}</div>
        <div className="hud-centro">{modo === "practica" && <Boton className="boton-pequeno" clave="minijuegos.mago.practica.termina.rotulo" onClick={dejar} />}</div>
        <div className="hud-derecha">{modo && <BotonControl className="hud-pausa" pictograma="pausa" etiqueta="partida.hud.pausa.oculto" onClick={() => setMostrarSalir(true)} />}</div>
      </div>}>
      {modo && <BotonControl className="hud-pausa room-restart" pictograma="otra-vez" etiqueta="minijuegos.mago.sala.oculto" disabled={!jugando} onClick={(event) => { event.currentTarget.blur(); reiniciar(); }} />}
      {aviso && jugando && <span className="mago-rotulo" role="status"><Texto clave={aviso.clave} /></span>}
    </LienzoTaller>

    {!modo && !mostrarSalir && !paused && <PantallaPrevia id="mago-previa" nombre={PREVIAS[guardian].nombre} guardian={retrato}
      regla={`${t(PREVIAS[guardian].regla)} ${bossCatalog[guardian].challenge.label}`}
      practicaPrimero={!levelCompleted && !friendlyReplay && !practicado}
      onPracticar={() => empezar("practica")} onJugar={() => empezar("juego")} onSalir={leave} />}

    {vista?.ganado && !mostrarSalir && <ResultadoMinijuego id="mago-resultado" titulo="minijuegos.mago.resultado.bravo.rotulo" gano onSalir={leave}
      dibujo={<img className="mago-retrato" src={RIE} alt="" aria-hidden="true" />} frase={t(vista.reto ? "minijuegos.mago.resultado.reto.juntos" : "minijuegos.mago.resultado.bravo.juntos")}
      botones={<>
        {modo === "juego" && <Boton tipo="seguir" clave={friendlyReplay ? "minijuegos.mago.resultado.amigos.rotulo" : "minijuegos.mago.resultado.sigue.rotulo"} data-gamepad-default
          onClick={() => { playSound("goal"); onWin(vista.reto); }} />}
        {modo === "practica" && <Boton tipo="jugar" clave="minijuegos.comun.previa.jugar.rotulo" data-gamepad-default onClick={() => empezar("juego")} />}
        <Boton clave="minijuegos.mago.resultado.otraVez.rotulo" onClick={() => empezar(modo ?? "juego")} />
      </>} />}

    {mostrarSalir && <Ventana id="mago-salir" titulo={modo ? "partida.pausa.titulo.rotulo" : "minijuegos.mago.salir.titulo.rotulo"} onClose={() => setMostrarSalir(false)}
      botones={<>
        <Boton tipo="seguir" clave="minijuegos.mago.salir.seguir.rotulo" data-gamepad-default data-gamepad-back onClick={() => setMostrarSalir(false)} />
        <Boton clave={friendlyReplay ? "minijuegos.mago.resultado.amigos.rotulo" : "minijuegos.mago.resultado.mapa.rotulo"} onClick={onAbandon} />
      </>}>
      <p className="juntos">{t("minijuegos.mago.salir.juntos.juntos")}</p>
    </Ventana>}
  </section>;
}
