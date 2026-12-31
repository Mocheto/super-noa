/**
 * «LA RUTA DEL TESORO» (issue 750; propuesta de #747), el duelo del Capitán Celeste: reglas puras. Noa dibuja con el dedo
 * el camino de su barquito y el barco lo sigue: coge las monedas del cielo y, con todas, abre el cofre. Son tres viajes.
 * Desde el segundo el Capitán dispara adonde va el barco (una diana avisa) y los nubarrones se mueven. Un golpe solo borra
 * el camino: ni reloj ni perder.
 */
/** Un sitio del cielo, de 0 a 1 a lo ancho y a lo alto: así la partida sigue igual si se gira la tableta. */
export type Punto = { x: number; y: number };
/** Lo que mide el cielo por el que se navega; distancias y velocidades van en estas unidades. */
export type Mundo = { ancho: number; alto: number };
/** Un nubarrón va y viene a lo ancho: `vaiven` es cuánto y `vuelta`, los segundos de ida y vuelta. */
export type Nube = Punto & { vaiven: number; vuelta: number };
/** `cada` son segundos navegando entre disparos y `tarda`, lo que se ve la diana antes de que caiga la bala. */
type Tiro = { cada: number; tarda: number; balas: 1 | 2 };
type Viaje = { cofre: Punto; monedas: number; sitios: readonly Punto[]; nubes: readonly Nube[]; tiro: Tiro | null };

const SALIDA: Punto = { x: 0.1, y: 0.92 };
const p = (x: number, y: number): Punto => ({ x, y });
/** Cada viaje empieza donde estaba el cofre del anterior. */
export const VIAJES: readonly Viaje[] = [
  { cofre: p(0.88, 0.1), monedas: 3, tiro: null,
    sitios: [p(0.14, 0.55), p(0.2, 0.2), p(0.5, 0.46), p(0.86, 0.5), p(0.82, 0.86)],
    nubes: [{ x: 0.42, y: 0.68, vaiven: 0, vuelta: 1 }, { x: 0.6, y: 0.26, vaiven: 0, vuelta: 1 }] },
  { cofre: p(0.1, 0.1), monedas: 4, tiro: { cada: 2.6, tarda: 2.2, balas: 1 },
    sitios: [p(0.88, 0.42), p(0.52, 0.46), p(0.1, 0.8), p(0.42, 0.88), p(0.9, 0.92), p(0.08, 0.36)],
    nubes: [{ x: 0.5, y: 0.22, vaiven: 0.1, vuelta: 8 }, { x: 0.28, y: 0.58, vaiven: 0.12, vuelta: 9 }, { x: 0.7, y: 0.68, vaiven: 0.12, vuelta: 7.5 }] },
  { cofre: p(0.9, 0.9), monedas: 5, tiro: { cada: 1.8, tarda: 1.9, balas: 2 },
    sitios: [p(0.08, 0.48), p(0.5, 0.08), p(0.92, 0.28), p(0.5, 0.5), p(0.1, 0.94), p(0.52, 0.92), p(0.93, 0.64)],
    nubes: [{ x: 0.32, y: 0.28, vaiven: 0.14, vuelta: 7 }, { x: 0.7, y: 0.42, vaiven: 0.13, vuelta: 6.5 }, { x: 0.3, y: 0.72, vaiven: 0.14, vuelta: 7.5 }] },
];
/** En la práctica el Capitán también dispara, despacio, para conocer la diana. */
const TIRO_PRACTICA: Tiro = { cada: 3, tarda: 3, balas: 1 };

/** Con estos golpes como mucho se consigue el reto. */
export const GOLPES_DEL_RETO = 2;
export const VELOCIDAD = 175;
/** A cuánto se coge una moneda y se llega al cofre: generoso, para un dedo de cinco años. */
const COGE = 62;
const LLEGA = 74;
/** A cuánto se choca con un nubarrón, y el radio de la diana. */
export const CHOQUE = 66;
export const DIANA = 74;
/** Lo que da vueltas el barco tras un golpe, y hasta cuándo no puede recibir otro. */
export const MAREO = 0.8;
const PROTEGIDA = 2;
const EMPUJON = 95;
/** Lo que se mira el cofre abierto antes del siguiente viaje. */
export const DESCANSO = 2.2;
/** Con dos golpes seguidos, o tanto rato sin moverse, sale la ayuda. */
const GOLPES_PARA_AYUDA = 2;
const QUIETA_PARA_AYUDA = 6;
/** Entre dos puntos del camino, para que un dedo quieto no lo llene. */
const PASO_CAMINO = 12;

/** `llega` es cuándo cae en su diana. */
export type Bala = Punto & { id: number; sale: number; llega: number };
export type EstadoRuta = {
  practica: boolean;
  viaje: number;
  monedas: (Punto & { cogida: boolean })[];
  barco: Punto;
  /** Hacia dónde mira: 1 derecha, -1 izquierda. */
  mira: 1 | -1;
  /** Lo que queda por recorrer del camino dibujado. */
  camino: Punto[];
  navega: boolean;
  /** Nubarrones que ya tiene encima: solo se choca al entrar en uno. */
  encima: number[];
  balas: Bala[];
  /** Segundos navegando hasta el próximo disparo. */
  espera: number;
  disparos: number;
  golpes: number;
  golpesSeguidos: number;
  /** El último golpe y hacia dónde empuja, en unidades. */
  golpe: number;
  empuje: Punto;
  /** Cuándo se abrió el último cofre y cuándo se movió por última vez. */
  terminado: number;
  quietaDesde: number;
  tiempo: number;
};
export type Suceso = "moneda" | "abre" | "tesoro" | "final" | "dispara" | "salpica" | "choca" | "tocada";
/** `nueva` borra el camino y empieza otro desde el barco; `traza` le añade puntos; `timon` lo lleva sin camino (teclado y mando). */
export type Orden = { nueva?: boolean; traza?: Punto[]; timon?: Punto | null };
export type Azar = () => number;

const entre = (n: number, menos: number, mas: number) => Math.min(mas, Math.max(menos, n));
export const distancia = (mundo: Mundo, a: Punto, b: Punto) => Math.hypot((a.x - b.x) * mundo.ancho, (a.y - b.y) * mundo.alto);
export const dentro = ({ x, y }: Punto): Punto => ({ x: entre(x, 0, 1), y: entre(y, 0, 1) });
export const viajeDe = (estado: Pick<EstadoRuta, "viaje">) => VIAJES[Math.min(estado.viaje, VIAJES.length - 1)];
export const nubesEn = (estado: Pick<EstadoRuta, "viaje" | "tiempo">): Punto[] =>
  viajeDe(estado).nubes.map((nube, i) => ({ x: nube.x + nube.vaiven * Math.sin(estado.tiempo * Math.PI * 2 / nube.vuelta + i * 2), y: nube.y }));

const viajes = (estado: Pick<EstadoRuta, "practica">) => estado.practica ? 1 : VIAJES.length;
export const meta = (estado: Pick<EstadoRuta, "practica">) => VIAJES.slice(0, viajes(estado)).reduce((suma, { monedas }) => suma + monedas, 0);
const cogidas = (estado: Pick<EstadoRuta, "monedas">) => estado.monedas.filter(({ cogida }) => cogida).length;
export const recogidas = (estado: Pick<EstadoRuta, "viaje" | "monedas">) => VIAJES.slice(0, estado.viaje).reduce((suma, { monedas }) => suma + monedas, 0) + cogidas(estado);
/** El cofre se abre con todas las monedas del viaje. */
export const abierto = (estado: Pick<EstadoRuta, "monedas">) => estado.monedas.every(({ cogida }) => cogida);
/** El tesoro de este viaje ya es suyo y se está mirando. */
export const descansa = (estado: EstadoRuta) => estado.terminado >= 0;
export const completado = (estado: EstadoRuta) => descansa(estado) && estado.viaje === viajes(estado) - 1;
export const retoConseguido = (estado: EstadoRuta) => !estado.practica && estado.golpes <= GOLPES_DEL_RETO;
export const mareada = (estado: EstadoRuta) => estado.tiempo - estado.golpe < MAREO;

function empezarViaje(viaje: number, tiempo: number, azar: Azar): Pick<EstadoRuta, "viaje" | "monedas" | "camino" | "navega" | "encima" | "balas" | "espera" | "terminado" | "quietaDesde"> {
  const { sitios, monedas, tiro } = VIAJES[viaje], quedan = [...sitios], salen: EstadoRuta["monedas"] = [];
  while (salen.length < monedas) salen.push({ ...quedan.splice(Math.floor(azar() * quedan.length), 1)[0], cogida: false });
  return { viaje, monedas: salen, camino: [], navega: false, encima: [], balas: [], espera: (tiro ?? TIRO_PRACTICA).cada, terminado: -1, quietaDesde: tiempo };
}
export function empezarRuta(practica: boolean, azar: Azar = Math.random): EstadoRuta {
  return { ...empezarViaje(0, 0, azar), practica, barco: SALIDA, mira: 1, disparos: 0, golpes: 0, golpesSeguidos: 0, golpe: -9, empuje: { x: 0, y: 0 }, tiempo: 0 };
}

/** Si el dedo se pone donde acaba el camino, lo sigue; en cualquier otro sitio empieza otro. */
export const sigueElCamino = (estado: EstadoRuta, mundo: Mundo, donde: Punto) => estado.camino.length > 0 && distancia(mundo, estado.camino.at(-1)!, donde) < 60 && distancia(mundo, estado.barco, donde) > 60;

/** Dónde estará el barco tras recorrer eso de su camino, y lo que le queda. */
function recorrer(mundo: Mundo, desde: Punto, camino: readonly Punto[], largo: number) {
  let barco = desde, i = 0;
  while (i < camino.length && largo > 0) {
    const falta = distancia(mundo, barco, camino[i]);
    if (falta <= largo) { barco = camino[i]; largo -= falta; i += 1; continue; }
    const parte = largo / falta;
    barco = { x: barco.x + (camino[i].x - barco.x) * parte, y: barco.y + (camino[i].y - barco.y) * parte };
    largo = 0;
  }
  return { barco, camino: camino.slice(i) };
}

/** A cuánto pasa de `c` el tramo de `a` a `b`. */
function cerca(mundo: Mundo, a: Punto, b: Punto, c: Punto) {
  const dx = (b.x - a.x) * mundo.ancho, dy = (b.y - a.y) * mundo.alto, largo = dx * dx + dy * dy;
  const parte = largo ? entre(((c.x - a.x) * mundo.ancho * dx + (c.y - a.y) * mundo.alto * dy) / largo, 0, 1) : 0;
  return distancia(mundo, { x: a.x + (b.x - a.x) * parte, y: a.y + (b.y - a.y) * parte }, c);
}
/** Ese tramo pasa por un nubarrón (tal como están ahora): se pinta de otro color. */
export const tropieza = (mundo: Mundo, nubes: readonly Punto[], a: Punto, b: Punto) => nubes.some((nube) => cerca(mundo, a, b, nube) < CHOQUE);

/** Un camino hasta `destino` que rodea los nubarrones, para la ayuda. */
export function rodeo(mundo: Mundo, nubes: readonly Punto[], desde: Punto, destino: Punto, vueltas = 4): Punto[] {
  const nube = nubes.filter((una) => cerca(mundo, desde, destino, una) < CHOQUE && distancia(mundo, una, desde) >= CHOQUE && distancia(mundo, una, destino) >= CHOQUE)
    .sort((a, b) => distancia(mundo, desde, a) - distancia(mundo, desde, b))[0];
  if (!nube || !vueltas) return [destino];
  const dx = (destino.x - desde.x) * mundo.ancho, dy = (destino.y - desde.y) * mundo.alto, largo = Math.hypot(dx, dy) || 1, lejos = CHOQUE * 1.5;
  const caminos = [-1, 1].map((lado) => {
    const esquina = dentro({ x: nube.x - lado * dy / largo * lejos / mundo.ancho, y: nube.y + lado * dx / largo * lejos / mundo.alto });
    return [...rodeo(mundo, nubes, desde, esquina, vueltas - 1), ...rodeo(mundo, nubes, esquina, destino, vueltas - 1)];
  });
  const coste = (camino: Punto[]) => camino.reduce((suma, punto, i) => { const antes = i ? camino[i - 1] : desde; return suma + distancia(mundo, antes, punto) + (tropieza(mundo, nubes, antes, punto) ? 2000 : 0); }, 0);
  return coste(caminos[0]) <= coste(caminos[1]) ? caminos[0] : caminos[1];
}

/** Adónde toca ir ahora: la moneda más cercana (mejor una sin nubarrón encima) o, con todas, el cofre. */
export function objetivo(estado: EstadoRuta, mundo: Mundo): Punto {
  const quedan = estado.monedas.filter(({ cogida }) => !cogida), nubes = nubesEn(estado);
  const libres = quedan.filter((moneda) => !nubes.some((nube) => distancia(mundo, nube, moneda) < CHOQUE)), buenas = libres.length ? libres : quedan;
  return quedan.length ? buenas.reduce((a, b) => distancia(mundo, estado.barco, b) < distancia(mundo, estado.barco, a) ? b : a) : viajeDe(estado).cofre;
}
/** El camino que se enseña con el barco parado: en la práctica, tras dos golpes seguidos o al rato de no moverse. */
export function pista(estado: EstadoRuta, mundo: Mundo): Punto[] | null {
  if (descansa(estado) || estado.navega || estado.camino.length || mareada(estado)) return null;
  const quieta = estado.tiempo - estado.quietaDesde;
  if (quieta < (estado.practica || estado.golpesSeguidos >= GOLPES_PARA_AYUDA ? 0.6 : QUIETA_PARA_AYUDA)) return null;
  return [estado.barco, ...rodeo(mundo, nubesEn(estado), estado.barco, objetivo(estado, mundo))];
}

/** Pasa el tiempo: el barco sigue su camino, el Capitán dispara y se resuelve lo que toca. */
export function avanzar(antes: EstadoRuta, segundos: number, mundo: Mundo, orden: Orden = {}, azar: Azar = Math.random): { estado: EstadoRuta; sucesos: Suceso[] } {
  if (completado(antes)) return { estado: antes, sucesos: [] };
  const sucesos: Suceso[] = [], estado: EstadoRuta = { ...antes, tiempo: antes.tiempo + segundos };
  const { tiempo } = estado;
  if (descansa(estado)) {
    if (tiempo - estado.terminado >= DESCANSO) Object.assign(estado, empezarViaje(estado.viaje + 1, tiempo, azar));
    return { estado, sucesos };
  }
  const viaje = viajeDe(estado), ayuda = estado.golpesSeguidos >= GOLPES_PARA_AYUDA;
  const golpear = (suceso: Suceso, empuje: Punto) => {
    Object.assign(estado, { golpes: estado.golpes + 1, golpesSeguidos: estado.golpesSeguidos + 1, golpe: tiempo, empuje, camino: [], navega: false, quietaDesde: tiempo });
    sucesos.push(suceso);
  };

  // El camino y el barco.
  const estaba = estado.barco;
  let timon: Punto | null = null;
  if (mareada(estado)) {
    const parte = segundos / MAREO;
    estado.barco = dentro({ x: estaba.x + estado.empuje.x * parte / mundo.ancho, y: estaba.y + estado.empuje.y * parte / mundo.alto });
  } else {
    if (orden.nueva) estado.camino = [];
    for (const punto of orden.traza ?? []) {
      const nuevo = dentro(punto), ultimo = estado.camino.at(-1);
      // Un toque en el propio barco lo para.
      if (distancia(mundo, ultimo ?? estado.barco, nuevo) >= (ultimo ? PASO_CAMINO : 40)) estado.camino = [...estado.camino, nuevo];
    }
    const fuerza = orden.timon ? Math.hypot(orden.timon.x, orden.timon.y) : 0;
    if (orden.timon && fuerza > 0) {
      timon = { x: orden.timon.x / fuerza, y: orden.timon.y / fuerza };
      estado.camino = [];
      estado.barco = dentro({ x: estaba.x + timon.x * VELOCIDAD * segundos / mundo.ancho, y: estaba.y + timon.y * VELOCIDAD * segundos / mundo.alto });
    } else if (estado.camino.length) Object.assign(estado, recorrer(mundo, estaba, estado.camino, VELOCIDAD * segundos));
  }
  const dx = (estado.barco.x - estaba.x) * mundo.ancho;
  estado.navega = !mareada(estado) && distancia(mundo, estaba, estado.barco) > 0.01;
  if (estado.navega) { estado.quietaDesde = tiempo; if (Math.abs(dx) > segundos * 30) estado.mira = dx > 0 ? 1 : -1; }

  // Las monedas y el cofre van antes que los golpes: lo que se ha tocado, se coge.
  const abiertoAntes = abierto(estado);
  if (!abiertoAntes) {
    estado.monedas = estado.monedas.map((moneda) => {
      if (moneda.cogida || distancia(mundo, moneda, estado.barco) > COGE) return moneda;
      sucesos.push("moneda");
      estado.golpesSeguidos = 0;
      return { ...moneda, cogida: true };
    });
    if (abierto(estado)) sucesos.push("abre");
  }
  if (abierto(estado) && distancia(mundo, viaje.cofre, estado.barco) <= LLEGA) {
    Object.assign(estado, { terminado: tiempo, camino: [], navega: false, balas: [], golpesSeguidos: 0 });
    sucesos.push(completado(estado) ? "final" : "tesoro");
    return { estado, sucesos };
  }

  // Los nubarrones: solo se choca navegando. Si uno pasa por encima del barco parado, no cuenta.
  const nubes = nubesEn(estado), encima = nubes.flatMap((nube, i) => distancia(mundo, nube, estado.barco) < CHOQUE ? [i] : []);
  const choca = encima.find((i) => !antes.encima.includes(i));
  estado.encima = encima;
  const intocable = () => tiempo - estado.golpe < PROTEGIDA;
  if (choca !== undefined && estado.navega && !intocable()) {
    const x = (estado.barco.x - nubes[choca].x) * mundo.ancho, y = (estado.barco.y - nubes[choca].y) * mundo.alto, largo = Math.hypot(x, y) || 1;
    golpear("choca", { x: x / largo * EMPUJON, y: y / largo * EMPUJON });
  }

  // Las balas que caen y el siguiente disparo. El Capitán espera mientras Noa piensa con el barco parado.
  for (const bala of estado.balas.filter(({ llega }) => llega <= tiempo)) {
    if (distancia(mundo, bala, estado.barco) < DIANA && !intocable()) golpear("tocada", { x: 0, y: 0 });
    else sucesos.push("salpica");
  }
  estado.balas = estado.balas.filter(({ llega }) => llega > tiempo);
  const tiro = viaje.tiro ?? (estado.practica && cogidas(estado) ? TIRO_PRACTICA : null);
  if (tiro && estado.navega && !estado.balas.length) {
    estado.espera -= segundos;
    if (estado.espera <= 0) {
      // Apunta adonde va a estar: hay que cambiar de camino o pararse. Con la ayuda apunta adonde está, y basta con seguir.
      const largo = ayuda ? 0 : VELOCIDAD * tiro.tarda;
      const va = timon ? dentro({ x: estado.barco.x + timon.x * largo / mundo.ancho, y: estado.barco.y + timon.y * largo / mundo.alto }) : recorrer(mundo, estado.barco, estado.camino, largo).barco;
      const dianas = [va];
      if (tiro.balas === 2 && !ayuda) {
        const vuelta = azar() * Math.PI * 2, otra = dentro({ x: va.x + Math.cos(vuelta) * 230 / mundo.ancho, y: va.y + Math.sin(vuelta) * 230 / mundo.alto });
        if (distancia(mundo, va, otra) > DIANA * 2) dianas.push(otra);
      }
      estado.balas = dianas.map((diana, i) => ({ ...diana, id: estado.disparos + i, sale: tiempo, llega: tiempo + tiro.tarda + i * 0.25 }));
      estado.disparos += dianas.length;
      estado.espera = tiro.cada;
      sucesos.push("dispara");
    }
  }
  return { estado, sucesos };
}
