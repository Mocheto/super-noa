import { getImage } from "../../comun/assets.ts";
import type { FormaIsla, JardinIsla, MarIsla } from "../../comun/types";
import { LAMINAS_TALLER } from "../../taller/tallerArte.ts";
import { avanzarMar, bajoElAgua, bucear, crearMar, romperHielo, solidosDelMar, type SucesoMar } from "../bucear.ts";
import { drawQuesos } from "../despensaRendering.ts";
import { cambiarForma, FORMAS, flotar, pistaVisible } from "../formas.ts";
import { avanzarLlamas, crearGlobos, moverGlobos, rejasCerradas, solidosDelVolcan, soplarEnElVolcan } from "../globos.ts";
import { avanzarPolen, crearPolen, PLANEAR_ISLA, solidosDelJardin } from "../polen.ts";
import { alcance, avanzarRoer, crearRoer, quesosEnteros } from "../roer.ts";
import type { IslaEnPartida, MontarIsla } from "./islaEnPartida.ts";

const SONIDO_MAR = { entra: null, sale: null, disparo: "cannon", rompe: "stomp", toc: "block" } as const satisfies Record<SucesoMar, string | null>;
const SONIDO_POLEN = { polen: "apple", flor: "checkpoint", no: "block", echa: "block", mezcla: "checkpoint" } as const;
const LANA: Partial<Record<FormaIsla, "roe" | "fuego">> = { raton: "roe", dragona: "fuego" };

/** La isla final: el queso, los globos, el polen y el mar a la vez, y Noa cambia de animal cuando quiere con sus cuatro botones. */
export const montarFinal = (formas: NonNullable<Parameters<MontarIsla>[0]["isla"]["formas"]>, jardin: JardinIsla, mar: MarIsla): MontarIsla => ({ isla, spikePits }, { player, sonar, lanzar, quieto }) => {
  const roer = crearRoer(), caminos = isla.globos ?? [], braseros = isla.braseros ?? [], volcan = crearGlobos(caminos, braseros), polen = crearPolen(jardin), hielo = crearMar(mar);
  const esperas = formas.pistas.map(() => 0);
  let comido = -1, pista = -1, no: FormaIsla | null = null, aviso = 0;
  /** La raya del agua no pasa por encima de los fosos. */
  const marVisto = spikePits ? { ...mar, fondo: [...mar.fondo, ...spikePits] } : mar;
  let pinta: { formas: typeof import("../formasRendering.ts"); volcan: typeof import("../globosRendering.ts"); jardin: typeof import("../jardinRendering.ts"); mar: typeof import("../marRendering.ts") } | null = null;
  void Promise.all([import("../formasRendering.ts"), import("../globosRendering.ts"), import("../jardinRendering.ts"), import("../marRendering.ts")])
    .then(([tierra, globos, flores, agua]) => { pinta = { formas: tierra, volcan: globos, jardin: flores, mar: agua }; getImage(globos.ARTE_VOLCAN); }, () => {});
  for (const forma of FORMAS) getImage(LAMINAS_TALLER[forma]);
  player.forma = undefined;
  cambiarForma(player, formas.primera, []);
  const es = (forma: FormaIsla) => player.forma === forma;
  const suenen = (sucesos: SucesoMar[]) => { for (const suceso of sucesos) { const sonido = SONIDO_MAR[suceso]; if (sonido) sonar(sonido); } };
  const mojada = () => bajoElAgua(mar, player);
  const tierra: IslaEnPartida["pintarSuelo"] = (context, cameraX, t) => {
    pinta?.volcan.drawVolcan(context, caminos, braseros, volcan, cameraX, t, quieto());
    pinta?.formas.drawTierra(context, mar, cameraX, formas.tortuga);
  };
  return {
    get lamina() { return LAMINAS_TALLER[player.forma ?? formas.primera]; },
    cambiar: (quiere, solidos, delta) => {
      aviso = Math.max(0, aviso - delta);
      if (aviso === 0) no = null;
      let cambia = false;
      if (quiere && quiere !== player.forma) {
        cambia = cambiarForma(player, quiere, solidos);
        if (cambia) lanzar(player.x + player.width / 2, player.y + player.height - 20);
        else { no = quiere; aviso = .5; }
        sonar(cambia ? "cat" : "block");
      }
      pista = pistaVisible(formas.pistas, esperas, player, delta);
      return { forma: player.forma ?? formas.primera, pide: pista >= 0 ? formas.pistas[pista].forma : null, no, lana: LANA[player.forma ?? formas.primera] ?? null };
    },
    antesDeMover: ({ dispara, delta }) => {
      moverGlobos(caminos, volcan, player, dispara && es("dragona"), delta, rejasCerradas(braseros, volcan));
      if (es("pinguina")) suenen(romperHielo(mar, hielo, player, delta));
    },
    solidos: () => [...quesosEnteros(isla.quesos, roer), ...solidosDelVolcan(braseros, volcan), ...solidosDelJardin(jardin, polen), ...solidosDelMar(mar, hielo)],
    buceando: () => es("pinguina") && mojada(),
    nadar: (mando, ancho, delta) => bucear(mar, player, mando, ancho, delta),
    flotar: (delta) => { if (es("pinguina") || !mojada()) return false; flotar(mar, player, delta); return true; },
    get disparar() { return es("dragona") ? () => soplarEnElVolcan(volcan, player) : undefined; },
    disparando: () => volcan.bocanada >= 0,
    planeo: PLANEAR_ISLA,
    avanzar: ({ pulsa, mantiene, solidos, delta }) => {
      for (const suceso of avanzarLlamas(caminos, braseros, volcan, player, solidos, delta)) sonar(suceso === "brasero" ? "checkpoint" : "block");
      // El polen solo se le pega a la abeja; si lo lleva y cambia, no lo pierde.
      for (const suceso of avanzarPolen(jardin, polen, es("abeja") ? player : { ...player, x: -9999 }, delta)) {
        sonar(SONIDO_POLEN[suceso]);
        if (suceso === "flor") lanzar(player.x + player.width / 2, player.y);
      }
      suenen(avanzarMar(mar, hielo, player, delta));
      comido = avanzarRoer(player, isla.quesos, roer, pulsa, mantiene, delta);
      if (comido >= 0) sonar("block");
    },
    paraElDuelo: () => ({ roer, comido, volcan, polen, mar: hielo }),
    llamas: () => volcan.llamas,
    reaparecer: (x, y) => ({ x, y: mar.lagos ? y : mar.y - 20 - player.height }),
    camaraLibre: true,
    bajaLaBandera: mar.y - 20 - 456,
    sinPistasDelMundo: true,
    pintarDetras: (context, camara, t) => pinta?.mar.drawAgua(context, mar, camara, t, quieto()),
    // La tortuga va entre la tierra y lo que lleva encima.
    ...(formas.tortuga ? { pintarSuelo: tierra } : {}),
    pintarEscenario: (context, cameraX, t) => {
      if (!formas.tortuga) tierra(context, cameraX, t, () => false);
      pinta?.jardin.drawJardin(context, jardin, polen, cameraX, t, quieto());
      drawQuesos(context, isla.quesos, roer, es("raton") ? alcance(player, isla.quesos, roer, true) : -1, cameraX, t, !formas.tortuga);
      pinta?.formas.drawPistas(context, formas.pistas, pista, cameraX, t, quieto());
    },
    pintarPinchos: (context, foso, cameraX) => pinta?.formas.drawPinchos(context, foso, cameraX),
    pintarEnemigo: (context, enemy, cameraX, t) => {
      if (enemy.kind !== "urchin") return false;
      if (enemy.active) pinta?.mar.drawPinchon(context, enemy, cameraX, t, quieto());
      return true;
    },
    pintarNoa: (context, lamina, x, t) => {
      if (volcan.bocanada >= 0 && pinta) { pinta.volcan.drawNoaSopla(context, player, x); return true; }
      return es("pinguina") && (pinta?.mar.drawBuceadora(context, lamina, mar, player, x, t, quieto()) ?? false);
    },
    pintarCarga: (context, x, t) => { if (polen.lleva) pinta?.jardin.drawCarga(context, polen.lleva, x + player.width / 2, player.y, t, quieto()); },
    pintarDelante: (context, cameraX, t) => pinta?.mar.drawSuperficie(context, marVisto, hielo, cameraX, t, quieto()),
  };
};
