import { useState, type ChangeEvent } from "react";
import { apartarAnterior, apuntarUltimaCopia, crearCopia, leerAnterior, leerCopia, olvidarAnterior, resumenDe, ultimaCopia } from "./copiaProgreso";
import type { Progress } from "./progress";
import { PuertaParaAdultos } from "../interfaz/PuertaParaAdultos";
import { localeActivo, t } from "../../textos";

type Pendiente = { fecha: string; progress: Progress };
type Aviso = "guardada" | "cargada" | "deshecha" | "no-es-copia" | "mas-nueva" | "rota" | "sin-sitio";

const dia = (fecha: Date | string) => new Date(fecha).toLocaleDateString(localeActivo());

/** Comparte el archivo si el aparato sabe; si no, lo descarga. `false` si la persona cierra el panel de compartir. */
async function entregar(nombre: string, texto: string): Promise<boolean> {
  const archivo = new File([texto], nombre, { type: "text/plain" });
  if (navigator.canShare?.({ files: [archivo] })) {
    try { await navigator.share({ files: [archivo] }); return true; }
    catch (error) { if (error instanceof Error && error.name === "AbortError") return false; /* Si no se puede compartir, se descarga. */ }
  }
  const url = URL.createObjectURL(archivo);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = nombre;
  enlace.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return true;
}

/** El apartado «Copia del progreso» de Ajustes (mapa 564), tras la puerta para adultos: guardar, cargar y deshacer. */
export function CopiaDelProgreso({ progress, onSustituir }: { progress: Progress; onSustituir: (nuevo: Progress) => void }) {
  const [estado, setEstado] = useState<"cerrado" | "puerta" | "abierto">("cerrado");
  const [pendiente, setPendiente] = useState<Pendiente | null>(null);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [ultima, setUltima] = useState(ultimaCopia);
  const [hayAnterior, setHayAnterior] = useState(() => leerAnterior() !== null);

  const guardar = async () => {
    const ahora = new Date();
    const { nombre, texto } = crearCopia(progress, ahora);
    if (!await entregar(nombre, texto)) return;
    apuntarUltimaCopia(ahora);
    setUltima(ahora);
    setAviso("guardada");
  };
  const elegir = async (event: ChangeEvent<HTMLInputElement>) => {
    const archivo = event.target.files?.[0];
    // Así se puede volver a elegir el mismo archivo.
    event.target.value = "";
    if (!archivo) return;
    const lectura = leerCopia(await archivo.text().catch(() => ""));
    setPendiente(lectura.ok ? lectura : null);
    setAviso(lectura.ok ? null : lectura.motivo);
  };
  const cargar = () => {
    if (!pendiente) return;
    if (!apartarAnterior(progress)) { setAviso("sin-sitio"); return; }
    onSustituir(pendiente.progress);
    setPendiente(null);
    setHayAnterior(true);
    setAviso("cargada");
  };
  const deshacer = () => {
    const anterior = leerAnterior();
    if (anterior) onSustituir(anterior);
    olvidarAnterior();
    setHayAnterior(false);
    setAviso("deshecha");
  };

  const columnas = pendiente ? [resumenDe(pendiente.progress), resumenDe(progress)] : [];
  return (
    <fieldset className="settings-controls copia-progreso"><legend>{t("adultos.copia.titulo")}</legend>
      <p>{t("adultos.copia.ayuda")}</p>
      {estado === "cerrado" && <button className="pixel-button" type="button" onClick={() => setEstado("puerta")}>{t("adultos.copia.abrir")}</button>}
      {estado === "puerta" && <PuertaParaAdultos onPasa={() => setEstado("abierto")} onCancelar={() => setEstado("cerrado")} />}
      {estado === "abierto" && !pendiente && <>
        <p>{ultima ? t("adultos.copia.ultima", { fecha: dia(ultima) }) : t("adultos.copia.nunca")}</p>
        <div className="copia-botones">
          <button className="pixel-button primary" type="button" onClick={() => { void guardar(); }}>{t("adultos.copia.guardar")}</button>
          <label className="pixel-button copia-cargar">{t("adultos.copia.cargar")}<input type="file" accept=".txt,text/plain" onChange={(event) => { void elegir(event); }} /></label>
          {hayAnterior && <button className="pixel-button" type="button" onClick={deshacer}>{t("adultos.copia.deshacer")}</button>}
        </div>
      </>}
      {estado === "abierto" && pendiente && <>
        <table className="copia-resumen">
          <thead><tr><td /><th scope="col">{t("adultos.copia.la-copia", { fecha: dia(pendiente.fecha) })}</th><th scope="col">{t("adultos.copia.ahora")}</th></tr></thead>
          <tbody>{(["pantallas", "manzanas", "pegatinas"] as const).map((dato) => (
            <tr key={dato}><th scope="row">{t(`adultos.copia.dato.${dato}`)}</th>{columnas.map((columna, indice) => <td key={indice}>{columna[dato]}</td>)}</tr>
          ))}</tbody>
        </table>
        <p>{t("adultos.copia.sustituir")}</p>
        <div className="copia-botones">
          <button className="pixel-button primary" type="button" onClick={cargar}>{t("adultos.copia.confirmar")}</button>
          <button className="pixel-button" type="button" onClick={() => setPendiente(null)}>{t("adultos.tablon.puerta.cancelar")}</button>
        </div>
      </>}
      {aviso && <p className="copia-aviso" role="status">{t(`adultos.copia.aviso.${aviso}`)}</p>}
    </fieldset>
  );
}
