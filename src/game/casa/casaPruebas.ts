/**
 * Los ajustes de prueba de la casa, leídos de la dirección. Los números de la casa (`casaObjeto`, `casaToque`,
 * `casaHora`, `casaNecesidades`, `casaVisita`), `casaClima` y `casaRegalo` también valen en la web publicada, para
 * probar la casa con Noa en su tableta; abrir el bosque, las copas o la jaula (`bosque`, `copas`, `jaula`), solo en desarrollo.
 */
import { NECESIDADES, type CasaProgress, type NecesidadId } from "./casa.ts";
import { climaDePrueba, type Clima } from "./casaClima.ts";
import { leerAjustesCasa } from "./casaInteraccion.ts";
import { regaloEsperando, type RegalosProgress } from "../progreso/regalos.ts";

export type PruebasCasa = {
  ajustes: ReturnType<typeof leerAjustesCasa>;
  /** `?casaClima=lluvia|nieve|arcoiris|sol` fuerza el clima. */
  clima: Clima | null;
  /** `?prueba=casa&bosque=1` abre el claro del bosque y `&copas=1`, las copas. */
  verBosque: boolean;
  verCopas: boolean;
  /** `&pantalla=lobitos|zorritos|ciervos|osos`, con `bosque=1`: abre esa pantalla. */
  verPantalla: "lobitos" | "zorritos" | "ciervos" | "osos" | null;
  /** `?prueba=casa&jaula=1` abre la casa mirando la jaula de hámsters. */
  verJaula: boolean;
  /** `?casaRegalo=1` deja un regalo esperando (con `funciones=regalos`). */
  regalo: boolean;
};

const PANTALLAS = ["lobitos", "zorritos", "ciervos", "osos"] as const;

export function pruebasDeCasa(busqueda: string, desarrollo: boolean): PruebasCasa {
  const parametros = new URLSearchParams(busqueda);
  return {
    ajustes: leerAjustesCasa(busqueda),
    clima: climaDePrueba(busqueda),
    verBosque: desarrollo && parametros.has("bosque"),
    verCopas: desarrollo && parametros.has("copas"),
    verPantalla: desarrollo ? PANTALLAS.find((pantalla) => pantalla === parametros.get("pantalla")) ?? null : null,
    verJaula: desarrollo && parametros.has("jaula"),
    regalo: parametros.get("casaRegalo") === "1",
  };
}

/** Con un regalo pedido por la dirección, espera uno (si no esperaba ya). */
export function conRegaloDePrueba(regalos: RegalosProgress, pruebas: PruebasCasa): RegalosProgress {
  if (!pruebas.regalo || regaloEsperando(regalos)) return regalos;
  return { ...regalos, recibidos: regalos.recibidos + 1 };
}

/** Con `?casaNecesidades=pide|senota`, los gatitos (y los animales del bosque) piden o dan pistas para probar los cuidados. */
export function conNecesidadesDePrueba(casa: CasaProgress, pruebas: PruebasCasa): CasaProgress {
  if (!pruebas.ajustes.necesidades) return casa;
  const valor = pruebas.ajustes.necesidades === "pide" ? 1 : 0.6;
  return { ...casa, gatitos: Object.fromEntries(Object.entries(casa.gatitos).map(([mundo, gatito]) =>
    [mundo, { ...gatito, necesidades: Object.fromEntries(NECESIDADES.map((id) => [id, valor])) as Record<NecesidadId, number> }])),
    ...(casa.bosque?.animales ? { bosque: { ...casa.bosque, animales: Object.fromEntries(Object.entries(casa.bosque.animales).map(([id, animal]) =>
      [id, { ...animal, necesidades: { comer: valor, mimos: valor, jugar: valor } }])) } } : {}) };
}
