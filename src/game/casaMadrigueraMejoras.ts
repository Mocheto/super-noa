/**
 * Las mejoras de la madriguera (`docs/casa/madriguera.md`, «Mejoras»): cavar las dos cuevas nuevas, más comida con
 * favoritas, escenas entre Canela y Algodón, decorar las cuevas y tesoros enterrados en la pradera. Solo lógica, con
 * reloj y azar de fuera. Funciona por encima de `casaConejos.ts`: tras cada paso de la madriguera, el «director» manda
 * a los conejos lo que toca (una escena, cavar, la fiesta, olisquear un tesoro) y vuelve a soltarlos.
 */
import {
  copiar, CUEVAS_NUEVAS, entre, irACueva, NODOS_TUNEL, parar, ponerCavados, PRADERA, puestoEnCueva,
  type Azar, type Conejo, type ConejoId, type CuevaId, type CuevaNueva, type Madriguera, type Punto, type SonidoConejos,
} from "./casaConejos.ts";
import {
  TESOROS_ID, type DecoracionCuevas, type MadriguerasProgress, type ParteCueva, type TesoroId,
} from "./casaProgreso.ts";

export { PARTES_CUEVA, TESOROS_ID } from "./casaProgreso.ts";
export type { DecoracionCuevas, MadriguerasProgress, ParteCueva, TesoroId } from "./casaProgreso.ts";

const elegir = <T>(lista: readonly T[], azar: Azar): T => lista[Math.min(lista.length - 1, Math.floor(azar() * lista.length))];

// --- Comida y favoritas ----------------------------------------------------------------------------------------------

export const COMIDAS_CONEJO = ["zanahoria", "lechuga", "diente", "trebol"] as const;
export type ComidaConejo = (typeof COMIDAS_CONEJO)[number];
export const FAVORITA_CONEJO: Readonly<Record<ConejoId, ComidaConejo>> = { canela: "diente", algodon: "lechuga" };

/** Dar de comer: con su favorita, queda descubierta. Siempre le gusta; no se gasta nada. */
export function comerConejo(progreso: MadriguerasProgress | undefined, id: ConejoId, comida: ComidaConejo): { progreso: MadriguerasProgress | undefined; favorita: boolean; nueva: boolean } {
  const favorita = FAVORITA_CONEJO[id] === comida;
  const nueva = favorita && !progreso?.favoritas?.includes(id);
  return { progreso: nueva ? { ...progreso, favoritas: [...(progreso?.favoritas ?? []), id] } : progreso, favorita, nueva };
}

/** Tripa llena: cinco comidas seguidas en dos minutos y se tumba panza arriba unos 8 s. */
export const TRIPA_COMIDAS = 5;
export const TRIPA_VENTANA_MS = 120_000;
export const TRIPA_MS = 8000;
export function anotarComida(historial: readonly number[], ahora: number): { historial: number[]; llena: boolean } {
  const recientes = [...historial.filter((t) => ahora - t < TRIPA_VENTANA_MS), ahora];
  return recientes.length >= TRIPA_COMIDAS ? { historial: [], llena: true } : { historial: recientes, llena: false };
}

/** Con la favorita descubierta, cada tanto enseña un bocadillo con ella (sin obligación). */
export const BOCADILLO_MS = [40_000, 90_000] as const;
export const BOCADILLO_VISTO_MS = 4000;
export const esperaBocadillo = (azar: Azar) => entre(azar, BOCADILLO_MS);

// --- Cavar -----------------------------------------------------------------------------------------------------------

export const CAVAR_MS = 5000;
export const CAVAR_LLEGAN_MS = 6000;
/** Cada cueva nueva: la nodo de los túneles donde está y cómo se llama. */
export const CUEVA_NUEVA: Readonly<Record<CuevaNueva, { nodo: CuevaNueva; nombre: "bodega" | "juguetes" }>> = {
  libre2: { nodo: "libre2", nombre: "bodega" },
  libre1: { nodo: "libre1", nombre: "juguetes" },
};
/** Dibujo de la cueva cavada: se mueve un poco la bodega para que no se salga del corte. */
export const CENTRO_CUEVA_NUEVA: Readonly<Record<CuevaNueva, Punto>> = { libre2: { x: NODOS_TUNEL.libre2.x + 12, y: NODOS_TUNEL.libre2.y }, libre1: { x: NODOS_TUNEL.libre1.x, y: NODOS_TUNEL.libre1.y } };

export const cavadosDe = (progreso: MadriguerasProgress | undefined): CuevaNueva[] => CUEVAS_NUEVAS.filter((c) => progreso?.cavados?.includes(c));

// --- Decorar las cuevas ----------------------------------------------------------------------------------------------

export const VERSIONES_CUEVA = [0, 1, 2, 3, 4] as const;
/** Cada parte: en qué cueva está, dónde se dibuja (centro de los pies) y a qué ancho. */
export const SITIO_PARTE: Readonly<Record<ParteCueva, { cueva: CuevaId; x: number; y: number; ancho: number }>> = {
  cama: { cueva: "dormitorio", x: NODOS_TUNEL.dormitorio.x + 2, y: NODOS_TUNEL.dormitorio.y + 68, ancho: 124 },
  estante: { cueva: "despensa", x: 118, y: 808, ancho: 104 },
  juguete: { cueva: "juegos", x: NODOS_TUNEL.juegos.x + 66, y: NODOS_TUNEL.juegos.y + 66, ancho: 80 },
};
export const decoracionDe = (progreso: MadriguerasProgress | undefined): DecoracionCuevas => progreso?.decoracion ?? { cama: 0, estante: 0, juguete: 0 };
export const cambiarDecoracion = (progreso: MadriguerasProgress | undefined, parte: ParteCueva, version: DecoracionCuevas[ParteCueva]): MadriguerasProgress =>
  ({ ...progreso, decoracion: { ...decoracionDe(progreso), [parte]: version } });

// --- Tesoros enterrados ----------------------------------------------------------------------------------------------

export const SITIOS_TESORO: readonly Punto[] = [
  { x: -430, y: 516 }, { x: -392, y: 523 }, { x: -352, y: 515 }, { x: -150, y: 516 }, { x: -108, y: 523 }, { x: -62, y: 515 },
];
export const TOQUES_TESORO = 3;
export const REPOSICION_TESORO_MS = 600_000;
export const FIESTA_TESOROS_MS = 5000;
/** Los adornos que quedan en la pradera, uno por tesoro, a los lados del montículo (pies). */
export const ADORNO_TESORO: Readonly<Record<TesoroId, Punto>> = {
  semilla: { x: -392, y: 531 }, flor: { x: -128, y: 530 }, piedra: { x: -352, y: 534 }, pluma: { x: -92, y: 533 }, moneda: { x: -420, y: 532 },
};
export type Enterrado = { id: number; sitio: number; tipo: TesoroId; toques: number };
export type Tesoros = { enterrados: Enterrado[]; /** Cuándo (reloj real) vuelve a haber otro. */ repuestos: number[]; siguiente: number };

function enterrar(t: Tesoros, azar: Azar): Tesoros {
  const libres = SITIOS_TESORO.map((_, i) => i).filter((i) => !t.enterrados.some((e) => e.sitio === i));
  if (!libres.length) return t;
  return { ...t, siguiente: t.siguiente + 1, enterrados: [...t.enterrados, { id: t.siguiente, sitio: elegir(libres, azar), tipo: elegir(TESOROS_ID, azar), toques: 0 }] };
}
/** Siempre hay dos enterrados al entrar. */
export const tesorosIniciales = (azar: Azar): Tesoros => enterrar(enterrar({ enterrados: [], repuestos: [], siguiente: 1 }, azar), azar);
/** Los que tocaba reponer ya (a los 10 minutos de encontrar uno). */
export function reponerTesoros(t: Tesoros, reloj: number, azar: Azar): Tesoros {
  const ya = t.repuestos.filter((cuando) => cuando <= reloj).length;
  if (!ya) return t;
  let nuevo: Tesoros = { ...t, repuestos: t.repuestos.filter((cuando) => cuando > reloj) };
  for (let i = 0; i < ya && nuevo.enterrados.length < 2; i++) nuevo = enterrar(nuevo, azar);
  return nuevo;
}
/** Un toque en la tierra: al tercero sale el tesoro. */
export function cavarTesoro(t: Tesoros, id: number, reloj: number): { tesoros: Tesoros; hallado: TesoroId | null } {
  const e = t.enterrados.find((o) => o.id === id);
  if (!e) return { tesoros: t, hallado: null };
  if (e.toques + 1 < TOQUES_TESORO) return { tesoros: { ...t, enterrados: t.enterrados.map((o) => o === e ? { ...o, toques: o.toques + 1 } : o) }, hallado: null };
  return { tesoros: { ...t, enterrados: t.enterrados.filter((o) => o !== e), repuestos: [...t.repuestos, reloj + REPOSICION_TESORO_MS] }, hallado: e.tipo };
}
/** Apunta el tesoro en la colección; con los cinco, `completa`. */
export function apuntarTesoro(progreso: MadriguerasProgress | undefined, tesoro: TesoroId): { progreso: MadriguerasProgress; nuevo: boolean; completa: boolean } {
  const tenidos = progreso?.tesoros ?? [];
  const nuevo = !tenidos.includes(tesoro);
  const tesoros = nuevo ? TESOROS_ID.filter((id) => id === tesoro || tenidos.includes(id)) : tenidos;
  return { progreso: nuevo ? { ...progreso, tesoros } : (progreso ?? {}), nuevo, completa: nuevo && tesoros.length === TESOROS_ID.length };
}

// --- Escenas entre los dos conejos -----------------------------------------------------------------------------------

export type TipoEscena = "perseguir" | "saltos" | "lavar" | "acurrucar" | "tamborilear" | "oler" | "balancin";
export const DURA_ESCENA: Readonly<Record<TipoEscena, number>> = { perseguir: 5000, saltos: 4000, lavar: 5000, acurrucar: 6000, tamborilear: 5000, oler: 4500, balancin: 5000 };
export const PRIMERA_ESCENA_MS = 8000;
export const esperaDeEscena = (azar: Azar) => entre(azar, [20_000, 40_000]);
/** Cuánto esperan, como mucho, a que lleguen los dos antes de empezar. */
const LLEGAN_MS = 5000;

/** Qué escenas caben donde Noa mira; las de las cuevas nuevas, solo si están cavadas. */
export function escenasPosibles(vista: "arriba" | "abajo", cavados: readonly CuevaNueva[], reducido: boolean): TipoEscena[] {
  if (vista === "arriba") return reducido ? ["lavar", "acurrucar", "tamborilear"] : ["perseguir", "saltos", "lavar", "acurrucar", "tamborilear"];
  const lista: TipoEscena[] = reducido ? ["lavar", "acurrucar"] : ["saltos", "lavar", "acurrucar"];
  if (cavados.includes("libre2")) lista.push("oler");
  if (cavados.includes("libre1")) lista.push("tamborilear", ...(reducido ? [] : ["balancin" as const]));
  return lista;
}
/** Dónde ocurre: arriba, un lado de la pradera; abajo, la cueva que le toca. */
export function lugarDeEscena(tipo: TipoEscena, vista: "arriba" | "abajo", cavados: readonly CuevaNueva[], azar: Azar): { cueva: CuevaId | null; centro: Punto } {
  if (vista === "arriba") return { cueva: null, centro: { x: (azar() < 0.5 ? (PRADERA.izquierda[0] + PRADERA.izquierda[1]) : (PRADERA.derecha[0] + PRADERA.derecha[1])) / 2, y: 515 } };
  const cueva: CuevaId = tipo === "oler" ? "libre2" : tipo === "balancin" ? "libre1" : tipo === "tamborilear" && cavados.includes("libre1") ? "libre1" : tipo === "saltos" ? "juegos" : "dormitorio";
  return { cueva, centro: puestoEnCueva(cueva, "algodon") };
}

export type Escena = {
  tipo: TipoEscena; fase: "van" | "hacen"; desde: number; cueva: CuevaId | null; centro: Punto;
  /** Cuántos sonidos de la escena han sonado ya. */
  sonados: number;
};

// --- El director -----------------------------------------------------------------------------------------------------

export type Cavando = { sitio: CuevaNueva; fase: "van" | "cavan"; desde: number; sonados: number };
export type Olfato = { id: ConejoId; sitio: number; hasta: number };
export type Director = {
  escena: Escena | null; cavando: Cavando | null; olfato: Olfato | null;
  proxEscena: number; proxOlfato: number; fiestaHasta: number;
  panza: Record<ConejoId, number>;
  historial: Record<ConejoId, number[]>;
  bocadillo: Record<ConejoId, { prox: number; hasta: number }>;
};
export type EventoDirector = { tipo: "cavada"; sitio: CuevaNueva } | { tipo: "escena"; escena: TipoEscena };
export type ContextoDirector = {
  noche: boolean; reducido: boolean;
  /** Noa arrastra algo o hay un gesto (comer, acariciar) en marcha. */
  ocupado: boolean;
  tesorosEnterrados: readonly Enterrado[];
  favoritas: readonly ConejoId[];
};

export function directorNuevo(ahora: number, azar: Azar): Director {
  return {
    escena: null, cavando: null, olfato: null, proxEscena: ahora + PRIMERA_ESCENA_MS, proxOlfato: ahora + entre(azar, [30_000, 60_000]), fiestaHasta: 0,
    panza: { canela: 0, algodon: 0 }, historial: { canela: [], algodon: [] },
    bocadillo: { canela: { prox: ahora + esperaBocadillo(azar), hasta: 0 }, algodon: { prox: ahora + esperaBocadillo(azar), hasta: 0 } },
  };
}

export const bocadilloDe = (d: Director, id: ConejoId, ahora: number) => ahora < d.bocadillo[id].hasta;
export const hayCosaEnMarcha = (d: Director, ahora: number) => Boolean(d.escena || d.cavando || d.olfato || ahora < d.fiestaHasta);

/** Noa pide algo: lo que estaba pasando sin que ella lo pidiera se corta. */
export const cortarEscena = (d: Director): Director => d.escena || d.olfato ? { ...d, escena: null, olfato: null } : d;

/** Empezar a cavar un sitio sin excavar; `null` si no se puede (de noche, buscando, ya cavado o no se mira abajo). */
export function empezarACavar(d: Director, m: Madriguera, sitio: CuevaNueva, ahora: number): { director: Director; madriguera: Madriguera } | null {
  if (m.noche || m.busqueda || m.vista !== "abajo" || d.cavando || m.cavados.includes(sitio)) return null;
  const nuevo = copiar(m);
  for (const c of nuevo.conejos) { if (c.nivel === "arriba") continue; irACueva(c, sitio); }
  for (const c of nuevo.conejos) if (c.nivel === "arriba") { Object.assign(c, NODOS_TUNEL.boca, { nivel: "abajo", nodo: "boca" }); irACueva(c, sitio); }
  return { director: { ...cortarEscena(d), cavando: { sitio, fase: "van", desde: ahora, sonados: 0 } }, madriguera: nuevo };
}

/** Un conejo se pone a comer o a lo que sea: se anota para la tripa llena. */
export function darDeComerAlDirector(d: Director, id: ConejoId, ahora: number): { director: Director; llena: boolean } {
  const { historial, llena } = anotarComida(d.historial[id], ahora);
  return {
    director: { ...cortarEscena(d), historial: { ...d.historial, [id]: historial }, panza: llena ? { ...d.panza, [id]: ahora + TRIPA_MS } : d.panza },
    llena,
  };
}

/** Las posturas de cada escena en el momento `t` (ms desde que empezó). */
function posturas(tipo: TipoEscena, t: number, centro: Punto, c1: Conejo, c2: Conejo, sonidos: SonidoConejos[], escena: Escena) {
  const p = t / DURA_ESCENA[tipo];
  const suena = (cuantos: number, sonido: SonidoConejos) => { while (escena.sonados < cuantos) { escena.sonados++; sonidos.push(sonido); } };
  if (tipo === "perseguir") {
    const a = (t / 1000) * 2.2;
    const r = 70;
    c1.x = centro.x + Math.cos(a) * r; c2.x = centro.x + Math.cos(a - 0.9) * r;
    c1.y = c2.y = centro.y;
    c1.mira = Math.sin(a) > 0 ? -1 : 1; c2.mira = Math.sin(a - 0.9) > 0 ? -1 : 1;
    c1.hace = c2.hace = "juega";
    suena(Math.floor(t / 1200) + 1, "juega");
  } else if (tipo === "saltos") {
    c1.hace = "juega"; c2.hace = "juega";
    suena(Math.floor(t / 1000) + 1, "juega");
  } else if (tipo === "lavar") {
    c1.x = centro.x - 24; c2.x = centro.x + 24;
    c1.mira = 1; c2.mira = -1;
    c1.hace = "lava"; c2.hace = "quieto";
  } else if (tipo === "acurrucar") {
    c1.x = centro.x - 18; c2.x = centro.x + 18;
    c1.mira = 1; c2.mira = -1;
    c1.hace = c2.hace = p < 0.4 ? "acurruca" : "duerme";
  } else if (tipo === "tamborilear") {
    c1.mira = 1; c2.mira = -1;
    const golpe = (desde: number) => t >= desde && Math.floor((t - desde) / 280) % 2 === 0 && t < desde + 1700;
    c1.hace = golpe(0) ? "tambor" : "quieto";
    c2.hace = golpe(2000) ? "tambor" : "quieto";
    suena(t < 1700 ? Math.floor(t / 560) + 1 : t < 2000 ? 4 : Math.min(8, 4 + Math.floor((t - 2000) / 560) + 1), "tum");
  } else if (tipo === "oler") {
    c1.mira = 1; c2.mira = -1;
    c1.hace = c2.hace = p < 0.55 ? "yergue" : p < 0.8 ? "juega" : "quieto";
    if (p >= 0.55) suena(1, "achis");
  } else {
    // El balancín: uno sube cuando baja el otro.
    c1.mira = 1; c2.mira = -1;
    const arriba1 = Math.floor(t / 450) % 2 === 0;
    c1.hace = arriba1 ? "juega" : "quieto"; c2.hace = arriba1 ? "quieto" : "juega";
    suena(Math.floor(t / 450) + 1, "juega");
  }
}

/**
 * Un paso del director sobre la madriguera que acaba de avanzar: lo que está pasando (escena, cavar, fiesta, olisquear)
 * manda a los conejos, y si no pasa nada, puede empezar una escena. `ahora`, en ms del reloj de animación.
 */
export function pasoDirector(d: Director, anterior: Madriguera, ahora: number, ctx: ContextoDirector, azar: Azar): { director: Director; madriguera: Madriguera; sonidos: SonidoConejos[]; eventos: EventoDirector[] } {
  const sonidos: SonidoConejos[] = [];
  const eventos: EventoDirector[] = [];
  let m = anterior;
  const cambia = () => { if (m === anterior) m = copiar(anterior); };
  const dir: Director = { ...d, panza: { ...d.panza }, historial: d.historial };

  // De noche duermen: nada de esto.
  if (anterior.noche) {
    if (dir.escena || dir.cavando || dir.olfato) { dir.escena = null; dir.cavando = null; dir.olfato = null; }
    return { director: dir, madriguera: m, sonidos, eventos };
  }

  // Tripa llena: panza arriba unos segundos (también si ya hay otra cosa en marcha; no se mueve).
  for (const id of ["canela", "algodon"] as const) {
    if (ahora < dir.panza[id]) {
      cambia();
      const c = m.conejos.find((o) => o.id === id)!;
      if (c.nivel === m.vista) { parar(c, "panza", ahora + 600); }
    }
  }

  // Cavar.
  if (dir.cavando) {
    const cav = { ...dir.cavando };
    cambia();
    const [c1, c2] = m.conejos;
    if (m.vista !== "abajo") {
      // Si Noa sube, la cueva se termina de abrir sola.
      m = ponerCavados(m, [...m.cavados, cav.sitio]);
      eventos.push({ tipo: "cavada", sitio: cav.sitio });
      sonidos.push("plop");
      dir.cavando = null;
      for (const c of m.conejos) parar(c, "quieto", ahora + 800);
    } else if (cav.fase === "van") {
      for (const c of m.conejos) c.hasta = ahora + 1000;
      const llegaron = m.conejos.every((c) => c.hace !== "anda" && c.nodo === cav.sitio);
      if (llegaron || ahora - cav.desde > CAVAR_LLEGAN_MS) {
        for (const c of m.conejos) Object.assign(c, puestoEnCueva(cav.sitio, c.id), { nodo: cav.sitio, ruta: [], cambia: false });
        dir.cavando = { ...cav, fase: "cavan", desde: ahora, sonados: 0 };
      } else dir.cavando = cav;
    } else {
      const t = ahora - cav.desde;
      for (const c of [c1, c2]) { c.hace = Math.floor(t / 260) % 2 ? "yergue" : "mordisquea"; c.hasta = ahora + 600; c.mira = c.id === "canela" ? 1 : -1; c.gesto = null; }
      while (cav.sonados < Math.floor(t / 520) + 1) { cav.sonados++; sonidos.push("cava"); }
      if (t >= CAVAR_MS) {
        m = ponerCavados(m, [...m.cavados, cav.sitio]);
        eventos.push({ tipo: "cavada", sitio: cav.sitio });
        sonidos.push("plop");
        dir.cavando = null;
        dir.fiestaHasta = Math.max(dir.fiestaHasta, ahora + 1500);
      } else dir.cavando = cav;
    }
    return { director: dir, madriguera: m, sonidos, eventos };
  }

  // La fiesta (al encontrar un tesoro o los cinco): los dos saltan de alegría.
  if (ahora < dir.fiestaHasta) {
    cambia();
    for (const c of m.conejos) if (c.nivel === m.vista) { c.hace = "juega"; c.hasta = ahora + 500; c.ruta = []; }
    return { director: dir, madriguera: m, sonidos, eventos };
  }

  // Olisquear un tesoro (arriba): uno va, escarba un momento y vuelve a lo suyo.
  if (dir.olfato) {
    const o = dir.olfato;
    const c = anterior.conejos.find((x) => x.id === o.id)!;
    if (ctx.ocupado || m.busqueda || m.vista !== "arriba" || !ctx.tesorosEnterrados.length) { dir.olfato = null; }
    else if (c.hace !== "anda" && ahora < o.hasta) { cambia(); const cc = m.conejos.find((x) => x.id === o.id)!; parar(cc, "mordisquea", o.hasta); }
    else if (ahora >= o.hasta) { dir.olfato = null; }
    return { director: dir, madriguera: m, sonidos, eventos };
  }

  // Una escena en marcha.
  if (dir.escena) {
    const e = { ...dir.escena };
    if (ctx.ocupado || m.busqueda || m.conejos.some((c) => c.gesto)) { dir.escena = null; return { director: dir, madriguera: m, sonidos, eventos }; }
    cambia();
    const [c1, c2] = m.conejos;
    if (e.fase === "van") {
      for (const c of m.conejos) c.hasta = ahora + 800;
      const llegaron = m.conejos.every((c) => c.hace !== "anda");
      if (llegaron || ahora - e.desde > LLEGAN_MS) { dir.escena = { ...e, fase: "hacen", desde: ahora, sonados: 0 }; }
      else dir.escena = e;
    } else {
      const t = ahora - e.desde;
      if (t >= DURA_ESCENA[e.tipo]) {
        for (const c of m.conejos) parar(c, "quieto", ahora + 1200);
        dir.escena = null;
        dir.proxEscena = ahora + esperaDeEscena(azar);
      } else {
        for (const c of m.conejos) { c.hasta = ahora + 600; c.ruta = []; c.cambia = false; }
        // Canela empieza y Algodón se une un poco después.
        posturas(e.tipo, t, e.centro, c1, c2, sonidos, e);
        if (t < 700 && c2.hace !== "quieto") c2.hace = "quieto";
        dir.escena = { ...e };
      }
    }
    return { director: dir, madriguera: m, sonidos, eventos };
  }

  // ¿Toca algo por sí solo?
  const libre = !ctx.ocupado && !m.busqueda && !m.conejos.some((c) => c.gesto);
  if (libre && ahora >= dir.proxEscena) {
    const posibles = escenasPosibles(m.vista, m.cavados, ctx.reducido);
    const aqui = m.conejos.every((c) => c.nivel === m.vista);
    if (!posibles.length || !aqui) { dir.proxEscena = ahora + 4000; }
    else {
      const tipo = elegir(posibles, azar);
      const { cueva, centro } = lugarDeEscena(tipo, m.vista, m.cavados, azar);
      cambia();
      const [c1, c2] = m.conejos;
      if (cueva) { irACueva(c1, cueva); irACueva(c2, cueva); }
      else {
        for (const [c, dx] of [[c1, -30], [c2, 30]] as const) { parar(c, "anda", 0); c.ruta = [{ x: centro.x + dx, y: centro.y }]; }
      }
      dir.escena = { tipo, fase: "van", desde: ahora, cueva, centro: cueva ? puestoEnCueva(cueva, "algodon") : centro, sonados: 0 };
      if (cueva) dir.escena.centro = { x: (puestoEnCueva(cueva, "canela").x + puestoEnCueva(cueva, "algodon").x) / 2, y: puestoEnCueva(cueva, "canela").y };
      eventos.push({ tipo: "escena", escena: tipo });
    }
  } else if (libre && m.vista === "arriba" && ctx.tesorosEnterrados.length && ahora >= dir.proxOlfato) {
    // Uno va a olisquear y escarbar donde hay algo enterrado.
    const sitio = elegir(ctx.tesorosEnterrados, azar).sitio;
    const arribaConejos = m.conejos.filter((c) => c.nivel === "arriba");
    dir.proxOlfato = ahora + entre(azar, [30_000, 60_000]);
    if (arribaConejos.length) {
      cambia();
      const id = elegir(arribaConejos, azar).id;
      const c = m.conejos.find((x) => x.id === id)!;
      const objetivo = SITIOS_TESORO[sitio];
      parar(c, "anda", 0);
      c.ruta = [{ x: objetivo.x + (c.x < objetivo.x ? -34 : 34), y: Math.min(525, objetivo.y + 6) }];
      dir.olfato = { id, sitio, hasta: ahora + 4500 };
    }
  }

  // Los bocadillos con la favorita descubierta (arriba y de día, sin obligación).
  if (m.vista === "arriba" && libre) {
    for (const id of ctx.favoritas) {
      const b = dir.bocadillo[id];
      if (ahora >= b.prox && ahora >= b.hasta) dir.bocadillo = { ...dir.bocadillo, [id]: { prox: ahora + BOCADILLO_VISTO_MS + esperaBocadillo(azar), hasta: ahora + BOCADILLO_VISTO_MS } };
    }
  }
  return { director: dir, madriguera: m, sonidos, eventos };
}

/** Empieza la fiesta de tesoros (encontrar uno o los cinco). */
export const empezarFiesta = (d: Director, ahora: number, ms: number): Director => ({ ...cortarEscena(d), fiestaHasta: Math.max(d.fiestaHasta, ahora + ms) });

