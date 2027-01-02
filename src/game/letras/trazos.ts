/** Cómo se traza cada letra, en un cuadro de 100 × 120: un trazo por cada vez que se levanta el dedo, en orden y con su dirección. */
export type Punto = readonly [number, number];
export type Trazo = readonly Punto[];

/** Arco de elipse de `desde` a `hasta` grados (0, a la derecha; 90, abajo). */
const arco = (cx: number, cy: number, rx: number, ry: number, desde: number, hasta: number): Punto[] =>
  Array.from({ length: 25 }, (_, n) => {
    const angulo = (desde + (hasta - desde) * n / 24) * Math.PI / 180;
    return [cx + rx * Math.cos(angulo), cy + ry * Math.sin(angulo)] as const;
  });

const TRAZOS: Readonly<Record<string, readonly Trazo[]>> = {
  a: [[[50, 12], [14, 108]], [[50, 12], [86, 108]], [[28, 72], [72, 72]]],
  e: [[[24, 12], [24, 108]], [[24, 12], [78, 12]], [[24, 60], [70, 60]], [[24, 108], [78, 108]]],
  i: [[[50, 12], [50, 108]]],
  o: [arco(50, 60, 37, 48, -90, -450)],
  u: [[[18, 12], ...arco(50, 74, 32, 34, 180, 0), [82, 12]]],
  m: [[[14, 12], [14, 108]], [[14, 12], [50, 70], [86, 12], [86, 108]]],
  p: [[[26, 12], [26, 108]], [[26, 12], ...arco(50, 38, 28, 26, -90, 90), [26, 64]]],
  l: [[[26, 12], [26, 108], [78, 108]]],
  t: [[[12, 12], [88, 12]], [[50, 12], [50, 108]]],
  s: [[...arco(50, 36, 28, 24, -35, -270), ...arco(50, 84, 28, 24, -90, 145)]],
};

export const tieneTrazo = (letra: string) => Object.hasOwn(TRAZOS, letra);

/** Separación entre los puntos con los que se compara. */
const PASO = 4;

/** El trazo en puntos seguidos y a la misma distancia. */
function seguido(trazo: Trazo): Punto[] {
  const puntos: Punto[] = [trazo[0]];
  for (let n = 1; n < trazo.length; n++) {
    const [ax, ay] = trazo[n - 1], [bx, by] = trazo[n];
    const trozos = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / PASO));
    for (let k = 1; k <= trozos; k++) puntos.push([ax + (bx - ax) * k / trozos, ay + (by - ay) * k / trozos]);
  }
  return puntos;
}

export const trazosDe = (letra: string) => TRAZOS[letra].map(seguido);

/** Lo que puede separarse lo dibujado de la letra, y lo que se perdona al hacerla de memoria. Es un dedo de cinco años. */
const CERCA = 14;
const CERCA_DE_MEMORIA = 15;
/** La parte del dibujo que tiene que caer sobre la letra. */
const ENCIMA = 0.8;
/** Puntos juntos fuera de la letra que ya no son un temblor, sino un trazo de otra (la tapa que hace O de una U). */
const DE_MAS = 8;
/** Más tinta que esto (en veces la letra) es un garabato, aunque la tape entera. */
const TINTA_DE_MAS = 2.2;
/** Puntos seguidos de la letra sin pintar que ya son un trozo que falta. */
const TROZO = 3;
/** Un toque suelto o la palma de la mano: ni se pinta ni cuenta. */
const TOQUE = 6;
/** De memoria se puede hacer más pequeña, pero no como un punto. */
const ALTO_MINIMO = 30;

const largo = (puntos: Trazo) => puntos.slice(1).reduce((suma, [x, y], n) => suma + Math.hypot(x - puntos[n][0], y - puntos[n][1]), 0);
const caja = (puntos: readonly Punto[]) => {
  const xs = puntos.map(([x]) => x), ys = puntos.map(([, y]) => y);
  const [x, y] = [Math.min(...xs), Math.min(...ys)];
  return { x, y, ancho: Math.max(...xs) - x, alto: Math.max(...ys) - y };
};

/** El dedo manda los puntos muy juntos si va despacio: se quedan los que están a un paso, para que no pesen más ni sumen temblor. */
function limpio(trazo: Trazo): Punto[] {
  const puntos: Punto[] = [trazo[0]];
  for (const punto of trazo.slice(1)) {
    const [x, y] = puntos[puntos.length - 1];
    if (Math.hypot(punto[0] - x, punto[1] - y) >= PASO) puntos.push(punto);
  }
  return puntos;
}

/** Lleva lo dibujado al sitio y tamaño de la letra, sin estirarlo tanto que parezca otra. */
function encajar(tinta: readonly Punto[][], letra: readonly Punto[]): Punto[][] {
  const de = caja(tinta.flat()), a = caja(letra);
  const alto = a.alto / de.alto;
  const ancho = Math.min(alto * 1.4, Math.max(alto * 0.75, a.ancho / Math.max(de.ancho, 1)));
  return tinta.map((trazo) => trazo.map(([x, y]) => [
    a.x + a.ancho / 2 + (x - de.x - de.ancho / 2) * ancho,
    a.y + (y - de.y) * alto,
  ] as const));
}

/** Cuántos puntos tiene el grupo más grande de los que se tocan, sean o no del mismo trazo. */
function mayorGrupo(puntos: readonly Punto[]): number {
  const quedan = new Set(puntos);
  let mayor = 0;
  for (const primero of quedan) {
    quedan.delete(primero);
    const grupo = [primero];
    for (const [x, y] of grupo) for (const otro of quedan) {
      if (Math.hypot(otro[0] - x, otro[1] - y) > PASO * 1.6) continue;
      quedan.delete(otro);
      grupo.push(otro);
    }
    mayor = Math.max(mayor, grupo.length);
  }
  return mayor;
}

export type Juicio =
  | { como: "nada" }
  | { como: "bien" }
  /** Va bien, pero quedan trozos por hacer. */
  | { como: "falta"; trozos: Punto[][] }
  /** Se ha salido o es un garabato. */
  | { como: "fuera" };

/** Cómo ha quedado una letra dibujada a mano alzada: da igual el orden, la dirección y cuántas veces se levante el dedo. */
export function juzgarLetra(letra: readonly Trazo[], dibujo: readonly Trazo[], deMemoria = false): Juicio {
  let tinta = dibujo.map(limpio).filter((trazo) => largo(trazo) >= TOQUE);
  if (!tinta.length) return { como: "nada" };
  const modelo = letra.flat();
  if (deMemoria) {
    if (caja(tinta.flat()).alto < ALTO_MINIMO) return { como: "fuera" };
    tinta = encajar(tinta, modelo);
  }
  const cerca = deMemoria ? CERCA_DE_MEMORIA : CERCA;
  const junto = ([x, y]: Punto, otros: readonly Punto[]) => otros.some(([ox, oy]) => Math.hypot(ox - x, oy - y) <= cerca);
  const puntos = tinta.map(seguido);
  const todos = puntos.flat();
  const suma = (trazos: readonly Trazo[]) => trazos.reduce((total, trazo) => total + largo(trazo), 0);
  if (suma(tinta) > suma(letra) * TINTA_DE_MAS) return { como: "fuera" };
  const deMas = todos.filter((punto) => !junto(punto, modelo));
  if (deMas.length > todos.length * (1 - ENCIMA) || mayorGrupo(deMas) >= DE_MAS) return { como: "fuera" };

  const trozos: Punto[][] = [];
  for (const trazo of letra) {
    let hueco: Punto[] = [];
    for (const punto of [...trazo, null]) {
      if (punto && !junto(punto, todos)) { hueco.push(punto); continue; }
      if (hueco.length >= TROZO) trozos.push(hueco);
      hueco = [];
    }
  }
  return trozos.length ? { como: "falta", trozos } : { como: "bien" };
}
