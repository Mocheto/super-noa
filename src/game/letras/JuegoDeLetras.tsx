import "../../textos/zonas/letras";
import { useCallback, useEffect, useRef, useState } from "react";
import { puntos, t, tClave } from "../../textos/index.ts";
import { BotonControl, Texto } from "../../textos/Texto";
import type { SoundKind } from "../partida/GameCanvas";
import { dibujoDe, escrita, silabasDe, sonidoDeLetra, sonidoDePalabra, sonidoDeSilaba, type JuegoId, type Libro } from "./libros";
import { rondasDe, type Opcion, type Ronda } from "./rondas";
import type { SonidoId } from "./sonidos";
import { TrazarLetra } from "./TrazarLetra";
import { callar, decir } from "./voz";

type Props = { libro: Libro; juego: JuegoId; muted: boolean; playSound: (kind: SoundKind) => void; onAcabar: () => void; onSalir: () => void };
type PropsRonda<T extends Ronda["tipo"]> = { ronda: Extract<Ronda, { tipo: T }>; decirAlgo: (id: SonidoId) => void; playSound: (kind: SoundKind) => void; onBien: () => void };

/** Lo que se queda a la vista lo acertado antes de la ronda siguiente. */
const CELEBRA_MS = 1700;
const FALLOS_CON_AYUDA = 2;

const rotuloDeLetra = (letra: string) => tClave(`letras.sonidos.${sonidoDeLetra(letra)}.rotulo`);
const nombreDe = (opcion: Opcion) => "letra" in opcion ? rotuloDeLetra(opcion.letra) : escrita(opcion.palabra);

/** Un juego de un libro, ronda a ronda: sin reloj ni vidas; fallar solo quita de en medio lo que no era. */
export function JuegoDeLetras({ libro, juego, muted, playSound, onAcabar, onSalir }: Props) {
  const [rondas] = useState(() => rondasDe(libro, juego));
  const [puesto, setPuesto] = useState(0);
  const [bien, setBien] = useState(false);
  const ronda = rondas[puesto];
  const siguiente = useRef(0);
  useEffect(() => () => { window.clearTimeout(siguiente.current); callar(); }, []);
  // Al empezar cada ronda suena sola; en silencio, solo si se pide con el altavoz.
  useEffect(() => {
    if (muted || !ronda.voz) return;
    const id = ronda.voz;
    const espera = window.setTimeout(() => void decir(id), 350);
    return () => window.clearTimeout(espera);
  }, [ronda, muted]);

  const decirAlgo = useCallback((id: SonidoId) => { if (!muted) void decir(id); }, [muted]);
  const acertar = () => {
    if (bien) return;
    setBien(true);
    playSound("sticker");
    siguiente.current = window.setTimeout(() => {
      if (puesto + 1 === rondas.length) { onAcabar(); return; }
      setBien(false);
      setPuesto(puesto + 1);
    }, CELEBRA_MS);
  };
  const comun = { decirAlgo, playSound, onBien: acertar };

  return <div className="letras-partida">
    <header>
      <BotonControl pictograma="vuelve" etiqueta="letras.partida.salir.oculto" data-gamepad-back onClick={onSalir} />
      <span className="letras-avance" role="img" aria-label={t("letras.partida.avance.oculto", { n: puesto + 1, total: rondas.length })}>{puntos(puesto + (bien ? 1 : 0), rondas.length)}</span>
      {ronda.voz ? <BotonControl className="letras-oir" pictograma="sonido" etiqueta="letras.partida.oir.oculto" onClick={() => void decir(ronda.voz!)} /> : <span className="letras-oir" />}
    </header>
    <div className="letras-pregunta"><h2 className="texto-noa"><Texto clave={`letras.juegos.${juego}.rotulo`} /></h2><p className="juntos">{tClave(`letras.juegos.${juego}.juntos`)}</p></div>
    <div key={puesto} className={`letras-ronda${bien ? " is-bien" : ""}`} inert={bien}>
      {ronda.tipo === "trazar" ? <TrazarLetra letra={ronda.letra} guia={ronda.guia} playSound={playSound} onBien={() => { decirAlgo(ronda.voz); acertar(); }} />
        : ronda.tipo === "juntar" ? <Juntar ronda={ronda} {...comun} />
          : <Elegir ronda={ronda} bien={bien} onOir={() => void decir(ronda.voz!)} {...comun} />}
    </div>
  </div>;
}

function Elegir({ ronda, bien, decirAlgo, playSound, onBien, onOir }: PropsRonda<"elegir"> & { bien: boolean; onOir: () => void }) {
  const [fallos, setFallos] = useState<readonly number[]>([]);
  const { muestra, opciones, buena } = ronda;
  const tocar = (n: number) => {
    if (n === buena) { decirAlgo(ronda.alAcertar); onBien(); return; }
    setFallos([...fallos, n]);
    playSound("stomp");
    if (ronda.voz) decirAlgo(ronda.voz);
  };
  return <>
    <div className="letras-muestra texto-noa">
      {/* Sin nada que enseñar, lo que hay que mirar es el altavoz. */}
      {Object.keys(muestra).length === 0 && <BotonControl className="letras-altavoz" pictograma="sonido" etiqueta="letras.partida.oir.oculto" onClick={onOir} />}
      {muestra.dibujo && <span className="letras-dibujo" role="img" aria-label={bien ? escrita(muestra.dibujo) : undefined} aria-hidden={!bien}>{dibujoDe(muestra.dibujo)}</span>}
      {muestra.letra && <span className="letras-grande">{rotuloDeLetra(muestra.letra)}</span>}
      {muestra.escrita && <span className="letras-palabra">{[...escrita(muestra.escrita)].map((letra, n) => n === muestra.falta && !bien ? <i key={n} className="letras-hueco" /> : <span key={n} className={n === muestra.falta ? "is-hallada" : undefined}>{letra}</span>)}</span>}
    </div>
    <div className="letras-opciones">
      {opciones.map((opcion, n) => <button key={n} type="button" disabled={fallos.includes(n)} data-gamepad-default={n === 0 || undefined}
        className={`letras-opcion texto-noa${n === buena && (bien || fallos.length >= FALLOS_CON_AYUDA) ? " is-buena" : ""}`}
        aria-label={nombreDe(opcion)} onClick={() => tocar(n)}>{"letra" in opcion ? rotuloDeLetra(opcion.letra) : <span className="letras-dibujo">{dibujoDe(opcion.palabra)}</span>}</button>)}
    </div>
  </>;
}

function Juntar({ ronda, decirAlgo, playSound, onBien }: PropsRonda<"juntar">) {
  const enOrden = silabasDe(ronda.palabra);
  const [puestas, setPuestas] = useState<readonly number[]>([]);
  const [mal, setMal] = useState<number | null>(null);
  const tocar = (n: number) => {
    const silaba = ronda.trozos[n];
    if (silaba !== enOrden[puestas.length]) { setMal(n); playSound("stomp"); return; }
    setMal(null);
    setPuestas([...puestas, n]);
    if (puestas.length + 1 < enOrden.length) { decirAlgo(sonidoDeSilaba(silaba)); return; }
    decirAlgo(sonidoDePalabra(ronda.palabra));
    onBien();
  };
  return <>
    <div className="letras-muestra texto-noa">
      <span className="letras-dibujo" aria-hidden="true">{dibujoDe(ronda.palabra)}</span>
      <span className="letras-palabra">{enOrden.map((silaba, n) => <span key={n} className="letras-casilla">{n < puestas.length ? silaba : <span className="letras-casilla-vacia">{silaba}</span>}</span>)}</span>
    </div>
    <div className="letras-opciones">
      {ronda.trozos.map((silaba, n) => <button key={n} type="button" disabled={puestas.includes(n)} data-gamepad-default={n === 0 || undefined}
        className={`letras-opcion texto-noa${mal === n ? " is-mal" : ""}`} onAnimationEnd={() => setMal(null)} onClick={() => tocar(n)}>{silaba}</button>)}
    </div>
  </>;
}
