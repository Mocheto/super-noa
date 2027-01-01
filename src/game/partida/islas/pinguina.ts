import type { MarIsla } from "../../comun/types";
import { LAMINAS_TALLER } from "../../taller/tallerArte.ts";
import { avanzarMar, bajoElAgua, bucear, crearMar, romperHielo, solidosDelMar, type SucesoMar } from "../bucear.ts";
import { drawLetreros } from "../despensaRendering.ts";
import { crearRoer } from "../roer.ts";
import type { MontarIsla } from "./islaEnPartida.ts";

const SONIDO = { entra: null, sale: null, disparo: "cannon", rompe: "stomp", toc: "block" } as const satisfies Record<SucesoMar, string | null>;
/** Lo que sobresale el hielo del agua, donde se ponen las banderas y se reaparece. */
const HIELO = 20;

/** La pingüina: bucea, toma carrerilla y sale disparada del agua, rompiendo el hielo fino. */
export const montarPinguina = (mar: MarIsla): MontarIsla => ({ isla }, { player, sonar, quieto }) => {
  const hielo = crearMar(mar), sinRoer = crearRoer();
  let pinta: typeof import("../marRendering.ts") | null = null;
  void import("../marRendering.ts").then((modulo) => { pinta = modulo; }, () => {});
  player.forma = "pinguina";
  const suenen = (sucesos: SucesoMar[]) => { for (const suceso of sucesos) { const sonido = SONIDO[suceso]; if (sonido) sonar(sonido); } };
  return {
    lamina: LAMINAS_TALLER.pinguina,
    antesDeMover: ({ delta }) => suenen(romperHielo(mar, hielo, player, delta)),
    solidos: () => solidosDelMar(mar, hielo),
    buceando: () => bajoElAgua(mar, player),
    nadar: (mando, ancho, delta) => bucear(mar, player, mando, ancho, delta),
    avanzar: ({ delta }) => suenen(avanzarMar(mar, hielo, player, delta)),
    paraElDuelo: () => ({ roer: sinRoer, comido: -1, mar: hielo }),
    reaparecer: (x, y) => ({ x, y: isla.libre || mar.lagos ? y : mar.y - HIELO - player.height }),
    camaraLibre: true,
    bajaLaBandera: mar.y - HIELO - 456,
    sinPistasDelMundo: true,
    pintarDetras: (context, camara, t) => pinta?.drawAgua(context, mar, camara, t, quieto()),
    pintarEscenario: (context, cameraX) => {
      pinta?.drawMar(context, mar, hielo, cameraX);
      drawLetreros(context, isla.letreros, [], cameraX);
    },
    pintarFruta: (context, x, y) => pinta?.drawPescadito(context, x, y),
    pintarEnemigo: (context, enemy, cameraX, t) => {
      if (enemy.kind !== "urchin") return false;
      if (enemy.active) pinta?.drawPinchon(context, enemy, cameraX, t, quieto());
      return true;
    },
    pintarNoa: (context, lamina, x, t) => pinta?.drawBuceadora(context, lamina, mar, player, x, t, quieto()) ?? false,
    pintarDelante: (context, cameraX, t) => pinta?.drawSuperficie(context, mar, hielo, cameraX, t, quieto()),
  };
};
