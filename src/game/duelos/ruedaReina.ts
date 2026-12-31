/**
 * «LA RUEDA DE LA REINA ARCOÍRIS» (issue 730; propuesta de #727): reglas puras. De una nube caen gotas de color y Noa gira
 * una rueda para que caigan en su color. Cada acierto pinta su franja del arcoíris y hay que pintar tres, cada uno con más
 * colores. En el segundo la Reina sopla y la rueda se mueve; en el tercero caen dos gotas a la vez. Una gota en otro color
 * rebota y vuelve más tarde: ni reloj ni perder.
 */
export type ColorId = "rojo" | "naranja" | "amarillo" | "verde" | "azul" | "violeta";
/** Las franjas de cada arcoíris, de fuera adentro; en ese orden van también en la rueda. */
export const ARCOIRIS: readonly (readonly ColorId[])[] = [
  ["rojo", "amarillo", "azul"],
  ["rojo", "amarillo", "verde", "azul"],
  ["rojo", "naranja", "amarillo", "verde", "azul", "violeta"],
];
/** Con estos fallos como mucho se consigue el reto. */
export const FALLOS_DEL_RETO = 2;
/** Lo que tarda en caer una gota con cada arcoíris; con su color ya arriba baja más deprisa, para no esperar. */
export const CAIDA = [4, 4.2, 4.8] as const;
const DEPRISA = 2.4;
/** Lo que hay que tener quieto su color arriba para que baje deprisa. */
const QUIETA = 0.3;
/** Tras dos fallos seguidos las gotas caen más despacio y sale la ayuda. */
const DESPACIO = 0.65;
const FALLOS_PARA_AYUDA = 2;
/** Una vuelta entera de la rueda, girando sola hasta donde se le ha pedido. */
const SEGUNDOS_VUELTA = 0.9;
/** La Reina sopla cuando la gota va por aquí: da tiempo a volver a girar. */
const SOPLA_EN = 0.25;
/** Con el tercer arcoíris, la segunda gota sale cuando la primera va por aquí. */
const SEGUNDA_GOTA = 0.6;
const RESPIRO = 0.7;
/** Lo que se mira el arcoíris terminado antes del siguiente. */
export const DESCANSO = 2.4;

/** `caida` va de 0 (en la nube) a 1 (en la rueda). */
export type Gota = { id: number; color: ColorId; caida: number; sopla: boolean };
export type EstadoRueda = {
  practica: boolean;
  /** Arcoíris que se está pintando, desde 0. */
  ronda: number;
  /** Franjas ya pintadas de ese arcoíris. */
  pintadas: ColorId[];
  /** Cuánto ha girado la rueda, en gajos: el gajo de arriba es `giro` redondeado. Puede pasar de una vuelta. */
  giro: number;
  destino: number;
  /** Noa la tiene cogida con el dedo. */
  cogida: boolean;
  /** Desde cuándo está quieta. */
  quietaDesde: number;
  gotas: Gota[];
  /** Cuándo puede salir otra gota. */
  proxima: number;
  ultima: ColorId | null;
  salidas: number;
  fallos: number;
  fallosSeguidos: number;
  /** Cuándo sopló la Reina y cuándo se terminó el último arcoíris. */
  soplo: number;
  terminado: number;
  tiempo: number;
};
export type Suceso = "cae" | "gira" | "sopla" | "acierta" | "falla" | "arcoiris" | "final";
/** `girar` son gajos (positivo trae los de la derecha), `traer` pone arriba un gajo y `llevar` es la rueda cogida con el dedo (null al soltarla). */
export type Orden = { girar?: number; traer?: number; llevar?: number | null };
export type Azar = () => number;
/** Dónde ha caído una gota, para dibujarlo. */
export type Caida = { color: ColorId; bien: boolean };

const resto = (n: number, total: number) => ((n % total) + total) % total;
const rondas = (estado: Pick<EstadoRueda, "practica">) => estado.practica ? 1 : ARCOIRIS.length;
export const colores = (estado: Pick<EstadoRueda, "ronda">) => ARCOIRIS[Math.min(estado.ronda, ARCOIRIS.length - 1)];
export const meta = (estado: Pick<EstadoRueda, "practica">) => ARCOIRIS.slice(0, rondas(estado)).reduce((suma, franjas) => suma + franjas.length, 0);
export const aciertos = (estado: Pick<EstadoRueda, "ronda" | "pintadas">) => ARCOIRIS.slice(0, estado.ronda).reduce((suma, franjas) => suma + franjas.length, 0) + estado.pintadas.length;
export const completado = (estado: EstadoRueda) => aciertos(estado) >= meta(estado);
export const retoConseguido = (estado: EstadoRueda) => !estado.practica && estado.fallos <= FALLOS_DEL_RETO;
/** El arcoíris está entero y se está mirando. */
export const descansa = (estado: EstadoRueda) => estado.pintadas.length === colores(estado).length;
/** El color de arriba. Girando sola vale adonde va: quien ha tocado a tiempo, acierta. */
export const arriba = (estado: Pick<EstadoRueda, "ronda" | "giro" | "destino" | "cogida">) => {
  const franjas = colores(estado);
  return franjas[resto(Math.round(estado.cogida ? estado.giro : estado.destino), franjas.length)];
};
/** Cuántos gajos hay que girar, por el lado corto, para poner arriba ese. */
export function giroHasta(estado: Pick<EstadoRueda, "ronda" | "destino">, gajo: number) {
  const total = colores(estado).length, falta = resto(gajo - Math.round(estado.destino), total);
  return falta > total / 2 ? falta - total : falta;
}
/** La primera gota que va a llegar. */
export const primera = (estado: Pick<EstadoRueda, "gotas">) => estado.gotas.reduce<Gota | null>((antes, gota) => !antes || gota.caida > antes.caida ? gota : antes, null);

export function empezarRueda(practica: boolean): EstadoRueda {
  return {
    practica, ronda: 0, pintadas: [], giro: 0, destino: 0, cogida: false, quietaDesde: 0, gotas: [], proxima: 1, ultima: null, salidas: 0,
    fallos: 0, fallosSeguidos: 0, soplo: -9, terminado: -9, tiempo: 0,
  };
}

const conAyuda = (estado: Pick<EstadoRueda, "practica" | "fallosSeguidos">) => estado.practica || estado.fallosSeguidos >= FALLOS_PARA_AYUDA;
/** Qué gajo conviene poner arriba y hacia dónde (0 si ya está), en la práctica y tras dos fallos seguidos. */
export function pista(estado: EstadoRueda): { gajo: number; lado: -1 | 0 | 1 } | null {
  const gota = primera(estado);
  if (!gota || !conAyuda(estado) || completado(estado)) return null;
  const gajo = colores(estado).indexOf(gota.color);
  return { gajo, lado: Math.sign(giroHasta({ ...estado, destino: estado.cogida ? estado.giro : estado.destino }, gajo)) as -1 | 0 | 1 };
}

/** Pasa el tiempo: gira la rueda, caen las gotas, la Reina sopla y se resuelve lo que llega. */
export function avanzar(antes: EstadoRueda, segundos: number, orden: Orden = {}, azar: Azar = Math.random): { estado: EstadoRueda; sucesos: Suceso[]; caidas: Caida[] } {
  if (completado(antes)) return { estado: antes, sucesos: [], caidas: [] };
  const sucesos: Suceso[] = [], caidas: Caida[] = [];
  const estado: EstadoRueda = { ...antes, tiempo: antes.tiempo + segundos, gotas: antes.gotas.map((gota) => ({ ...gota })) };
  const { tiempo } = estado;

  if (descansa(estado)) {
    // La rueda del siguiente arcoíris tiene más gajos y empieza derecha.
    if (tiempo - estado.terminado >= DESCANSO) Object.assign(estado, { ronda: estado.ronda + 1, pintadas: [], giro: 0, destino: 0, cogida: false, quietaDesde: tiempo, proxima: tiempo + RESPIRO, ultima: null, salidas: 0 });
    return { estado, sucesos, caidas };
  }
  const franjas = colores(estado), total = franjas.length;

  // La rueda.
  const estaba = Math.round(estado.giro);
  if (orden.llevar !== undefined) {
    if (orden.llevar === null) { estado.cogida = false; estado.destino = Math.round(estado.giro); }
    else { estado.cogida = true; estado.giro = orden.llevar; estado.destino = Math.round(orden.llevar); }
  }
  if (orden.traer !== undefined) estado.destino += giroHasta(estado, orden.traer);
  if (orden.girar) estado.destino += orden.girar;
  if (!estado.cogida) {
    const falta = estado.destino - estado.giro, paso = segundos * total / SEGUNDOS_VUELTA;
    estado.giro = Math.abs(falta) <= paso ? estado.destino : estado.giro + Math.sign(falta) * paso;
  }
  if (Math.round(estado.giro) !== estaba) sucesos.push("gira");
  if (Math.round(estado.giro) !== estaba || estado.giro !== estado.destino && !estado.cogida) estado.quietaDesde = tiempo;

  // Las gotas. Solo la primera baja deprisa.
  const delante = primera(estado), lista = tiempo - estado.quietaDesde >= QUIETA;
  for (const gota of estado.gotas) {
    const deprisa = gota === delante && !gota.sopla && lista && arriba(estado) === gota.color;
    gota.caida += segundos / CAIDA[estado.ronda] * (deprisa ? DEPRISA : conAyuda(estado) ? DESPACIO : 1);
    if (gota.sopla && gota.caida >= SOPLA_EN) {
      gota.sopla = false;
      // Con la rueda bien cogida, el soplido no la mueve.
      if (!estado.cogida) { estado.destino += azar() < 0.5 ? -1 : 1; estado.quietaDesde = tiempo; }
      estado.soplo = tiempo;
      sucesos.push("sopla");
    }
  }
  for (const gota of estado.gotas.filter(({ caida }) => caida >= 1)) {
    const bien = arriba(estado) === gota.color;
    estado.gotas = estado.gotas.filter((otra) => otra !== gota);
    estado.proxima = Math.max(estado.proxima, tiempo + RESPIRO);
    caidas.push({ color: gota.color, bien });
    if (!bien) { estado.fallos += 1; estado.fallosSeguidos += 1; sucesos.push("falla"); continue; }
    estado.fallosSeguidos = 0;
    estado.pintadas = [...estado.pintadas, gota.color];
    sucesos.push("acierta");
    if (completado(estado)) sucesos.push("final");
    else if (descansa(estado)) { estado.terminado = tiempo; sucesos.push("arcoiris"); }
  }

  // Otra gota, de un color sin pintar y, si se puede, que no sea el de arriba.
  const dos = estado.ronda === 2 && !conAyuda(estado), ultima = primera(estado);
  const cabe = !estado.gotas.length ? tiempo >= estado.proxima : dos && estado.gotas.length < 2 && ultima!.caida >= SEGUNDA_GOTA;
  if (cabe && !descansa(estado)) {
    const quedan = franjas.filter((color) => !estado.pintadas.includes(color) && !estado.gotas.some((gota) => gota.color === color));
    const otros = quedan.filter((color) => color !== arriba(estado) && color !== estado.ultima);
    const entre = otros.length ? otros : quedan;
    if (entre.length) {
      const color = entre[Math.floor(azar() * entre.length)];
      estado.gotas.push({ id: estado.salidas, color, caida: 0, sopla: estado.ronda === 1 && estado.salidas % 2 === 1 });
      estado.ultima = color; estado.salidas += 1;
      sucesos.push("cae");
    }
  }
  return { estado, sucesos, caidas };
}
