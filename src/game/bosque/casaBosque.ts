/**
 * El bosque de la casa (mapa «El bosque de la casa: lobitos, zorritos y el búho de las copas», especificación en
 * `docs/casa/bosque.md`): quién vive, cómo se cuida, qué se recoge, el nido de Ulu, Avellana y los anuncios del jardín.
 * Solo lógica, con reloj y azar de fuera. Lo que se guarda está en `casaProgreso.ts` y las necesidades suben con las de
 * los gatitos (`avanzarBosque`, en `casa.ts`).
 */
import { estadoDe, fechaLocal } from "../casa/casa.ts";
import {
  ANIMALES_BOSQUE, CESTA_VACIA, CORAZONES_AL_DIA, CORAZONES_MEJOR_AMIGO, LANZAMIENTOS_PARA_JUGAR, MAX_CESTA, NECESIDADES_BOSQUE,
  NIDO_DE_SIEMPRE,
  type VistaBosque, type AnimalBosque, type BosqueProgress, type Cesta, type ComidaBosque, type IdAnimalBosque, type NecesidadBosque, type Nido, type ParteNido,
} from "../casa/casaProgreso.ts";
import { mundoCompleto } from "../casa/casaRescate.ts";

export { ANIMALES_BOSQUE, COMIDAS_BOSQUE, MAX_CESTA, NECESIDADES_BOSQUE, PARTES_NIDO } from "../casa/casaProgreso.ts";
export type { AnimalBosque, BosqueProgress, Cesta, ComidaBosque, IdAnimalBosque, NecesidadBosque, Nido, ParteNido } from "../casa/casaProgreso.ts";

export type Especie = "lobo" | "zorro" | "buho" | "ciervo" | "oso";

export const ANIMALES: Readonly<Record<IdAnimalBosque, { especie: Especie; favorita: ComidaBosque | "miel"; mundo: number; color: string; claro: string }>> = {
  nube: { especie: "lobo", favorita: "pina", mundo: 3, color: "#aeb6c6", claro: "#e3e7ef" },
  carbon: { especie: "lobo", favorita: "bellota", mundo: 3, color: "#5e6573", claro: "#c4c9d3" },
  chispa: { especie: "zorro", favorita: "seta", mundo: 12, color: "#e98a3c", claro: "#fff3e3" },
  mandarina: { especie: "zorro", favorita: "bellota", mundo: 12, color: "#c85a1e", claro: "#ffe3c8" },
  ulu: { especie: "buho", favorita: "bellota", mundo: 4, color: "#a07a55", claro: "#e7d2b0" },
  castana: { especie: "ciervo", favorita: "pina", mundo: 6, color: "#b9733f", claro: "#f1d9b5" },
  trebol: { especie: "ciervo", favorita: "seta", mundo: 6, color: "#d08c4c", claro: "#fbe8c6" },
  mora: { especie: "oso", favorita: "miel", mundo: 11, color: "#6e4128", claro: "#e8c9a0" },
  turron: { especie: "oso", favorita: "miel", mundo: 11, color: "#d69a52", claro: "#ffe9c4" },
};

/** Los que andan por el suelo (todos menos Ulu, que vive en las copas). */
export const DEL_CLARO: readonly IdAnimalBosque[] = ANIMALES_BOSQUE.filter((id) => ANIMALES[id].especie !== "buho");

type Estadisticas = Parameters<typeof mundoCompleto>[0];

/** El portillo se abre al completar el mundo 3. */
export const MUNDO_PORTILLO = 3;
export const bosqueAbierto = (levelStats: Estadisticas) => mundoCompleto(levelStats, MUNDO_PORTILLO);

export const animalesDe = (bosque: BosqueProgress | undefined) => bosque?.animales ?? {};
export const hayAnimal = (bosque: BosqueProgress | undefined, id: IdAnimalBosque) => Boolean(animalesDe(bosque)[id]);
export const presentesEnBosque = (bosque: BosqueProgress | undefined): IdAnimalBosque[] => ANIMALES_BOSQUE.filter((id) => hayAnimal(bosque, id));
export const cestaDe = (bosque: BosqueProgress | undefined): Cesta => bosque?.cesta ?? { ...CESTA_VACIA };
export const nidoDe = (bosque: BosqueProgress | undefined): Nido => bosque?.nido ?? { ...NIDO_DE_SIEMPRE };

/** Dónde vive cada especie: cada pareja en su pantalla y Ulu en las copas. */
const CASA_DE: Readonly<Record<Especie, Vista>> = { lobo: "lobitos", zorro: "zorritos", buho: "copas", ciervo: "ciervos", oso: "osos" };
export const vistaDe = (id: IdAnimalBosque): Vista => CASA_DE[ANIMALES[id].especie];
export const delaVista = (vista: Vista, ids: readonly IdAnimalBosque[]) => ids.filter((id) => vistaDe(id) === vista);

/** Quién ha de llegar a esta vista: su mundo está completado y aún no ha entrado. En el claro no vive nadie. */
export function llegadasBosque(bosque: BosqueProgress | undefined, levelStats: Estadisticas, vista: Vista): IdAnimalBosque[] {
  return delaVista(vista, ANIMALES_BOSQUE).filter((id) => !hayAnimal(bosque, id) && mundoCompleto(levelStats, ANIMALES[id].mundo));
}

/** Los lobitos tienen la salida abierta con el portillo; las demás están tapadas con hiedra hasta que llegan. */
export function salidaAbierta(bosque: BosqueProgress | undefined, levelStats: Estadisticas, vista: "lobitos" | "zorritos" | "ciervos" | "osos"): boolean {
  return vista === "lobitos" || delaVista(vista, ANIMALES_BOSQUE).some((id) => hayAnimal(bosque, id) || mundoCompleto(levelStats, ANIMALES[id].mundo));
}

/** Los sitios del bosque a los que aún les faltan amigos, con quién vive allí: una ficha por sitio, con su silueta. */
export function sitiosPorConocer(bosque: BosqueProgress | undefined, levelStats: Estadisticas): { vista: Exclude<Vista, "claro">; cara: IdAnimalBosque; abierta: boolean }[] {
  return (["lobitos", "zorritos", "copas", "ciervos", "osos"] as const).flatMap((vista) => {
    const cara = delaVista(vista, ANIMALES_BOSQUE).find((id) => !hayAnimal(bosque, id));
    return cara ? [{ vista, cara, abierta: vista === "copas" || salidaAbierta(bosque, levelStats, vista) }] : [];
  });
}

export const animalNuevo = (ahora: Date): AnimalBosque => ({
  necesidades: { comer: 0, mimos: 0, jugar: 0 }, corazones: 0, corazonesHoy: 0, dia: fechaLocal(ahora), lanzamientos: 0, favoritaDescubierta: false,
});

/** Tras ver la llegada, entran con todo «bien». */
export function meterAnimales(bosque: BosqueProgress | undefined, ids: readonly IdAnimalBosque[], ahora: Date): BosqueProgress {
  const animales = { ...animalesDe(bosque) };
  for (const id of ids) animales[id] ??= animalNuevo(ahora);
  return { ...bosque, animales };
}

export const esMejorAmigoBosque = (animal: AnimalBosque) => animal.corazones >= CORAZONES_MEJOR_AMIGO;
/** La necesidad más urgente que pide, o nada. */
export const bocadilloBosque = (animal: AnimalBosque | undefined): NecesidadBosque | null =>
  animal ? NECESIDADES_BOSQUE.find((n) => estadoDe(animal.necesidades[n]) === "pide") ?? null : null;
/** El primero que pide, para el aviso del portillo. */
export const quienPide = (bosque: BosqueProgress | undefined): IdAnimalBosque | null =>
  presentesEnBosque(bosque).find((id) => bocadilloBosque(animalesDe(bosque)[id])) ?? null;

export type RespuestaBosque = "gracias" | "ronronea" | "ahoraNo" | "sigueJugando" | "juegaIgual" | "noQueda";
export type ResultadoBosque = { bosque: BosqueProgress; respuesta: RespuestaBosque; corazon: boolean; favorita: boolean };

function atender(bosque: BosqueProgress, id: IdAnimalBosque, necesidad: NecesidadBosque, ahora: Date): { animal: AnimalBosque; corazon: boolean } {
  const actual = animalesDe(bosque)[id]!;
  const hoy = fechaLocal(ahora);
  const animal: AnimalBosque = actual.dia === hoy ? { ...actual } : { ...actual, dia: hoy, corazonesHoy: 0 };
  animal.necesidades = { ...animal.necesidades, [necesidad]: 0 };
  const corazon = animal.corazones < CORAZONES_MEJOR_AMIGO && animal.corazonesHoy < CORAZONES_AL_DIA;
  if (corazon) { animal.corazones += 1; animal.corazonesHoy += 1; }
  return { animal, corazon };
}

const conAnimal = (bosque: BosqueProgress, id: IdAnimalBosque, animal: AnimalBosque): BosqueProgress =>
  ({ ...bosque, animales: { ...animalesDe(bosque), [id]: animal } });

const nada = (bosque: BosqueProgress, respuesta: RespuestaBosque): ResultadoBosque => ({ bosque, respuesta, corazon: false, favorita: false });

/**
 * El tarrito del panal (solo los osos, su favorita): sin hambre, «ahora no» (la pantalla retira el tarrito); no está en la cesta.
 */
export function darMiel(bosque: BosqueProgress, id: IdAnimalBosque, ahora: Date): ResultadoBosque {
  const actual = animalesDe(bosque)[id];
  if (!actual || ANIMALES[id].favorita !== "miel" || estadoDe(actual.necesidades.comer) === "bien") return nada(bosque, "ahoraNo");
  const { animal, corazon } = atender(bosque, id, "comer", ahora);
  animal.favoritaDescubierta = true;
  return { bosque: conAnimal(bosque, id, animal), respuesta: "gracias", corazon, favorita: true };
}

/**
 * Dar de comer algo de la cesta. Sin hambre, «ahora no» y no se gasta; con hambre, cualquier comida da su corazón y
 * gasta una, y la favorita además se descubre.
 */
export function darDeComerBosque(bosque: BosqueProgress, id: IdAnimalBosque, comida: ComidaBosque, ahora: Date): ResultadoBosque {
  const actual = animalesDe(bosque)[id];
  if (!actual) return nada(bosque, "ahoraNo");
  const cesta = cestaDe(bosque);
  if (cesta[comida] <= 0) return nada(bosque, "noQueda");
  if (estadoDe(actual.necesidades.comer) === "bien") return nada(bosque, "ahoraNo");
  const { animal, corazon } = atender(bosque, id, "comer", ahora);
  const favorita = ANIMALES[id].favorita === comida;
  if (favorita) animal.favoritaDescubierta = true;
  return { bosque: { ...conAnimal(bosque, id, animal), cesta: { ...cesta, [comida]: cesta[comida] - 1 } }, respuesta: "gracias", corazon, favorita };
}

/** La caricia: siempre le gusta; con ganas de mimos, además da su corazón. */
export function acariciarBosque(bosque: BosqueProgress, id: IdAnimalBosque, ahora: Date): ResultadoBosque {
  const actual = animalesDe(bosque)[id];
  if (!actual || estadoDe(actual.necesidades.mimos) === "bien") return nada(bosque, "ronronea");
  const { animal, corazon } = atender(bosque, id, "mimos", ahora);
  return { bosque: conAnimal(bosque, id, animal), respuesta: "gracias", corazon, favorita: false };
}

/** Una vez de juego (palo, montón de hojas o vuelta de la pluma): hacen falta tres para que se le pasen las ganas. */
export function jugarBosque(bosque: BosqueProgress, id: IdAnimalBosque, ahora: Date): ResultadoBosque {
  const actual = animalesDe(bosque)[id];
  if (!actual || estadoDe(actual.necesidades.jugar) === "bien") return nada(bosque, "juegaIgual");
  if (actual.lanzamientos + 1 < LANZAMIENTOS_PARA_JUGAR) {
    return { ...nada(bosque, "sigueJugando"), bosque: conAnimal(bosque, id, { ...actual, lanzamientos: actual.lanzamientos + 1 }) };
  }
  const { animal, corazon } = atender(bosque, id, "jugar", ahora);
  animal.lanzamientos = 0;
  return { bosque: conAnimal(bosque, id, animal), respuesta: "gracias", corazon, favorita: false };
}

// --- Recoger ---------------------------------------------------------------------------------------------------------

export const RECARGA_MS = 180_000;
export type Vista = VistaBosque;

/** Dónde está cada cosa de la escena del bosque (px de escena). */
export const ESCENA_BOSQUE = {
  ancho: 1280, alto: 540,
  /** Copas y pantallas enseñan solo 720 px alrededor del centro. */
  anchoPantalla: 720,
  roble: 640, flechaSubir: { x: 740, y: 330 }, flechaBajar: { x: 640, y: 495 }, volver: { x: 215, y: 455 },
  luna: { x: 1120, y: 70 }, hojas: { x: 905, y: 500 }, palo: { x: 450, y: 525 },
  /** La luna del claro y la de las pantallas de los cachorros (dentro de lo que se ve). */
  lunaPantalla: { x: 390, y: 70 },
  /** Los huecos del fondo: el de los ciervos y el de los osos, tapados hasta que llegan. */
  huecos: [{ x: 315, y: 376 }, { x: 940, y: 376 }],
  /** Copas: el nido en la horquilla, la rama de Avellana y los pajaritos. */
  nido: { x: 640, y: 300 }, rama: { desde: 330, hasta: 950, y: 430 }, anchoCopas: 720,
  /** Dónde duermen. */
  camas: { nube: { x: 560, y: 505 }, carbon: { x: 730, y: 515 }, chispa: { x: 450, y: 508 }, mandarina: { x: 640, y: 516 }, castana: { x: 570, y: 508 }, trebol: { x: 710, y: 520 }, mora: { x: 470, y: 514 }, turron: { x: 615, y: 522 } },
  /** La pantalla de los osos: el panal pintado en el fondo, Melisa, el tarrito y el tronco rodante. */
  panal: { x: 640, y: 250 }, melisa: { x: 430, y: 285 }, tarrito: { x: 640, y: 405 }, tronco: { x: 790, y: 534, desde: 420, hasta: 860 },
} as const;
export type SitioBosque = { id: string; comida: ComidaBosque; vista: Vista; x: number; y: number };

/** Claro y copas miden 1280 × 540; las copas enseñan solo 720 px alrededor del roble. Medidas del boceto «Portillo y claro». */
export const SITIOS_BOSQUE: readonly SitioBosque[] = [
  { id: "bellota-1", comida: "bellota", vista: "claro", x: 530, y: 505 },
  { id: "bellota-2", comida: "bellota", vista: "claro", x: 760, y: 515 },
  { id: "seta-1", comida: "seta", vista: "claro", x: 130, y: 515 },
  { id: "seta-2", comida: "seta", vista: "claro", x: 870, y: 520 },
  { id: "pina-1", comida: "pina", vista: "claro", x: 1195, y: 510 },
  { id: "pina-2", comida: "pina", vista: "claro", x: 1235, y: 535 },
  { id: "bellota-copas", comida: "bellota", vista: "copas", x: 440, y: 405 },
];

/** Cuándo se recogió cada sitio (ms de reloj). No se guarda. */
export type Recogidos = Readonly<Record<string, number>>;
export const estaListo = (recogidos: Recogidos, sitio: SitioBosque, ahora: number) => ahora - (recogidos[sitio.id] ?? -Infinity) >= RECARGA_MS;
export const listosDe = (recogidos: Recogidos, comida: ComidaBosque, ahora: number) =>
  SITIOS_BOSQUE.filter((sitio) => sitio.comida === comida && estaListo(recogidos, sitio, ahora));

/** Lo que se ve para recoger en una vista: lo que ya ha vuelto a salir y, además, cabe en la cesta (con cinco, no sale). */
export const sitiosALaVista = (recogidos: Recogidos, bosque: BosqueProgress | undefined, vista: Vista, ahora: number): SitioBosque[] =>
  SITIOS_BOSQUE.filter((sitio) => sitio.vista === vista && estaListo(recogidos, sitio, ahora) && cestaDe(bosque)[sitio.comida] < MAX_CESTA);

/** Sin comida de esa clase: dónde brillar y, si ninguno está listo, dónde enseñar el brotecito (el que antes vuelve). */
export function pistaDeComida(recogidos: Recogidos, comida: ComidaBosque, ahora: number): { brillan: string[]; brote: string | null } {
  const listos = listosDe(recogidos, comida, ahora);
  if (listos.length) return { brillan: listos.map((sitio) => sitio.id), brote: null };
  const antes = SITIOS_BOSQUE.filter((sitio) => sitio.comida === comida).sort((a, b) => (recogidos[a.id] ?? 0) - (recogidos[b.id] ?? 0))[0];
  return { brillan: [], brote: antes?.id ?? null };
}

/** Mete una en la cesta. Llena de esa cosa, no cabe (por eso no se ve para recoger: `sitiosALaVista`). */
export function recoger(bosque: BosqueProgress, comida: ComidaBosque): { bosque: BosqueProgress; cabe: boolean } {
  const cesta = cestaDe(bosque);
  if (cesta[comida] >= MAX_CESTA) return { bosque, cabe: false };
  return { bosque: { ...bosque, cesta: { ...cesta, [comida]: cesta[comida] + 1 } }, cabe: true };
}

// --- El nido ---------------------------------------------------------------------------------------------------------

export const cambiarNido = (bosque: BosqueProgress, parte: ParteNido, version: Nido[ParteNido]): BosqueProgress =>
  ({ ...bosque, nido: { ...nidoDe(bosque), [parte]: version } });

// --- Ulu -------------------------------------------------------------------------------------------------------------

/** De día, tocado, se queda despierto este rato. */
export const DESPIERTO_MS = 30_000;
/** Ulu está despierto de noche, a la hora de dormir de la casa, o mientras dure el rato que le han despertado. */
export const uluDespierto = (noche: boolean, despiertoHasta: number, ahora: number) => noche || ahora < despiertoHasta;

// --- Avellana, la ardilla traviesa -----------------------------------------------------------------------------------

/** Si no se la pilla, a este rato deja lo robado en la rama. */
export const ARDILLA_ESCAPA_MS = 20_000;

/** Se lleva una cosa de la cesta; con la cesta vacía no roba. */
export function robar(bosque: BosqueProgress, azar: number): { bosque: BosqueProgress; comida: ComidaBosque } | null {
  const cesta = cestaDe(bosque);
  const con = (Object.keys(cesta) as ComidaBosque[]).filter((comida) => cesta[comida] > 0);
  if (!con.length) return null;
  const comida = con[Math.min(con.length - 1, Math.floor(azar * con.length))];
  return { bosque: { ...bosque, cesta: { ...cesta, [comida]: cesta[comida] - 1 } }, comida };
}

/** Lo devuelto cabe siempre: se acaba de quitar de la cesta. */
export const devolver = (bosque: BosqueProgress, comida: ComidaBosque): BosqueProgress => recoger(bosque, comida).bosque;

// --- Anuncios del jardín ---------------------------------------------------------------------------------------------

export type Anuncio = "lobo" | "aullido" | "buho";
export const ANUNCIO_MIN_MS = 40_000;
export const ANUNCIO_MAX_MS = 90_000;
/** Cuánto asoma el lobo. */
export const ASOMA_MS = 3000;

/** Lo que pasa y cuánto falta para lo siguiente; de noche, más ululatos. */
export function anunciar(azar: () => number, noche: boolean): { tipo: Anuncio; esperaMs: number } {
  const tirada = azar();
  const buho = noche ? 0.6 : 0.25;
  const tipo: Anuncio = tirada < buho ? "buho" : tirada < buho + (1 - buho) / 2 ? "lobo" : "aullido";
  return { tipo, esperaMs: Math.round(ANUNCIO_MIN_MS + azar() * (ANUNCIO_MAX_MS - ANUNCIO_MIN_MS)) };
}

// --- El aro de flores ------------------------------------------------------------------------------------------------

/** Lo que dura el salto a través del aro, y desde cuán lejos se toma carrerilla. */
export const SALTO_ARO_MS = 900;
export const CARRERILLA_ARO = 130;
/** Desde dónde salta y dónde cae quien viene de `x`: salta por el lado en el que está. */
export function saltoDelAro(aro: { x: number; y: number }, x: number) {
  const lado = x <= aro.x ? -1 : 1;
  return { de: { x: aro.x + lado * CARRERILLA_ARO, y: aro.y + 4 }, a: { x: aro.x - lado * CARRERILLA_ARO, y: aro.y + 4 } };
}

// --- El tronco rodante -----------------------------------------------------------------------------------------------

/** Lo que dura un paseo sobre el tronco y cuánto avanza. */
export const RODAR_MS = 2400;
export const RODADA = 220;
/** A dónde va el tronco al empujarlo desde `x` hacia `dir`; en el tope, rueda al otro lado. */
export function rodar(x: number, dir: 1 | -1) {
  const { desde, hasta } = ESCENA_BOSQUE.tronco;
  const tope = dir > 0 ? hasta : desde;
  const hacia = Math.abs(tope - x) < 40 ? -dir : dir;
  return Math.max(desde, Math.min(hasta, x + hacia * RODADA));
}

// --- Pasear por su pantalla ---------------------------------------------------------------------------------------------

/** La casa de cada especie en su pantalla (x) y hasta dónde se alejan de ella; con lluvia o nieve, menos. */
export const GUARIDAS = { lobo: { x: 640, y: 475 }, zorro: { x: 620, y: 490 }, ciervo: { x: 640, y: 485 }, oso: { x: 600, y: 490 } } as const;
export const PASEO = 190;
export const PASEO_CON_MAL_TIEMPO = 80;
export const VELOCIDAD_BOSQUE = 55;
export const SUELO_BOSQUE = { arriba: 505, abajo: 535 } as const;

export type Andarin = { x: number; y: number; destino: { x: number; y: number } | null; mira: 1 | -1; hasta: number };

/** Los lobitos tienen cada uno su lado de la guarida, para que no anden siempre uno encima del otro. */
const LADO_DE_LOBITO: Partial<Record<IdAnimalBosque, { x: number; y: number }>> = { nube: { x: 450, y: 475 }, carbon: { x: 830, y: 475 } };
export const PASEO_DE_LOBITO = 110;
/** La guarida de quien anda por el suelo. */
export const guaridaDe = (id: IdAnimalBosque) => LADO_DE_LOBITO[id] ?? GUARIDAS[ANIMALES[id].especie as keyof typeof GUARIDAS] ?? GUARIDAS.lobo;
/** Hasta dónde se separa Trébol de su madre. */
export const JUNTO_A_MADRE = 110;

export function nuevoAndarin(id: IdAnimalBosque, indice: number, momento: number): Andarin {
  const x = guaridaDe(id).x + (LADO_DE_LOBITO[id] ? 0 : indice % 2 ? 90 : -80);
  return { x, y: SUELO_BOSQUE.arriba + (indice % 2) * 20, destino: null, mira: indice % 2 ? -1 : 1, hasta: momento + 2000 + indice * 800 };
}

/** Un paso de paseo: anda hacia su destino y, al acabar su espera, elige otro cerca de casa (Trébol, cerca de su madre). */
export function pasear(id: IdAnimalBosque, andarin: Andarin, ms: number, momento: number, azar: () => number, malTiempo: boolean, madre?: { x: number }): Andarin {
  if (andarin.destino) {
    const dx = andarin.destino.x - andarin.x;
    const dy = andarin.destino.y - andarin.y;
    const distancia = Math.hypot(dx, dy);
    const avance = (VELOCIDAD_BOSQUE * ms) / 1000;
    if (distancia <= avance) return { ...andarin, ...andarin.destino, destino: null, hasta: momento + 3000 + azar() * 5000 };
    return { ...andarin, x: andarin.x + (dx / distancia) * avance, y: andarin.y + (dy / distancia) * avance, mira: dx > 0 ? 1 : -1 };
  }
  const sigue = id === "trebol" ? madre : undefined;
  // Si la madre se ha ido lejos, no espera.
  if (momento < andarin.hasta && !(sigue && Math.abs(sigue.x - andarin.x) > JUNTO_A_MADRE * 1.5)) return andarin;
  const radio = sigue ? JUNTO_A_MADRE : malTiempo ? PASEO_CON_MAL_TIEMPO : LADO_DE_LOBITO[id] ? PASEO_DE_LOBITO : PASEO;
  const destino = {
    x: Math.max(330, Math.min(950, (sigue?.x ?? guaridaDe(id).x) + (azar() * 2 - 1) * radio)),
    y: SUELO_BOSQUE.arriba + azar() * (SUELO_BOSQUE.abajo - SUELO_BOSQUE.arriba),
  };
  return { ...andarin, destino, mira: destino.x > andarin.x ? 1 : -1 };
}

// --- El prado de los ciervos (lo que comparten las reglas y el dibujo) ---------------------------------------------------

/** El centro del arroyo y la x de cada sitio, como en el fondo. */
export const ARROYO = { y: 408, orilla: 420, agua: 640, paso: 870 } as const;
/** Las tres margaritas: su centro en x; se apoyan en `MARGARITAS_PIE`, por delante de los ciervos. */
export const MARGARITAS = [420, 640, 860] as const;
export const MARGARITAS_PIE = 540;
