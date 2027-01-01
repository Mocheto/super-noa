/**
 * Cepillado de dientes, el último paso del baño (mapa «El cepillado de dientes de los gatitos», decidido en «Cómo se
 * juega el cepillado»): los bichitos se ven desde el principio, se pone la pasta con un toque y se frota con el cepillo sobre cada bichito. Tres tandas (arriba,
 * abajo y uno gordo que pasea por la boca); los pequeños saltan de un diente a otro y lo frotado no se pierde. Sin
 * perder, sin reloj y sin fallos. Solo lógica, en el espacio de la boca (760 × 736, la de la cara: docs/art/cepillado-v1.md), con reloj y azar de fuera.
 */

export const BOCA = { ancho: 760, alto: 736 } as const;
export const DIENTES_POR_FILA = 7;
export const BICHITOS_POR_FILA = 3;
export const TANDAS = 3;
export const FROTAR_BICHITO_MS = 1200;
export const FROTAR_GORDO_MS = 4000;
export const RADIO_BICHITO = 40;
export const RADIO_GORDO = 80;
/** Lo que dura el cosquilleo (pose de reírse, y el gordo va más despacio) tras el último frote. */
export const COSQUILLAS_MS = 200;
/** Hasta dónde llega el cepillo más allá del cuerpo del bichito. */
export const ALCANCE_CEPILLO = 40;
export const SALTO_MS = 450;
/** Cada cuánto salta un bichito por su cuenta: entre esto y esto más el margen. */
export const ESPERA_SALTO_MS = 2200;
export const MARGEN_SALTO_MS = 1600;
export const PAUSA_TANDA_MS = 900;
/** Un parón de más de esto entre dos movimientos del cepillo no suma. */
export const PARON_CEPILLO_MS = 250;

export type Punto = { x: number; y: number };
export type Diente = Punto & { colmillo: boolean };
export type Bichito = Punto & {
  id: number;
  gordo: boolean;
  fila: 0 | 1;
  hueco: number;
  /** Cuánto le falta: de 0 (recién llegado) a 1 (se va). */
  frotado: number;
  /** Lo que queda para su próximo salto. */
  espera: number;
  /** Ya ha escapado a medio frotar. */
  huido: boolean;
  salto: { desde: Punto; hacia: Punto; ms: number } | null;
  /** Gordo: por dónde va de su paseo. */
  paseo: number;
  cosquillas: number;
};
export type Cepillado = {
  fase: "pasta" | "frotar" | "fin";
  /** Tanda en curso (0 arriba, 1 abajo, 2 el gordo). */
  tanda: number;
  bichitos: Bichito[];
  pausa: number;
  /** Momento del último movimiento sobre un bichito. */
  ultimo: number;
};
export type Azar = () => number;
/** Con movimiento tranquilo los saltos son un cambio de sitio sin arco y el gordo no pasea. */
export type Opciones = { tranquilo: boolean; azar: Azar };

/** El diente del hueco: `y` es por donde sale de la encía. Abajo la boca se estrecha y las puntas suben. */
export function diente(fila: 0 | 1, hueco: number): Diente {
  const curva = ((hueco - 3) / 3) ** 2;
  return { x: 380 + (hueco - 3) * (fila === 0 ? 58 : 48), y: fila === 0 ? 420 : 662 - curva * 22, colmillo: hueco === 1 || hueco === 5 };
}

const sitio = (fila: 0 | 1, hueco: number): Punto => {
  const { x, y } = diente(fila, hueco);
  return { x, y: fila === 0 ? y + 55 : y - 55 };
};

const paseoDelGordo = (t: number): Punto => ({ x: 380 + Math.sin(t * 1.1) * 120, y: 540 - Math.cos(t * 0.75) * 35 });

const espera = (azar: Azar) => ESPERA_SALTO_MS + azar() * MARGEN_SALTO_MS;

function tandaDe(tanda: number, azar: Azar): Bichito[] {
  const comun = { frotado: 0, huido: false, salto: null, paseo: 0, cosquillas: 0 };
  if (tanda === 2) return [{ ...comun, ...paseoDelGordo(0), id: 20, gordo: true, fila: 0, hueco: 3, espera: 0 }];
  const fila = tanda as 0 | 1;
  return [1, 3, 5].slice(0, BICHITOS_POR_FILA).map((hueco, indice) => ({ ...comun, ...sitio(fila, hueco), id: tanda * 10 + indice, gordo: false, fila, hueco, espera: espera(azar) + indice * 500 }));
}

/** Los primeros bichitos ya están a la vista, quietos hasta que se pone la pasta. */
export const cepilladoNuevo = (azar: Azar): Cepillado => ({ fase: "pasta", tanda: 0, bichitos: tandaDe(0, azar), pausa: 0, ultimo: -Infinity });

export const ponerPasta = (estado: Cepillado): Cepillado => estado.fase === "pasta" ? { ...estado, fase: "frotar" } : estado;

/** El bichito salta a un diente libre de su fila, mejor si no es el de al lado. */
function saltar(bichito: Bichito, todos: readonly Bichito[], { tranquilo, azar }: Opciones): Bichito {
  const libres = Array.from({ length: DIENTES_POR_FILA }, (_, hueco) => hueco).filter((hueco) => !todos.some((otro) => otro.hueco === hueco));
  const lejos = libres.filter((hueco) => Math.abs(hueco - bichito.hueco) > 1);
  const donde = lejos.length ? lejos : libres;
  const hueco = donde[Math.min(donde.length - 1, Math.floor(azar() * donde.length))];
  const hacia = sitio(bichito.fila, hueco);
  const nuevo = { ...bichito, hueco, espera: espera(azar) };
  return tranquilo ? { ...nuevo, ...hacia, salto: null } : { ...nuevo, salto: { desde: { x: bichito.x, y: bichito.y }, hacia, ms: 0 } };
}

/** Pasa el tiempo: saltos, paseo del gordo y llegada de la tanda siguiente. `saltos` son los bichitos que arrancan a saltar. */
export function avanzarCepillado(estado: Cepillado, ms: number, opciones: Opciones): { estado: Cepillado; saltos: number } {
  if (estado.fase !== "frotar") return { estado, saltos: 0 };
  if (!estado.bichitos.length) {
    const pausa = estado.pausa - ms;
    if (pausa > 0) return { estado: { ...estado, pausa }, saltos: 0 };
    return { estado: { ...estado, pausa: 0, bichitos: tandaDe(estado.tanda, opciones.azar) }, saltos: 0 };
  }
  let saltos = 0;
  const bichitos = estado.bichitos.map((bichito) => ({ ...bichito, cosquillas: Math.max(0, bichito.cosquillas - ms) }));
  bichitos.forEach((bichito, indice) => {
    if (bichito.gordo) {
      if (opciones.tranquilo) return;
      const paseo = bichito.paseo + (ms / 1000) * (estado.bichitos[indice].cosquillas > 0 ? 0.35 : 1);
      bichitos[indice] = { ...bichito, ...paseoDelGordo(paseo), paseo };
    } else if (bichito.salto) {
      const salto = { ...bichito.salto, ms: bichito.salto.ms + ms };
      const k = Math.min(1, salto.ms / SALTO_MS);
      const arco = Math.sin(k * Math.PI) * (bichito.fila === 0 ? 80 : -80);
      bichitos[indice] = { ...bichito, x: salto.desde.x + (salto.hacia.x - salto.desde.x) * k, y: salto.desde.y + (salto.hacia.y - salto.desde.y) * k + arco, salto: k < 1 ? salto : null };
    } else if (bichito.espera > ms) {
      bichitos[indice] = { ...bichito, espera: bichito.espera - ms };
    } else {
      bichitos[indice] = saltar(bichito, bichitos, opciones);
      saltos++;
    }
  });
  return { estado: { ...estado, bichitos }, saltos };
}

export type RespuestaCepillo = "nada" | "frota" | "salta" | "seVa" | "terminado";

/** Un movimiento del cepillo en `punto` en el momento `ahora`. `bichito` es el que se frota (o el que se ha ido). */
export function frotarCepillo(estado: Cepillado, punto: Punto, ahora: number, opciones: Opciones): { estado: Cepillado; respuesta: RespuestaCepillo; bichito?: Bichito } {
  const indice = estado.fase === "frotar" ? estado.bichitos.findIndex((b) => Math.hypot(punto.x - b.x, punto.y - b.y) < (b.gordo ? RADIO_GORDO : RADIO_BICHITO) + ALCANCE_CEPILLO) : -1;
  if (indice < 0) return { estado, respuesta: "nada" };
  const intervalo = ahora - estado.ultimo;
  const suma = intervalo > 0 && intervalo <= PARON_CEPILLO_MS ? intervalo : 0;
  const antes = estado.bichitos[indice];
  let bichito: Bichito = { ...antes, frotado: Math.min(1, antes.frotado + suma / (antes.gordo ? FROTAR_GORDO_MS : FROTAR_BICHITO_MS)), cosquillas: COSQUILLAS_MS };
  const bichitos = [...estado.bichitos];
  if (bichito.frotado >= 1) {
    bichitos.splice(indice, 1);
    if (bichitos.length) return { estado: { ...estado, bichitos, ultimo: ahora }, respuesta: "seVa", bichito };
    const tanda = estado.tanda + 1;
    const fin = tanda >= TANDAS;
    return { estado: { ...estado, bichitos, ultimo: ahora, tanda, fase: fin ? "fin" : "frotar", pausa: fin ? 0 : PAUSA_TANDA_MS }, respuesta: fin ? "terminado" : "seVa", bichito };
  }
  let respuesta: RespuestaCepillo = suma > 0 ? "frota" : "nada";
  if (!bichito.gordo && !bichito.huido && bichito.frotado >= 0.5) {
    bichito = saltar({ ...bichito, huido: true }, bichitos, opciones);
    respuesta = "salta";
  }
  bichitos[indice] = bichito;
  return { estado: { ...estado, bichitos, ultimo: ahora }, respuesta, bichito };
}
