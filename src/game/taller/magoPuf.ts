/**
 * «PILLA AL MAGO»: los duelos del Mago Puf. Cada torre (`TorreDelMago`) es un dato: la primera (18-6), la de las pompas (18-9) y
 * la alta (18-13), cada vez con más escondites y más trucos. Se esconde por su torre y cada escondite pide una forma. Según
 * la captura está quieto, se escapa en cuanto Noa toma la forma que toca, baraja los calderos o deja dobles de humo. No se pierde nunca. Reglas puras, sobre el motor de las salas (`taller.ts`).
 */
import { centroDe, empezarSala, nuevoHielo, PASO, pasoSala, SUELO, type EstadoSala, type FormaCaldero, type Mandos, type SalaTaller, type SucesoSala } from "./taller.ts";
import { bandeja, pompas, repisa, sala } from "./tallerSalas.ts";

/** Cómo es un escondite: dice con qué se le pilla y cómo se dibuja. */
export type TipoEscondite = "nido" | "agujero" | "burbuja" | "cueva";
export type Escondite = TipoEscondite | "cima" | "madriguera" | "burbujaAlta";
const FORMA_DE: Readonly<Record<TipoEscondite, FormaCaldero>> = { nido: "abeja", agujero: "raton", burbuja: "dragona", cueva: "pinguina" };
type Sitio = { tipo: TipoEscondite; x: number; y: number };
/** Lo que hace el mago en una captura: las veces que se escapa, si baraja los calderos y cuántos dobles de humo deja. */
type Parte = { huidas: number; baraja: boolean; humos: number };
export type TorreDelMago = {
  sala: SalaTaller;
  escondites: Readonly<Partial<Record<Escondite, Sitio>>>;
  /** Donde puede estar al empezar: los que se ven mejor. */
  primeros: readonly Escondite[];
  /** De qué lado de `x` queda la cueva: con Noa dentro, el hielo no puede volver a su sitio sin aplastarla. */
  cueva: { hasta: number } | { desde: number };
  partes: readonly Parte[];
  practica: readonly Parte[];
};

const QUIETO: Parte = { huidas: 0, baraja: false, humos: 0 }, ESCAPA: Parte = { huidas: 1, baraja: false, humos: 0 };
const SALA_1 = sala({
  id: "torre", ancho: 1200, alto: 675, inicio: 700, puerta: undefined,
  calderos: [{ x: 620, y: SUELO, forma: "raton" }, { x: 820, y: SUELO, forma: "pinguina" }, { x: 120, y: 330, forma: "dragona" }, { x: 1100, y: 330, forma: "abeja" }],
  solidos: [{ x: 0, y: SUELO, width: 1200, height: 400 }, { x: 200, y: 330, width: 200, height: 84 }, { x: 0, y: 330, width: 200, height: 30 }, { x: 1000, y: 330, width: 200, height: 96 }],
  repisas: [[470, 346, 110], [640, 246, 130], [420, 150, 150], [60, 60, 200], [960, 0, 150]].map(([x, y, width]) => ({ x, y, width, height: 20 })),
  hielos: [{ x: 130, placa: 20 }],
});
export const TORRE: TorreDelMago = {
  sala: SALA_1,
  escondites: { nido: { tipo: "nido", x: 1035, y: 0 }, agujero: { tipo: "agujero", x: 1150, y: SUELO }, burbuja: { tipo: "burbuja", x: 760, y: 60 }, cueva: { tipo: "cueva", x: 55, y: SUELO } },
  primeros: ["burbuja", "nido", "agujero"], cueva: { hasta: 420 },
  partes: [QUIETO, QUIETO, ESCAPA, ESCAPA, ...Array<Parte>(3).fill({ huidas: 0, baraja: true, humos: 1 })], practica: [QUIETO, QUIETO],
};

// La torre de las pompas: la primera con una madriguera arriba, a la que solo suben las pompas.
const SALA_POMPAS = sala({
  ...SALA_1, id: "torre-pompas", alto: 900, puerta: undefined,
  solidos: [...SALA_1.solidos, { x: 880, y: -200, width: 320, height: 30 }, { x: 990, y: -330, width: 210, height: 100 }],
  repisas: [...SALA_1.repisas, repisa(760, 130, 150)], pompas: [pompas(780, -206, 130)],
});
export const TORRE_POMPAS: TorreDelMago = {
  ...TORRE, sala: SALA_POMPAS,
  escondites: { ...TORRE.escondites, burbuja: { tipo: "burbuja", x: 720, y: 30 }, madriguera: { tipo: "agujero", x: 1140, y: -200 } },
  partes: [...Array<Parte>(3).fill(ESCAPA), ...Array<Parte>(2).fill({ huidas: 0, baraja: true, humos: 1 }), ...Array<Parte>(2).fill({ huidas: 1, baraja: true, humos: 1 })],
  practica: [QUIETO, ESCAPA],
};

// La torre alta: la primera del revés y con otro piso encima, al que suben las pompas y una bandeja.
const SALA_2 = sala({
  id: "torre-alta", ancho: 1200, alto: 900, inicio: 480, puerta: undefined,
  calderos: [{ x: 580, y: SUELO, forma: "raton" }, { x: 380, y: SUELO, forma: "pinguina" }, { x: 1080, y: 330, forma: "dragona" }, { x: 100, y: 330, forma: "abeja" }],
  solidos: [{ x: 0, y: SUELO, width: 1200, height: 400 }, { x: 800, y: 330, width: 200, height: 84 }, { x: 1000, y: 330, width: 200, height: 30 }, { x: 0, y: 330, width: 200, height: 96 },
    { x: 0, y: -200, width: 320, height: 30 }, { x: 0, y: -330, width: 210, height: 100 }],
  repisas: [repisa(620, 346, 110), repisa(430, 246, 130), repisa(630, 150, 130), repisa(290, 130, 150), repisa(940, 60, 200), repisa(90, 0, 150), bandeja(790, 290, 120, { y: -430, ciclo: 10 }), repisa(975, -230, 150)],
  pompas: [pompas(330, -206, 130)], hielos: [{ x: 1022, placa: 1110 }],
});
export const TORRE_ALTA: TorreDelMago = {
  sala: SALA_2,
  escondites: {
    nido: { tipo: "nido", x: 165, y: 0 }, cima: { tipo: "nido", x: 1050, y: -230 }, agujero: { tipo: "agujero", x: 50, y: SUELO }, madriguera: { tipo: "agujero", x: 60, y: -200 },
    burbuja: { tipo: "burbuja", x: 480, y: 30 }, burbujaAlta: { tipo: "burbuja", x: 600, y: -180 }, cueva: { tipo: "cueva", x: 1145, y: SUELO },
  },
  primeros: ["burbuja", "nido", "cima"], cueva: { desde: 780 },
  partes: [ESCAPA, ESCAPA, ...Array<Parte>(2).fill({ huidas: 1, baraja: false, humos: 1 }), ...Array<Parte>(2).fill({ huidas: 1, baraja: true, humos: 1 }), ...Array<Parte>(2).fill({ huidas: 2, baraja: true, humos: 2 })],
  practica: [QUIETO, ESCAPA],
};

export type SucesoMago = SucesoSala | "pillado" | "huye" | "humo" | "gana";
export type EstadoMago = {
  torre: TorreDelMago;
  noa: EstadoSala;
  practica: boolean;
  pillado: number;
  sitio: Escondite;
  /** Dónde están los dobles de humo. */
  humos: Escondite[];
  /** Veces que se ha escapado desde la última captura. */
  huidas: number;
  /** Veces que Noa ha tocado un doble de humo. */
  enganos: number;
};
export type Azar = () => number;

const partes = ({ torre, practica }: Pick<EstadoMago, "torre" | "practica">) => practica ? torre.practica : torre.partes;
export const sitioDe = (torre: TorreDelMago, escondite: Escondite): Sitio => torre.escondites[escondite]!;
export const formaPara = (torre: TorreDelMago, escondite: Escondite): FormaCaldero => FORMA_DE[sitioDe(torre, escondite).tipo];
export const capturas = (estado: Pick<EstadoMago, "torre" | "practica">) => partes(estado).length;
export const ganado = (estado: EstadoMago) => estado.pillado >= capturas(estado);
/** El reto del marco: pillarlo todas las veces sin tocar un doble de humo. */
export const retoDelMago = (estado: EstadoMago) => ganado(estado) && !estado.practica && estado.enganos === 0;

const elegir = <T>(lista: readonly T[], azar: Azar) => lista[Math.min(lista.length - 1, Math.floor(azar() * lista.length))];
const enLaCueva = ({ cueva }: TorreDelMago, { x, y, width }: EstadoSala) => y > 350 && ("hasta" in cueva ? x < cueva.hasta : x + width > cueva.desde);

function esconder(estado: EstadoMago, azar: Azar, huidas = 0) {
  const { noa, torre } = estado, enCueva = enLaCueva(torre, noa), { baraja, humos } = partes(estado)[estado.pillado];
  let libres = (Object.keys(torre.escondites) as Escondite[]).filter((sitio) => sitio !== estado.sitio && !(sitio === "cueva" && enCueva));
  const coger = () => { const sitio = elegir(libres, azar); libres = libres.filter((otro) => otro !== sitio); return sitio; };
  estado.sitio = coger();
  estado.huidas = huidas;
  estado.humos = Array.from({ length: humos }, coger);
  // Al escaparse no baraja: Noa acaba de mirar dónde está cada caldero.
  if (baraja && !huidas) {
    const formas = noa.calderos.map(({ forma }) => forma);
    for (let i = formas.length - 1; i > 0; i--) { const j = Math.min(i, Math.floor(azar() * (i + 1))); [formas[i], formas[j]] = [formas[j], formas[i]]; }
    noa.calderos = noa.calderos.map((caldero, i) => ({ ...caldero, forma: formas[i] }));
  }
  if (!enCueva) noa.hielos = torre.sala.hielos.map(nuevoHielo);
}

export function empezarMago(practica: boolean, azar: Azar = Math.random, torre: TorreDelMago = TORRE): EstadoMago {
  return { torre, noa: empezarSala(torre.sala), practica, pillado: 0, sitio: elegir(torre.primeros, azar), humos: [], huidas: 0, enganos: 0 };
}

function daCon({ noa, torre }: EstadoMago, sitio: Escondite): boolean {
  if (noa.forma !== formaPara(torre, sitio)) return false;
  const { tipo, x, y } = sitioDe(torre, sitio);
  if (tipo === "burbuja") return noa.llamas.some((llama) => Math.hypot(llama.x - x, llama.y - y) < 55);
  if (tipo === "cueva") return noa.hielos[0].listo;
  return Math.hypot(centroDe(noa) - x, (noa.y + noa.height - y) / 1.6) < (tipo === "agujero" ? 34 : 48);
}

/** Avanza el duelo un paso. Cambia `estado` y devuelve lo que ha pasado. */
export function pasoMago(estado: EstadoMago, mandos: Mandos, azar: Azar = Math.random, dt = PASO): SucesoMago[] {
  if (ganado(estado)) return [];
  const sucesos: SucesoMago[] = pasoSala(estado.torre.sala, estado.noa, mandos, dt);
  if (estado.huidas < partes(estado)[estado.pillado].huidas && sucesos.includes("forma") && estado.noa.forma === formaPara(estado.torre, estado.sitio)) {
    esconder(estado, azar, estado.huidas + 1);
    return [...sucesos, "huye"];
  }
  const tocado = estado.humos.find((humo) => daCon(estado, humo));
  if (tocado) { estado.humos = estado.humos.filter((humo) => humo !== tocado); estado.enganos += 1; sucesos.push("humo"); }
  if (daCon(estado, estado.sitio)) {
    estado.pillado += 1;
    if (ganado(estado)) sucesos.push("gana");
    else { esconder(estado, azar); sucesos.push("pillado"); }
  }
  return sucesos;
}
