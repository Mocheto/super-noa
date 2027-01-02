import "../../textos/zonas/letras";
import { useCallback, useEffect, useRef, useState } from "react";
import { puntos, t, tClave } from "../../textos/index.ts";
import { Boton, BotonControl, Pictograma, Texto } from "../../textos/Texto";
import type { SoundKind } from "../partida/GameCanvas";
import { Dibujo } from "./Dibujo";
import { Escrito } from "./Escrito";
import { dibujoDe, empiezaPor, escrita, letrasDe, sonidoAlDeletrear, sonidoDeLetra, sonidoDePalabra, sonidoDeSilaba, type JuegoId, type Libro } from "./libros";
import { rondasDe, type Opcion, type Ronda } from "./rondas";
import type { SonidoId } from "./sonidos";
import { TrazarLetra } from "./TrazarLetra";
import { callar, decir, decirTexto } from "./voz";

type Props = { libro: Libro; juego: JuegoId; muted: boolean; playSound: (kind: SoundKind) => void; onAcabar: () => void; onSalir: () => void };
type PropsRonda<T extends Ronda["tipo"]> = { ronda: Extract<Ronda, { tipo: T }>; decirAlgo: (...ids: SonidoId[]) => void; playSound: (kind: SoundKind) => void; /** Con lo que se dice al acertar. */ onBien: (...ids: readonly SonidoId[]) => void };

/** Lo que se queda a la vista lo acertado antes de la ronda siguiente. */
const CELEBRA_MS = 1700;
/** La voz no pisa el efecto de acertar: una vocal dura lo mismo y no se oiría. */
const TRAS_EL_EFECTO_MS = 450;
/** Si la voz no acaba, se sigue igual. */
const CELEBRA_MAXIMO_MS = 6000;
const FALLOS_CON_AYUDA = 2;

const rotuloDeLetra = (letra: string) => tClave(`letras.sonidos.${sonidoDeLetra(letra)}.rotulo`);
const guiaDe = (juego: JuegoId, ronda: Ronda): SonidoId => ronda.tipo === "trazar" && !ronda.guia ? "guia-sola" : `guia-${juego}`;
const sonidoDe = (opcion: Opcion) => "letra" in opcion ? sonidoDeLetra(opcion.letra) : sonidoDePalabra(opcion.palabra);
const pausa = (ms: number) => new Promise((seguir) => window.setTimeout(seguir, ms));
const nombreDe = (opcion: Opcion) => "letra" in opcion ? rotuloDeLetra(opcion.letra) : escrita(opcion.palabra);

/** Un juego de un libro, ronda a ronda: sin reloj ni vidas; fallar solo quita de en medio lo que no era. */
export function JuegoDeLetras({ libro, juego, muted, playSound, onAcabar, onSalir }: Props) {
  const [rondas] = useState(() => rondasDe(libro, juego));
  const [puesto, setPuesto] = useState(0);
  const [bien, setBien] = useState(false);
  const ronda = rondas[puesto];
  const vivo = useRef(false);
  useEffect(() => { vivo.current = true; return () => { vivo.current = false; callar(); }; }, []);
  const guia = guiaDe(juego, ronda);
  const pregunta = useCallback(() => void decir(ronda.voz ? [guia, ronda.voz] : guia), [guia, ronda]);
  // Qué hay que hacer se dice al empezar y cuando cambia; en silencio, solo si se pide con el altavoz.
  const conGuia = puesto === 0 || guia !== guiaDe(juego, rondas[puesto - 1]);
  useEffect(() => {
    if (muted || (!conGuia && !ronda.voz)) return;
    const espera = window.setTimeout(() => conGuia ? pregunta() : void decir(ronda.voz!), 350);
    return () => window.clearTimeout(espera);
  }, [ronda, conGuia, pregunta, muted]);

  const decirAlgo = useCallback((...ids: SonidoId[]) => { if (!muted) void decir(ids); }, [muted]);
  const acertar = async (...ids: readonly SonidoId[]) => {
    if (bien) return;
    setBien(true);
    playSound("sticker");
    await Promise.all([pausa(CELEBRA_MS), muted ? null : Promise.race([decir(ids, TRAS_EL_EFECTO_MS), pausa(CELEBRA_MAXIMO_MS)])]);
    if (!vivo.current) return;
    if (puesto + 1 === rondas.length) { onAcabar(); return; }
    setBien(false);
    setPuesto(puesto + 1);
  };
  const comun = { decirAlgo, playSound, onBien: (...ids: readonly SonidoId[]) => void acertar(...ids) };

  return <div className="letras-partida">
    <header>
      <BotonControl pictograma="vuelve" etiqueta="letras.partida.salir.oculto" data-gamepad-back onClick={onSalir} />
      <span className="letras-avance" role="img" aria-label={t("letras.partida.avance.oculto", { n: puesto + 1, total: rondas.length })}>{puntos(puesto + (bien ? 1 : 0), rondas.length)}</span>
      <BotonControl className="letras-oir" pictograma="sonido" etiqueta="letras.partida.oir.oculto" onClick={() => ronda.tipo === "frase" ? void decir(ronda.frase) : pregunta()} />
    </header>
    <div className="letras-pregunta"><h2 className="texto-noa"><Texto clave={`letras.juegos.${juego}.rotulo`} /></h2><p className="juntos">{tClave(`letras.juegos.${juego}.juntos`)}</p></div>
    <div key={puesto} className={`letras-ronda${bien ? " is-bien" : ""}`} inert={bien}>
      {ronda.tipo === "trazar" ? <TrazarLetra letra={ronda.letra} guia={ronda.guia} playSound={playSound} onFalta={() => decirAlgo("guia-falta")} onFuera={() => decirAlgo("guia-fuera", ronda.voz)} onBien={() => comun.onBien(ronda.voz)} />
        : ronda.tipo === "juntar" ? <Juntar ronda={ronda} {...comun} />
          : ronda.tipo === "parejas" ? <Parejas ronda={ronda} {...comun} />
          : ronda.tipo === "frase" ? <Frase ronda={ronda} {...comun} />
          : <Elegir ronda={ronda} bien={bien} onOir={() => void decir(ronda.voz!)} {...comun} />}
    </div>
  </div>;
}

function Elegir({ ronda, bien, decirAlgo, playSound, onBien, onOir }: PropsRonda<"elegir"> & { bien: boolean; onOir: () => void }) {
  const [fallos, setFallos] = useState<readonly number[]>([]);
  const { muestra, opciones, buena } = ronda;
  const tocar = (n: number) => {
    if (n === buena) { onBien(...ronda.alAcertar); return; }
    setFallos([...fallos, n]);
    playSound("stomp");
    // Oír lo que ha tocado le dice por qué no era; en «Lee y toca», sin dar la buena.
    decirAlgo(sonidoDe(opciones[n]), fallos.length + 1 >= FALLOS_CON_AYUDA ? "guia-brilla" : "guia-otra-vez", ...(ronda.voz ? [ronda.voz] : []));
  };
  return <>
    <div className="letras-muestra texto-noa">
      {/* Sin nada que enseñar, lo que hay que mirar es el altavoz. */}
      {Object.keys(muestra).length === 0 && <BotonControl className="letras-altavoz" pictograma="sonido" etiqueta="letras.partida.oir.oculto" onClick={onOir} />}
      {muestra.dibujo && <span className="letras-dibujo" role="img" aria-label={bien ? escrita(muestra.dibujo) : undefined} aria-hidden={!bien}><Dibujo nombre={dibujoDe(muestra.dibujo)} /></span>}
      {muestra.letra && <span className="letras-grande">{rotuloDeLetra(muestra.letra)}</span>}
      {muestra.escrita && <span className="letras-palabra">{letrasDe(muestra.escrita).map((letra, n) => n === muestra.falta && !bien ? <i key={n} className="letras-hueco" /> : <span key={n} className={n === muestra.falta ? "is-hallada" : undefined}><Escrito texto={letra} /></span>)}</span>}
    </div>
    <div className={`letras-opciones${ronda.ranas ? " is-charca" : ""}`}>
      {opciones.map((opcion, n) => <button key={n} type="button" disabled={fallos.includes(n)} data-gamepad-default={n === 0 || undefined}
        className={`letras-opcion texto-noa${n === buena && (bien || fallos.length >= FALLOS_CON_AYUDA) ? " is-buena" : ""}`}
        aria-label={nombreDe(opcion)} onClick={() => tocar(n)}>{"letra" in opcion ? rotuloDeLetra(opcion.letra) : <span className="letras-dibujo"><Dibujo nombre={dibujoDe(opcion.palabra)} /></span>}{ronda.ranas && <span className="letras-rana"><Dibujo nombre="rana" /></span>}</button>)}
    </div>
  </>;
}

function Juntar({ ronda, decirAlgo, playSound, onBien }: PropsRonda<"juntar">) {
  const { enOrden, trozos } = ronda;
  const sonidoDelTrozo = ronda.de === "letras" ? sonidoAlDeletrear : sonidoDeSilaba;
  const [puestas, setPuestas] = useState<readonly number[]>([]);
  const [mal, setMal] = useState<number | null>(null);
  /** Seguidos en la misma casilla. */
  const [fallos, setFallos] = useState(0);
  const toca = trozos.findIndex((trozo, n) => trozo === enOrden[puestas.length] && !puestas.includes(n));
  const tocar = (n: number) => {
    const trozo = trozos[n];
    if (trozo !== enOrden[puestas.length]) {
      setMal(n);
      setFallos(fallos + 1);
      playSound("stomp");
      decirAlgo(sonidoDelTrozo(trozo), fallos + 1 >= FALLOS_CON_AYUDA ? "guia-brilla" : "guia-otra-vez");
      return;
    }
    setMal(null);
    setFallos(0);
    setPuestas([...puestas, n]);
    if (puestas.length + 1 < enOrden.length) { decirAlgo(sonidoDelTrozo(trozo)); return; }
    onBien(sonidoDelTrozo(trozo), sonidoDePalabra(ronda.palabra));
  };
  return <>
    <div className="letras-muestra texto-noa">
      <span className="letras-dibujo" aria-hidden="true"><Dibujo nombre={dibujoDe(ronda.palabra)} /></span>
      <span className="letras-palabra">{enOrden.map((trozo, n) => <span key={n} className="letras-casilla"><span className={n < puestas.length ? undefined : "letras-casilla-vacia"}><Escrito texto={trozo} /></span></span>)}</span>
    </div>
    <div className={`letras-opciones${trozos.length > 3 ? " son-muchas" : ""}`}>
      {trozos.map((trozo, n) => <button key={n} type="button" disabled={puestas.includes(n)} data-gamepad-default={n === 0 || undefined}
        className={`letras-opcion texto-noa${mal === n ? " is-mal" : ""}${fallos >= FALLOS_CON_AYUDA && n === toca ? " is-buena" : ""}`} onAnimationEnd={() => setMal(null)} aria-label={trozo} onClick={() => tocar(n)}><span><Escrito texto={trozo} /></span></button>)}
    </div>
  </>;
}

/** Lo que se quedan a la vista dos cartas que no van juntas. */
const SE_TAPAN_MS = 1500;
const inicialDe = (carta: Opcion) => "letra" in carta ? carta.letra : empiezaPor(carta.palabra);

/** Girar cartas de dos en dos hasta juntar cada letra con su dibujo. Equivocarse solo las vuelve a tapar. */
function Parejas({ ronda, decirAlgo, playSound, onBien }: PropsRonda<"parejas">) {
  const { cartas } = ronda;
  const [giradas, setGiradas] = useState<readonly number[]>([]);
  const [halladas, setHalladas] = useState<readonly number[]>([]);
  const espera = useRef(0);
  useEffect(() => () => window.clearTimeout(espera.current), []);
  const girar = (n: number) => {
    if (halladas.includes(n) || (giradas.length === 1 && giradas[0] === n)) return;
    window.clearTimeout(espera.current);
    // Con dos a la vista, tocar otra, o una de ellas, no espera a que se tapen.
    if (giradas.length !== 1) { setGiradas([n]); playSound("yarn"); decirAlgo(sonidoDe(cartas[n])); return; }
    const dos = [giradas[0], n];
    if (inicialDe(cartas[dos[0]]) !== inicialDe(cartas[n])) {
      setGiradas(dos);
      playSound("yarn");
      decirAlgo(sonidoDe(cartas[n]));
      espera.current = window.setTimeout(() => setGiradas([]), SE_TAPAN_MS);
      return;
    }
    setGiradas([]);
    setHalladas([...halladas, ...dos]);
    const dicho = dos.map((cual) => cartas[cual]).sort((carta) => "letra" in carta ? -1 : 1).map(sonidoDe);
    if (halladas.length + 2 === cartas.length) { onBien(...dicho); return; }
    playSound("yarn");
    decirAlgo(...dicho);
  };
  return <div className={`letras-cartas${cartas.length > 6 ? " de-cuatro" : ""}`}>
    {cartas.map((carta, n) => {
      const vista = giradas.includes(n) || halladas.includes(n);
      return <button key={n} type="button" data-gamepad-default={n === 0 || undefined} aria-disabled={halladas.includes(n) || undefined}
        className={`letras-opcion letras-carta texto-noa${vista ? "" : " is-tapada"}${halladas.includes(n) ? " is-hallada" : ""}`}
        aria-label={vista ? nombreDe(carta) : t("letras.partida.carta.oculto", { n: n + 1 })} onClick={() => girar(n)}>
        {!vista ? <Pictograma nombre="por-descubrir" /> : "letra" in carta ? rotuloDeLetra(carta.letra) : <span className="letras-dibujo"><Dibujo nombre={dibujoDe(carta.palabra)} /></span>}
      </button>;
    })}
  </div>;
}

/** Una frase de la historia: Noa la lee, toca la palabra que le cueste y, al decir que ya está, la oye entera para compararla. */
function Frase({ ronda, onBien }: PropsRonda<"frase">) {
  const de = (hoja: "rotulo" | "voz") => tClave(`letras.sonidos.${ronda.frase}.${hoja}`).split(" ");
  const voces = de("voz");
  return <>
    <div className="letras-muestra"><span className="letras-escena" aria-hidden="true">{ronda.escena.split(" ").map((dibujo, n) => <Dibujo key={n} nombre={dibujo} />)}</span></div>
    <p className="letras-frase texto-noa">{de("rotulo").map((palabra, n) => <button key={n} type="button" onClick={() => void decirTexto(voces[n])}><Escrito texto={palabra} /></button>)}</p>
    <Boton tipo="seguir" clave="letras.partida.leida.rotulo" data-gamepad-default onClick={() => onBien(ronda.frase)} />
  </>;
}
