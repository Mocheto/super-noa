import { useState } from "react";
import { preguntaPuerta, respuestaPuerta } from "./puertaAdultos";
import { t } from "../../textos";

/** La puerta para adultos dentro de Ajustes: la pregunta, la respuesta y, si se falla, otra pregunta. */
export function PuertaParaAdultos({ onPasa, onCancelar }: { onPasa: () => void; onCancelar: () => void }) {
  const [puerta, setPuerta] = useState(() => preguntaPuerta());
  const [respuesta, setRespuesta] = useState("");
  const [fallo, setFallo] = useState(false);
  const comprobar = () => {
    if (respuestaPuerta(puerta, respuesta)) { onPasa(); return; }
    setPuerta(preguntaPuerta());
    setRespuesta("");
    setFallo(true);
  };
  return (
    <form className="puerta-adultos" onSubmit={(event) => { event.preventDefault(); comprobar(); }}>
      <p className="puerta-adultos-titulo"><strong>{t("adultos.tablon.puerta.titulo")}</strong></p>
      <label htmlFor="puerta-respuesta">{t("adultos.tablon.puerta.pregunta", { a: puerta.a, b: puerta.b })}</label>
      <input id="puerta-respuesta" inputMode="numeric" autoComplete="off" value={respuesta} onChange={(event) => setRespuesta(event.target.value)}
        aria-label={t("adultos.tablon.puerta.respuesta")} aria-describedby={fallo ? "puerta-fallo" : undefined} />
      {fallo && <p id="puerta-fallo" className="puerta-adultos-fallo" role="alert">{t("adultos.tablon.puerta.fallo")}</p>}
      <div className="puerta-adultos-botones">
        <button className="pixel-button primary" type="submit" disabled={!respuesta.trim()}>{t("adultos.tablon.puerta.seguir")}</button>
        <button className="pixel-button" type="button" onClick={onCancelar}>{t("adultos.tablon.puerta.cancelar")}</button>
      </div>
    </form>
  );
}
