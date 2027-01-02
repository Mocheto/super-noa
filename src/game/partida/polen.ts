/** La abeja de su isla: lleva polen de un color al capullo de ese color, que se abre y cambia el camino. Reglas puras; `GameCanvas` las dibuja y las hace sonar. */
import type { ColorMezcla, ColorPolen, JardinIsla, Platform } from "../comun/types";
import type { Player } from "./gameState.ts";

/** Lo que baja por segundo planeando en su isla: cargada de polen pesa más que en los demás mundos, y así un lago grande pide puente. */
export const PLANEAR_ISLA = 120;
/** `abiertas`: segundos desde que se abrió cada flor, o -1. `no`: la flor que acaba de decir que ese color no es, y cuánto le queda. */
export type EstadoPolen = { lleva: ColorPolen | ColorMezcla | null; /** Lo que hay en cada cuenco. */ cuencos?: (ColorPolen | null)[]; abiertas: number[]; no: { flor: number; queda: number }; /** Los colores que ahora le hacen falta: no los cambia al pasar corriendo por otra flor, solo si se para en ella. */ guarda?: readonly (ColorPolen | ColorMezcla)[] };
export type SucesoPolen = "polen" | "flor" | "no" | "echa" | "mezcla";

/** De qué dos pólenes sale cada mezcla. */
export const RECETAS: Record<ColorMezcla, readonly [ColorPolen, ColorPolen]> = { verde: ["azul", "amarillo"], naranja: ["rosa", "amarillo"], morado: ["azul", "rosa"] };
export const esMezcla = (color: ColorPolen | ColorMezcla): color is ColorMezcla => color in RECETAS;
export const mezclar = (a: ColorPolen, b: ColorPolen) => (Object.keys(RECETAS) as ColorMezcla[]).find((mezcla) => a !== b && RECETAS[mezcla].includes(a) && RECETAS[mezcla].includes(b)) ?? null;

export const crearPolen = (jardin: JardinIsla): EstadoPolen => ({ lleva: null, cuencos: jardin.cuencos?.map(() => null), abiertas: jardin.flores.map(() => -1), no: { flor: -1, queda: 0 } });

/** Los panales, lo que ponen las flores abiertas y los setos de las cerradas. */
export const solidosDelJardin = (jardin: JardinIsla, estado: EstadoPolen): Platform[] => [
  ...jardin.panales.map((panal): Platform => ({ ...panal, kind: "puzzle-block" })),
  ...jardin.flores.flatMap(({ da, caja }, i): Platform[] => {
    const abierta = estado.abiertas[i] >= 0;
    if (da === "seto") return abierta ? [] : [{ ...caja, kind: "puzzle-block" }];
    return abierta ? [{ ...caja, kind: da === "muelle" ? "dew" : "garden-ledge" }] : [];
  }),
];

export function avanzarPolen(jardin: JardinIsla, estado: EstadoPolen, player: Player, delta: number): SucesoPolen[] {
  const sucesos: SucesoPolen[] = [], centro = player.x + player.width / 2, pies = player.y + player.height;
  const cerca = (x: number, y: number, ancho: number, alto: number) => Math.abs(centro - x) < ancho && pies > y - alto && pies < y + 12;
  estado.abiertas = estado.abiertas.map((desde) => desde < 0 ? desde : desde + delta);
  estado.no.queda = Math.max(0, estado.no.queda - delta);
  // Una mezcla no se pierde al pasar corriendo junto a otro polen.
  const cambia = !estado.lleva || !esMezcla(estado.lleva) && !estado.guarda?.includes(estado.lleva) || Math.abs(player.vx) < 60;
  const polen = cambia && jardin.polenes.find(({ x, y, color }) => color !== estado.lleva && cerca(x, y, 42, 90));
  if (polen) { estado.lleva = polen.color; sucesos.push("polen"); }
  jardin.cuencos?.forEach((cuenco, n) => {
    if (!cerca(cuenco.x, cuenco.y, 48, 90)) return;
    const { lleva } = estado, dentro = estado.cuencos![n];
    if (!lleva || esMezcla(lleva) || lleva === dentro) return;
    // El segundo polen hace la mezcla: se la lleva ella y el cuenco se queda vacío.
    const mezcla = dentro && mezclar(dentro, lleva);
    estado.cuencos![n] = mezcla ? null : lleva; estado.lleva = mezcla;
    sucesos.push(mezcla ? "mezcla" : "echa");
  });
  const i = estado.lleva ? jardin.flores.findIndex(({ x, y }, n) => estado.abiertas[n] < 0 && cerca(x, y, 54, 130)) : -1;
  if (i < 0) return sucesos;
  if (jardin.flores[i].color === estado.lleva) { estado.lleva = null; estado.abiertas[i] = 0; sucesos.push("flor"); }
  else {
    if (estado.no.flor !== i || estado.no.queda <= 0) sucesos.push("no");
    estado.no = { flor: i, queda: .8 };
  }
  return sucesos;
}
