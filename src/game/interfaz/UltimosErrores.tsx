import { useState } from "react";
import { leerErrores, olvidarErrores, textoDeErrores } from "./registroErrores";
import { localeActivo, t } from "../../textos";

/** El apartado «Últimos errores» de Ajustes: solo sale si hay alguno. Nada se envía: la persona adulta los copia. */
export function UltimosErrores() {
  const [errores, setErrores] = useState(leerErrores);
  const [aviso, setAviso] = useState<"copiado" | "sin-copiar" | null>(null);
  if (!errores.length) return null;
  const copiar = async () => {
    try { await navigator.clipboard.writeText(textoDeErrores(errores)); setAviso("copiado"); }
    catch { setAviso("sin-copiar"); }
  };
  return (
    <fieldset className="settings-controls copia-progreso"><legend>{t("adultos.errores.titulo")}</legend>
      <p>{t("adultos.errores.ayuda")}</p>
      <ul className="errores-lista">{errores.map((error) => <li key={error.cuando}>
        <strong>{new Date(error.cuando).toLocaleString(localeActivo())} · {error.pantalla}{error.veces > 1 ? ` · ${t("adultos.errores.veces", { veces: error.veces })}` : ""}</strong>
        <span>{error.que}</span>
      </li>)}</ul>
      <div className="copia-botones">
        <button className="pixel-button" type="button" onClick={() => { void copiar(); }}>{t("adultos.errores.copiar")}</button>
        <button className="pixel-button" type="button" onClick={() => { olvidarErrores(); setErrores([]); }}>{t("adultos.errores.borrar")}</button>
      </div>
      {aviso && <p className="copia-aviso" role="status">{t(`adultos.errores.${aviso}`)}</p>}
      {aviso === "sin-copiar" && <textarea className="errores-texto" readOnly rows={5} aria-label={t("adultos.errores.titulo")} value={textoDeErrores(errores)} onFocus={(event) => event.target.select()} />}
    </fieldset>
  );
}
