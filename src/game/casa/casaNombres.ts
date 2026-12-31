/** Los nombres que la casa dice o lee: gatitos (por su mundo), animales amigos y listas de gatitos. */
import "../../textos/zonas/casa";
import { friendCatalog } from "../progreso/friends";
import { t, tClave } from "../../textos/index.ts";

export const nombreDe = (mundo: number) => tClave(`mundos.${mundo}.gato.rotulo`);
export const nombreDeAmigo = (animal: string) => friendCatalog.find((amigo) => amigo.kind === animal)?.name ?? animal;

/** «MIEL», «MIEL y BRUMA» o «MIEL, BRUMA y PINO». */
export function nombresJuntos(mundos: readonly number[]): string {
  const nombres = mundos.map(nombreDe);
  if (nombres.length < 2) return nombres[0] ?? "";
  return t("casa.llegada.union.juntos", { primeros: nombres.slice(0, -1).join(", "), ultimo: nombres[nombres.length - 1] });
}
