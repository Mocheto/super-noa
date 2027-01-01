import { getImage } from "../../comun/assets.ts";
import { LAMINAS_TALLER } from "../../taller/tallerArte.ts";
import { drawLetreros } from "../despensaRendering.ts";
import { avanzarLlamas, crearGlobos, moverGlobos, rejasCerradas, solidosDelVolcan, soplarEnElVolcan } from "../globos.ts";
import { crearRoer } from "../roer.ts";
import type { MontarIsla } from "./islaEnPartida.ts";

/** La dragoncita: enciende hogueras y calienta globos con su fuego, que sale mientras se mantiene el botón. */
export const montarDragoncita: MontarIsla = ({ isla }, { player, sonar, quieto }) => {
  const caminos = isla.globos ?? [], braseros = isla.braseros ?? [], sinRoer = crearRoer();
  const volcan = crearGlobos(caminos, braseros);
  // Sus dibujos se descargan solo en esta isla.
  let pinta: typeof import("../globosRendering.ts") | null = null;
  void import("../globosRendering.ts").then((modulo) => { pinta = modulo; getImage(modulo.ARTE_VOLCAN); }, () => {});
  player.forma = "dragona";
  return {
    lamina: LAMINAS_TALLER.dragona,
    antesDeMover: ({ dispara, delta }) => moverGlobos(caminos, volcan, player, dispara, delta, rejasCerradas(braseros, volcan)),
    solidos: () => solidosDelVolcan(braseros, volcan),
    // En un globo es una bocanada seguida hacia arriba, que suena una vez al empezar.
    disparar: () => soplarEnElVolcan(volcan, player),
    disparando: () => volcan.bocanada >= 0,
    avanzar: ({ solidos, delta }) => {
      for (const suceso of avanzarLlamas(caminos, braseros, volcan, player, solidos, delta)) sonar(suceso === "brasero" ? "checkpoint" : "block");
    },
    paraElDuelo: () => ({ roer: sinRoer, comido: -1, volcan }),
    llamas: () => volcan.llamas,
    pintarEscenario: (context, cameraX, t) => {
      pinta?.drawVolcan(context, caminos, braseros, volcan, cameraX, t, quieto());
      drawLetreros(context, isla.letreros, [], cameraX);
    },
    pintarFruta: (context, x, y) => pinta?.drawGuindilla(context, x, y),
    pintarNoa: (context, _lamina, x) => {
      if (volcan.bocanada < 0 || !pinta) return false;
      pinta.drawNoaSopla(context, player, x);
      return true;
    },
  };
};
