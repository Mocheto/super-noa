import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { sinGestosTactiles } from "../comun/sinGestos";
import { PixelIcon } from "../interfaz/PixelIcon";
import { t } from "../../textos";
import { Texto } from "../../textos/Texto";

export type TouchControl = "left" | "right" | "jump" | "shoot";
type Handler = (control: TouchControl, event: PointerEvent<HTMLButtonElement>) => void;
type Props = {
  onPress: Handler; onRelease: Handler; onCancel: Handler;
  showYarn?: boolean;
  /** El botón de la lana sopla fuego (la dragoncita del Taller de las Pociones). */
  fuego?: boolean;
  /** El botón de la lana roe queso (la ratoncita de su isla). */
  roe?: boolean;
  disabled?: boolean;
  onKeyboardPress?: (control: TouchControl) => void;
  onKeyboardRelease?: (control: TouchControl) => void;
};

/**
 * Medidas de los botones táctiles, en px CSS, en tres tamaños de pantalla:
 * - `grande`: tableta u ordenador táctil, botones sobre el escenario;
 * - `apaisado`: móvil apaisado, botones sobre el escenario y más pequeños;
 * - `vertical`: móvil en vertical, botones debajo del escenario, dentro del marco.
 * El área táctil es el dibujo más `areaExtra` invisible por cada lado. Sobre el escenario se ven translúcidos.
 */
export const MEDIDAS_TACTILES = {
  grande: { flecha: 72, salta: 88, lana: 64, separacion: 12, areaExtra: 8, borde: 14 },
  apaisado: { flecha: 56, salta: 68, lana: 50, separacion: 10, areaExtra: 6, borde: 8 },
  vertical: { flecha: 74, salta: 86, lana: 58, separacion: 10, areaExtra: 6, borde: 10 },
  /** Tableta en vertical (issue 323): unos 2 cm, como pide la guía de estilo visual. */
  tableta: { flecha: 105, salta: 116, lana: 84, separacion: 14, areaExtra: 8, borde: 18 },
  opacidad: 0.6,
} as const;

export const variablesTactiles = Object.fromEntries([
  ...(["grande", "apaisado", "vertical", "tableta"] as const).flatMap((tamano) => Object.entries(MEDIDAS_TACTILES[tamano])
    .map(([medida, valor]) => [`--tactil-${medida}-${tamano}`, `${valor}px`])),
  ["--tactil-opacidad", String(MEDIDAS_TACTILES.opacidad)],
]) as CSSProperties;

const Llama = () => <svg className="touch-llama" viewBox="0 0 24 30" aria-hidden="true">
  <path d="M12 1c1 6 10 9 10 18a10 10 0 0 1-20 0C2 12 9 9 12 1z" fill="#ff7a3c" stroke="#2f1d33" strokeWidth="1.5" /><path d="M12 12c1 4 5 5 5 10a5 5 0 0 1-10 0c0-4 4-6 5-10z" fill="#ffd23d" />
</svg>;

const QuesoMordido = () => <svg className="touch-queso" viewBox="0 0 24 24" aria-hidden="true">
  <path d="M3 5h12a3 3 0 0 0 3 4 3 3 0 0 0 0 5 3 3 0 0 0-1 5H3z" fill="#ffce3d" stroke="#3d1430" strokeWidth="2" strokeLinejoin="round" /><circle cx="8" cy="10" r="1.7" fill="#d98f18" /><circle cx="11" cy="15" r="1.3" fill="#d98f18" />
</svg>;

/** La campaña y las batallas de saltos comparten los mismos botones, posiciones y áreas táctiles. Solo dibujo: el nombre va en la etiqueta oculta. */
export function TouchControls({ onPress, onRelease, onCancel, showYarn = true, fuego = false, roe = false, disabled = false, onKeyboardPress, onKeyboardRelease }: Props) {
  const button = (control: TouchControl, className: string, label: string, content: ReactNode) => <button
    type="button" className={`touch-button ${className}`} aria-label={label} disabled={disabled}
    onPointerDown={(event) => onPress(control, event)} onPointerUp={(event) => onRelease(control, event)}
    onPointerCancel={(event) => onCancel(control, event)} onLostPointerCapture={(event) => onCancel(control, event)}
    onContextMenu={(event) => event.preventDefault()}
    onKeyDown={onKeyboardPress ? (event) => {
      if (event.key !== " " && event.key !== "Enter") return;
      event.preventDefault(); if (!event.repeat) onKeyboardPress(control);
    } : undefined}
    onKeyUp={onKeyboardRelease ? (event) => {
      if (event.key !== " " && event.key !== "Enter") return;
      event.preventDefault(); onKeyboardRelease(control);
    } : undefined}
  >{content}</button>;
  return <div ref={sinGestosTactiles} className="touch-controls" style={variablesTactiles} aria-label={t("partida.controles.grupo.oculto")}>
    <div className="touch-group touch-move">
      {button("left", "touch-direction", t("partida.controles.izquierda.oculto"), <Texto clave="partida.controles.izquierda.rotulo" />)}
      {button("right", "touch-direction", t("partida.controles.derecha.oculto"), <Texto clave="partida.controles.derecha.rotulo" />)}
    </div>
    <div className="touch-group touch-actions">
      {showYarn && button("shoot", "touch-yarn", t(roe ? "partida.controles.roe.oculto" : fuego ? "partida.controles.fuego.oculto" : "partida.controles.lana.oculto"), roe ? <QuesoMordido /> : fuego ? <Llama /> : <PixelIcon kind="yarn" />)}
      {button("jump", "touch-jump", t("partida.controles.salta.oculto"), <span className="touch-jump-arrows" aria-hidden="true">↑<i>↑</i></span>)}
    </div>
  </div>;
}
