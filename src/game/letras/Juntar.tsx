import { useState, type CSSProperties } from "react";
import { BotonControl } from "../../textos/Texto";
import { Dibujo } from "./Dibujo";
import { useCatalogo, useSonando, type PropsRonda } from "./piezas";
import { FALLOS_CON_AYUDA, SIN_PONER, sonidoDelTrozo, tocarTrozo, trozoQueToca } from "./reglas";

/** Poner en orden las sílabas o las letras de una palabra. */
export function Juntar({ ronda, brilla, onJugada, onOir }: PropsRonda<"juntar"> & { onOir: () => void }) {
  const catalogo = useCatalogo();
  const { enOrden, trozos } = ronda;
  const sonando = useSonando()?.que;
  const [estado, setEstado] = useState(SIN_PONER);
  const { puestas, mal, fallos } = estado;
  const toca = trozoQueToca(ronda, estado);
  const tocar = (n: number) => {
    // Ya entera, lo que sobra no hace nada.
    if (toca < 0) return;
    const jugada = tocarTrozo(ronda, estado, n, catalogo);
    setEstado(jugada.estado);
    onJugada(jugada);
  };
  return <>
    <div className="letras-muestra texto-noa">
      {ronda.palabra ? <span className="letras-dibujo" aria-hidden="true"><Dibujo nombre={catalogo.dibujoDe(ronda.palabra)} /></span>
        : <BotonControl className="letras-altavoz" pictograma="sonido" etiqueta="letras.partida.oir.oculto" onClick={onOir} />}
      <span className="letras-palabra" style={{ "--largo": enOrden.join("").length, "--casillas": enOrden.length } as CSSProperties}>{enOrden.map((trozo, n) => <span key={n} style={{ "--n": n } as CSSProperties} className={`letras-casilla${ronda.de === "silabas" ? ` en-silabas${n % 2 ? " es-par" : ""}` : ""}${sonando === ronda.voz && puestas.length === enOrden.length ? " is-sonando" : n === puestas.length - 1 && sonando === sonidoDelTrozo(ronda, trozo, catalogo) ? " is-encendida" : ""}`}><span className={n < puestas.length ? undefined : "letras-casilla-vacia"}>{trozo}</span></span>)}</span>
    </div>
    <div className={`letras-opciones${trozos.length > 3 ? " son-muchas" : ""}`}>
      {trozos.map((trozo, n) => <button key={n} type="button" disabled={puestas.includes(n)} data-gamepad-default={n === 0 || undefined}
        className={`letras-opcion texto-noa${mal === n ? " is-mal" : ""}${(brilla || fallos >= FALLOS_CON_AYUDA) && n === toca ? " is-buena" : ""}`} onAnimationEnd={() => setEstado((antes) => ({ ...antes, mal: null }))} aria-label={trozo} onClick={() => tocar(n)}><span>{trozo}</span></button>)}
    </div>
  </>;
}
