import { useEffect, useRef, useState } from "react";
import { t } from "../../textos/index.ts";
import { Pictograma } from "../../textos/Texto";
import { Dibujo } from "./Dibujo";
import { useCatalogo, useNombreDe, type PropsRonda } from "./piezas";
import { girarCarta, MESA_TAPADA } from "./reglas";

/** Lo que se quedan a la vista dos cartas que no van juntas. */
const SE_TAPAN_MS = 1500;

/** Girar cartas de dos en dos hasta juntar cada letra con su dibujo. Equivocarse solo las vuelve a tapar. */
export function Parejas({ ronda, onJugada }: PropsRonda<"parejas">) {
  const catalogo = useCatalogo();
  const { dibujoDe, rotuloDeLetra } = catalogo;
  const nombreDe = useNombreDe();
  const { cartas } = ronda;
  const [mesa, setMesa] = useState(MESA_TAPADA);
  const { giradas, halladas } = mesa;
  const espera = useRef(0);
  useEffect(() => () => window.clearTimeout(espera.current), []);
  const girar = (n: number) => {
    const jugada = girarCarta(ronda, mesa, n, catalogo);
    if (!jugada) return;
    window.clearTimeout(espera.current);
    setMesa(jugada.estado);
    if (jugada.seTapan) espera.current = window.setTimeout(() => setMesa((antes) => ({ ...antes, giradas: [] })), SE_TAPAN_MS);
    onJugada(jugada);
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
