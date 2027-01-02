import { idsDeCampana, nivelesCampana as levels } from "../niveles/nivelesIndice.ts";
import { campaignLevels, campaignUnlockIndex } from "../niveles/routes.ts";
import { readStorage, writeStorage } from "./storage.ts";
import { normalizeSecretShops, type SecretShopVisits } from "../minijuegos/secretShopProgress.ts";
import { normalizeDetours, type DetourProgress } from "../niveles/detourProgress.ts";
import { normalizeAvioneta, type AvionetaProgress } from "../minijuegos/avioneta.ts";
import { DECORACION_DE_SIEMPRE, normalizeCasa, type CasaProgress } from "../casa/casaProgreso.ts";
import { normalizeRegalos, regalosAtrasados, type RegalosProgress } from "./regalos.ts";
import { normalizePuesto, type PuestoProgress } from "./puesto.ts";
import { normalizeTransformadas } from "./calderos.ts";
import { normalizeEncargos, type EncargosProgress } from "./encargos.ts";
import { normalizeLetrasSabidas, type LetrasSabidas } from "./letrasSabidas.ts";
import { normalizeTraje, type TrajeId } from "./trajes.ts";

export { completeSecretShop, visitSecretShop } from "../minijuegos/secretShopProgress.ts";

export const STORAGE_KEY = "super-noa-progress-v1";
export const SAVE_VERSION = 2;
const campaignLevelCount = campaignLevels.length;

export type LevelStats = Record<string, { completed: boolean; bestApples: number; flawless?: boolean }>;
/** Campo opcional `letras`: los juegos acabados de cada libro («bosque:trazar», «ca-bosque:trazar»). No mira el catálogo, que va en otro bloque. */
const normalizeLetras = (raw: unknown): string[] | undefined => {
  const marcas = Array.isArray(raw) ? [...new Set(raw.filter((marca): marca is string => typeof marca === "string" && /^[a-z-]+:[a-z]+$/.test(marca)))] : [];
  return marcas.length ? marcas : undefined;
};
export type Progress = { unlocked: number; levelStats: LevelStats; stickers: string[]; secretUnlocked: boolean; waterUnlocked: boolean; bossChallenges: Record<string, boolean>; totalApples?: number; achievedAt?: string | null; secretShops?: SecretShopVisits; detours?: DetourProgress; avioneta?: AvionetaProgress; casa?: CasaProgress; regalos?: RegalosProgress; puesto?: PuestoProgress; encargos?: EncargosProgress; traje?: TrajeId; transformadas?: string[]; letras?: string[]; letrasSabidas?: LetrasSabidas };

export const emptyProgress: Progress = { unlocked: 0, levelStats: {}, stickers: [], secretUnlocked: false, waterUnlocked: false, bossChallenges: {}, totalApples: 0, achievedAt: null, secretShops: {}, detours: {} };

export function normalizeProgressDate(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,3})?(Z|[+-]\d{2}:\d{2})$/.exec(value);
  if (!match) return null;
  const [, year, month, day, hour, minute, second, zone] = match;
  const leapYear = Number(year) % 4 === 0 && (Number(year) % 100 !== 0 || Number(year) % 400 === 0);
  const days = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (Number(year) < 1 || Number(month) < 1 || Number(month) > 12 || Number(day) < 1 || Number(day) > days[Number(month) - 1]
    || Number(hour) > 23 || Number(minute) > 59 || Number(second) > 59
    || (zone !== "Z" && (Number(zone.slice(1, 3)) > 23 || Number(zone.slice(4)) > 59))) return null;
  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp)) return null;
  const normalized = new Date(timestamp).toISOString();
  return /^\d{4}-/.test(normalized) && !normalized.startsWith("0000-") ? normalized : null;
}

export function validProgressDate(value: unknown): value is string {
  return normalizeProgressDate(value) !== null;
}

export function lifetimeApples(progress: Progress): number {
  if (Number.isSafeInteger(progress.totalApples) && progress.totalApples! >= 0) return progress.totalApples!;
  return Object.values(progress.levelStats).reduce((sum, stat) =>
    Math.min(Number.MAX_SAFE_INTEGER, sum + (Number.isSafeInteger(stat.bestApples) && stat.bestApples >= 0 ? stat.bestApples : 0)), 0);
}

export function resetCampaignProgress(current: Progress): Progress {
  return { ...emptyProgress, levelStats: {}, stickers: [], bossChallenges: {}, secretShops: {}, detours: {}, totalApples: lifetimeApples(current), achievedAt: normalizeProgressDate(current.achievedAt) };
}

export function progressMilestone(current: Progress, next: Progress, now = new Date().toISOString()): Progress {
  const gained = lifetimeApples(next) > lifetimeApples(current)
    || next.unlocked > current.unlocked || (next.secretUnlocked && !current.secretUnlocked) || (next.waterUnlocked && !current.waterUnlocked)
    || next.stickers.some((id) => !current.stickers.includes(id))
    || Object.entries(next.bossChallenges).some(([id, won]) => won && !current.bossChallenges[id])
    || Object.entries(next.levelStats).some(([id, stat]) => {
      const previous = current.levelStats[id];
      return (stat.completed && !previous?.completed) || (stat.flawless && !previous?.flawless)
        || stat.bestApples > (previous?.bestApples ?? 0);
    });
  return { ...next, totalApples: lifetimeApples(next), achievedAt: normalizeProgressDate(gained ? now : current.achievedAt) };
}

export function collectLifetimeApples(current: Progress, count: number, now = new Date().toISOString()): Progress {
  if (!Number.isSafeInteger(count) || count <= 0) return current;
  return progressMilestone(current, { ...current, totalApples: Math.min(Number.MAX_SAFE_INTEGER, lifetimeApples(current) + count) }, now);
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === "object" && !Array.isArray(value);

/**
 * Marca de los guardados que ya conocen los regalos. A los de antes se les dan, una sola vez, las versiones que les
 * tocan por lo que ya habían jugado.
 */
const MARCA_REGALOS = 1;

const deEntonces = levels.filter(({ world }) => world !== 18);

function regalosGuardados(saved: Record<string, unknown>, levelStats: LevelStats): { regalos?: RegalosProgress } {
  const guardados = normalizeRegalos(saved.regalos);
  const regalos = saved.regalosDesde === MARCA_REGALOS ? guardados
    : regalosAtrasados(guardados, normalizeCasa(saved.casa)?.decoracion ?? DECORACION_DE_SIEMPRE,
      // Sin el Taller, que vino después de los regalos.
      deEntonces.filter(({ id }) => levelStats[id]?.completed).length, deEntonces.length);
  return regalos ? { regalos } : {};
}

/** Hay algo guardado, pero no es un progreso (un texto cortado, por ejemplo): `parseProgress` lo daría por vacío. */
export function guardadoDanado(raw: string | null): boolean {
  if (!raw) return false;
  try { return !isRecord(JSON.parse(raw)); } catch { return true; }
}

export function parseProgress(raw: string | null): Progress {
  if (!raw) return emptyProgress;
  try {
    const saved: unknown = JSON.parse(raw);
    if (!isRecord(saved)) return emptyProgress;
    const rawStats = isRecord(saved.levelStats) ? saved.levelStats : {};
    const levelStats: LevelStats = {};
    for (const [id, value] of Object.entries(rawStats)) {
      if (!idsDeCampana.has(id) || !isRecord(value)) continue;
      const bestApples = typeof value.bestApples === "number" && Number.isFinite(value.bestApples)
        ? Math.min(Number.MAX_SAFE_INTEGER, Math.max(0, Math.floor(value.bestApples))) : 0;
      levelStats[id] = { completed: value.completed === true, bestApples, flawless: value.flawless === true };
    }
    const rawUnlocked = typeof saved.unlocked === "number" && Number.isFinite(saved.unlocked)
      ? Math.max(0, Math.floor(saved.unlocked)) : 0;
    const hasNewLevelStats = ["1-3", "2-3", "3-3"].some((id) => Object.hasOwn(levelStats, id));
    const legacyIndexMap = [0, 1, 3, 4, 6, 7];
    let unlocked = saved.version === SAVE_VERSION || hasNewLevelStats
      ? Math.min(campaignLevelCount - 1, rawUnlocked)
      : legacyIndexMap[Math.min(legacyIndexMap.length - 1, rawUnlocked)];
    for (const level of levels) {
      if (!levelStats[level.id]?.completed) continue;
      const next = campaignUnlockIndex(level);
      if (next >= 0) unlocked = Math.max(unlocked, next);
    }
    return {
      unlocked,
      levelStats,
      stickers: Array.isArray(saved.stickers) ? [...new Set(saved.stickers.filter((id): id is string => typeof id === "string"))] : [],
      secretUnlocked: saved.secretUnlocked === true || Boolean(levelStats["S-1"]),
      waterUnlocked: saved.waterUnlocked === true || ["A-1", "A-2", "A-3"].some((id) => Boolean(levelStats[id])),
      bossChallenges: isRecord(saved.bossChallenges)
        ? Object.fromEntries(Object.entries(saved.bossChallenges).filter((entry): entry is [string, true] => entry[1] === true))
        : {},
      totalApples: lifetimeApples({ ...emptyProgress, levelStats, totalApples: saved.totalApples as number | undefined }),
      achievedAt: normalizeProgressDate(saved.achievedAt),
      secretShops: normalizeSecretShops(saved.secretShops),
      detours: normalizeDetours(saved.detours),
      ...(normalizeAvioneta(saved.avioneta) ? { avioneta: normalizeAvioneta(saved.avioneta) } : {}),
      ...(normalizeCasa(saved.casa) ? { casa: normalizeCasa(saved.casa) } : {}),
      ...regalosGuardados(saved, levelStats),
      ...(normalizePuesto(saved.puesto) ? { puesto: normalizePuesto(saved.puesto) } : {}),
      ...(normalizeEncargos(saved.encargos) ? { encargos: normalizeEncargos(saved.encargos) } : {}),
      ...(normalizeTransformadas(saved.transformadas) ? { transformadas: normalizeTransformadas(saved.transformadas) } : {}),
      ...(normalizeLetras(saved.letras) ? { letras: normalizeLetras(saved.letras) } : {}),
      ...(normalizeLetrasSabidas(saved.letrasSabidas) ? { letrasSabidas: normalizeLetrasSabidas(saved.letrasSabidas) } : {}),
      ...(normalizeTraje(saved.traje) ? { traje: normalizeTraje(saved.traje) } : {}),
    };
  } catch {
    return emptyProgress;
  }
}

export const serializeProgress = (progress: Progress) => JSON.stringify({ version: SAVE_VERSION, regalosDesde: MARCA_REGALOS, ...progress, totalApples: lifetimeApples(progress), achievedAt: normalizeProgressDate(progress.achievedAt), secretShops: normalizeSecretShops(progress.secretShops), detours: normalizeDetours(progress.detours), casa: normalizeCasa(progress.casa), regalos: normalizeRegalos(progress.regalos), puesto: normalizePuesto(progress.puesto), encargos: normalizeEncargos(progress.encargos), traje: normalizeTraje(progress.traje) });

export function readProgress(): Progress {
  return parseProgress(readStorage(STORAGE_KEY));
}

export function saveProgress(progress: Progress): boolean {
  return writeStorage(STORAGE_KEY, serializeProgress(progress));
}

// --- Dos pestañas (mapa de mejoras de código, issue «Que dos pestañas no se pisen el progreso») ---------------------

/** Fusión que nunca retrocede: «o» en los sí/no, máximo en los números, unión en las listas y lo mismo dentro de los registros. */
function fusionMonotona(local: unknown, remoto: unknown): unknown {
  if (local === undefined || local === null) return remoto;
  if (remoto === undefined || remoto === null) return local;
  if (typeof local === "boolean" && typeof remoto === "boolean") return local || remoto;
  if (typeof local === "number" && typeof remoto === "number") return Math.max(local, remoto);
  if (Array.isArray(local) && Array.isArray(remoto)) return [...local, ...remoto.filter((valor) => !local.includes(valor))];
  if (typeof local === "object" && typeof remoto === "object" && !Array.isArray(local) && !Array.isArray(remoto)) {
    const a = local as Record<string, unknown>;
    const b = remoto as Record<string, unknown>;
    return Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((clave) => [clave, fusionMonotona(a[clave], b[clave])]));
  }
  return remoto;
}

const instante = (fecha: string | null | undefined) => {
  const valor = Date.parse(normalizeProgressDate(fecha) ?? "");
  return Number.isFinite(valor) ? valor : -Infinity;
};

/**
 * Junta lo de esta pestaña con lo que acaba de guardar otra, sin perder nada de ninguna: la campaña nunca retrocede
 * (pantallas, manzanas, pegatinas, duelos, tiendas, desvíos y avioneta) y la casa es la de
 * `calculadoEn` más reciente. Solo para cuando esta pestaña tiene cambios sin guardar; si no, se adopta lo de la otra
 * tal cual (así «Borrar progreso» en una pestaña también borra en la otra).
 */
export function fusionarProgreso(local: Progress, remoto: Progress): Progress {
  const { casa: casaLocal, achievedAt: logroLocal, ...campanaLocal } = local;
  const { casa: casaRemota, achievedAt: logroRemoto, ...campanaRemota } = remoto;
  const casa = !casaLocal ? casaRemota : !casaRemota ? casaLocal
    : Date.parse(casaRemota.calculadoEn) > Date.parse(casaLocal.calculadoEn) ? casaRemota : casaLocal;
  const achievedAt = instante(logroRemoto) > instante(logroLocal) ? logroRemoto : logroLocal;
  const fusion = { ...(fusionMonotona(campanaLocal, campanaRemota) as Omit<Progress, "casa" | "achievedAt">), achievedAt, ...(casa ? { casa } : {}) };
  return parseProgress(serializeProgress(fusion));
}

/**
 * Lo que una pestaña hace al saber que otra ha guardado `remoto`: si lo suyo es lo último que guardó o leyó
 * (`ultimaConocida`), lo adopta tal cual; si tiene cambios aún sin guardar, los fusiona con lo remoto.
 */
/** Lo guardado tal como lo volvería a escribir esta pestaña (la primera lectura completa campos como `flawless`). */
export const textoNormalizado = (texto: string | null) => texto === null ? null : serializeProgress(parseProgress(texto));

export function adoptarProgreso(actual: Progress, remoto: string | null, ultimaConocida: string | null): Progress {
  const nuevo = remoto === null ? emptyProgress : parseProgress(remoto);
  return serializeProgress(actual) === ultimaConocida ? nuevo : fusionarProgreso(actual, nuevo);
}
