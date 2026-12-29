/**
 * «LOS COFRES DE DON ALETA» (issue 641; reglas decididas en #638): reglas puras. Noa baja a por los cofres de uno en uno
 * y los sube al barco. Si choca con un bicho del mar se le cae el cofre, y cada dos cofres Don Aleta mueve el barco y
 * manda otro bicho. Sin aire, sin reloj y sin perder.
 * Las medidas van en unidades de la escena, que cambia de forma con la pantalla (`mundoPara`).
 */
export const COFRES = 6;
export const COFRES_PRACTICA = 2;
/** Cofres a la vista en el fondo, como mucho. */
export const A_LA_VISTA = 3;
export const COFRES_POR_TRAVESURA = 2;
/** Con estos choques como mucho se consigue el reto. */
export const CHOQUES_DEL_RETO = 2;
export const BICHOS = 4;
const VELOCIDAD_NOA = 270;
const VELOCIDAD_BICHO = 100;
const VELOCIDAD_BARCO = 200;
/** Tras un choque: segundos sin que otro bicho la toque, y los primeros en que rebota sin hacer caso al dedo. */
const RESPIRO = 2;
const REBOTE = 0.4;
/** Margen de los bordes que no pisa el barco, y medio ancho en el que recoge el cofre. */
const MARGEN_BARCO = 140;
export const MEDIO_BARCO = 130;
/** Hasta esta hondura bajo la superficie basta para dejar el cofre: que no haga falta afinar. */
export const HONDURA_BARCO = 110;

export type Punto = { x: number; y: number };
/** La escena: `agua` es la altura de la superficie. */
export type Mundo = { ancho: number; alto: number; agua: number };
export type TipoBicho = "pez" | "calamar" | "erizo";
export type Bicho = { id: number; tipo: TipoBicho; x: number; y: number; base: number; hacia: 1 | -1; fase: number };
export type Cofre = { id: number; x: number; y: number; fondo: number };
export type EstadoCofres = {
  mundo: Mundo;
  noa: Punto & { vx: number; vy: number; mira: 1 | -1; respiro: number };
  /** Identificador del cofre que lleva Noa. */
  lleva: number | null;
  cofres: Cofre[];
  bichos: Bicho[];
  barco: { x: number; destino: number };
  subidos: number;
  choques: number;
  tiempo: number;
  siguiente: number;
  practica: boolean;
};
export type Suceso = "coge" | "choca" | "entrega" | "travesura" | "final";
/** Lo que pide la jugadora: ir a un sitio (el dedo) o en una dirección (teclado y mando). */
export type Mando = { destino?: Punto | null; direccion?: Punto | null };
export type Azar = () => number;

export const meta = (estado: Pick<EstadoCofres, "practica">) => estado.practica ? COFRES_PRACTICA : COFRES;
export const completado = (estado: EstadoCofres) => estado.subidos >= meta(estado);
export const retoConseguido = (estado: EstadoCofres) => !estado.practica && estado.choques <= CHOQUES_DEL_RETO;

const entre = (valor: number, minimo: number, maximo: number) => Math.max(minimo, Math.min(maximo, valor));

/** La escena para un hueco de pantalla: 800 de ancho en vertical y 640 de alto en apaisado. */
export function mundoPara(ancho: number, alto: number): Mundo {
  if (!(ancho > 0 && alto > 0)) return { ancho: 800, alto: 1200, agua: 288 };
  if (ancho < alto) { const altura = Math.round(800 * alto / ancho); return { ancho: 800, alto: altura, agua: Math.round(altura * 0.24) }; }
  return { ancho: Math.round(640 * ancho / alto), alto: 640, agua: 192 };
}

const alturaErizo = (mundo: Mundo) => mundo.alto - 60;
const alturaCofre = (mundo: Mundo, id: number) => mundo.alto - 70 - (id % 2) * 40;

function nuevoBicho(id: number, mundo: Mundo, azar: Azar): Bicho {
  const base = mundo.agua + 110 + (id * 137) % Math.max(80, mundo.alto - mundo.agua - 240);
  const hacia = id % 2 ? 1 : -1;
  return { id, tipo: id % 3 === 2 ? "calamar" : "pez", x: hacia === 1 ? -80 : mundo.ancho + 80, y: base, base, hacia, fase: azar() * 6 };
}

/** Repone los cofres del fondo; de varios sitios al azar, el más despejado de erizos y de otros cofres. */
function reponer(estado: EstadoCofres, azar: Azar): EstadoCofres {
  const cofres = [...estado.cofres];
  let { siguiente } = estado;
  while (cofres.length < Math.min(A_LA_VISTA, meta(estado) - estado.subidos)) {
    let x = estado.mundo.ancho / 2, mejor = -Infinity;
    for (let i = 0; i < 40; i++) {
      const sitio = 60 + azar() * (estado.mundo.ancho - 120);
      const hueco = Math.min(120, ...cofres.map((cofre) => Math.abs(cofre.x - sitio) - 20),
        ...estado.bichos.filter((bicho) => bicho.tipo === "erizo").map((erizo) => Math.abs(erizo.x - sitio) - 15));
      if (hueco > mejor) { mejor = hueco; x = sitio; }
    }
    const fondo = alturaCofre(estado.mundo, siguiente);
    cofres.push({ id: siguiente++, x, y: fondo, fondo });
  }
  return { ...estado, cofres, siguiente };
}

export function empezarCofres(mundo: Mundo, practica: boolean, azar: Azar = Math.random): EstadoCofres {
  // En la práctica solo hay un pez y ningún erizo.
  const cuantos = practica ? 1 : BICHOS;
  const bichos = Array.from({ length: cuantos }, (_, id) => ({ ...nuevoBicho(id, mundo, azar), x: (id + 0.5) * mundo.ancho / cuantos }));
  // Que ninguno empiece encima de Noa, que sale del centro.
  if (practica) bichos[0].x = mundo.ancho * 0.15;
  if (!practica) for (const parte of [0.25, 0.75]) {
    bichos.push({ id: bichos.length, tipo: "erizo", x: mundo.ancho * parte, y: alturaErizo(mundo), base: alturaErizo(mundo), hacia: 1, fase: 0 });
  }
  return reponer({
    mundo, noa: { x: mundo.ancho / 2, y: mundo.agua + 40, vx: 0, vy: 0, mira: 1, respiro: 0 }, lleva: null, cofres: [], bichos,
    barco: { x: mundo.ancho / 2, destino: mundo.ancho / 2 }, subidos: 0, choques: 0, tiempo: 0, siguiente: 0, practica,
  }, azar);
}

/** La pantalla cambia de forma (se gira la tableta): todo conserva su sitio en proporción. */
export function adaptar(estado: EstadoCofres, mundo: Mundo): EstadoCofres {
  const antes = estado.mundo;
  if (antes.ancho === mundo.ancho && antes.alto === mundo.alto) return estado;
  const x = (valor: number) => valor * mundo.ancho / antes.ancho;
  const y = (valor: number) => mundo.agua + (valor - antes.agua) * (mundo.alto - mundo.agua) / (antes.alto - antes.agua);
  const barco = (valor: number) => entre(x(valor), MARGEN_BARCO, mundo.ancho - MARGEN_BARCO);
  return {
    ...estado, mundo,
    noa: { ...estado.noa, x: x(estado.noa.x), y: y(estado.noa.y), vx: 0, vy: 0 },
    barco: { x: barco(estado.barco.x), destino: barco(estado.barco.destino) },
    cofres: estado.cofres.map((cofre) => {
      const fondo = alturaCofre(mundo, cofre.id);
      return { ...cofre, x: x(cofre.x), fondo, y: cofre.y === cofre.fondo ? fondo : Math.min(fondo, y(cofre.y)) };
    }),
    bichos: estado.bichos.map((bicho) => bicho.tipo === "erizo" ? { ...bicho, x: x(bicho.x), y: alturaErizo(mundo), base: alturaErizo(mundo) }
      : { ...bicho, x: x(bicho.x), y: y(bicho.y), base: y(bicho.base) }),
  };
}

function moverNoa(estado: EstadoCofres, segundos: number, mando: Mando): EstadoCofres["noa"] {
  const { noa, mundo } = estado;
  const respiro = Math.max(0, noa.respiro - segundos);
  let ax = 0, ay = 0;
  if (respiro > RESPIRO - REBOTE) { ax = noa.vx; ay = noa.vy; }
  else if (mando.direccion && (mando.direccion.x || mando.direccion.y)) {
    const largo = Math.max(1, Math.hypot(mando.direccion.x, mando.direccion.y));
    ax = mando.direccion.x / largo * VELOCIDAD_NOA; ay = mando.direccion.y / largo * VELOCIDAD_NOA;
  } else if (mando.destino) {
    const dx = mando.destino.x - noa.x, dy = mando.destino.y - noa.y, lejos = Math.hypot(dx, dy);
    const velocidad = lejos > 12 ? Math.min(VELOCIDAD_NOA, lejos * 4) : 0;
    if (velocidad) { ax = dx / lejos * velocidad; ay = dy / lejos * velocidad; }
  }
  const suave = Math.min(1, segundos * 8);
  const vx = noa.vx + (ax - noa.vx) * suave, vy = noa.vy + (ay - noa.vy) * suave;
  return {
    vx, vy, respiro, mira: Math.abs(vx) > 20 ? (vx > 0 ? 1 : -1) : noa.mira,
    x: entre(noa.x + vx * segundos, 40, mundo.ancho - 40), y: entre(noa.y + vy * segundos, mundo.agua + 25, mundo.alto - 55),
  };
}

function moverBicho(bicho: Bicho, mundo: Mundo, segundos: number, tiempo: number): Bicho {
  if (bicho.tipo === "erizo") return bicho;
  const calamar = bicho.tipo === "calamar";
  const x = bicho.x + bicho.hacia * VELOCIDAD_BICHO * (calamar ? 0.6 : 1) * segundos;
  return {
    ...bicho, x, hacia: x > mundo.ancho + 90 ? -1 : x < -90 ? 1 : bicho.hacia,
    y: bicho.base + Math.sin(tiempo * (calamar ? 2 : 1.3) + bicho.fase) * (calamar ? 55 : 16),
  };
}

/** Pasa el tiempo: Noa nada, los bichos se pasean y se resuelve lo que se toca. */
export function avanzar(antes: EstadoCofres, segundos: number, mando: Mando, azar: Azar = Math.random): { estado: EstadoCofres; sucesos: Suceso[] } {
  if (completado(antes)) return { estado: antes, sucesos: [] };
  const sucesos: Suceso[] = [];
  const tiempo = antes.tiempo + segundos;
  const falta = antes.barco.destino - antes.barco.x;
  let estado: EstadoCofres = {
    ...antes, tiempo, noa: moverNoa(antes, segundos, mando),
    barco: { ...antes.barco, x: antes.barco.x + Math.sign(falta) * Math.min(Math.abs(falta), VELOCIDAD_BARCO * segundos) },
    bichos: antes.bichos.map((bicho) => moverBicho(bicho, antes.mundo, segundos, tiempo)),
    // El cofre que se cayó vuelve despacio al fondo.
    cofres: antes.cofres.map((cofre) => cofre.id !== antes.lleva && cofre.y < cofre.fondo ? { ...cofre, y: Math.min(cofre.fondo, cofre.y + 140 * segundos) } : cofre),
  };
  const { noa } = estado;

  if (noa.respiro <= 0) {
    const bicho = estado.bichos.find((otro) => Math.hypot(otro.x - noa.x, (otro.y - noa.y) * 1.2) < 62);
    if (bicho) {
      estado = { ...estado, choques: estado.choques + 1, lleva: null, noa: { ...noa, respiro: RESPIRO, vx: (noa.x < bicho.x ? -1 : 1) * 320, vy: -180 } };
      return { estado, sucesos: ["choca"] };
    }
  }
  if (estado.lleva === null && noa.respiro < RESPIRO / 2) {
    const cofre = estado.cofres.find((otro) => Math.hypot(otro.x - noa.x, otro.y - noa.y) < 75);
    if (cofre) { estado = { ...estado, lleva: cofre.id }; sucesos.push("coge"); }
  }
  if (estado.lleva !== null) {
    estado = { ...estado, cofres: estado.cofres.map((cofre) => cofre.id === estado.lleva ? { ...cofre, x: noa.x + noa.mira * 18, y: noa.y + 38 } : cofre) };
    if (noa.y < estado.mundo.agua + HONDURA_BARCO && Math.abs(noa.x - estado.barco.x) < MEDIO_BARCO) {
      const llevado = estado.lleva;
      estado = { ...estado, lleva: null, subidos: estado.subidos + 1, cofres: estado.cofres.filter((cofre) => cofre.id !== llevado) };
      sucesos.push("entrega");
      if (completado(estado)) sucesos.push("final");
      else {
        estado = reponer(estado, azar);
        if (!estado.practica && estado.subidos % COFRES_POR_TRAVESURA === 0) {
          const { ancho } = estado.mundo;
          const lado = estado.barco.x < ancho / 2 ? ancho * 0.62 + azar() * (ancho * 0.38 - MARGEN_BARCO) : MARGEN_BARCO + azar() * (ancho * 0.38 - MARGEN_BARCO);
          estado = { ...estado, barco: { ...estado.barco, destino: lado }, bichos: [...estado.bichos, nuevoBicho(estado.bichos.length, estado.mundo, azar)] };
          sucesos.push("travesura");
        }
      }
    }
  }
  return { estado, sucesos };
}
