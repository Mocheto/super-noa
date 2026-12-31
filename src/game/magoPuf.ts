/**
 * «PILLA AL MAGO»: el duelo del Mago Puf (18-6). Se esconde por su torre y cada escondite pide una forma. Se le pilla
 * siete veces en tres partes: quieto; luego se escapa en cuanto Noa toma la forma que toca; y al final baraja los
 * calderos y deja un doble de humo. No se pierde nunca. Reglas puras, sobre el motor de las salas (`taller.ts`).
 */
import { centroDe, empezarSala, nuevoHielo, PASO, pasoSala, SUELO, type EstadoSala, type FormaCaldero, type Mandos, type SucesoSala } from "./taller.ts";
import { sala } from "./tallerSalas.ts";

export type Escondite = "nido" | "agujero" | "burbuja" | "cueva";
export const ESCONDITES: Readonly<Record<Escondite, { x: number; y: number; forma: FormaCaldero }>> = {
  nido: { x: 1035, y: 0, forma: "abeja" },
  agujero: { x: 1150, y: SUELO, forma: "raton" },
  burbuja: { x: 760, y: 60, forma: "dragona" },
  cueva: { x: 55, y: SUELO, forma: "pinguina" },
};
const TODOS = Object.keys(ESCONDITES) as Escondite[];
const HIELO = { x: 130, placa: 20 };

export const TORRE = sala({
  id: "torre", ancho: 1200, alto: 675, inicio: 700, puerta: undefined,
  calderos: [{ x: 620, y: SUELO, forma: "raton" }, { x: 820, y: SUELO, forma: "pinguina" }, { x: 120, y: 330, forma: "dragona" }, { x: 1100, y: 330, forma: "abeja" }],
  solidos: [{ x: 0, y: SUELO, width: 1200, height: 400 }, { x: 200, y: 330, width: 200, height: 84 }, { x: 0, y: 330, width: 200, height: 30 }, { x: 1000, y: 330, width: 200, height: 96 }],
  repisas: [[470, 346, 110], [640, 246, 130], [420, 150, 150], [60, 60, 200], [960, 0, 150]].map(([x, y, width]) => ({ x, y, width, height: 20 })),
  hielos: [HIELO],
});

/** Cómo juega el mago en cada captura: 1, quieto; 2, se escapa una vez; 3, además baraja y deja un doble de humo. */
const PARTES = [1, 1, 2, 2, 3, 3, 3] as const;
const PARTES_PRACTICA = [1, 1] as const;

export type SucesoMago = SucesoSala | "pillado" | "huye" | "humo" | "gana";
export type EstadoMago = {
  noa: EstadoSala;
  practica: boolean;
  pillado: number;
  sitio: Escondite;
  /** Dónde está el doble de humo, si lo hay. */
  humo: Escondite | null;
  /** Ya se ha escapado en este escondite. */
  huido: boolean;
  /** Veces que Noa ha tocado un doble de humo. */
  enganos: number;
};
export type Azar = () => number;

const partes = (estado: Pick<EstadoMago, "practica">): readonly number[] => estado.practica ? PARTES_PRACTICA : PARTES;
export const capturas = (estado: Pick<EstadoMago, "practica">) => partes(estado).length;
export const ganado = (estado: EstadoMago) => estado.pillado >= capturas(estado);
/** El reto del marco: pillarlo todas las veces sin tocar un doble de humo. */
export const retoDelMago = (estado: EstadoMago) => ganado(estado) && !estado.practica && estado.enganos === 0;

const elegir = <T>(lista: readonly T[], azar: Azar) => lista[Math.min(lista.length - 1, Math.floor(azar() * lista.length))];
/** Noa está dentro de la cueva: el hielo no puede volver a su sitio sin aplastarla. */
const enLaCueva = ({ x, y }: EstadoSala) => x < 420 && y > 350;

function esconder(estado: EstadoMago, azar: Azar, huye = false) {
  const { noa } = estado, enCueva = enLaCueva(noa);
  const libres = TODOS.filter((sitio) => sitio !== estado.sitio && !(sitio === "cueva" && enCueva));
  estado.sitio = elegir(libres, azar);
  estado.huido = huye;
  estado.humo = null;
  if (partes(estado)[estado.pillado] === 3) {
    estado.humo = elegir(libres.filter((sitio) => sitio !== estado.sitio), azar);
    const formas = noa.calderos.map(({ forma }) => forma);
    for (let i = formas.length - 1; i > 0; i--) { const j = Math.min(i, Math.floor(azar() * (i + 1))); [formas[i], formas[j]] = [formas[j], formas[i]]; }
    noa.calderos = noa.calderos.map((caldero, i) => ({ ...caldero, forma: formas[i] }));
  }
  if (!enCueva) noa.hielos = [nuevoHielo(HIELO)];
}

export function empezarMago(practica: boolean, azar: Azar = Math.random): EstadoMago {
  const estado: EstadoMago = { noa: empezarSala(TORRE), practica, pillado: 0, sitio: "cueva", humo: null, huido: false, enganos: 0 };
  // Empieza en la burbuja o arriba: la cueva y el agujero son más difíciles de ver.
  estado.sitio = elegir(["burbuja", "nido", "agujero"] as const, azar);
  return estado;
}

function daCon({ noa }: EstadoMago, sitio: Escondite | null): boolean {
  if (!sitio || noa.forma !== ESCONDITES[sitio].forma) return false;
  const { x, y } = ESCONDITES[sitio];
  if (sitio === "burbuja") return noa.llamas.some((llama) => Math.hypot(llama.x - x, llama.y - y) < 55);
  if (sitio === "cueva") return noa.hielos[0].listo;
  return Math.hypot(centroDe(noa) - x, (noa.y + noa.height - y) / 1.6) < (sitio === "agujero" ? 34 : 48);
}

/** Avanza el duelo un paso. Cambia `estado` y devuelve lo que ha pasado. */
export function pasoMago(estado: EstadoMago, mandos: Mandos, azar: Azar = Math.random, dt = PASO): SucesoMago[] {
  if (ganado(estado)) return [];
  const sucesos: SucesoMago[] = pasoSala(TORRE, estado.noa, mandos, dt);
  if (partes(estado)[estado.pillado] === 2 && !estado.huido && sucesos.includes("forma") && estado.noa.forma === ESCONDITES[estado.sitio].forma) {
    esconder(estado, azar, true);
    return [...sucesos, "huye"];
  }
  if (daCon(estado, estado.humo)) { estado.humo = null; estado.enganos += 1; sucesos.push("humo"); }
  if (daCon(estado, estado.sitio)) {
    estado.pillado += 1;
    if (ganado(estado)) sucesos.push("gana");
    else { esconder(estado, azar); sucesos.push("pillado"); }
  }
  return sucesos;
}
