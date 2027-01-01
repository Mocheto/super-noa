/**
 * El puesto de manzanas (mapa «Transformaciones, encargos de los amigos y puesto de manzanas»): lo que se vende, cuánto
 * cuesta y cuántas manzanas quedan. Solo datos y reglas: va en el bloque principal, con el progreso.
 *
 * El total de manzanas de siempre (`totalApples`) alimenta el tablón y no baja nunca: aquí se cuenta aparte lo gastado
 * y el saldo es la resta. Quien ya había jugado empieza con `TOPE_BIENVENIDA` como mucho; las de más se perdonan.
 */
import { esDePago, TRAJES_DE_PAGO, type TrajeId } from "./trajes.ts";

export const ESPECIALES = ["tarta", "helado", "galleta"] as const;
export type Especial = (typeof ESPECIALES)[number];
export const JUGUETES = ["castillo", "proyector", "tren"] as const;
export type Juguete = (typeof JUGUETES)[number];
export type Articulo = Especial | Juguete;
export const ARTICULOS: readonly Articulo[] = [...ESPECIALES, ...JUGUETES];
export const esJuguete = (articulo: Articulo): articulo is Juguete => (JUGUETES as readonly string[]).includes(articulo);

/** Precios en manzanas. */
export const PRECIOS: Readonly<Record<Articulo, number>> = { tarta: 5, helado: 5, galleta: 5, castillo: 20, proyector: 30, tren: 40 };
/** Lo que cuesta cada traje de pago: todos igual, para que elija por gusto. Se venden en la ventana TRAJES del mapa. */
export const PRECIO_TRAJE = 30;
/** Manzanas con las que empieza, como mucho, quien ya había jugado antes de que hubiera puesto. */
export const TOPE_BIENVENIDA = 60;
/** De cada comida especial se guardan como mucho estas. */
export const MAX_ESPECIAL = 9;

/** Campo opcional `puesto` del progreso. Los contadores solo suben: así dos pestañas se fusionan sin perder compras. */
export type PuestoProgress = {
  /** Manzanas de antes del puesto que no cuentan para el saldo. */
  perdonadas: number;
  gastadas: number;
  juguetes: Juguete[];
  /** Trajes comprados; falta si no hay ninguno, como en los guardados de antes. */
  trajes?: TrajeId[];
  compradas: Partial<Record<Especial, number>>;
  dadas: Partial<Record<Especial, number>>;
};

/** El puesto de quien juega; sin nada guardado aún, el de bienvenida para sus `total` manzanas. */
export const puestoDe = (puesto: PuestoProgress | undefined, total: number): PuestoProgress =>
  puesto ?? { perdonadas: Math.max(0, total - TOPE_BIENVENIDA), gastadas: 0, juguetes: [], compradas: {}, dadas: {} };

/** Manzanas que quedan para gastar. */
export function saldoDe(puesto: PuestoProgress | undefined, total: number): number {
  const { perdonadas, gastadas } = puestoDe(puesto, total);
  return Math.max(0, total - perdonadas - gastadas);
}

export const tieneJuguete = (puesto: PuestoProgress | undefined, juguete: Juguete) => Boolean(puesto?.juguetes.includes(juguete));

/** Cuántas comidas especiales de cada clase hay guardadas en la cesta. */
export const quedan = (puesto: PuestoProgress | undefined, especial: Especial) =>
  Math.max(0, (puesto?.compradas[especial] ?? 0) - (puesto?.dadas[especial] ?? 0));

/** ¿Por qué no se puede comprar? `null` si se puede. */
export function impedimento(puesto: PuestoProgress | undefined, total: number, articulo: Articulo): "tuyo" | "lleno" | "faltan" | null {
  if (esJuguete(articulo)) { if (tieneJuguete(puesto, articulo)) return "tuyo"; }
  else if (quedan(puesto, articulo) >= MAX_ESPECIAL) return "lleno";
  return saldoDe(puesto, total) < PRECIOS[articulo] ? "faltan" : null;
}

/** Compra un artículo; si no se puede, devuelve lo mismo que recibe. */
export function comprar(puesto: PuestoProgress | undefined, total: number, articulo: Articulo): PuestoProgress | undefined {
  if (impedimento(puesto, total, articulo)) return puesto;
  const actual = puestoDe(puesto, total);
  const pagado = { ...actual, gastadas: actual.gastadas + PRECIOS[articulo] };
  return esJuguete(articulo) ? { ...pagado, juguetes: [...actual.juguetes, articulo] }
    : { ...pagado, compradas: { ...actual.compradas, [articulo]: (actual.compradas[articulo] ?? 0) + 1 } };
}

/** ¿Puede llevarlo? Los libres, siempre; los de pago, si los ha comprado. */
export const tieneTraje = (puesto: PuestoProgress | undefined, traje: TrajeId) => !esDePago(traje) || Boolean(puesto?.trajes?.includes(traje));

/** Compra un traje con el saldo del puesto; si ya es suyo o no llegan las manzanas, devuelve lo mismo que recibe. */
export function comprarTraje(puesto: PuestoProgress | undefined, total: number, traje: TrajeId): PuestoProgress | undefined {
  if (tieneTraje(puesto, traje) || saldoDe(puesto, total) < PRECIO_TRAJE) return puesto;
  const actual = puestoDe(puesto, total);
  return { ...actual, gastadas: actual.gastadas + PRECIO_TRAJE, trajes: [...(actual.trajes ?? []), traje] };
}

/** Saca de la cesta una comida especial para darla; si no quedan, devuelve lo mismo que recibe. */
export const sacarEspecial = (puesto: PuestoProgress | undefined, especial: Especial): PuestoProgress | undefined =>
  !puesto || !quedan(puesto, especial) ? puesto : { ...puesto, dadas: { ...puesto.dadas, [especial]: (puesto.dadas[especial] ?? 0) + 1 } };

const contador = (valor: unknown) => (typeof valor === "number" && Number.isSafeInteger(valor) && valor > 0 ? valor : 0);

/** Lectura tolerante: lo que no se entiende se descarta; si el campo no es un registro, `undefined`. */
export function normalizePuesto(raw: unknown): PuestoProgress | undefined {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return undefined;
  const datos = raw as Record<string, unknown>;
  const cuentas = (valor: unknown) => {
    const registro = typeof valor === "object" && valor !== null ? valor as Record<string, unknown> : {};
    return Object.fromEntries(ESPECIALES.flatMap((id) => (contador(registro[id]) ? [[id, contador(registro[id])]] : []))) as Partial<Record<Especial, number>>;
  };
  const trajes = TRAJES_DE_PAGO.filter((id) => Array.isArray(datos.trajes) && datos.trajes.includes(id));
  return {
    perdonadas: contador(datos.perdonadas), gastadas: contador(datos.gastadas),
    juguetes: JUGUETES.filter((id) => Array.isArray(datos.juguetes) && datos.juguetes.includes(id)),
    ...(trajes.length ? { trajes } : {}),
    compradas: cuentas(datos.compradas), dadas: cuentas(datos.dadas),
  };
}
