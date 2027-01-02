import { useState } from "react";
import { apartarBorrada, hayPartida, leerBorrada, olvidarBorrada, resumenDe } from "./copiaProgreso";
import type { Progress } from "./progress";
import { PuertaParaAdultos } from "../interfaz/PuertaParaAdultos";
import { localeActivo, t } from "../../textos";

const dia = (fecha: string) => new Date(fecha).toLocaleDateString(localeActivo());

type Props = { progress: Progress; onBorrar: () => void; onRecuperar: (anterior: Progress) => void };

/** El apartado «Empezar de nuevo» de Ajustes, tras la puerta para adultos: borra la partida y deja recuperarla una vez. */
export function BorrarProgreso({ progress, onBorrar, onRecuperar }: Props) {
  const [estado, setEstado] = useState<"cerrado" | "puerta" | "abierto">("cerrado");
  const [aviso, setAviso] = useState<"borrada" | "recuperada" | "sin-sitio" | null>(null);
  const [borrada, setBorrada] = useState(leerBorrada);
  const puedeBorrar = hayPartida(progress);

  const borrar = () => {
    if (!apartarBorrada(progress, new Date())) { setAviso("sin-sitio"); return; }
    onBorrar();
    setBorrada(leerBorrada());
    setAviso("borrada");
  };
  const recuperar = () => {
    if (!borrada) return;
    onRecuperar(borrada.progress);
    olvidarBorrada();
    setBorrada(null);
    setAviso("recuperada");
  };

  return (
    <fieldset className="settings-controls copia-progreso"><legend>{t("adultos.borrar.titulo")}</legend>
      <p>{t("adultos.borrar.ayuda")}</p>
      {borrada && <p>{t("adultos.borrar.hay-borrada", { fecha: dia(borrada.fecha), pantallas: resumenDe(borrada.progress).pantallas })}</p>}
      {estado === "cerrado" && (puedeBorrar || borrada) && <button className="pixel-button" type="button" onClick={() => setEstado("puerta")}>{t("adultos.borrar.abrir")}</button>}
      {estado === "puerta" && <PuertaParaAdultos onPasa={() => setEstado("abierto")} onCancelar={() => setEstado("cerrado")} />}
      {estado === "abierto" && <>
        {puedeBorrar && <p>{t("adultos.borrar.que-se-borra", { pantallas: resumenDe(progress).pantallas })}</p>}
        {borrada && puedeBorrar && <p>{t("adultos.borrar.solo-una")}</p>}
        <div className="copia-botones">
          {borrada && <button className="pixel-button primary" type="button" onClick={recuperar}>{t("adultos.borrar.recuperar")}</button>}
          {puedeBorrar && <button className="pixel-button" type="button" onClick={borrar}>{t("adultos.borrar.confirmar")}</button>}
          <button className="pixel-button" type="button" onClick={() => { setEstado("cerrado"); setAviso(null); }}>{t("adultos.tablon.puerta.cancelar")}</button>
        </div>
      </>}
      {aviso && <p className="copia-aviso" role="status">{t(`adultos.borrar.aviso.${aviso}`)}</p>}
    </fieldset>
  );
}
