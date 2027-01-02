import { t } from "../../textos";
import { cssAssetUrl } from "../comun/assets";
import type { FormaCaldero } from "../taller/taller";
import { FORMAS } from "./formas";
import "./botonesForma.css";

const COLUMNA: Record<FormaCaldero, number> = { raton: 0, abeja: 1, pinguina: 2, dragona: 3 };

/** Las cuatro caras de la isla final: tocar una cambia a Noa al momento. Late la que toca y dice que no la que no cabe. */
export function BotonesForma({ forma, pide, no, disabled, onElige }: { forma: FormaCaldero; pide: FormaCaldero | null; no: FormaCaldero | null; disabled: boolean; onElige: (forma: FormaCaldero) => void }) {
  return <div className="botones-forma">{FORMAS.map((una) => <button key={una} type="button" tabIndex={-1} disabled={disabled} aria-pressed={una === forma}
    className={`boton-forma es-${una}${una === forma ? " is-puesta" : ""}${una === pide ? " is-pide" : ""}${una === no ? " is-no" : ""}`} aria-label={t(`partida.avisos.caldero.${una}.oculto`)}
    onPointerDown={(event) => { event.preventDefault(); onElige(una); }} onContextMenu={(event) => event.preventDefault()}>
    <i aria-hidden="true" style={{ backgroundImage: cssAssetUrl("./assets/sprites/taller-calderos-v1.webp"), backgroundPosition: `${COLUMNA[una] / 3 * 100}% 0%` }} />
  </button>)}</div>;
}
