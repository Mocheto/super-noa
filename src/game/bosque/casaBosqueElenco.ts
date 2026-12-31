/** Dónde está y qué hace cada animal del bosque en este instante, para pintarlo, tocarlo y hacerle fotos. Sin React. */
import { ANIMALES, animalesDe, ESCENA_BOSQUE, esMejorAmigoBosque, guaridaDe, nuevoAndarin, SALTO_ARO_MS, type BosqueProgress, type IdAnimalBosque, type Vista } from "./casaBosque.ts";
import type { AnimalDibujo, PoseBosque } from "./casaBosqueArte.ts";
import { RAMA_BAJA, trayectoriaUlu, TRUCO_MS, trucoDe, VUELO_MS, type Escondite } from "./casaBosqueMejoras.ts";
import type { EnElPrado } from "./casaPrado.ts";
import type { Andarines } from "./bosqueEscenario.ts";
import type { PelotaBosque, Hojas, Palo } from "./useCachorrosBosque.ts";
import type { Aro } from "./useCiervosBosque.ts";
import type { Reacciones } from "./useCuidadosBosque.ts";
import { VOLTERETA_MS, type EscenaEnMarcha, type TrucoEnMarcha, type VisitaEnMarcha } from "./useMejorasBosque.ts";
import type { Tronco } from "./useOsosBosque.ts";

export type EstadoElenco = {
  ahora: number; bosque: BosqueProgress; vista: Vista; aqui: readonly IdAnimalBosque[]; andarines: Andarines; reacciones: Reacciones;
  noche: boolean; coro: boolean; dormidos: boolean; malTiempo: boolean; reduceMotion: boolean;
  /** Los juegos en marcha. */
  palo: Palo | null; hojas: Hojas | null; pelota: PelotaBosque | null; aro: Aro | null; prado: EnElPrado | null; coronas: readonly IdAnimalBosque[]; tronco: Tronco; abrazo: boolean;
  /** Las mejoras. */
  escena: EscenaEnMarcha | null; vecino: VisitaEnMarcha | null; trucos: Partial<Record<IdAnimalBosque, TrucoEnMarcha>>; escondite: Escondite | null; enFiesta: boolean;
  /** Se le alumbra con la linterna. */
  alumbrado: (x: number, y: number) => boolean;
  /** Ulu: si vive aquí, si está despierto, desde cuándo vuela, si ha bajado a la rama y hacia dónde mira. */
  ulu: { hay: boolean; despierto: boolean; vuelaDesde: number | null; enRama: boolean; giro: number; aguila: { x: number } | null };
};

/** Posición visible de los lobitos y zorritos cuando duermen o cantan al coro. */
const camaDe = (id: IdAnimalBosque) => ESCENA_BOSQUE.camas[id as keyof typeof ESCENA_BOSQUE.camas];
const POSE_CON_PELOTA = { sola: "sentado", mira: "sentado", corre: "andar", agazapa: "sentado", salta: "jugar", sujeta: "feliz", empuja: "jugar" } as const;
const NIDO_DE_ULU = { x: ESCENA_BOSQUE.nido.x, y: ESCENA_BOSQUE.nido.y + 20 };

/** Lo que se ve ahora de su última respuesta. */
export function reaccionDe(reacciones: Reacciones, id: IdAnimalBosque, ahora: number) {
  const suya = reacciones[id];
  return suya && suya.hasta > ahora ? suya : undefined;
}

function poseDe(e: EstadoElenco, id: IdAnimalBosque): PoseBosque {
  const { ahora } = e, { especie } = ANIMALES[id];
  const reaccion = reaccionDe(e.reacciones, id, ahora);
  if (reaccion) return reaccion.pose;
  if (e.pelota?.id === id) return POSE_CON_PELOTA[e.pelota.juego.fase];
  // En la fiesta, cada uno salta o canta a su aire.
  if (e.enFiesta && !e.noche) return Math.sin(ahora / 260 + id.length * 2) > 0 ? "jugar" : especie === "lobo" ? "aullar" : "feliz";
  if (e.coro) return especie === "lobo" ? "aullar" : "feliz";
  if (e.dormidos) return "dormir";
  const llevado = e.prado?.pasos[id] ?? e.escena?.pasos[id] ?? e.vecino?.pasos[id];
  if (llevado) return llevado.pose;
  if (e.hojas?.id === id && e.hojas.fase === "salta") return "jugar";
  if (e.aro?.id === id) return e.aro.fase === "salta" ? "jugar" : "andar";
  if (e.tronco.id === id && e.tronco.fase !== "quieto") return "andar";
  if (e.abrazo && id === "turron") return "andar";
  return e.andarines[id]?.destino ? "andar" : "sentado";
}

/** Lo que el truco en marcha hace con quien lo hace. */
function conTruco({ ahora, bosque, reduceMotion, trucos }: EstadoElenco, id: IdAnimalBosque): Partial<AnimalDibujo> {
  const truco = trucos[id];
  if (!truco || truco.hasta <= ahora) return {};
  const lleva = ahora - truco.desde;
  const estrellas = tienePanuelo(bosque, id);
  if (trucoDe(id) === "pata") return { pose: "pata", estrellas };
  if (trucoDe(id) === "salto") return { pose: "aullar", salto: reduceMotion ? undefined : lleva / TRUCO_MS, petalos: true, estrellas };
  if (trucoDe(id) === "baile") return { pose: "aullar", baile: reduceMotion ? undefined : lleva / TRUCO_MS, estrellas };
  if (trucoDe(id) === "loca") return { giro: Math.sin((lleva / TRUCO_MS) * Math.PI * 6), despierto: true, estrellas };
  return lleva < VOLTERETA_MS ? { pose: "jugar", voltereta: reduceMotion ? undefined : lleva / VOLTERETA_MS, estrellas } : { pose: "feliz", estrellas };
}

function tienePanuelo(bosque: BosqueProgress, id: IdAnimalBosque) {
  const animal = animalesDe(bosque)[id];
  return Boolean(animal && esMejorAmigoBosque(animal));
}

function enElClaro(e: EstadoElenco, id: IdAnimalBosque, indice: number): AnimalDibujo {
  const { ahora, aro, hojas, noche, palo, reduceMotion, tronco } = e;
  const andarin = e.andarines[id] ?? nuevoAndarin(id, indice, 0);
  const enElPrado = noche ? undefined : e.prado?.pasos[id];
  const { x, y: suelo } = noche ? camaDe(id) : enElPrado ?? andarin;
  // Encima del tronco, haciendo equilibrio.
  const encima = !noche && tronco.id === id && tronco.fase === "rueda";
  const y = encima ? ESCENA_BOSQUE.tronco.y - 66 + (reduceMotion ? 0 : Math.abs(Math.sin(ahora / 160)) * -5) : suelo;
  // Un dormido alumbrado abre un ojo y se menea.
  const ojo = e.dormidos && e.alumbrado(x, y);
  const reaccion = reaccionDe(e.reacciones, id, ahora);
  return {
    id, x: x + (ojo ? Math.sin(ahora / 70) * 2 : 0), y, pose: poseDe(e, id), mira: noche ? (id === "carbon" || id === "mandarina" ? -1 : 1) : (enElPrado ?? andarin).mira,
    brinco: enElPrado?.salto, corona: e.coronas.includes(id) ? (e.escena?.pasos[id]?.coronaCaida ? "caida" : true) : undefined,
    palo: palo?.id === id && palo.fase === "vuelve", abrazo: Boolean(reaccion?.abrazo), comida: reaccion?.comida, hojas: hojas?.id === id && hojas.fase === "salta",
    panuelo: tienePanuelo(e.bosque, id), ojo,
    salto: aro?.id === id && aro.fase === "salta" ? Math.min(1, (ahora - aro.desde) / SALTO_ARO_MS) : undefined, ...conTruco(e, id),
  };
}

function uluEnElNido(e: EstadoElenco): AnimalDibujo {
  const { ahora, ulu } = e;
  const reaccion = reaccionDe(e.reacciones, "ulu", ahora);
  return {
    id: "ulu", ...NIDO_DE_ULU, pose: reaccion?.pose ?? "sentado", mira: 1,
    despierto: ulu.despierto, esponjado: e.malTiempo, comida: reaccion?.comida,
    // «Ahora no»: mueve la cabeza de lado a lado. Con el águila en el cielo de las copas, la sigue con la cabeza.
    giro: reaccion?.ahoraNo ? Math.sin(ahora / 110) : ulu.aguila ? Math.max(-1, Math.min(1, (ulu.aguila.x - NIDO_DE_ULU.x) / 250)) : ulu.giro,
    panuelo: tienePanuelo(e.bosque, "ulu"), ...(e.enFiesta ? { pose: "jugar" as const, despierto: true } : {}), ...conTruco(e, "ulu"),
  };
}

export function elencoDelBosque(e: EstadoElenco) {
  // El escondido no está a la vista.
  const dibujos = e.aqui.flatMap((id, indice) => e.escondite?.id === id ? [] : [enElClaro(e, id, indice)]);
  const enNido = e.ulu.hay ? uluEnElNido(e) : null;
  // Volando va por su recorrido; con movimiento tranquilo desaparece un momento y vuelve.
  const trayecto = e.ulu.vuelaDesde !== null && !e.reduceMotion ? trayectoriaUlu(NIDO_DE_ULU, (e.ahora - e.ulu.vuelaDesde) / VUELO_MS) : null;
  const ulu: AnimalDibujo | null = !enNido ? null : e.ulu.vuelaDesde === null ? enNido : trayecto ? { ...enNido, ...trayecto, vuela: true, despierto: true } : null;
  const uluAbajo: AnimalDibujo | null = e.ulu.enRama && enNido ? { ...enNido, x: RAMA_BAJA.x, y: RAMA_BAJA.y, despierto: true, rama: true } : null;
  const enElSuelo = uluAbajo ? [...dibujos, uluAbajo] : dibujos;
  /** Quien está de visita solo se mira: se pinta y sale en las fotos, pero no se toca ni pide. */
  const visitante: AnimalDibujo | null = e.vecino ? { id: e.vecino.id, ...e.vecino.visitante, panuelo: tienePanuelo(e.bosque, e.vecino.id) } : null;
  const posicion = (id: IdAnimalBosque): { x: number; y: number } => id === "ulu" ? (e.ulu.enRama ? RAMA_BAJA : NIDO_DE_ULU) : dibujos.find((d) => d.id === id) ?? guaridaDe(id);
  return { dibujos, ulu, uluAbajo, enElSuelo, conVisita: visitante ? [...enElSuelo, visitante] : enElSuelo, posicion };
}
