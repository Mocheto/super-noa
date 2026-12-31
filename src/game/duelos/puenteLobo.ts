/**
 * «EL PUENTE DEL GRAN LOBO» (issue 671; propuesta de #668): reglas puras. Un puente de tablas da vueltas río arriba y, en
 * algunas filas, los lobitos lo cruzan de lado montados en troncos. Noa va a la tabla que se toca y se para antes de cada
 * paso de troncos: hay que mirar y pasar cuando no viene nadie. El tronco que la pille la empuja al agua y vuelve al último
 * farol: ni reloj ni perder. Con cada farol, el Gran Lobo aúlla y hace una travesura.
 * Las filas cuentan río arriba desde 0 y las columnas de 0 a 2, así que nada depende de la forma de la pantalla.
 */
export const COLUMNAS = 3;
export const FAROLES = 3;
/** Filas de un farol al siguiente; los troncos cruzan por las pares, y las impares son de descanso. */
export const FILAS_POR_TRAMO = 10;
export const PASOS_POR_TRAMO = FILAS_POR_TRAMO / 2 - 1;
/** Con estos chapuzones como mucho se consigue el reto. */
export const CHAPUZONES_DEL_RETO = 2;
/** Lo que tarda Noa de una tabla a la siguiente. */
export const SEGUNDOS_PASO = 0.32;
export const SEGUNDOS_CHAPUZON = 1.5;
/** Columnas por segundo de los troncos en cada tramo. */
const PRISA = [2.4, 2.8, 3.1];
/** De dónde sale el tronco y dónde se pierde, contado desde su orilla. */
export const SALIDA = -1.4;
const LLEGADA = 3.6;
/** Entre un tronco y el siguiente: un rato sin nada y luego el lobito se despierta y avisa. */
const LIBRE = 1.5;
export const AVISO = 0.9;
/** En el último tramo van de dos en dos, con este tiempo entre los dos. */
const ENTRE_DOS = 0.75;
export const MEDIO_TRONCO = 0.5;
const MEDIA_NOA = 0.2;
/** «¡PASA!» sale cuando queda este tiempo libre: el de decidirse y el de pasar. */
const TIEMPO_PARA_PASAR = 1.1;
const CHAPUZONES_PARA_PISTA = 2;

export type Casilla = { fila: number; columna: number };
/** `lado` es hacia dónde va el tronco: 1 de izquierda a derecha y -1 al revés. */
export type Paso = { lado: 1 | -1; dobles: boolean; desfase: number; prisa: number };
export type Fila = { tablas: readonly number[]; paso: Paso | null };
export type EstadoPuente = {
  practica: boolean;
  filas: readonly Fila[];
  /** La tabla de la que sale, la tabla a la que va (la misma, si está quieta) y lo que lleva andado, de 0 a 1. */
  desde: Casilla;
  hasta: Casilla;
  andado: number;
  /** Las tablas que le faltan después de esa. */
  camino: readonly Casilla[];
  mira: 1 | -1;
  /** Dónde y cuándo la empujaron, mientras está en el agua. */
  chapuzon: (Casilla & { cuando: number; lado: 1 | -1 }) | null;
  /** Faroles encendidos y cuándo se encendió el último. */
  faroles: number;
  farolEn: number;
  /** La fila de troncos más alta que ya ha cruzado. */
  cruzada: number;
  chapuzones: number;
  seguidos: number;
  tiempo: number;
};
export type Suceso = "avisa" | "cruza" | "empuja" | "farol" | "final";
export type Orden = { ir?: Casilla | null; flecha?: { fila: number; columna: number } | null };
export type Azar = () => number;

export const meta = (estado: Pick<EstadoPuente, "practica">) => estado.practica ? 1 : FAROLES;
export const completado = (estado: Pick<EstadoPuente, "practica" | "faroles">) => estado.faroles >= meta(estado);
export const retoConseguido = (estado: EstadoPuente) => !estado.practica && estado.chapuzones <= CHAPUZONES_DEL_RETO;
export const esFarol = (fila: number) => fila % FILAS_POR_TRAMO === 0;
const misma = (a: Casilla, b: Casilla) => a.fila === b.fila && a.columna === b.columna;
const hayTabla = (filas: readonly Fila[], { fila, columna }: Casilla) => Boolean(filas[fila]?.tablas.includes(columna));
const esPaso = (filas: readonly Fila[], casilla: Casilla) => Boolean(filas[casilla.fila]?.paso);
const TODAS = Array.from({ length: COLUMNAS }, (_, columna) => columna);

/** Un puente que da vueltas: cada descanso lleva de lado hasta la única tabla del paso siguiente. */
export function hacerPuente(practica: boolean, azar: Azar): Fila[] {
  const filas: Fila[] = [{ tablas: TODAS, paso: null }];
  const total = meta({ practica }) * FILAS_POR_TRAMO;
  let columna = Math.floor(azar() * COLUMNAS);
  for (let fila = 1; fila <= total; fila++) {
    const tramo = Math.floor(fila / FILAS_POR_TRAMO);
    if (esFarol(fila)) filas.push({ tablas: TODAS, paso: null });
    else if (fila % 2) {
      const otra = (columna + 1 + Math.floor(azar() * (COLUMNAS - 1))) % COLUMNAS;
      filas.push({ tablas: TODAS.filter((c) => c >= Math.min(columna, otra) && c <= Math.max(columna, otra)), paso: null });
      columna = otra;
    } else {
      // En el primer tramo todos salen de la misma orilla; después, de cualquiera de las dos.
      const lado = tramo > 0 && azar() < 0.5 ? -1 : 1;
      filas.push({ tablas: [columna], paso: { lado, dobles: tramo >= 2, desfase: azar(), prisa: PRISA[Math.min(tramo, PRISA.length - 1)] } });
    }
  }
  return filas;
}

export function empezarPuente(practica: boolean, azar: Azar = Math.random): EstadoPuente {
  const casilla = { fila: 0, columna: 1 };
  return {
    practica, filas: hacerPuente(practica, azar), desde: casilla, hasta: casilla, andado: 1, camino: [], mira: 1,
    chapuzon: null, faroles: 0, farolEn: -9, cruzada: 0, chapuzones: 0, seguidos: 0, tiempo: 0,
  };
}

const cruce = (paso: Paso) => (LLEGADA - SALIDA) / paso.prisa;
export const vuelta = (paso: Paso) => LIBRE + AVISO + cruce(paso) + (paso.dobles ? ENTRE_DOS : 0);

/** Cómo está un paso en un momento: lo que falta para que salga el tronco si ya avisa, y dónde van los que cruzan. */
export function troncos(paso: Paso, tiempo: number): { avisa: boolean; columnas: number[] } {
  const reloj = (tiempo + paso.desfase * vuelta(paso)) % vuelta(paso);
  const salidas = paso.dobles ? [LIBRE + AVISO, LIBRE + AVISO + ENTRE_DOS] : [LIBRE + AVISO];
  const columnas = salidas.map((salida) => reloj - salida).filter((andando) => andando >= 0 && andando <= cruce(paso)).map((andando) => {
    const recorrido = SALIDA + andando * paso.prisa;
    return paso.lado === 1 ? recorrido : COLUMNAS - 1 - recorrido;
  });
  return { avisa: reloj >= LIBRE && reloj < LIBRE + AVISO, columnas };
}

const pilla = (paso: Paso, tiempo: number, columna: number) => troncos(paso, tiempo).columnas.some((tronco) => Math.abs(tronco - columna) < MEDIO_TRONCO + MEDIA_NOA);
/** Si en los próximos segundos no pasa ningún tronco por esa tabla. */
export function libre(paso: Paso, tiempo: number, columna: number, segundos = TIEMPO_PARA_PASAR): boolean {
  for (let luego = 0; luego <= segundos; luego += 0.05) if (pilla(paso, tiempo + luego, columna)) return false;
  return true;
}

/** Dónde está Noa, entre tabla y tabla. */
export const sitio = ({ desde, hasta, andado }: Pick<EstadoPuente, "desde" | "hasta" | "andado">): Casilla =>
  ({ fila: desde.fila + (hasta.fila - desde.fila) * andado, columna: desde.columna + (hasta.columna - desde.columna) * andado });

/** El camino más corto por las tablas, sin contar la de salida; vacío si no se puede llegar. */
function caminoHasta(filas: readonly Fila[], desde: Casilla, destino: Casilla): Casilla[] {
  const clave = ({ fila, columna }: Casilla) => fila * COLUMNAS + columna;
  const antes = new Map<number, Casilla | null>([[clave(desde), null]]);
  const cola = [desde];
  for (let actual = cola.shift(); actual; actual = cola.shift()) {
    if (misma(actual, destino)) {
      const camino: Casilla[] = [];
      for (let paso: Casilla | null = actual; paso && !misma(paso, desde); paso = antes.get(clave(paso)) ?? null) camino.unshift(paso);
      return camino;
    }
    for (const [fila, columna] of [[1, 0], [0, 1], [0, -1], [-1, 0]]) {
      const vecina = { fila: actual.fila + fila, columna: actual.columna + columna };
      if (hayTabla(filas, vecina) && !antes.has(clave(vecina))) { antes.set(clave(vecina), actual); cola.push(vecina); }
    }
  }
  return [];
}

/**
 * Hasta dónde lleva un toque: a esa tabla, pero sin cruzar más de un paso de troncos, para que cada uno se decida.
 * Tocar la tabla de un paso es querer cruzarlo.
 */
export function rumbo(filas: readonly Fila[], desde: Casilla, tocada: Casilla): Casilla[] {
  let destino = tocada;
  if (esPaso(filas, destino)) destino = { ...destino, fila: destino.fila + (tocada.fila >= desde.fila ? 1 : -1) };
  const camino = caminoHasta(filas, desde, destino);
  const pasos = camino.flatMap((casilla, i) => esPaso(filas, casilla) ? [i] : []);
  return pasos.length > 1 ? camino.slice(0, pasos[1]) : camino;
}

/** La tabla más cercana a un punto del puente (en filas y columnas). */
export function tablaCercana(filas: readonly Fila[], punto: Casilla): Casilla {
  let mejor = { fila: 0, columna: 1 }, distancia = Infinity;
  filas.forEach(({ tablas }, fila) => {
    for (const columna of tablas) {
      const lejos = Math.hypot(columna - punto.columna, fila - punto.fila);
      if (lejos < distancia) { distancia = lejos; mejor = { fila, columna }; }
    }
  });
  return mejor;
}

/** El siguiente paso de troncos río arriba y su única tabla. */
function siguientePaso({ filas, hasta }: Pick<EstadoPuente, "filas" | "hasta">): (Casilla & { paso: Paso }) | null {
  for (let fila = hasta.fila + 1; fila < filas.length; fila++) {
    const { paso, tablas } = filas[fila];
    if (paso) return { fila, columna: tablas[0], paso };
  }
  return null;
}

/**
 * La ayuda, en la práctica y tras dos chapuzones seguidos: la tabla a la que ir y, delante de los troncos, si toca
 * esperar o pasar.
 */
export function pista(estado: EstadoPuente): { casilla: Casilla; dice: "espera" | "pasa" | null } | null {
  if (!(estado.practica || estado.seguidos >= CHAPUZONES_PARA_PISTA) || estado.chapuzon || estado.andado < 1 || completado(estado)) return null;
  const paso = siguientePaso(estado);
  const farol = Math.floor(estado.hasta.fila / FILAS_POR_TRAMO + 1) * FILAS_POR_TRAMO;
  if (!paso || paso.fila > farol) return { casilla: { fila: farol, columna: estado.hasta.columna }, dice: null };
  const parada = { fila: paso.fila - 1, columna: paso.columna };
  if (!misma(estado.hasta, parada)) return { casilla: parada, dice: null };
  return { casilla: { fila: paso.fila + 1, columna: paso.columna }, dice: libre(paso.paso, estado.tiempo, paso.columna) ? "pasa" : "espera" };
}

/** Pasa el tiempo: Noa anda hacia donde se le dice, los troncos cruzan y se resuelve si alguno la empuja. */
export function avanzar(antes: EstadoPuente, segundos: number, { ir = null, flecha = null }: Orden = {}): { estado: EstadoPuente; sucesos: Suceso[] } {
  if (completado(antes)) return { estado: antes, sucesos: [] };
  const sucesos: Suceso[] = [];
  let estado: EstadoPuente = { ...antes, tiempo: antes.tiempo + segundos };

  // El lobito del paso siguiente avisa también con un sonido.
  const cerca = siguientePaso(estado);
  if (cerca && cerca.fila - estado.hasta.fila <= 2 && troncos(cerca.paso, estado.tiempo).avisa && !troncos(cerca.paso, antes.tiempo).avisa) sucesos.push("avisa");

  if (estado.chapuzon) {
    if (estado.tiempo - estado.chapuzon.cuando < SEGUNDOS_CHAPUZON) return { estado, sucesos };
    const farol = { fila: estado.faroles * FILAS_POR_TRAMO, columna: 1 };
    return { estado: { ...estado, chapuzon: null, desde: farol, hasta: farol, andado: 1, camino: [] }, sucesos };
  }

  if (ir && hayTabla(estado.filas, ir)) estado = { ...estado, camino: rumbo(estado.filas, estado.hasta, ir) };
  else if (flecha) {
    const vecina = { fila: estado.hasta.fila + flecha.fila, columna: estado.hasta.columna + flecha.columna };
    if (estado.andado >= 1) estado = { ...estado, camino: hayTabla(estado.filas, vecina) ? [vecina] : [] };
  }

  const andado = estado.andado + segundos / SEGUNDOS_PASO;
  if (andado < 1) estado = { ...estado, andado };
  else {
    const llega = estado.andado < 1, { fila } = estado.hasta;
    estado = { ...estado, desde: estado.hasta, andado: 1 };
    if (llega && fila - 1 > estado.cruzada && estado.filas[fila - 1].paso) {
      estado = { ...estado, cruzada: fila - 1, seguidos: 0 };
      sucesos.push("cruza");
    }
    if (llega && esFarol(fila) && fila / FILAS_POR_TRAMO > estado.faroles) {
      // En el farol se para: así se ve la travesura del Gran Lobo.
      estado = { ...estado, faroles: fila / FILAS_POR_TRAMO, farolEn: estado.tiempo, camino: [], seguidos: 0 };
      sucesos.push(completado(estado) ? "final" : "farol");
      return { estado, sucesos };
    }
    const [siguiente, ...resto] = estado.camino;
    if (siguiente) {
      const lado = siguiente.columna - estado.hasta.columna;
      estado = { ...estado, hasta: siguiente, camino: resto, andado: llega ? Math.min(0.99, andado - 1) : 0, mira: lado ? (lado > 0 ? 1 : -1) : estado.mira };
    }
  }

  const { fila, columna } = sitio(estado), encima = Math.round(fila), paso = estado.filas[encima].paso;
  if (paso && pilla(paso, estado.tiempo, columna)) {
    estado = {
      ...estado, chapuzon: { fila: encima, columna, cuando: estado.tiempo, lado: paso.lado }, camino: [],
      chapuzones: estado.chapuzones + 1, seguidos: estado.seguidos + 1,
    };
    sucesos.push("empuja");
  }
  return { estado, sucesos };
}
