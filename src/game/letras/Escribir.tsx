import { useEffect, useRef, useState, type CSSProperties } from "react";
import { t } from "../../textos/index.ts";
import type { SoundKind } from "../partida/GameCanvas";
import { Dibujo } from "./Dibujo";
import { useCatalogo, type PropsRonda } from "./piezas";
import type { SonidoId } from "./sonidos";
import { TrazarLetra } from "./TrazarLetra";
import { frasesDe } from "./trazos";

/** Lo que se ve la letra recién hecha antes de pasar a la siguiente. */
const PASA_MS = 900;
type Props = Omit<PropsRonda<"escribir">, "brilla"> & { playSound: (kind: SoundKind) => void; onTrazo: (frase: SonidoId | null) => void; decirAlgo: (...ids: SonidoId[]) => void };

/** Escribir una palabra a mano: sus letras, de una en una, y arriba cómo va quedando. */
export function Escribir({ ronda, onJugada, playSound, onTrazo, decirAlgo }: Props) {
  const { dibujoDe, escrita, sonidoAlDeletrear } = useCatalogo();
  const { palabra, letras } = ronda;
  const [van, setVan] = useState(0);
  const [pasando, setPasando] = useState(false);
  const espera = useRef(0);
  useEffect(() => () => window.clearTimeout(espera.current), []);
  const suena = (n: number) => sonidoAlDeletrear(letras[n], palabra);
  const hecha = () => {
    setPasando(true);
    if (van + 1 === letras.length) { onJugada({ bien: [suena(van), ronda.voz] }); return; }
    playSound("yarn");
    decirAlgo(suena(van), "guia-va", suena(van + 1), frasesDe(letras[van + 1])[0]);
    espera.current = window.setTimeout(() => { setVan(van + 1); setPasando(false); }, PASA_MS);
  };
  return <div className="letras-escribir" inert={pasando}>
    <p className="letras-renglon texto-noa" role="img" aria-label={t("letras.partida.renglon.oculto", { palabra: escrita(palabra) })}><Dibujo nombre={dibujoDe(palabra)} />
      <span className="letras-palabra" style={{ "--largo": letras.length } as CSSProperties}>{[...escrita(palabra)].map((letra, n) => <span key={n} className={`letras-casilla${n < van + Number(pasando) ? " esta-escrita" : n === van ? " le-toca" : ""}`}>{letra}</span>)}</span></p>
    <TrazarLetra key={van} letra={letras[van]} guia frases={frasesDe(letras[van])} voz={suena(van)} playSound={playSound} onTrazo={onTrazo} decirAlgo={decirAlgo} onBien={hecha} />
  </div>;
}
