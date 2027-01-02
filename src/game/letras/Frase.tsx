import type { CSSProperties } from "react";
import { Boton } from "../../textos/Texto";
import { cssAssetUrl } from "../comun/assets";
import { Dibujo } from "./Dibujo";
import { enEscena } from "./escena";
import { paisajeDe, type Libro } from "./libros";
import { FraseEscrita, type PropsRonda } from "./piezas";

/** Una frase de la historia: Noa la lee, toca la palabra que le cueste y, al decir que ya está, la oye entera para compararla. */
export function Frase({ ronda, libro, pagina, onJugada }: PropsRonda<"frase"> & { libro: Libro; pagina: number }) {
  return <>
    <div className="letras-hoja">
      <div className={`letras-lamina de-${libro.id}`} style={{ "--escena": cssAssetUrl(paisajeDe(libro.escena)) } as CSSProperties} aria-hidden="true">
        {ronda.escena.split(" ").map((dibujo, n) => <span key={n} className={`letras-personaje${enEscena(dibujo).alto ? " va-alto" : ""}`} style={{ "--talla": enEscena(dibujo).talla, "--n": n } as CSSProperties}><Dibujo nombre={dibujo} /></span>)}
      </div>
      <FraseEscrita frase={ronda.frase} minuscula={ronda.minuscula} />
      <span className="letras-folio texto-noa" aria-hidden="true">{pagina}</span>
    </div>
    <Boton tipo="seguir" clave="letras.partida.leida.rotulo" data-gamepad-default onClick={() => onJugada({ bien: ronda.voz ? [] : [ronda.frase] })} />
  </>;
}
