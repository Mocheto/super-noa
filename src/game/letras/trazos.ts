/** Cómo se traza cada letra, en un cuadro de 100 × 120: un trazo por cada vez que se levanta el dedo, en orden y con su dirección. */
type Punto = readonly [number, number];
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
  s: [[...arco(50, 36, 28, 24, -35, -270), ...arco(50, 84, 28, 24, -90, 145)]],
};

export const tieneTrazo = (letra: string) => Object.hasOwn(TRAZOS, letra);

/** Separación entre los puntos que hay que ir pasando. */
const PASO = 4;
/** Lo que puede separarse el dedo del trazo. Generoso: es un dedo de cinco años. */
export const MARGEN = 17;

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

/**
 * Hasta qué punto del trazo se ha llegado con el dedo en (x, y). Solo mira un poco por delante, así que no se puede
 * saltar de una punta a otra; salirse no borra nada: se sigue desde donde se dejó.
 */
export function avanzarTrazo(puntos: readonly Punto[], llegado: number, x: number, y: number): number {
  const vista = 8;
  let nuevo = llegado;
  for (let n = llegado; n < Math.min(puntos.length, llegado + vista); n++) {
    if (Math.hypot(puntos[n][0] - x, puntos[n][1] - y) <= MARGEN) nuevo = n + 1;
  }
  return nuevo;
}
