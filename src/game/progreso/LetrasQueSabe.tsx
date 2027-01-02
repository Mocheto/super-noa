import { idiomaActivo, t } from "../../textos";
import type { LetrasSabidas } from "./letrasSabidas";

/** En Ajustes, para la persona adulta: qué letras de los libros salen ya a la primera y cuáles cuestan. Sin ninguna, nada. */
export function LetrasQueSabe({ sabidas = {} }: { sabidas?: LetrasSabidas }) {
  const suyas = Object.entries(sabidas).filter(([clave]) => clave.startsWith(`${idiomaActivo()}:`));
  const lista = (cuestan: boolean) => suyas.filter(([, { cuesta }]) => cuesta > 0 === cuestan).map(([clave]) => clave.slice(3).toUpperCase()).sort().join(", ");
  const bien = lista(false), cuesta = lista(true);
  if (!suyas.length) return null;
  return <p className="settings-help"><strong>{t("adultos.app.letras-titulo")}</strong> {bien && t("adultos.app.letras-bien", { bien })} {cuesta && t("adultos.app.letras-cuestan", { cuesta })}</p>;
}
