import { LAMINAS_TALLER } from "../../taller/tallerArte.ts";
import { ARTE_ISLA, drawBordes, drawDespensa, drawErizo, drawFondue, drawHormiga, drawLetreros, drawMuebleDespensa, drawQuesito, drawQuesos } from "../despensaRendering.ts";
import { alcance, avanzarRoer, crearRoer, esErizo, hacerRatoncita, quesosEnteros } from "../roer.ts";
import type { MontarIsla } from "./islaEnPartida.ts";

/** La ratoncita: roe bloques de queso y se esconde de los erizos en una despensa gigante. */
export const montarRatoncita: MontarIsla = ({ isla, platforms }, { player, sonar }) => {
  const roer = crearRoer();
  let comido = -1;
  hacerRatoncita(player);
  return {
    lamina: LAMINAS_TALLER.raton,
    arte: ARTE_ISLA,
    solidos: () => quesosEnteros(isla.quesos, roer),
    avanzar: ({ pulsa, mantiene, delta }) => {
      comido = avanzarRoer(player, isla.quesos, roer, pulsa, mantiene, delta);
      if (comido >= 0) sonar("block");
    },
    paraElDuelo: () => ({ roer, comido }),
    noSePisa: esErizo,
    pintarFondo: drawDespensa,
    pintarPozo: drawFondue,
    pintarSuelo: (context, cameraX, t, hundido) => {
      drawQuesos(context, isla.quesos, roer, alcance(player, isla.quesos, roer, true), cameraX, t);
      platforms.forEach((platform) => drawMuebleDespensa(context, platform, cameraX, hundido(platform)));
      drawBordes(context, platforms.filter(({ kind }) => kind === "castle-wall"), cameraX);
      drawLetreros(context, isla.letreros, platforms, cameraX);
    },
    pintarFruta: drawQuesito,
    pintarEnemigo: (context, enemy, cameraX, t) => {
      if (!esErizo(enemy)) drawHormiga(context, enemy, cameraX, t);
      else if (enemy.active) drawErizo(context, enemy, cameraX, t, player.y >= enemy.y + enemy.height && player.y < enemy.y + 200 && Math.abs(player.x - enemy.x - 60) < 170);
      return true;
    },
  };
};
