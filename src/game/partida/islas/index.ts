import type { Level } from "../../comun/types";
import { montarAbeja } from "./abeja.ts";
import { montarFinal } from "./final.ts";
import { montarDragoncita } from "./dragoncita.ts";
import type { IslaEnPartida, MandosDeIsla, NivelDeIsla } from "./islaEnPartida.ts";
import { montarPinguina } from "./pinguina.ts";
import { montarRatoncita } from "./ratoncita.ts";

export { BOTON_DE_ISLA, type BotonesDeForma, type IslaEnPartida } from "./islaEnPartida.ts";

/** La isla de esta pantalla, lista para jugar, o `null` si no es de ninguna. Una isla nueva se añade aquí. */
export function montarIsla(level: Level, mandos: MandosDeIsla): IslaEnPartida | null {
  const { isla } = level;
  if (!isla) return null;
  const nivel = level as NivelDeIsla;
  if (isla.formas && isla.jardin && isla.mar) return montarFinal(isla.formas, isla.jardin, isla.mar)(nivel, mandos);
  if (isla.jardin) return montarAbeja(isla.jardin)(nivel, mandos);
  if (isla.mar) return montarPinguina(isla.mar)(nivel, mandos);
  return (isla.id === "ratoncita" ? montarRatoncita : montarDragoncita)(nivel, mandos);
}
