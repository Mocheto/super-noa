import { conTextos, existeClave } from "../../textos/index.ts";
import { funciones } from "../comun/funciones.ts";
import { datosCampana, datosAgua, datosIslas, datosTaller } from "./nivelesIndiceDatos.ts";
import type { IslaId, Level } from "../comun/types";

/**
 * Lo que la interfaz necesita saber de cada pantalla sin su geometría: identidad, mundo, ruta, guardián, desvíos,
 * coleccionables y qué animales salen. Lo usan el mapa, el progreso, la casa y los amigos desde el bloque principal;
 * la geometría completa (`levels.ts`) solo se descarga con la partida.
 *
 * `nivelesIndiceDatos.ts` se genera desde `levels.ts` con `npm run niveles:indice` y no se edita a mano;
 * `nivelesIndice.test.ts` falla si se queda desfasado.
 */
export type NivelResumen = Pick<Level, "id" | "world" | "screen" | "title" | "subtitle" | "theme" | "orientation" | "boss" | "detour" | "restStop" | "checkpoints" | "verticalCheckpoints"> & {
  /** Solo cuántas salas tiene (para el HUD), no cómo son. */
  puzzleRooms?: object[];
  /** La juega `SueloLavaGame`, no el lienzo de la campaña. */
  suelo?: readonly object[];
  route?: Omit<NonNullable<Level["route"]>, "nextLabel"> & { nextLabel?: string };
  secretShop?: { id: string };
  /** De qué isla es, sin su queso. */
  isla?: { id: NonNullable<Level["isla"]>["id"] };
  detourEntrance?: { id: NonNullable<Level["detourEntrance"]>["id"] };
  items: Array<Pick<Level["items"][number], "id" | "kind">>;
  /** Un tipo de animal por entrada, sin repetir: basta para saber qué animales salen. */
  enemies: Array<Pick<Level["enemies"][number], "kind">>;
  chainGuardians?: Array<Pick<NonNullable<Level["chainGuardians"]>[number], "id">>;
};

export type NivelResumenDatos = Omit<NivelResumen, "title" | "subtitle">;

/** Resumen de una pantalla completa: lo que genera el índice. Sin textos: salen del catálogo por identificador. */
export function resumenDeNivel(level: Level): NivelResumenDatos {
  const resumen: NivelResumenDatos = { id: level.id, world: level.world, screen: level.screen, theme: level.theme, checkpoints: [...level.checkpoints], items: level.items.map(({ id, kind }) => ({ id, kind })), enemies: [...new Set(level.enemies.map(({ kind }) => kind))].map((kind) => ({ kind })) };
  if (level.verticalCheckpoints) resumen.verticalCheckpoints = level.verticalCheckpoints.map(({ x, y }) => ({ x, y }));
  if (level.puzzleRooms) resumen.puzzleRooms = level.puzzleRooms.map(() => ({}));
  if (level.salasTaller) resumen.puzzleRooms = level.salasTaller.map(() => ({}));
  if (level.suelo) { resumen.suelo = resumen.puzzleRooms = level.suelo.map(() => ({})); }
  if (level.orientation) resumen.orientation = level.orientation;
  if (level.boss) resumen.boss = level.boss;
  if (level.route) {
    const { nextLabel: _texto, ...route } = level.route;
    void _texto;
    resumen.route = { ...route };
  }
  if (level.detour) resumen.detour = level.detour;
  if (level.restStop !== undefined) resumen.restStop = level.restStop;
  if (level.isla) resumen.isla = { id: level.isla.id };
  if (level.secretShop) resumen.secretShop = { id: level.secretShop.id };
  if (level.detourEntrance) resumen.detourEntrance = { id: level.detourEntrance.id };
  if (level.chainGuardians) resumen.chainGuardians = level.chainGuardians.map(({ id }) => ({ id }));
  return resumen;
}

function conTextosDeResumen(datos: NivelResumenDatos): NivelResumen {
  const nivel = conTextos(datos, { title: `pantallas.${datos.id}.titulo.rotulo`, subtitle: `pantallas.${datos.id}.pista.rotulo` }) as unknown as NivelResumen;
  if (nivel.route && existeClave(`pantallas.${datos.id}.siguiente.juntos`)) conTextos(nivel.route, { nextLabel: `pantallas.${datos.id}.siguiente.juntos` });
  return nivel;
}

/**
 * La campaña con el Taller de las Pociones detrás del Reino Celeste, que deja de ser el final. El taller va antes del
 * reino secreto: los índices de la campaña guardados no se mueven.
 */
export function conTaller(campana: readonly NivelResumenDatos[], taller: readonly NivelResumenDatos[]): NivelResumenDatos[] {
  const final = campana.findIndex((nivel) => nivel.route?.finale);
  if (final < 0 || !taller.length) return [...campana];
  return [...campana.slice(0, final), { ...campana[final], route: { next: taller[0].id } }, ...taller, ...campana.slice(final + 1)];
}

/** Las pantallas de la campaña en el mismo orden que `levels`, más el taller si está encendido (`funciones.taller`). */
export const nivelesCampana: NivelResumen[] = conTaller(datosCampana, funciones.taller ? datosTaller : []).map(conTextosDeResumen);
/** Las islas no son mundos del mapa, pero sus gatitos y sus pegatinas llevan número como los demás. */
export const MUNDO_DE_ISLA: Partial<Record<IslaId, number>> = { ratoncita: 19, dragoncita: 20, abeja: 21, pinguina: 22 };
/**
 * Las pantallas que hacen falta para la postal y el gatito de un mundo: hasta su guardián. Los pisos que se añaden
 * después (el Taller crece de tres en tres) no quitan lo ya ganado.
 */
export function pantallasDeLaPostal(mundo: number): NivelResumen[] {
  const suyas = mundo > 18 ? funciones.islas ? nivelesIslas.filter(({ isla }) => isla && MUNDO_DE_ISLA[isla.id] === mundo) : []
    : nivelesCampana.filter(({ world }) => world === mundo), guardian = suyas.findIndex(({ boss }) => boss);
  return guardian < 0 ? suyas : suyas.slice(0, guardian + 1);
}
/** Todas las pantallas que se pueden guardar, también con el taller o las islas apagados: así su progreso no se borra. */
export const idsDeCampana: ReadonlySet<string> = new Set([...datosCampana, ...datosTaller, ...datosIslas].map(({ id }) => id));
/** Las pantallas acuáticas en el mismo orden que `waterLevels`. */
export const nivelesAgua: NivelResumen[] = datosAgua.map(conTextosDeResumen);
/** Las pantallas de las islas, en el mismo orden que `islaLevels`. Van fuera de la campaña, con su propio mapa. */
export const nivelesIslas: NivelResumen[] = datosIslas.map(conTextosDeResumen);
