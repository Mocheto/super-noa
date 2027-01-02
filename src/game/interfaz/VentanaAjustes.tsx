import { useState } from "react";
import { Dialog } from "./Dialog";
import { BorrarProgreso } from "../progreso/BorrarProgreso";
import { CopiaDelProgreso } from "../progreso/CopiaDelProgreso";
import { LetrasQueSabe } from "../progreso/LetrasQueSabe";
import type { Progress } from "../progreso/progress";
import { UltimosErrores } from "./UltimosErrores";
import { PuertaParaAdultos } from "./PuertaParaAdultos";
import { t } from "../../textos";

import type { TouchControlsMode } from "./ajustes";

export type { TouchControlsMode };

type Props = {
  musicVolume: number;
  effectsVolume: number;
  /** El ajuste «movimiento tranquilo» (no lo que pide el sistema). */
  reduceMotion: boolean;
  touchControls: TouchControlsMode;
  /** El tablón mundial, apagado salvo que una persona adulta lo encienda (tras la puerta para adultos). */
  tablonActivo: boolean;
  onTablonActivo: (activo: boolean) => void;
  onMusicVolume: (volumen: number) => void;
  onEffectsVolume: (volumen: number) => void;
  onReduceMotion: (activo: boolean) => void;
  onTouchControls: (modo: TouchControlsMode) => void;
  /** El progreso, para su copia, y cómo sustituirlo al cargar una. */
  progress: Progress;
  onSustituirProgreso: (nuevo: Progress) => void;
  /** Empezar de nuevo. */
  onBorrarProgreso: () => void;
  onClose: () => void;
};

/** Ajustes para adultos: volúmenes, movimiento tranquilo y controles táctiles. Se guardan en este dispositivo. */
export function VentanaAjustes({ musicVolume, effectsVolume, reduceMotion, touchControls, tablonActivo, onTablonActivo, onMusicVolume, onEffectsVolume, onReduceMotion, onTouchControls, progress, onSustituirProgreso, onBorrarProgreso, onClose }: Props) {
  // Encender el tablón pasa por la puerta para adultos; apagarlo, no (solo deja de enviar).
  const [puerta, setPuerta] = useState(false);
  return (
    <Dialog labelledBy="settings-title" className="game-modal settings-modal" onClose={onClose}>
      <button className="modal-close" type="button" data-gamepad-back onClick={onClose} aria-label={t("adultos.app.cerrar.oculto")}>×</button>
      <p className="eyebrow">{t("adultos.app.a-tu-manera")}</p><h2 id="settings-title">{t("adultos.app.ajustes-de-juego")}</h2>
      <p>{t("adultos.app.estos-ajustes-se-guardan")}</p>
      <div className="settings-group">
        <label htmlFor="music-volume">{t("adultos.app.musica")} <output>{Math.round(musicVolume)}%</output></label>
        <input id="music-volume" type="range" min="0" max="100" value={musicVolume} onChange={(event) => onMusicVolume(Number(event.target.value))} />
        <label htmlFor="effects-volume">{t("adultos.app.efectos")} <output>{Math.round(effectsVolume)}%</output></label>
        <input id="effects-volume" type="range" min="0" max="100" value={effectsVolume} onChange={(event) => onEffectsVolume(Number(event.target.value))} />
      </div>
      <div className="settings-toggle"><input id="reduce-motion" type="checkbox" checked={reduceMotion} onChange={(event) => onReduceMotion(event.target.checked)} /><label htmlFor="reduce-motion"><strong>{t("adultos.app.movimiento-tranquilo")}</strong><small>{t("adultos.app.reduce-destellos-y-animaciones")}</small></label></div>
      <fieldset className="settings-controls"><legend>{t("adultos.app.controles-tactiles")}</legend>
        <label><input type="radio" name="touch-controls" checked={touchControls === "auto"} onChange={() => onTouchControls("auto")} /> {t("adultos.app.automaticos-en-movil")}</label>
        <label><input type="radio" name="touch-controls" checked={touchControls === "always"} onChange={() => onTouchControls("always")} /> {t("adultos.app.siempre-visibles")}</label>
      </fieldset>
      <div className="settings-toggle"><input id="tablon-activo" type="checkbox" checked={tablonActivo || puerta}
        onChange={(event) => { if (!event.target.checked) { setPuerta(false); onTablonActivo(false); } else setPuerta(true); }} />
        <label htmlFor="tablon-activo"><strong>{t("adultos.tablon.ajuste")}</strong><small>{t("adultos.tablon.ajuste-ayuda")}</small></label></div>
      {puerta && <PuertaParaAdultos onPasa={() => { setPuerta(false); onTablonActivo(true); }} onCancelar={() => setPuerta(false)} />}
      <LetrasQueSabe sabidas={progress.letrasSabidas} />
      <CopiaDelProgreso progress={progress} onSustituir={onSustituirProgreso} />
      <BorrarProgreso progress={progress} onBorrar={onBorrarProgreso} onRecuperar={onSustituirProgreso} />
      <UltimosErrores />
      <p className="settings-help"><strong>{t("adultos.app.teclado")}</strong> {t("adultos.app.flechas-o-a-d")} <strong>{t("adultos.app.mando")}</strong> {t("adultos.app.cruceta-o-palanca-para")}</p>
      <button className="pixel-button primary" type="button" onClick={onClose}>{t("adultos.app.listo")}</button>
    </Dialog>
  );
}
