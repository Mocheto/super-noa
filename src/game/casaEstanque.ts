/**
 * El estanque del bosque (`docs/casa/bosque.md`, «Estanque»): tres ranas reactivas, sus saltos, el croar y las moscas o
 * luciérnagas que se comen solas. Solo lógica, con el reloj (ms) y el azar de fuera; no se guarda nada.
 */
import type { Clima } from "./casaClima.ts";

/** El claro, con el estanque al fondo a la derecha, mide 1680 × 540; las copas, 1280 × 540. */
export const ANCHO_CLARO = 1680;
export const ANCHO_COPAS = 1280;
export type Punto = { x: number; y: number };

/** Orilla de piedras y cuatro nenúfares: donde se posan las ranas (pies de la rana). */
export const SITIOS_ESTANQUE: readonly (Punto & { tipo: "orilla" | "nenufar" })[] = [
  { x: 1373, y: 462, tipo: "orilla" },
  { x: 1455, y: 424, tipo: "nenufar" },
  { x: 1508, y: 424, tipo: "nenufar" },
  { x: 1437, y: 452, tipo: "nenufar" },
  { x: 1570, y: 450, tipo: "nenufar" },
];
/** El agua, como elipse (para el reflejo, las ondas y el hielo). */
export const AGUA = { x: 1476, y: 436, rx: 132, ry: 40 } as const;
/** Donde está el estanque para saber si se ve. */
export const ZONA_ESTANQUE = { desde: 1340, hasta: 1670 } as const;
/** Entre los juncos, donde sale la rana de la linterna. */
export const JUNCOS = { x: 1640, y: 468 } as const;

export const CROAR_MS = 900;
export const SALTO_MS = 700;
export const HIELO_MS = 600;
export const LENGUA_MS = 520;
export const SUMERGIDA_MS = [3200, 5200] as const;
export const SALE_MS = 520;

export type TipoBicho = "mosca" | "luciernaga";
export type Bicho = { id: number; tipo: TipoBicho; nace: number; dura: number; sentido: 1 | -1; altura: number };
export type Accion =
  | { tipo: "salto" | "hielo" | "sale"; desde: number; hasta: number; de: Punto; a: Punto; sitio: number }
  | { tipo: "chapuzon"; desde: number; hasta: number; sitio: number; destino: number }
  | { tipo: "lengua"; desde: number; hasta: number; bicho: number };
export type Rana = { id: 0 | 1 | 2; sitio: number; mira: 1 | -1; croaHasta: number; proxCroar: number; proxSalto: number; accion: Accion | null };
export type Estanque = { ranas: Rana[]; bichos: Bicho[]; proxBichos: number; siguienteBicho: number };
export type Contexto = { noche: boolean; clima: Clima; /** Con movimiento tranquilo no saltan solas. */ quieto: boolean };
export type EventoEstanque = { tipo: "croa" | "salta" | "chapuzon" | "hielo" | "nam"; rana: number; en: Punto };

const hasta = (min: number, max: number, azar: number) => Math.round(min + azar * (max - min));
const llueveONieva = (clima: Clima) => clima === "lluvia" || clima === "nieve";

/** Cada cuánto croa una rana: más de noche y con lluvia, menos con nieve. */
export const esperaDeCroar = ({ noche, clima }: Contexto, azar: number) =>
  clima === "nieve" ? hasta(15_000, 35_000, azar) : noche || clima === "lluvia" ? hasta(6000, 15_000, azar) : hasta(10_000, 25_000, azar);
/** Cada cuánto salta sola de un nenúfar a otro; con lluvia o nieve (o movimiento tranquilo) no salta. */
export const esperaDeSaltar = ({ clima }: Contexto, azar: number) => clima === "arcoiris" ? hasta(7000, 18_000, azar) : hasta(12_000, 30_000, azar);
export const puedeSaltarSola = ({ clima, quieto }: Contexto) => !quieto && !llueveONieva(clima);

export const posicionDeSitio = (sitio: number): Punto => SITIOS_ESTANQUE[sitio];

export function estanqueNuevo(momento: number, azar: () => number): Estanque {
  const sitios = [0, 1, 4];
  const ranas = sitios.map((sitio, i): Rana => ({
    id: i as 0 | 1 | 2, sitio, mira: i === 0 ? -1 : (i % 2 ? 1 : -1), croaHasta: 0,
    proxCroar: momento + hasta(3000, 12_000, azar()), proxSalto: momento + hasta(8000, 20_000, azar()), accion: null,
  }));
  return { ranas, bichos: [], proxBichos: momento + 5000, siguienteBicho: 1 };
}

const libres = (e: Estanque, salvo?: number) =>
  SITIOS_ESTANQUE.map((_, i) => i).filter((i) => !e.ranas.some((r) => r.id !== salvo && (r.sitio === i || (r.accion && "destino" in r.accion && r.accion.destino === i) || (r.accion && "sitio" in r.accion && r.accion.sitio === i && r.accion.tipo !== "hielo"))));

/** Dónde está un bicho en el momento dado: cruza el estanque en zigzag, de un lado a otro. */
export function posicionBicho(b: Bicho, momento: number): Punto {
  const p = Math.max(0, Math.min(1, (momento - b.nace) / b.dura));
  const x = b.sentido > 0 ? 1330 + p * 340 : 1670 - p * 340;
  return { x, y: b.altura + Math.sin(p * 11 + b.id) * 26 };
}
export const bichoVivo = (b: Bicho, momento: number) => momento < b.nace + b.dura;

/** Dónde está la rana (pies) y qué hace: `pose` es el cuadro de su hoja, `agua` que está bajo el agua. */
export type EstadoRana = { x: number; y: number; pose: "sentada" | "croa" | "agachada" | "aire" | "lengua"; agua: boolean; mira: 1 | -1; /** Cuánto lleva la acción (0 a 1). */ p: number };
export function estadoDeRana(r: Rana, momento: number): EstadoRana {
  const base = posicionDeSitio(r.sitio);
  const a = r.accion;
  if (!a) return { ...base, pose: momento < r.croaHasta ? "croa" : "sentada", agua: false, mira: r.mira, p: 0 };
  const p = Math.max(0, Math.min(1, (momento - a.desde) / (a.hasta - a.desde)));
  if (a.tipo === "lengua") return { ...base, pose: "lengua", agua: false, mira: r.mira, p };
  if (a.tipo === "chapuzon") {
    // Agachada y al agua; luego, bajo el agua hasta que sale.
    if (p < 0.08) return { ...base, pose: "agachada", agua: false, mira: r.mira, p };
    if (p < 0.14) return { x: base.x, y: base.y - Math.sin(((p - 0.08) / 0.06) * Math.PI) * 26, pose: "aire", agua: false, mira: r.mira, p };
    return { ...base, pose: "sentada", agua: true, mira: r.mira, p };
  }
  const altura = a.tipo === "hielo" ? 18 : a.tipo === "sale" ? 34 : 42;
  const x = a.de.x + (a.a.x - a.de.x) * p;
  const y = a.de.y + (a.a.y - a.de.y) * p - Math.sin(p * Math.PI) * altura;
  const pose = p < 0.15 ? "agachada" : p > 0.88 ? "sentada" : "aire";
  const mira = a.a.x < a.de.x ? -1 : a.a.x > a.de.x ? 1 : r.mira;
  return { x, y, pose, agua: false, mira, p };
}

const enSitio = (rana: Rana): Rana => ({ ...rana, accion: null });

/**
 * Un paso del reloj. Las ranas parpadean, croan (una cada vez), saltan solas de un nenúfar a otro y, si pasa un bicho
 * cerca, sacan la lengua y se lo comen. Devuelve lo que ha pasado, para los sonidos.
 */
export function pasoEstanque(estanque: Estanque, momento: number, contexto: Contexto, azar: () => number): { estanque: Estanque; eventos: EventoEstanque[] } {
  const eventos: EventoEstanque[] = [];
  const e = { ...estanque, ranas: estanque.ranas.map((r) => ({ ...r })), bichos: estanque.bichos.filter((b) => bichoVivo(b, momento)) };

  // Acaban sus acciones.
  e.ranas = e.ranas.map((rana) => {
    const a = rana.accion;
    if (!a || momento < a.hasta) return rana;
    if (a.tipo === "chapuzon") {
      // Sale por un nenúfar libre, de un saltito.
      const destino = libres(e, rana.id).includes(a.destino) ? a.destino : (libres(e, rana.id)[0] ?? a.sitio);
      const a2 = posicionDeSitio(destino);
      return { ...rana, sitio: destino, accion: { tipo: "sale", desde: momento, hasta: momento + SALE_MS, de: { x: a2.x, y: a2.y + 16 }, a: a2, sitio: destino } };
    }
    if (a.tipo === "lengua") {
      const comido = e.bichos.find((b) => b.id === a.bicho);
      if (comido) { e.bichos = e.bichos.filter((b) => b.id !== a.bicho); eventos.push({ tipo: "nam", rana: rana.id, en: posicionDeSitio(rana.sitio) }); }
      return enSitio(rana);
    }
    if (a.tipo === "salto" || a.tipo === "sale") return { ...enSitio(rana), sitio: a.sitio };
    return enSitio(rana);
  });

  // Los bichos: de día moscas; de noche luciérnagas; con lluvia o nieve, ninguno.
  if (momento >= e.proxBichos) {
    e.proxBichos = momento + hasta(20_000, 40_000, azar());
    if (!llueveONieva(contexto.clima)) {
      const cuantos = contexto.noche ? 3 : (azar() < 0.5 ? 2 : 3);
      const sentido: 1 | -1 = azar() < 0.5 ? 1 : -1;
      for (let i = 0; i < cuantos; i++) {
        e.bichos.push({ id: e.siguienteBicho++, tipo: contexto.noche ? "luciernaga" : "mosca", nace: momento + i * 2200, dura: contexto.noche ? 13_000 : 9000, sentido, altura: 372 + i * 14 });
      }
    }
  }

  // Cada rana libre: come, croa o salta.
  const comiendo = new Set(e.ranas.flatMap((r) => (r.accion?.tipo === "lengua" ? [r.accion.bicho] : [])));
  e.ranas = e.ranas.map((rana) => {
    if (rana.accion) return rana;
    const pos = posicionDeSitio(rana.sitio);
    const cerca = e.bichos.find((b) => momento >= b.nace && !comiendo.has(b.id) && Math.hypot(posicionBicho(b, momento).x - pos.x, posicionBicho(b, momento).y - (pos.y - 20)) < 70);
    if (cerca) {
      comiendo.add(cerca.id);
      const mira: 1 | -1 = posicionBicho(cerca, momento).x >= pos.x ? 1 : -1;
      return { ...rana, mira, accion: { tipo: "lengua", desde: momento, hasta: momento + LENGUA_MS, bicho: cerca.id } };
    }
    return rana;
  });
  const croando = () => e.ranas.some((r) => momento < r.croaHasta);
  e.ranas = e.ranas.map((rana) => {
    if (rana.accion) return rana;
    if (momento >= rana.proxCroar && !croando()) {
      eventos.push({ tipo: "croa", rana: rana.id, en: posicionDeSitio(rana.sitio) });
      return { ...rana, croaHasta: momento + CROAR_MS, proxCroar: momento + esperaDeCroar(contexto, azar()) };
    }
    if (momento >= rana.proxSalto && puedeSaltarSola(contexto)) {
      const destinos = libres(e, rana.id);
      const proxSalto = momento + esperaDeSaltar(contexto, azar());
      if (!destinos.length) return { ...rana, proxSalto };
      const sitio = destinos[Math.min(destinos.length - 1, Math.floor(azar() * destinos.length))];
      eventos.push({ tipo: "salta", rana: rana.id, en: posicionDeSitio(rana.sitio) });
      return { ...rana, proxSalto, accion: { tipo: "salto", desde: momento, hasta: momento + SALTO_MS, de: posicionDeSitio(rana.sitio), a: posicionDeSitio(sitio), sitio } };
    }
    return rana;
  });
  return { estanque: e, eventos };
}

/**
 * Tocar una rana: salta al agua con salpicadura y vuelve por un nenúfar libre a los pocos segundos; con nieve (hielo),
 * da un saltito sobre el hielo y vuelve a su sitio.
 */
export function tocarRana(estanque: Estanque, id: number, momento: number, contexto: Contexto, azar: () => number): { estanque: Estanque; eventos: EventoEstanque[] } {
  const rana = estanque.ranas.find((r) => r.id === id);
  if (!rana || (rana.accion && rana.accion.tipo === "chapuzon")) return { estanque, eventos: [] };
  const en = posicionDeSitio(rana.sitio);
  const accion: Accion = contexto.clima === "nieve"
    ? { tipo: "hielo", desde: momento, hasta: momento + HIELO_MS, de: en, a: en, sitio: rana.sitio }
    : { tipo: "chapuzon", desde: momento, hasta: momento + hasta(SUMERGIDA_MS[0], SUMERGIDA_MS[1], azar()), sitio: rana.sitio, destino: (() => { const l = libres(estanque, id); return l.length ? l[Math.min(l.length - 1, Math.floor(azar() * l.length))] : rana.sitio; })() };
  const ranas = estanque.ranas.map((r) => r.id === id ? { ...r, accion, croaHasta: momento + CROAR_MS } : r);
  return { estanque: { ...estanque, ranas }, eventos: [{ tipo: contexto.clima === "nieve" ? "hielo" : "chapuzon", rana: id, en }] };
}

/** Para las fotos: las tres ranas quietas en sus sitios, sin bichos ni salpicaduras. */
export const estanqueDeFoto = () => ({
  ranas: [0, 1, 4].map((sitio, i) => ({ id: i, ...posicionDeSitio(sitio), pose: "sentada" as const, mira: (i === 1 ? 1 : -1) as 1 | -1, agua: false })),
  bichos: [] as { x: number; y: number; tipo: TipoBicho }[],
  salpicaduras: [] as { x: number; y: number; p: number }[],
});
