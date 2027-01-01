/**
 * Las pantallas del mundo 18, el Taller de las Pociones. Van aparte de `levels.ts` porque no las juega `GameCanvas`
 * (las juega `TallerGame.tsx`, con sus salas de `tallerSalas.ts`) y porque el mundo se enciende con `funciones.taller`.
 */
import { conTextos } from "../../textos/index.ts";
import { ALTO_BASE, SUELO } from "./taller.ts";
import { SALAS_TALLER } from "./tallerSalas.ts";
import type { Level } from "../comun/types";

type Datos = { screen: Level["screen"]; route?: Level["route"]; boss?: Level["boss"] };
const DATOS: Datos[] = [{ screen: 1 }, { screen: 2 }, { screen: 3 }, { screen: 4 }, { screen: 5 }, { screen: 6, boss: "mago-puf" },
  { screen: 7 }, { screen: 8 }, { screen: 9, boss: "mago-puf-2" },
  { screen: 10 }, { screen: 11 }, { screen: 12 }, { screen: 13, boss: "mago-puf-3", route: { finale: true } }];

export const tallerLevels: Level[] = DATOS.map(({ screen, route, boss }) => {
  const id = `18-${screen}`, salas = SALAS_TALLER[id], primera = salas[0];
  return conTextos({
    id, world: 18, screen, theme: "potion-workshop", width: primera.ancho, height: ALTO_BASE, start: { x: primera.inicio, y: SUELO - 66 }, goalX: primera.puerta?.x ?? primera.ancho,
    platforms: [], enemies: [], rewardBlocks: [], checkpoints: [], items: salas.flatMap((sala) => sala.items),
    salasTaller: salas, ...(route ? { route } : {}), ...(boss ? { boss } : {}),
  }, { title: `pantallas.${id}.titulo.rotulo`, subtitle: `pantallas.${id}.pista.rotulo` }) as unknown as Level;
});
