/**
 * «LA NIEVE DE LA OSA BOREAL» (issue 680; propuesta de #677): reglas puras. La Osa y sus dos amigos asoman detrás de tres
 * muros de nieve. Al tocar un muro, Noa corre a su carril y lanza la bola que ha hecho; ellos avisan antes de lanzar la
 * suya, que va al sitio donde está Noa, así que basta con cambiar de carril. Cada acierto pone una pieza de un muñeco de
 * nieve y, con cada muñeco, la Osa hace una travesura. Si le dan, solo se sacude la nieve: ni reloj ni perder.
 */
export const CARRILES = 3;
/** Quién vive detrás de cada muro. */
export const RIVALES = ["pinguino", "osa", "zorro"] as const;
export type Quien = (typeof RIVALES)[number];
const MURO_OSA = RIVALES.indexOf("osa");
export const MUNECOS = 3;
export const PIEZAS = 4;
/** Con estos bolazos como mucho se consigue el reto. */
export const BOLAZOS_DEL_RETO = 2;

/** Lo que tarda Noa en pasar de un carril al de al lado y en hacer una bola. */
export const SEGUNDOS_PASO = 0.28;
export const SEGUNDOS_BOLA = 0.6;
export const SEGUNDOS_VUELO = 0.45;
export const SEGUNDOS_SACUDIR = 1.1;
/** Cada rival: asoma mirando, avisa con la bola en alto, se queda un momento tras lanzar o se sacude la nieve. */
export const DURA = { asoma: 1.6, avisa: 1.5, tira: 0.6, nevado: 1.2 } as const;
/** Lo que tarda en llegar la bola de un rival y el bolón. */
export const VUELO_RIVAL = 1.15;
export const VUELO_BOLON = 1.6;
const CUANTOS = [1, 2, 2];
const HUECO = [1.1, 1.2, 1];
/** Con el tercer muñeco, uno de cada tantos turnos es un bolón. */
const TURNOS_POR_BOLON = 3;
/** Respiro tras un bolazo. */
const RESPIRO = 1.6;
/** Descanso tras un muñeco, mientras la Osa hace su travesura. */
const DESCANSO = 1.8;
const BOLAZOS_PARA_PISTA = 2;

export type Fase = "escondido" | "asoma" | "avisa" | "tira" | "nevado";
export type Rival = { fase: Fase; desde: number; bolon: boolean };
/** `a` son los carriles donde cae: uno, o dos si es un bolón. */
export type Bola = { id: number; deNoa: boolean; desde: number; a: number[]; sale: number; llega: number };
export type EstadoNieve = {
  practica: boolean;
  /** Dónde está Noa (0 a 2, con decimales mientras corre) y a qué carril va. */
  sitio: number;
  destino: number;
  /** La bola que está haciendo, de 0 a 1. */
  bola: number;
  /** Ha pedido lanzar: lo hace al llegar y tener la bola. */
  lanzar: boolean;
  /** Cuándo lanzó la última, para dibujar el gesto. */
  lanzo: number;
  /** Hasta cuándo se sacude la nieve. */
  nevada: number;
  rivales: Rival[];
  bolas: Bola[];
  proximo: number;
  ultimo: number;
  turnos: number;
  aciertos: number;
  bolazos: number;
  bolazosSeguidos: number;
  /** Cuándo empezó la última travesura. */
  travesura: number;
  tiempo: number;
  siguiente: number;
};
export type Suceso = "hecha" | "lanza" | "falla" | "acierta" | "avisa" | "tiran" | "bolazo" | "travesura" | "final";
export type Orden = { ir?: number | null; lanzar?: boolean };
export type Azar = () => number;

export const meta = (estado: Pick<EstadoNieve, "practica">) => (estado.practica ? 1 : MUNECOS) * PIEZAS;
export const completado = (estado: EstadoNieve) => estado.aciertos >= meta(estado);
export const retoConseguido = (estado: EstadoNieve) => !estado.practica && estado.bolazos <= BOLAZOS_DEL_RETO;
/** Muñecos ya terminados. */
export const munecos = (estado: Pick<EstadoNieve, "aciertos">) => Math.floor(estado.aciertos / PIEZAS);
export const carrilDe = (sitio: number) => Math.max(0, Math.min(CARRILES - 1, Math.round(sitio)));
/** Se le puede dar mientras se le vea sin nieve encima. */
export const seLeDa = ({ fase }: Pick<Rival, "fase">) => fase === "asoma" || fase === "avisa" || fase === "tira";
export const estaNevada = (estado: Pick<EstadoNieve, "nevada" | "tiempo">) => estado.tiempo < estado.nevada;

const ronda = (estado: Pick<EstadoNieve, "practica" | "aciertos">) => estado.practica ? 0 : Math.min(munecos(estado), MUNECOS - 1);
const escondido = (desde: number): Rival => ({ fase: "escondido", desde, bolon: false });

export function empezarNieve(practica: boolean): EstadoNieve {
  return {
    practica, sitio: 1, destino: 1, bola: 0, lanzar: false, lanzo: -9, nevada: 0, rivales: RIVALES.map(() => escondido(0)), bolas: [],
    proximo: 1.2, ultimo: MURO_OSA, turnos: 0, aciertos: 0, bolazos: 0, bolazosSeguidos: 0, travesura: -9, tiempo: 0, siguiente: 0,
  };
}

/** Los dos carriles por los que baja el bolón: el de Noa y uno de al lado. */
const carrilesDelBolon = (noa: number, azar: Azar) => noa === 0 ? [0, 1] : noa === 2 ? [1, 2] : azar() < 0.5 ? [0, 1] : [1, 2];

/** Qué conviene hacer, en la práctica y tras dos bolazos seguidos: apartarse de lo que viene o lanzar a quien asoma. */
export function pista(estado: EstadoNieve): { dice: "aparta" | "lanza"; carril: number } | null {
  if (!(estado.practica || estado.bolazosSeguidos >= BOLAZOS_PARA_PISTA) || completado(estado) || estaNevada(estado)) return null;
  const viene = estado.bolas.find((bola) => !bola.deNoa);
  const visibles = estado.rivales.map((rival, carril) => ({ rival, carril })).filter(({ rival }) => seLeDa(rival) && rival.fase !== "tira").map(({ carril }) => carril);
  if (viene?.a.includes(estado.destino)) {
    const libres = [0, 1, 2].filter((carril) => !viene.a.includes(carril));
    const cerca = [...libres].sort((a, b) => Number(visibles.includes(b)) - Number(visibles.includes(a)) || Math.abs(a - estado.destino) - Math.abs(b - estado.destino))[0];
    return { dice: "aparta", carril: cerca };
  }
  const carril = visibles.find((visto) => !viene?.a.includes(visto) && !estado.bolas.some((bola) => bola.deNoa && bola.a.includes(visto)));
  return carril === undefined ? null : { dice: "lanza", carril };
}

/** Pasa el tiempo: Noa corre, hace su bola y lanza; los rivales asoman, avisan y lanzan; y se resuelve lo que llega. */
export function avanzar(antes: EstadoNieve, segundos: number, orden: Orden = {}, azar: Azar = Math.random): { estado: EstadoNieve; sucesos: Suceso[] } {
  if (completado(antes)) return { estado: antes, sucesos: [] };
  const sucesos: Suceso[] = [];
  const estado: EstadoNieve = { ...antes, tiempo: antes.tiempo + segundos, rivales: antes.rivales.map((rival) => ({ ...rival })), bolas: [...antes.bolas] };
  const { tiempo } = estado;
  const nivel = ronda(estado);

  if (orden.ir !== undefined && orden.ir !== null) estado.destino = carrilDe(orden.ir);
  if (orden.lanzar) estado.lanzar = true;

  // Noa: con nieve encima no se mueve, pero lo que se toque entonces se hace al terminar de sacudirse.
  if (!estaNevada(estado)) {
    const falta = estado.destino - estado.sitio, paso = segundos / SEGUNDOS_PASO;
    if (falta) estado.sitio = Math.abs(falta) <= paso ? estado.destino : estado.sitio + Math.sign(falta) * paso;
    if (estado.bola < 1) {
      estado.bola = Math.min(1, estado.bola + segundos / SEGUNDOS_BOLA);
      if (estado.bola >= 1) sucesos.push("hecha");
    }
    if (estado.lanzar && estado.bola >= 1 && estado.sitio === estado.destino) {
      estado.bolas.push({ id: estado.siguiente++, deNoa: true, desde: estado.destino, a: [estado.destino], sale: tiempo, llega: tiempo + SEGUNDOS_VUELO });
      estado.bola = 0; estado.lanzar = false; estado.lanzo = tiempo;
      sucesos.push("lanza");
    }
  }

  // Los rivales, cada uno en su muro.
  const pasar = (rival: Rival, fase: Fase) => { rival.fase = fase; rival.desde = tiempo; if (fase === "escondido") rival.bolon = false; };
  estado.rivales.forEach((rival, carril) => {
    const lleva = tiempo - rival.desde;
    if (rival.fase === "asoma" && lleva >= DURA.asoma) { pasar(rival, "avisa"); sucesos.push("avisa"); }
    // Solo hay una bola suya en el aire: así siempre queda un carril libre.
    else if (rival.fase === "avisa" && lleva >= DURA.avisa && !estado.bolas.some((bola) => !bola.deNoa)) {
      const noa = estado.destino, a = rival.bolon ? carrilesDelBolon(noa, azar) : [noa];
      estado.bolas.push({ id: estado.siguiente++, deNoa: false, desde: carril, a, sale: tiempo, llega: tiempo + (rival.bolon ? VUELO_BOLON : VUELO_RIVAL) });
      pasar(rival, "tira");
      sucesos.push("tiran");
    } else if ((rival.fase === "tira" && lleva >= DURA.tira) || (rival.fase === "nevado" && lleva >= DURA.nevado)) pasar(rival, "escondido");
  });
  if (tiempo >= estado.proximo) {
    const libres = [0, 1, 2].filter((carril) => estado.rivales[carril].fase === "escondido" && carril !== estado.ultimo);
    if (libres.length && estado.rivales.filter(seLeDa).length < CUANTOS[nivel]) {
      const bolon = nivel === 2 && estado.turnos % TURNOS_POR_BOLON === 0 && estado.rivales[MURO_OSA].fase === "escondido";
      const carril = bolon ? MURO_OSA : libres[Math.floor(azar() * libres.length)];
      estado.rivales[carril] = { fase: "asoma", desde: tiempo, bolon };
      estado.ultimo = carril; estado.turnos += 1;
      estado.proximo = tiempo + HUECO[nivel];
    }
  }

  // Lo que llega.
  const llegan = estado.bolas.filter((bola) => tiempo >= bola.llega);
  estado.bolas = estado.bolas.filter((bola) => tiempo < bola.llega);
  for (const bola of llegan) {
    if (!bola.deNoa) {
      if (estaNevada(estado) || !bola.a.includes(carrilDe(estado.sitio))) continue;
      Object.assign(estado, { nevada: tiempo + SEGUNDOS_SACUDIR, bola: 0, lanzar: false, sitio: carrilDe(estado.sitio), destino: carrilDe(estado.sitio), bolazos: estado.bolazos + 1, bolazosSeguidos: estado.bolazosSeguidos + 1 });
      // Los demás se esconden riéndose: así no le llega otra mientras se sacude.
      estado.rivales.forEach((otro) => { if (seLeDa(otro)) pasar(otro, "escondido"); });
      estado.proximo = tiempo + RESPIRO;
      sucesos.push("bolazo");
      continue;
    }
    const rival = estado.rivales[bola.a[0]];
    if (!seLeDa(rival)) { sucesos.push("falla"); continue; }
    pasar(rival, "nevado");
    estado.aciertos += 1; estado.bolazosSeguidos = 0;
    // Quien viene detrás espera a que se le vea caer la nieve.
    estado.proximo = Math.max(estado.proximo, tiempo + HUECO[nivel]);
    sucesos.push("acierta");
    if (completado(estado)) { estado.bolas = []; sucesos.push("final"); break; }
    if (estado.aciertos % PIEZAS === 0) {
      // Muñeco terminado: se retira lo que hubiera en el aire y los demás se esconden.
      estado.rivales.forEach((otro) => { if (seLeDa(otro)) pasar(otro, "escondido"); });
      estado.bolas = []; estado.proximo = tiempo + DESCANSO; estado.travesura = tiempo; estado.turnos = 0;
      sucesos.push("travesura");
      break;
    }
  }
  return { estado, sucesos };
}
