import { t } from "../../textos";
import { Dialog } from "./Dialog";

/** Los créditos, para adultos. */
export function VentanaCreditos({ onClose }: { onClose: () => void }) {
  return (
    <Dialog labelledBy="credits-title" className="game-modal credits-modal" onClose={onClose}>
      <button className="modal-close" type="button" data-gamepad-back onClick={onClose} aria-label={t("adultos.app.cerrar.oculto")}>×</button>
      <p className="eyebrow">{t("adultos.app.hecho-con-carino")}</p><h2 id="credits-title">{t("adultos.app.creditos")}</h2>
      <p><strong>{t("adultos.app.super-noa")}</strong> {t("adultos.app.es-un-juego-original")}</p>
      <p>{t("adultos.app.personaje-creado-para-este")}</p>
      <p>{t("adultos.app.todas-las-aventuras-tienen")} <a href="https://opengameart.org/content/platformer-chiptunes" target="_blank" rel="noreferrer">{t("adultos.app.platformer-chiptunes")}</a>{t("adultos.app.de-guy-g-gamerson")}</p>
      <p>{t("adultos.app.los-guardianes-finales-y")}</p>
      <button className="pixel-button primary" type="button" onClick={onClose}>{t("adultos.app.cerrar-2")}</button>
    </Dialog>
  );
}
