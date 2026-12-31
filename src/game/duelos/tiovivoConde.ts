/**
 * «EL TIOVIVO DEL CONDE VAMPIRO» (issue 649; reglas del boceto de #646): reglas puras. El tiovivo del castillo gira bajo
 * los pies de Noa y trae calabazas, libros y fantasmas traviesos: se saltan con un solo botón. Cada salto llena un cuarto
 * de luna y, con cada luna llena, el Conde hace una travesura. Al chocar solo se marea un momento: ni reloj ni perder.
 * Los sitios van en ángulos (0 es delante, donde está Noa), así que no dependen de la forma de la pantalla.
 */
export const LUNAS = 3;
export const SALTOS_POR_LUNA = 4;
/** Con estos choques como mucho se consigue el reto. */
export const CHOQUES_DEL_RETO = 2;
/** Lo que gira el tiovivo con cada luna, en radianes por segundo; la práctica va aún más despacio. */
const GIROS = [0.62, 0.74, 0.86];
const GIRO_PRACTICA = 0.55;
/** Los fantasmas flotan un poco más deprisa que lo que va sobre el suelo. */
const PRISA_FANTASMA = 1.25;
/** Por detrás del Conde, donde aparece cada cosa. */
export const LEJOS = 2.5;
/** A esta distancia toca a Noa, si no está bastante alta (de 0 a 1). */
export const CERCA = 0.09;
const ALTURA_LIBRE = 0.3;
export const SEGUNDOS_SALTO = 1.1;
/** Un toque justo antes de aterrizar también vale. */
const TOQUE_ADELANTADO = 0.2;
export const SEGUNDOS_MAREO = 0.9;
/** Entre una cosa y la siguiente, al llegar a Noa. */
const HUECO_MINIMO = 2;
const HUECO_DE_MAS = 1.1;
/** Descanso tras una luna llena, mientras el Conde hace su travesura. */
const DESCANSO = 1.2;
/** Con este tiempo por delante se enseña «¡SALTA!»: siempre a tiempo de pasar por encima. */
const PISTA = { desde: 0.85, hasta: 0.3 };
const CHOQUES_PARA_PISTA = 2;

export type TipoCosa = "calabaza" | "libros" | "fantasma";
/** `falta` es el ángulo que le queda hasta Noa: negativo cuando ya ha pasado. */
export type Cosa = { id: number; tipo: TipoCosa; falta: number; estado: "viene" | "saltada" | "chocada" };
export type EstadoTiovivo = {
  practica: boolean;
  /** 1: las cosas llegan por la derecha; -1: por la izquierda. */
  sentido: 1 | -1;
  /** Velocidad del suelo, con signo: cambia poco a poco al cambiar de sentido. */
  velocidad: number;
  /** Lo que ha girado el tiovivo, para dibujarlo. */
  vuelta: number;
  cosas: Cosa[];
  proxima: { tipo: TipoCosa; llegada: number };
  /** Segundos desde que saltó, o `null` si está en el suelo. */
  salto: number | null;
  /** Hasta cuándo vale el toque que llegó en el aire. */
  toque: number;
  /** Hasta cuándo está mareada. */
  mareo: number;
  saltos: number;
  choques: number;
  choquesSeguidos: number;
  tiempo: number;
  siguiente: number;
};
export type Suceso = "salta" | "pasa" | "choca" | "travesura" | "final";
export type Azar = () => number;

export const meta = (estado: Pick<EstadoTiovivo, "practica">) => (estado.practica ? 1 : LUNAS) * SALTOS_POR_LUNA;
export const completado = (estado: EstadoTiovivo) => estado.saltos >= meta(estado);
export const retoConseguido = (estado: EstadoTiovivo) => !estado.practica && estado.choques <= CHOQUES_DEL_RETO;
/** Lunas ya llenas. */
export const lunas = (estado: Pick<EstadoTiovivo, "saltos">) => Math.floor(estado.saltos / SALTOS_POR_LUNA);
/** Lo alta que está Noa, de 0 a 1. */
export const altura = ({ salto }: Pick<EstadoTiovivo, "salto">) => salto === null ? 0 : 4 * (salto / SEGUNDOS_SALTO) * (1 - salto / SEGUNDOS_SALTO);

const giro = (estado: Pick<EstadoTiovivo, "practica" | "saltos">) => estado.practica ? GIRO_PRACTICA : GIROS[Math.min(lunas(estado), GIROS.length - 1)];
const rapidez = (tipo: TipoCosa, suelo: number) => suelo * (tipo === "fantasma" ? PRISA_FANTASMA : 1);

/** Los fantasmas llegan con la primera luna llena; al menos una de cada dos cosas sigue yendo por el suelo. */
function elegir(estado: Pick<EstadoTiovivo, "practica" | "saltos">, antes: TipoCosa | null, azar: Azar): TipoCosa {
  if (estado.practica) return "calabaza";
  if (lunas(estado) > 0 && antes !== "fantasma" && azar() < 0.6) return "fantasma";
  return azar() < 0.5 ? "calabaza" : "libros";
}

export function empezarTiovivo(practica: boolean, azar: Azar = Math.random): EstadoTiovivo {
  const velocidad = giro({ practica, saltos: 0 });
  return {
    practica, sentido: 1, velocidad, vuelta: 0, cosas: [], proxima: { tipo: elegir({ practica, saltos: 0 }, null, azar), llegada: LEJOS / velocidad + 0.5 },
    salto: null, toque: -1, mareo: 0, saltos: 0, choques: 0, choquesSeguidos: 0, tiempo: 0, siguiente: 0,
  };
}

/** Si toca enseñar «¡SALTA!»: en la práctica y cuando Noa lleva dos choques seguidos. */
export function hayPista(estado: EstadoTiovivo): boolean {
  if (estado.salto !== null || !(estado.practica || estado.choquesSeguidos >= CHOQUES_PARA_PISTA)) return false;
  return estado.cosas.some((cosa) => {
    const segundos = cosa.falta / rapidez(cosa.tipo, giro(estado));
    return cosa.estado === "viene" && segundos <= PISTA.desde && segundos >= PISTA.hasta;
  });
}

/** Pasa el tiempo: gira el suelo, Noa salta si se le pide y se resuelve lo que llega hasta ella. */
export function avanzar(antes: EstadoTiovivo, segundos: number, saltar: boolean, azar: Azar = Math.random): { estado: EstadoTiovivo; sucesos: Suceso[] } {
  if (completado(antes)) return { estado: antes, sucesos: [] };
  const sucesos: Suceso[] = [];
  const tiempo = antes.tiempo + segundos;
  const suelo = giro(antes);

  let salto = antes.salto === null ? null : antes.salto + segundos;
  if (salto !== null && salto >= SEGUNDOS_SALTO) salto = null;
  let toque = saltar ? tiempo + TOQUE_ADELANTADO : antes.toque;
  if (salto === null && toque >= tiempo) { salto = 0; toque = -1; sucesos.push("salta"); }

  const velocidad = antes.velocidad + (antes.sentido * suelo - antes.velocidad) * Math.min(1, segundos * 4);
  let estado: EstadoTiovivo = {
    ...antes, tiempo, salto, toque, velocidad, vuelta: antes.vuelta + velocidad * segundos,
    cosas: antes.cosas.map((cosa) => ({ ...cosa, falta: cosa.falta - rapidez(cosa.tipo, suelo) * segundos })).filter((cosa) => cosa.falta > -LEJOS),
  };

  // Sale con el tiempo justo para llegar cuando le toca, aunque los fantasmas vayan más deprisa.
  const { proxima } = estado;
  if (tiempo >= proxima.llegada - LEJOS / rapidez(proxima.tipo, suelo)) {
    estado = {
      ...estado, siguiente: estado.siguiente + 1, cosas: [...estado.cosas, { id: estado.siguiente, tipo: proxima.tipo, falta: LEJOS, estado: "viene" }],
      proxima: { tipo: elegir(estado, proxima.tipo, azar), llegada: proxima.llegada + HUECO_MINIMO + azar() * HUECO_DE_MAS },
    };
  }

  const cosa = estado.cosas.find((otra) => otra.estado === "viene" && otra.falta < CERCA);
  if (!cosa) return { estado, sucesos };
  const marcar = (como: Cosa["estado"]) => estado.cosas.map((otra) => otra.id === cosa.id ? { ...otra, estado: como } : otra);
  if (cosa.falta <= -CERCA) {
    estado = { ...estado, cosas: marcar("saltada"), saltos: estado.saltos + 1, choquesSeguidos: 0 };
    sucesos.push("pasa");
    if (completado(estado)) sucesos.push("final");
    else if (estado.saltos % SALTOS_POR_LUNA === 0) {
      // Luna llena: lo que venía desaparece, todo va algo más deprisa y con la segunda el tiovivo gira al revés.
      const tipo = lunas(estado) === 1 ? "fantasma" : elegir(estado, null, azar);
      estado = {
        ...estado, sentido: lunas(estado) === 2 ? -1 : 1, cosas: [],
        proxima: { tipo, llegada: tiempo + DESCANSO + LEJOS / rapidez(tipo, giro(estado)) },
      };
      sucesos.push("travesura");
    }
  } else if (altura(estado) < ALTURA_LIBRE) {
    estado = { ...estado, cosas: marcar("chocada"), choques: estado.choques + 1, choquesSeguidos: estado.choquesSeguidos + 1, mareo: tiempo + SEGUNDOS_MAREO };
    sucesos.push("choca");
  }
  return { estado, sucesos };
}
