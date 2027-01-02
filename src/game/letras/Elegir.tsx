import { useState, type CSSProperties } from "react";
import { BotonControl } from "../../textos/Texto";
import { Dibujo } from "./Dibujo";
import { FraseEscrita, Silabas, useCatalogo, useNombreDe, useSonando, type PropsRonda } from "./piezas";
import { FALLOS_CON_AYUDA, sonidoDe, tocarOpcion, type Falladas } from "./reglas";
import type { SonidoId } from "./sonidos";

/** Elegir la buena entre letras o dibujos. */
export function Elegir({ ronda, guia, bien, brilla, onJugada, onOir }: PropsRonda<"elegir"> & { guia: SonidoId; bien: boolean; onOir: () => void }) {
  const { dibujoDe, escrita, letrasDe, rotuloDeLetra, silabaDeCadaLetra } = useCatalogo();
  const nombreDe = useNombreDe();
  const sonando = useSonando()?.que;
  const [fallos, setFallos] = useState<Falladas>([]);
  const { muestra, opciones, buena } = ronda;
  const tocar = (n: number) => {
    const jugada = tocarOpcion(ronda, fallos, n, guia);
    setFallos(jugada.estado);
    onJugada(jugada);
  };
  return <>
    <div className="letras-muestra texto-noa">
      {/* Sin nada que enseñar, lo que hay que mirar es el altavoz. */}
      {Object.keys(muestra).length === 0 && <BotonControl className="letras-altavoz" pictograma="sonido" etiqueta="letras.partida.oir.oculto" onClick={onOir} />}
      {muestra.pregunta && <FraseEscrita frase={muestra.pregunta} minuscula={muestra.minuscula} />}
      {muestra.dibujo && <span className="letras-dibujo" role="img" aria-label={bien ? escrita(muestra.dibujo) : undefined} aria-hidden={!bien}><Dibujo nombre={dibujoDe(muestra.dibujo)} /></span>}
      {muestra.letra && <span className="letras-grande">{rotuloDeLetra(muestra.letra)}</span>}
      {muestra.escrita && <span className="letras-palabra" style={{ "--largo": escrita(muestra.escrita).length } as CSSProperties}>{bien || (muestra.dibujo && muestra.falta === undefined) ? <Silabas palabra={muestra.escrita} /> : letrasDe(muestra.escrita).map((letra, n) => n === muestra.falta && !bien ? <i key={n} className="letras-hueco" /> : <span key={n} className={n === muestra.falta ? "is-hallada" : muestra.dibujo ? `letras-silaba${silabaDeCadaLetra(muestra.escrita!)[n] % 2 ? " es-par" : ""}` : undefined}>{letra}</span>)}</span>}
    </div>
    <div className={`letras-opciones${ronda.ranas ? " is-charca" : ""}`}>
      {opciones.map((opcion, n) => <button key={n} type="button" disabled={fallos.includes(n)} data-gamepad-default={n === 0 || undefined}
        className={`letras-opcion texto-noa${n === buena && (bien || brilla || fallos.length >= FALLOS_CON_AYUDA) ? " is-buena" : ""}${"silaba" in opcion ? " es-silaba" : ""}${!bien && "palabra" in opcion && sonando === sonidoDe(opcion) ? " is-nombrada" : ""}`}
        aria-label={nombreDe(opcion)} onClick={() => tocar(n)}>{"palabra" in opcion ? <span className="letras-dibujo"><Dibujo nombre={dibujoDe(opcion.palabra)} /></span> : nombreDe(opcion)}{ronda.ranas && <span className="letras-rana"><Dibujo nombre="rana" /></span>}</button>)}
    </div>
  </>;
}
