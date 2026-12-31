/**
 * Los encargos de los amigos (mapa «Transformaciones, encargos y puesto de manzanas»): un animal asoma sobre su mundo y
 * pide algo que ha perdido en una pantalla ya superada. Uno a la vez y sin fecha límite; el siguiente sale otro día.
 * Solo datos y reglas: va en el bloque principal, con el progreso. Los textos están en la zona diferida `encargos`.
 */
import { fechaLocal } from "../casa/casaProgreso.ts";
import type { FriendDatos } from "./friendData.ts";

export type Sitio = { x: number; y: number };
export type EncargoDatos = {
  /** Qué busca: da nombre al encargo, a sus textos y a su celda de la lámina. */
  id: string;
  amigo: FriendDatos["kind"];
  mundo: number;
  pantalla: string;
  /** Dónde se apoya lo perdido: el primero la primera vez, y se alternan después. Siempre sobre un saliente. */
  sitios: readonly [Sitio, Sitio];
};

/** En el orden en que se piden (se saltan los de pantallas sin superar) y en el de las celdas de la lámina. */
export const ENCARGOS: readonly EncargoDatos[] = [
  { id: "gorro", amigo: "penguin", mundo: 12, pantalla: "12-1", sitios: [{ x: 1705, y: 310 }, { x: 3785, y: 330 }] },
  { id: "catalejo", amigo: "pirate", mundo: 5, pantalla: "5-1", sitios: [{ x: 3350, y: 340 }, { x: 1930, y: 345 }] },
  { id: "huevo", amigo: "baby-t-rex", mundo: 9, pantalla: "9-3", sitios: [{ x: 1580, y: 250 }, { x: 3430, y: 250 }] },
  { id: "manta", amigo: "wolf", mundo: 3, pantalla: "3-1", sitios: [{ x: 2935, y: 350 }, { x: 790, y: 295 }] },
  { id: "paraguas", amigo: "snail", mundo: 11, pantalla: "11-3", sitios: [{ x: 2480, y: 185 }, { x: 4080, y: 185 }] },
  { id: "maraca", amigo: "skeleton", mundo: 6, pantalla: "6-1", sitios: [{ x: 2140, y: 330 }, { x: 3955, y: 350 }] },
  { id: "partitura", amigo: "violin-mouse", mundo: 16, pantalla: "16-3", sitios: [{ x: 3085, y: 230 }, { x: 1465, y: 230 }] },
  { id: "cascabel", amigo: "toy-reindeer", mundo: 13, pantalla: "13-3", sitios: [{ x: 2405, y: 190 }, { x: 5115, y: 190 }] },
  { id: "cantimplora", amigo: "fennec", mundo: 14, pantalla: "14-1", sitios: [{ x: 3320, y: 290 }, { x: 1510, y: 290 }] },
  { id: "silbato", amigo: "conductor-pigeon", mundo: 15, pantalla: "15-1", sitios: [{ x: 3200, y: 300 }, { x: 3980, y: 320 }] },
];
export const encargoDe = (id: string | undefined) => ENCARGOS.find((encargo) => encargo.id === id);

/** Lámina de los objetos: cinco columnas por dos filas, en el orden de `ENCARGOS`. */
export const LAMINA_ENCARGOS = "./assets/sprites/encargos-objetos-v0.webp";
export const COLUMNAS_ENCARGOS = 5;
export const MANZANAS_ENCARGO = 20;
/** Con los diez recuerdos en casa, los amigos vuelven a perder cosas, pero no todos los días. */
export const DIAS_DE_DESCANSO = 3;

/** Campo opcional `encargos` del progreso. Los dos contadores solo suben: así dos pestañas se fusionan sin repetir. */
export type EncargosProgress = {
  /** Los ya cumplidos: sus recuerdos están en la estantería, en el orden en que llegaron. */
  recuerdos: string[];
  /** Cuántas cosas ha encontrado y cuántas ha devuelto; si no son iguales, lleva `ultimo` encima. */
  encontrados: number;
  devueltos: number;
  ultimo?: string;
  /** Día local (AAAA-MM-DD) de la última entrega. */
  dia?: string;
};

type Pantallas = Readonly<Record<string, { completed: boolean } | undefined>>;
const VACIO: EncargosProgress = { recuerdos: [], encontrados: 0, devueltos: 0 };

const diasEntre = (desde: string, hasta: string) => Math.round((Date.parse(hasta) - Date.parse(desde)) / 86_400_000);

/** Lo que Noa ha encontrado y aún no ha devuelto. */
export const encargoPorDar = (guardado: EncargosProgress | undefined): EncargoDatos | null =>
  guardado && guardado.encontrados > guardado.devueltos ? encargoDe(guardado.ultimo) ?? null : null;

/** Quién pide hoy algo, o `null` si no toca o aún no ha superado ninguna de sus pantallas. */
export function encargoDeHoy(guardado: EncargosProgress | undefined, pantallas: Pantallas, ahora: Date): EncargoDatos | null {
  const { recuerdos, devueltos, dia, encontrados } = guardado ?? VACIO;
  if (encontrados > devueltos) return null;
  // Con el reloj atrasado (un día «futuro») no se queda esperando: vuelve a pedir.
  const pasados = dia ? Math.abs(diasEntre(dia, fechaLocal(ahora))) : Infinity;
  const abiertos = ENCARGOS.filter(({ pantalla }) => pantallas[pantalla]?.completed);
  const nuevo = abiertos.find(({ id }) => !recuerdos.includes(id));
  if (nuevo) return pasados >= 1 ? nuevo : null;
  if (recuerdos.length < ENCARGOS.length || !abiertos.length) return null;
  return pasados >= DIAS_DE_DESCANSO ? abiertos[devueltos % abiertos.length] : null;
}

/** Dónde está esta vez: el segundo sitio cuando ya le ha devuelto lo mismo antes, y luego se alternan. */
export function sitioDelEncargo(encargo: EncargoDatos, guardado: EncargosProgress | undefined): Sitio {
  if (!guardado?.recuerdos.includes(encargo.id)) return encargo.sitios[0];
  return encargo.sitios[Math.floor(guardado.devueltos / ENCARGOS.length) % 2];
}

/** Lo ha encontrado: cuenta en el acto, aunque no llegue a la bandera. */
export function encontrar(guardado: EncargosProgress | undefined, id: string): EncargosProgress | undefined {
  if (!encargoDe(id) || encargoPorDar(guardado)) return guardado;
  const actual = guardado ?? VACIO;
  return { ...actual, encontrados: actual.devueltos + 1, ultimo: id };
}

/** Se lo devuelve a su amigo. Sin nada que dar, lo mismo que recibe. */
export function devolver(guardado: EncargosProgress | undefined, ahora: Date): EncargosProgress | undefined {
  const encargo = encargoPorDar(guardado);
  if (!guardado || !encargo) return guardado;
  return { ...guardado, devueltos: guardado.encontrados, dia: fechaLocal(ahora), recuerdos: [...new Set([...guardado.recuerdos, encargo.id])] };
}

const contador = (valor: unknown) => (typeof valor === "number" && Number.isSafeInteger(valor) && valor > 0 ? valor : 0);

/** Lectura tolerante: lo que no se entiende se descarta; si el campo no es un registro, `undefined`. */
export function normalizeEncargos(raw: unknown): EncargosProgress | undefined {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return undefined;
  const datos = raw as Record<string, unknown>;
  const recuerdos = [...new Set((Array.isArray(datos.recuerdos) ? datos.recuerdos : []).filter((id): id is string => typeof id === "string" && Boolean(encargoDe(id))))];
  const devueltos = Math.max(recuerdos.length, contador(datos.devueltos));
  const ultimo = typeof datos.ultimo === "string" && encargoDe(datos.ultimo) ? datos.ultimo : undefined;
  const dia = typeof datos.dia === "string" && /^\d{4}-\d{2}-\d{2}$/.test(datos.dia) ? datos.dia : undefined;
  return { recuerdos, encontrados: ultimo ? Math.max(devueltos, Math.min(devueltos + 1, contador(datos.encontrados))) : devueltos, devueltos, ...(ultimo ? { ultimo } : {}), ...(dia ? { dia } : {}) };
}
