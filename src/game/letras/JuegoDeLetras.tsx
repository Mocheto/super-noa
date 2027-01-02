import "../../textos/zonas/letras";
import { useCallback, useEffect, useRef, useState } from "react";
import { puntos, t, tClave } from "../../textos/index.ts";
import { BotonControl, Texto } from "../../textos/Texto";
import type { SoundKind } from "../partida/GameCanvas";
import { catalogoDe, sonidoDePalabra } from "./catalogo";
import { Elegir } from "./Elegir";
import { Frase } from "./Frase";
import { Gatita } from "./Gatita";
import { Juntar } from "./Juntar";
import type { JuegoId, Libro } from "./libros";
import { Parejas } from "./Parejas";
import { CatalogoDelLibro } from "./piezas";
import { Presenta } from "./Presenta";
import { ayudaDe, ayudasDe, guiaDe, loQueSuena, presentacion, seDiceLaGuia, type Jugada } from "./reglas";
import { deEjemplo, rondasDe, type Ronda } from "./rondas";
import type { SonidoId } from "./sonidos";
import { TrazarLetra } from "./TrazarLetra";
import { frasesDe } from "./trazos";
import { usePista } from "./usePista";
import { callar, decir } from "./voz";

type Props = { libro: Libro; juego: JuegoId; muted: boolean; playSound: (kind: SoundKind) => void; onAcabar: () => void; onSalir: () => void };

/** Lo que se queda a la vista lo acertado antes de la ronda siguiente. */
const CELEBRA_MS = 1700;
/** La voz no pisa el efecto de acertar: una vocal dura lo mismo y no se oiría. */
const TRAS_EL_EFECTO_MS = 450;
/** Si la voz no acaba, se sigue igual. */
const CELEBRA_MAXIMO_MS = 6000;
/** La pregunta y sus respuestas, en un tablero; el papel de dibujar y la página del cuento ya lo son. */
const enTablero = (ronda: Ronda) => ronda.tipo !== "trazar" && ronda.tipo !== "frase";
const pausa = (ms: number) => new Promise((seguir) => window.setTimeout(seguir, ms));

/** Un juego de un libro, ronda a ronda: sin reloj ni vidas; fallar solo quita de en medio lo que no era. */
export function JuegoDeLetras({ libro, juego, muted, playSound, onAcabar, onSalir }: Props) {
  const [rondas] = useState(() => rondasDe(libro, juego));
  const [puesto, setPuesto] = useState(0);
  const [bien, setBien] = useState(false);
  const ronda = rondas[puesto];
  const vivo = useRef(false);
  useEffect(() => { vivo.current = true; return () => { vivo.current = false; callar(); }; }, []);
  const guia = guiaDe(juego, ronda);
  /** El trazo que toca al dibujar la letra; sin ella debajo, ninguno. */
  const trazo = useRef<SonidoId | null>(null);
  const alTrazo = useCallback((frase: SonidoId | null) => { trazo.current = frase; }, []);
  /** Ya se ha enseñado la letra de esta ronda. */
  const [presentada, setPresentada] = useState(-1);
  const presentando = ronda.tipo === "elegir" && ronda.presenta && presentada !== puesto ? ronda.presenta : null;
  const [brilla, setBrilla] = useState(false);
  const catalogo = catalogoDe(libro.idioma);
  // Qué hay que hacer se dice al empezar y cuando cambia; en silencio, solo si se pide con el altavoz.
  const conGuia = seDiceLaGuia(juego, rondas, puesto);
  useEffect(() => {
    if (muted || presentando || (!conGuia && !ronda.voz)) return;
    const espera = window.setTimeout(() => void decir(loQueSuena(ronda, conGuia ? guia : null, trazo.current)), 350);
    return () => window.clearTimeout(espera);
  }, [ronda, conGuia, guia, muted, presentando]);

  const decirAlgo = useCallback((...ids: SonidoId[]) => { if (!muted) void decir(ids); }, [muted]);
  // En silencio solo brilla la buena, sin decir nada.
  const ayudar = (vez: number) => {
    const ayuda = ayudaDe(ronda, guia, vez, trazo.current, catalogo);
    if (ayuda.brilla) setBrilla(true);
    decirAlgo(...ayuda.dice);
  };
  const { cuantas, cadaMs } = ayudasDe(ronda);
  usePista(ronda, !bien && !presentando, ayudar, cuantas, cadaMs);

  const acertar = async (...ids: readonly SonidoId[]) => {
    if (bien) return;
    setBien(true);
    playSound("sticker");
    await Promise.all([pausa(CELEBRA_MS), muted ? null : Promise.race([decir(ids, TRAS_EL_EFECTO_MS), pausa(CELEBRA_MAXIMO_MS)])]);
    if (!vivo.current) return;
    if (puesto + 1 === rondas.length) { onAcabar(); return; }
    setBien(false);
    setBrilla(false);
    setPuesto(puesto + 1);
  };
  const onJugada = ({ efecto, dice, bien: dicho }: Omit<Jugada<unknown>, "estado">) => {
    if (dicho) { void acertar(...dicho); return; }
    if (efecto) playSound(efecto);
    if (dice) decirAlgo(...dice);
  };
  const comun = { brilla, onJugada };

  return <CatalogoDelLibro.Provider value={catalogo}><div className="letras-partida">
    <header>
      <BotonControl pictograma="vuelve" etiqueta="letras.partida.salir.oculto" data-gamepad-back onClick={onSalir} />
      <span className="letras-avance" role="img" aria-label={t("letras.partida.avance.oculto", { n: puesto + 1, total: rondas.length })}>{puntos(puesto + (bien ? 1 : 0), rondas.length)}</span>
      <BotonControl className="letras-oir" pictograma="sonido" etiqueta="letras.partida.oir.oculto" onClick={() => ronda.tipo === "frase" ? void decir(ronda.frase) : presentando ? void decir(presentacion(presentando)) : void decir(loQueSuena(ronda, guia, trazo.current))} />
    </header>
    <div className="letras-pregunta"><Gatita contenta={bien} brilla={brilla} /><div className="letras-bocadillo">{["guia-pregunta", "guia-oye-cuento", "guia-oye-palabra"].includes(guia)
      ? <><h2 className="texto-noa">{catalogo.textoDe(guia).rotulo}</h2><p className="juntos">{catalogo.textoDe(guia).voz}</p></>
      : <><h2 className="texto-noa"><Texto clave={`letras.juegos.${juego}.rotulo`} /></h2><p className="juntos">{ronda.tipo === "trazar" && !ronda.guia ? t("letras.partida.sola.juntos") : tClave(`letras.juegos.${juego}.juntos`)}</p></>}</div></div>
    <div key={presentando ? `${puesto}-presenta` : puesto} className={`letras-ronda${bien ? " is-bien" : ""}${enTablero(ronda) ? " en-tablero" : ""}`} inert={bien}>
      {presentando ? <Presenta {...presentando} muted={muted} onFin={() => setPresentada(puesto)} />
        : ronda.tipo === "trazar" ? <TrazarLetra letra={ronda.letra} palabra={deEjemplo(libro, ronda.letra)} guia={ronda.guia} playSound={playSound} onTrazo={alTrazo} frases={frasesDe(ronda.letra)} decirAlgo={decirAlgo} voz={ronda.voz} onBien={() => void acertar("guia-bien", ronda.voz, "guia-de", sonidoDePalabra(deEjemplo(libro, ronda.letra)))} />
        : ronda.tipo === "juntar" ? <Juntar ronda={ronda} {...comun} />
          : ronda.tipo === "parejas" ? <Parejas ronda={ronda} {...comun} />
          : ronda.tipo === "frase" ? <Frase ronda={ronda} libro={libro} pagina={puesto + 1} {...comun} />
          : <Elegir ronda={ronda} guia={guia} bien={bien} onOir={() => void decir(ronda.voz!)} {...comun} />}
    </div>
  </div></CatalogoDelLibro.Provider>;
}
