import type { JardinIsla } from "../../comun/types";
import { LAMINAS_TALLER } from "../../taller/tallerArte.ts";
import { drawLetreros } from "../despensaRendering.ts";
import { avanzarPolen, crearPolen, PLANEAR_ISLA, solidosDelJardin } from "../polen.ts";
import { crearRoer } from "../roer.ts";
import type { MontarIsla } from "./islaEnPartida.ts";

const SONIDO = { polen: "apple", flor: "checkpoint", no: "block", echa: "block", mezcla: "checkpoint" } as const;

/** La abeja: planea y lleva polen de un color a las flores de ese color. */
export const montarAbeja = (jardin: JardinIsla): MontarIsla => ({ isla }, { player, sonar, lanzar, quieto }) => {
  const polen = crearPolen(jardin), sinRoer = crearRoer();
  let pinta: typeof import("../jardinRendering.ts") | null = null;
  void import("../jardinRendering.ts").then((modulo) => { pinta = modulo; }, () => {});
  player.forma = "abeja";
  return {
    lamina: LAMINAS_TALLER.abeja,
    planeo: PLANEAR_ISLA,
    solidos: () => solidosDelJardin(jardin, polen),
    avanzar: ({ delta }) => {
      for (const suceso of avanzarPolen(jardin, polen, player, delta)) {
        sonar(SONIDO[suceso]);
        if (suceso === "flor" || suceso === "mezcla") lanzar(player.x + player.width / 2, player.y);
      }
    },
    paraElDuelo: () => ({ roer: sinRoer, comido: -1, polen }),
    pintarEscenario: (context, cameraX, t) => {
      pinta?.drawJardin(context, jardin, polen, cameraX, t, quieto());
      drawLetreros(context, isla.letreros, jardin.panales, cameraX);
    },
    pintarFruta: (context, x, y) => pinta?.drawGota(context, x, y),
    pintarCarga: (context, x, t) => { if (polen.lleva) pinta?.drawCarga(context, polen.lleva, x + player.width / 2, player.y, t, quieto()); },
  };
};
