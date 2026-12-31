/**
 * Las mejoras del bosque (`docs/casa/bosque.md`, «Mejoras»): escenas entre los animales, trucos y fiesta de mejor amigo,
 * el escondite, el vuelo de Ulu y la linterna. Solo lógica, con reloj y azar de fuera.
 */
import { ANIMALES, animalesDe, bocadilloBosque, delaVista, esMejorAmigoBosque, presentesEnBosque, vistaDe, GUARIDAS } from "./casaBosque.ts";
import { ANIMALES_BOSQUE, ANIMALITOS, type AnimalitoBosque, type BosqueProgress, type IdAnimalBosque, type PoseBosque, type AnimalBosque, type VistaBosque } from "../casa/casaProgreso.ts";

export { ANIMALITOS } from "../casa/casaProgreso.ts";
export type { AnimalitoBosque } from "../casa/casaProgreso.ts";

const elegir = <T>(lista: readonly T[], azar: number): T => lista[Math.max(0, Math.min(lista.length - 1, Math.floor(azar * lista.length)))];
const entre = (min: number, max: number, azar: number) => min + azar * (max - min);

// --- Trucos y mejor amigo --------------------------------------------------------------------------------------------

export const CORAZONES_TRUCO = 2;
export const TRUCO_MS = 2000;
export const FIESTA_MS = 6000;
export type Truco = "pata" | "voltereta" | "loca" | "salto" | "baile";
const TRUCOS = { lobo: "pata", zorro: "voltereta", buho: "loca", ciervo: "salto", oso: "baile" } as const;
export const trucoDe = (id: IdAnimalBosque): Truco => TRUCOS[ANIMALES[id].especie];
export const sabeTruco = (animal: AnimalBosque | undefined) => Boolean(animal && animal.corazones >= CORAZONES_TRUCO);

/** Una de cada tres veces, el otro de su especie lo copia (si también lo sabe y está libre). */
export function quienCopia(bosque: BosqueProgress, id: IdAnimalBosque, libres: readonly IdAnimalBosque[], azar: number): IdAnimalBosque | null {
  if (azar >= 1 / 3) return null;
  return libres.find((otro) => otro !== id && ANIMALES[otro].especie === ANIMALES[id].especie && sabeTruco(animalesDe(bosque)[otro])) ?? null;
}

/** El mejor amigo cuya fiesta aún no se ha celebrado. */
export const fiestaPendiente = (bosque: BosqueProgress): IdAnimalBosque | null =>
  presentesEnBosque(bosque).find((id) => esMejorAmigoBosque(animalesDe(bosque)[id]!) && !bosque.fiestas?.includes(id)) ?? null;
export const celebrar = (bosque: BosqueProgress, id: IdAnimalBosque): BosqueProgress =>
  bosque.fiestas?.includes(id) ? bosque : { ...bosque, fiestas: ANIMALES_BOSQUE.filter((otro) => otro === id || bosque.fiestas?.includes(otro)) };

// --- Escenas entre ellos ---------------------------------------------------------------------------------------------

export type TipoEscena = "pillapilla" | "mariposa" | "coro" | "siesta" | "saludo" | "saltos" | "hocico" | "corona" | "rascar" | "abejas";
export type Escena = { tipo: TipoEscena; quienes: IdAnimalBosque[] };
export const DURA_ESCENA: Readonly<Record<TipoEscena, number>> = { pillapilla: 5000, mariposa: 5000, coro: 4000, siesta: 6000, saludo: 2500, saltos: 5000, hocico: 5000, corona: 5000, rascar: 5000, abejas: 6000 };
export const PRIMERA_ESCENA_MS = 8000;
export const esperaDeEscena = (azar: number) => Math.round(entre(20_000, 40_000, azar));

/** Quién puede entrar en una escena: los del claro que no piden nada. */
export const libresParaEscena = (bosque: BosqueProgress): IdAnimalBosque[] =>
  presentesEnBosque(bosque).filter((id) => ANIMALES[id].especie !== "buho" && !bocadilloBosque(animalesDe(bosque)[id]));

/** Las escenas que se pueden montar con quienes están libres en una pantalla: cada especie en la suya. */
export function escenasPosibles(libres: readonly IdAnimalBosque[], malTiempo: boolean, azar: () => number, coronas: readonly IdAnimalBosque[] = []): Escena[] {
  const lobos = libres.filter((id) => ANIMALES[id].especie === "lobo");
  const zorros = libres.filter((id) => ANIMALES[id].especie === "zorro");
  const ciervos = libres.filter((id) => ANIMALES[id].especie === "ciervo");
  const osos = libres.filter((id) => ANIMALES[id].especie === "oso");
  const parejas = [lobos, zorros, ciervos].filter((grupo) => grupo.length === 2);
  const lista: Escena[] = [];
  for (const pareja of parejas) lista.push({ tipo: pareja === ciervos ? "saltos" : "pillapilla", quienes: pareja });
  if (ciervos.includes("trebol") && !malTiempo) lista.push({ tipo: "hocico", quienes: ["trebol"] });
  // La corona de Trébol le resbala y su madre se la coloca.
  if (ciervos.length === 2 && coronas.includes("trebol")) lista.push({ tipo: "corona", quienes: ["trebol", "castana"] });
  if (zorros.length && !malTiempo) lista.push({ tipo: "mariposa", quienes: [elegir(zorros, azar())] });
  if (lobos.length === 2) lista.push({ tipo: "coro", quienes: lobos });
  if (osos.length) lista.push({ tipo: "rascar", quienes: [elegir(osos, azar())] });
  if (osos.includes("turron") && !malTiempo) lista.push({ tipo: "abejas", quienes: ["turron"] });
  const siestas = osos.length === 2 ? [...parejas, osos] : parejas;
  if (siestas.length) lista.push({ tipo: "siesta", quienes: elegir(siestas, azar()) });
  return lista;
}
export function elegirEscena(libres: readonly IdAnimalBosque[], malTiempo: boolean, azar: () => number, coronas: readonly IdAnimalBosque[] = []): Escena | null {
  const lista = escenasPosibles(libres, malTiempo, azar, coronas);
  return lista.length ? elegir(lista, azar()) : null;
}

export type Punto = { x: number; y: number };
export type PasoEscena = Punto & { pose: PoseBosque; mira: 1 | -1; /** La corona, resbalada sobre un ojo. */ coronaCaida?: boolean };

const dentro = (x: number) => Math.max(330, Math.min(950, x));

/**
 * Dónde está y qué hace cada uno en el momento `p` (0 a 1) de la escena. `desde` es donde estaban al empezar. Con mal
 * tiempo se alejan menos.
 */
export function pasoDeEscena(escena: Escena, desde: readonly Punto[], indice: number, p: number, malTiempo: boolean): PasoEscena {
  const origen = desde[indice];
  const lejos = malTiempo ? 80 : 190;
  const ida = (fase: number) => Math.sin(Math.max(0, fase) * Math.PI * 2);
  if (escena.tipo === "saltos") {
    // La carrera: los dos van y vuelven a brincos, el segundo un pelín tarde.
    const hacia = desde[0].x < 640 ? 1 : -1;
    const fase = Math.max(0, p - indice * 0.07);
    const x = dentro(origen.x + hacia * ida(fase) * lejos);
    return { x, y: origen.y, pose: p > 0.9 ? "sentado" : "jugar", mira: Math.cos(fase * Math.PI * 2) * hacia >= 0 ? 1 : -1 };
  }
  if (escena.tipo === "corona") {
    // Trébol (índice 0) la sacude; Castaña se acerca y se la coloca con el hocico.
    if (indice === 0) return { ...origen, pose: p < 0.3 ? "sentado" : p < 0.55 ? "sacude" : p < 0.85 ? "sentado" : "ladea", mira: desde[1].x < origen.x ? -1 : 1, coronaCaida: p < 0.78 };
    const trebol = desde[0];
    const lado = origen.x < trebol.x ? -1 : 1;
    const llega = Math.max(0, Math.min(1, (p - 0.3) / 0.3));
    const x = origen.x + (trebol.x + lado * 85 - origen.x) * llega;
    const y = origen.y + (trebol.y - origen.y) * llega;
    return { x, y, pose: llega > 0 && llega < 1 ? "andar" : llega === 1 && p < 0.85 ? "empuja" : "sentado", mira: lado < 0 ? 1 : -1 };
  }
  // Quieto, mientras la mariposa se le posa en el hocico.
  if (escena.tipo === "hocico") return { ...origen, pose: p > 0.8 ? "feliz" : "sentado", mira: origen.x < 640 ? 1 : -1 };
  // La espalda contra el tronco del árbol, de pie, arriba y abajo.
  if (escena.tipo === "rascar") {
    const llega = Math.min(1, p * 3);
    const x = origen.x + (ARBOL_DEL_PANAL - origen.x) * llega + (llega < 1 ? 0 : Math.sin(p * 40) * 6);
    return { x, y: origen.y, pose: llega < 1 ? "andar" : p > 0.9 ? "feliz" : "aullar", mira: llega < 1 ? 1 : -1 };
  }
  // Quieto mientras las abejas le rondan la nariz, hasta que estornuda.
  if (escena.tipo === "abejas") {
    const estornudo = p > 0.75 && p < 0.9;
    return { x: origen.x + (estornudo ? Math.sin(p * 120) * 6 : 0), y: origen.y, pose: estornudo ? "feliz" : "sentado", mira: -1 };
  }
  if (escena.tipo === "pillapilla") {
    // El primero huye hacia el centro del claro y el segundo va detrás, un pelín tarde.
    const hacia = desde[0].x < 640 ? 1 : -1;
    const base = desde[0].x - (indice ? hacia * 70 : 0) * Math.min(1, p * 4);
    const fase = p - indice * 0.07;
    const x = dentro((indice && p < 0.1 ? origen.x + (base - origen.x) * p * 10 : base) + hacia * ida(fase) * lejos);
    const avanza = Math.cos(Math.max(0, fase) * Math.PI * 2) * hacia;
    return { x, y: origen.y, pose: p > 0.82 ? "jugar" : "andar", mira: avanza >= 0 ? 1 : -1 };
  }
  if (escena.tipo === "mariposa") {
    const x = dentro(origen.x + Math.sin(p * 7) * lejos * 0.55);
    return { x, y: origen.y, pose: p < 0.95 && Math.floor(p * 8) % 3 === 2 ? "jugar" : "andar", mira: Math.cos(p * 7) >= 0 ? 1 : -1 };
  }
  if (escena.tipo === "coro") {
    const canta = (p < 0.45) === (indice === 0);
    return { ...origen, pose: canta ? "aullar" : "sentado", mira: desde[1 - indice].x >= origen.x ? 1 : -1 };
  }
  if (escena.tipo === "siesta") {
    const medio = (desde[0].x + desde[1].x) / 2;
    const izquierda = origen.x <= desde[1 - indice].x;
    const especie = ANIMALES[escena.quienes[indice]].especie;
    const separacion = especie === "oso" ? 82 : especie === "ciervo" ? 70 : 46;
    const meta = medio + (izquierda ? -separacion : separacion);
    const llega = Math.min(1, p * 4);
    return { x: origen.x + (meta - origen.x) * llega, y: origen.y, pose: llega < 1 ? "andar" : "dormir", mira: llega < 1 ? (meta >= origen.x ? 1 : -1) : izquierda ? 1 : -1 };
  }
  // Saludo: vienen hacia delante y dan saltitos.
  const llega = Math.min(1, p * 3);
  return { x: origen.x, y: origen.y + (532 - origen.y) * llega, pose: llega < 1 ? "andar" : "feliz", mira: origen.x < 640 ? 1 : -1 };
}

/** La mariposa que persigue el zorrito: un poco por delante y por encima de él. */
export const mariposaDe = (zorro: PasoEscena, p: number): Punto => ({ x: zorro.x + zorro.mira * 70, y: zorro.y - 115 - Math.sin(p * 31) * 22 });

/** La mariposa que baja al hocico de Trébol sentado, se queda y se va. */
export function mariposaEnHocico(trebol: PasoEscena, p: number): Punto {
  const lejos = p < 0.3 ? 1 - p / 0.3 : p > 0.75 ? (p - 0.75) / 0.25 : 0;
  return { x: trebol.x + trebol.mira * (58 + lejos * 140), y: trebol.y - 74 - lejos * 130 + Math.sin(p * 40) * 8 * lejos };
}

/** Donde se rascan los osos: junto al árbol del panal. */
export const ARBOL_DEL_PANAL = 790;
/** La nariz de Turrón sentado, adonde van las abejas. */
export const narizDe = (oso: PasoEscena): Punto => ({ x: oso.x + oso.mira * 20, y: oso.y - 75 });

// --- La visita de un vecino ------------------------------------------------------------------------------------------

export const VISITA_LLEGA_MS = 4000;
/** Lo que juega con quien vive allí: saludo, carreras y despedida. */
export const VISITA_JUEGA_MS = 20_000;
export const VISITA_VUELVE_MS = 4000;
const SALUDO_DE_VISITA_MS = 2000;
/** Cuánto hay que llevar en una pantalla para que llame a la puerta alguien. */
export const esperaDeVisita = (azar: number) => Math.round(entre(14_000, 24_000, azar));

/** Quién viene y a quién: alguien libre de otra pantalla (Ulu no baja de las copas) a los libres de ésta. */
export function elegirVecino(bosque: BosqueProgress, vista: VistaBosque, azar: () => number): { id: IdAnimalBosque; anfitriones: IdAnimalBosque[] } | null {
  const libres = libresParaEscena(bosque);
  const anfitriones = delaVista(vista, libres);
  const vecinos = libres.filter((id) => vistaDe(id) !== vista);
  return anfitriones.length && vecinos.length ? { id: elegir(vecinos, azar()), anfitriones } : null;
}

export type FaseDeVisita = "llega" | "saluda" | "juega" | "adios" | "vuelve";
export type Visita = {
  id: IdAnimalBosque; anfitriones: IdAnimalBosque[];
  /** Dónde estaban los anfitriones al empezar. */
  desde: Punto[];
  /** Fuera de la vista, por donde entra y sale. */
  entrada: Punto;
};
export type PasoDeVisita = { fase: FaseDeVisita; visitante: PasoEscena; anfitriones: PasoEscena[] };

const haciaX = (de: number, a: number): 1 | -1 => (a >= de ? 1 : -1);
const andando = (de: Punto, a: Punto, p: number): PasoEscena =>
  ({ x: de.x + (a.x - de.x) * p, y: de.y + (a.y - de.y) * p, pose: p < 1 ? "andar" : "sentado", mira: haciaX(de.x, a.x) });

/** Donde se para a jugar: junto a los anfitriones, del lado por el que entra. */
function sitioDeVisita(visita: Visita): Punto {
  const lado = haciaX(visita.desde[0].x, visita.entrada.x);
  const orilla = visita.desde.reduce((x, p) => (lado > 0 ? Math.max(x, p.x) : Math.min(x, p.x)), visita.desde[0].x);
  return { x: dentro(orilla + lado * 120), y: visita.entrada.y };
}

/**
 * Qué hacen a los `t` ms de visita; `null` cuando ya se ha ido. Con mal tiempo se alejan menos; con movimiento tranquilo
 * aparece a su lado, juega sin desplazarse y desaparece.
 */
export function pasoDeVisita(visita: Visita, t: number, malTiempo: boolean, tranquilo: boolean): PasoDeVisita | null {
  const llega = tranquilo ? 0 : VISITA_LLEGA_MS;
  const vuelve = tranquilo ? 0 : VISITA_VUELVE_MS;
  if (t >= llega + VISITA_JUEGA_MS + vuelve) return null;
  const sitio = sitioDeVisita(visita);
  const mira = (origen: Punto): PasoEscena => ({ ...origen, pose: "sentado", mira: haciaX(origen.x, sitio.x) });
  if (t < llega) return { fase: "llega", visitante: andando(visita.entrada, sitio, t / llega), anfitriones: visita.desde.map(mira) };
  const u = t - llega;
  if (u >= VISITA_JUEGA_MS) return { fase: "vuelve", visitante: andando(sitio, visita.entrada, (u - VISITA_JUEGA_MS) / vuelve), anfitriones: visita.desde.map(mira) };
  const carreras = VISITA_JUEGA_MS - SALUDO_DE_VISITA_MS * 2;
  const fase: FaseDeVisita = u < SALUDO_DE_VISITA_MS ? "saluda" : u < SALUDO_DE_VISITA_MS + carreras ? "juega" : "adios";
  // Todos corren hacia el mismo lado, dos idas y vueltas; el que visita, detrás.
  const todos = [...visita.desde, sitio];
  const huye = haciaX(visita.entrada.x, sitio.x);
  const lejos = malTiempo ? 80 : 150;
  const pasos = todos.map((origen, i): PasoEscena => {
    const hacia = i === todos.length - 1 ? haciaX(origen.x, visita.desde[0].x) : haciaX(origen.x, sitio.x);
    if (fase !== "juega") return { ...origen, pose: "feliz", mira: hacia };
    if (tranquilo) return { ...origen, pose: Math.floor(u / 2000 + i) % 2 ? "jugar" : "sentado", mira: hacia };
    const q = Math.max(0, (u - SALUDO_DE_VISITA_MS) / carreras - i * 0.03) * 2;
    const x = dentro(origen.x + huye * Math.sin(q * Math.PI * 2) * lejos);
    return { x: q ? x : origen.x, y: origen.y, pose: q % 1 > 0.82 ? "jugar" : "andar", mira: Math.cos(q * Math.PI * 2) * huye >= 0 ? 1 : -1 };
  });
  return { fase, visitante: pasos[pasos.length - 1], anfitriones: pasos.slice(0, -1) };
}

// --- El escondite ----------------------------------------------------------------------------------------------------

export type IdSitio = "arbusto" | "roble" | "hojas" | "tronco" | "cueva";
export type ParteEscondida = "cola" | "orejas";
/** `x`, `y`: donde apoya lo que asoma; `partes`: lo que puede asomar en cada sitio. Cada pantalla tiene los suyos. */
export const SITIOS_ESCONDITE: readonly { id: IdSitio; de: "lobo" | "zorro"; x: number; y: number; partes: readonly ParteEscondida[] }[] = [
  { id: "arbusto", de: "lobo", x: 400, y: 470, partes: ["orejas", "cola"] },
  { id: "roble", de: "lobo", x: 985, y: 432, partes: ["cola"] },
  { id: "cueva", de: "lobo", x: 650, y: 490, partes: ["orejas"] },
  { id: "arbusto", de: "zorro", x: 390, y: 478, partes: ["orejas", "cola"] },
  { id: "hojas", de: "zorro", x: 905, y: 468, partes: ["orejas", "cola"] },
  { id: "tronco", de: "zorro", x: 640, y: 292, partes: ["orejas", "cola"] },
];
/** La especie que se esconde: un zorrito; mientras no hayan llegado, un lobito. */
export const seEsconden = (presentes: readonly IdAnimalBosque[]): "lobo" | "zorro" =>
  presentes.some((id) => ANIMALES[id].especie === "zorro") ? "zorro" : "lobo";
export const sitiosDe = (especie: "lobo" | "zorro") => SITIOS_ESCONDITE.filter((s) => s.de === especie);
export const sitioEscondite = (quien: IdAnimalBosque, id: IdSitio) =>
  SITIOS_ESCONDITE.find((sitio) => sitio.id === id && sitio.de === ANIMALES[quien].especie)!;
export const PISTA_ESCONDITE_MS = 20_000;
/** El escondite que llega solo, una vez por visita. */
export const ESCONDITE_SOLO_MS = 25_000;
export type Escondite = { id: IdAnimalBosque; sitio: IdSitio; parte: ParteEscondida; desde: number };

/** Se esconde un zorrito; mientras no hayan llegado, un lobito. */
export function esconder(presentes: readonly IdAnimalBosque[], momento: number, azar: () => number, antes?: IdSitio): Escondite | null {
  const especie = seEsconden(presentes);
  const candidatos = presentes.filter((id) => ANIMALES[id].especie === especie);
  if (!candidatos.length) return null;
  const sitio = elegir(sitiosDe(especie).filter((s) => s.id !== antes), azar());
  return { id: elegir(candidatos, azar()), sitio: sitio.id, parte: elegir(sitio.partes, azar()), desde: momento };
}
/** Las huellas: un rastro corto desde su guarida hacia el sitio. */
export function huellasHacia(escondite: Escondite): Punto[] {
  const guarida = GUARIDAS[ANIMALES[escondite.id].especie === "zorro" ? "zorro" : "lobo"];
  const sitio = sitioEscondite(escondite.id, escondite.sitio);
  const desde = Math.abs(guarida.x - sitio.x) < 140 ? (sitio.x < 640 ? 900 : 380) : guarida.x;
  return [0.45, 0.58, 0.71, 0.84].map((k, i) => ({ x: Math.round(desde + (sitio.x - desde) * k), y: 528 - (i % 2) * 12 }));
}

// --- El vuelo de Ulu -------------------------------------------------------------------------------------------------

export const VUELO_MS = 6000;
export const BAJADA_MS = 30_000;
/** De noche, cuánto tarda en bajar por su cuenta a la rama del roble. */
export const esperaDeBajada = (azar: number) => Math.round(entre(25_000, 60_000, azar));
export const RAMA_BAJA = { x: 535, y: 366 } as const;

/** Una vuelta por las copas desde el nido: `p` de 0 a 1. */
export function trayectoriaUlu(nido: Punto, p: number): Punto & { mira: 1 | -1; planea: boolean } {
  const a = Math.max(0, Math.min(1, p)) * Math.PI * 2;
  return { x: nido.x + Math.sin(a) * 260, y: nido.y - (1 - Math.cos(a)) * 34, mira: Math.cos(a) >= 0 ? 1 : -1, planea: p > 0.4 && p < 0.65 };
}

// --- La linterna -----------------------------------------------------------------------------------------------------

export const RADIO_LUZ = 125;
export const LUZ_PARA_SALIR_MS = 500;
export const SALUDA_MS = 3200;

/** Dónde puede aparecer cada animalito (apoyo, px de escena). Avellana duerme en la rama de las copas. */
const SITIOS_ANIMALITOS: Readonly<Record<AnimalitoBosque, { vista: "claro" | "copas"; sitios: readonly Punto[] }>> = {
  erizo: { vista: "claro", sitios: [{ x: 150, y: 505 }, { x: 700, y: 520 }, { x: 1195, y: 500 }] },
  // La rana sale en el estanque, entre los juncos.
  rana: { vista: "claro", sitios: [{ x: 1640, y: 468 }, { x: 1604, y: 470 }] },
  raton: { vista: "claro", sitios: [{ x: 575, y: 462 }, { x: 990, y: 470 }, { x: 790, y: 470 }] },
  ardilla: { vista: "copas", sitios: [{ x: 470, y: 428 }, { x: 815, y: 428 }] },
  luciernagas: { vista: "claro", sitios: [{ x: 1180, y: 300 }, { x: 250, y: 260 }, { x: 790, y: 300 }] },
};
export type Hallazgo = Punto & { id: AnimalitoBosque; vista: "claro" | "copas"; /** Ms de luz seguidos encima. */ luz: number; encontrado: boolean };

/** Los tres o cuatro de esta noche, en sitios al azar. */
export function hallazgosDeLaNoche(azar: () => number): Hallazgo[] {
  const bolsa = [...ANIMALITOS];
  const cuantos = azar() < 0.5 ? 3 : 4;
  return Array.from({ length: cuantos }, () => {
    const [id] = bolsa.splice(Math.min(bolsa.length - 1, Math.floor(azar() * bolsa.length)), 1);
    const { vista, sitios } = SITIOS_ANIMALITOS[id];
    return { id, vista, ...elegir(sitios, azar()), luz: 0, encontrado: false };
  });
}

/** Pasa `ms` con la luz en `luz`: lo alumbrado de seguido medio segundo, sale. Devuelve los que acaban de salir. */
export function alumbrar(hallazgos: readonly Hallazgo[], vista: VistaBosque, luz: Punto | null, ms: number): { hallazgos: Hallazgo[]; salen: AnimalitoBosque[] } {
  const salen: AnimalitoBosque[] = [];
  const nuevos = hallazgos.map((h) => {
    if (h.encontrado) return h;
    const encima = h.vista === vista && luz !== null && Math.hypot(luz.x - h.x, luz.y - (h.y - 30)) <= RADIO_LUZ * 0.8;
    const cuanto = encima ? h.luz + ms : 0;
    if (cuanto < LUZ_PARA_SALIR_MS) return { ...h, luz: cuanto };
    salen.push(h.id);
    return { ...h, luz: cuanto, encontrado: true };
  });
  return { hallazgos: nuevos, salen };
}

export const apuntarAnimalito = (bosque: BosqueProgress, id: AnimalitoBosque): BosqueProgress =>
  bosque.linterna?.includes(id) ? bosque : { ...bosque, linterna: ANIMALITOS.filter((otro) => otro === id || bosque.linterna?.includes(otro)) };
