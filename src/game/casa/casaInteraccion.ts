/**
 * Tocar y arrastrar en la casa (prototipo «Arrastrar y frotar en la habitación»). Solo cuentas y medidas, sin
 * React, para probarlas. Los números que hay que fijar jugando con Noa se pueden cambiar desde la URL, también en la web:
 * `?casaObjeto=96` (tamaño de los objetos de la bandeja, en px de la
 * escena), `?casaToque=90` (radio para soltar algo sobre un gatito) y `?casaNecesidades=pide|senota` (para probar con
 * los gatitos pidiendo o con pistas).
 */
import type { Cuidado } from "./casa.ts";
import { HABITACION_CASA, sobreElArmario, sobreElEscondite, sobreLaBanera } from "./casaHabitacion.ts";
import { sobreLaColchoneta, sobreLaPuerta, type Estancia } from "./casaJardin.ts";

/** La habitación mide 1280 × 540 y se desliza con el dedo («La habitación de la casa»). */
export const ESCENA_CASA = { ancho: HABITACION_CASA.ancho, alto: HABITACION_CASA.alto, suelo: HABITACION_CASA.sitiosDia[0].y } as const;
/** Hasta dónde se desliza la vista a la izquierda: la habitación tiene una ampliación (x negativas); el jardín, no. */
export const VISTA_MINIMA_HABITACION = -HABITACION_CASA.ampliacion;
/** Sitio de cada gatito sobre la alfombra, por su orden entre los gatitos en casa (de los datos de la habitación). */
export const SITIOS_CASA = HABITACION_CASA.sitiosDia.map((sitio) => sitio.x);
/** De noche duermen juntos en la cama redonda. */
export const SITIOS_NOCHE = HABITACION_CASA.sitiosNoche.map((sitio) => sitio.x);
/** Por dónde pueden andar solos sobre la alfombra. */
export const ALFOMBRA = { desde: 560, hasta: 910 } as const;
/** Al llevar un objeto a menos de esta distancia del borde de la vista, la habitación se desliza sola. */
export const BORDE_AUTODESLIZAR = 40;
/** Alto de un gatito sentado en la escena. */
export const ALTO_GATITO = 140;

export type Herramienta = "cuenco" | "pelota" | "esponja" | "escoba";
/** Objetos de la bandeja. La esponja ya no está: para bañar se coge al gatito y se lleva a la bañera. */
export const HERRAMIENTAS: readonly Herramienta[] = ["cuenco", "pelota", "escoba"];
/**
 * Sobre un gatito, mover el dedo al menos estos px de pantalla lo coge; levantarlo antes es un toque y abre su menú.
 * Con margen, porque a una niña de cinco años le tiembla el dedo.
 */
export const MOVER_PARA_COGER = 24;
export const CUIDADO_DE: Readonly<Record<Exclude<Herramienta, "escoba">, Cuidado>> = { cuenco: "comer", pelota: "pelota", esponja: "esponja" };

export type AjustesCasa = {
  /** Tamaño de los objetos de la bandeja, en px de la escena. */
  objeto: number;
  /** Radio alrededor del gatito en el que cuenta tocar o soltar, en px de la escena. */
  toque: number;
  /** Para probar: necesidades al entrar. */
  necesidades: "pide" | "senota" | null;
  /** Para probar: este animal llama a la puerta al entrar, a cualquier hora (`?casaVisita=wolf`). */
  visita?: string | null;
  /** Para probar: la hora que cree la casa (0–23), para ver la hora de dormir de día. */
  hora: number | null;
};

export const AJUSTES_CASA: AjustesCasa = { objeto: 96, toque: 90, necesidades: null, hora: null };

const numero = (valor: string | null, minimo: number, maximo: number, defecto: number) => {
  const leido = Number(valor);
  return valor !== null && Number.isFinite(leido) ? Math.max(minimo, Math.min(maximo, leido)) : defecto;
};

export function leerAjustesCasa(busqueda: string | null): AjustesCasa {
  const parametros = new URLSearchParams(busqueda ?? "");
  const necesidades = parametros.get("casaNecesidades");
  return {
    objeto: numero(parametros.get("casaObjeto"), 48, 200, AJUSTES_CASA.objeto),
    toque: numero(parametros.get("casaToque"), 40, 200, AJUSTES_CASA.toque),
    necesidades: necesidades === "pide" || necesidades === "senota" ? necesidades : null,
    hora: parametros.has("casaHora") ? Math.round(numero(parametros.get("casaHora"), 0, 23, 12)) : null,
    ...(parametros.has("casaVisita") ? { visita: parametros.get("casaVisita") } : {}),
  };
}

/** Pasa un punto de la pantalla a coordenadas de la escena (la caja es la de la escena entera, ya escalada y desplazada). */
export const aEscena = (clienteX: number, clienteY: number, caja: { left: number; top: number; width: number; height: number }) => ({
  x: ((clienteX - caja.left) / caja.width) * ESCENA_CASA.ancho,
  y: ((clienteY - caja.top) / caja.height) * ESCENA_CASA.alto,
});

/** Índice del gatito bajo el punto (en `sitios`), o -1. Cuenta su cuerpo sentado más el radio de toque. */
export function gatitoEn(x: number, y: number, sitios: readonly number[], toque = AJUSTES_CASA.toque): number {
  const arriba = ESCENA_CASA.suelo - ALTO_GATITO - toque / 2;
  if (y < arriba || y > ESCENA_CASA.suelo + toque / 2) return -1;
  let mejor = -1;
  let distancia = Infinity;
  sitios.forEach((sitio, indice) => {
    const d = Math.abs(x - sitio);
    if (d <= toque && d < distancia) { mejor = indice; distancia = d; }
  });
  return mejor;
}

/** Índice del gatito más cercano a donde cae la pelota (el que corre a atraparla). */
export const gatitoMasCerca = (x: number, sitios: readonly number[]) =>
  sitios.reduce((mejor, sitio, indice) => Math.abs(x - sitio) < Math.abs(x - sitios[mejor]) ? indice : mejor, 0);

/** Índice de la huella bajo la escoba, o -1. */
export function huellaEn(x: number, y: number, huellas: readonly { x: number }[], radio = 60): number {
  if (Math.abs(y - (ESCENA_CASA.suelo + 30)) > radio) return -1;
  return huellas.findIndex((huella) => Math.abs(huella.x - x) <= radio);
}

/**
 * Escala de la habitación en pantalla: cabe a lo alto, y en pantallas estrechas no baja de 0,75 para que el gatito
 * (140 px de escena) mida unos 105 px; entonces se desliza a los lados.
 */
export const ESCALA_MINIMA = 0.75;
/** En vertical se ve una ventana 4:3 de la habitación (issue 332; guía de estilo visual): 720 × 540 px de escena. */
export const ANCHO_VERTICAL_CASA = 720;
export function escalaCasa(anchoDisponible: number, altoDisponible: number, vertical = false): number {
  if (anchoDisponible <= 0 || altoDisponible <= 0) return ESCALA_MINIMA;
  if (vertical) return Math.min(altoDisponible / ESCENA_CASA.alto, anchoDisponible / ANCHO_VERTICAL_CASA);
  return Math.min(altoDisponible / ESCENA_CASA.alto, Math.max(anchoDisponible / ESCENA_CASA.ancho, ESCALA_MINIMA));
}

/** Desplazamiento de la vista (en px de escena) dentro de los límites de la habitación. */
export const limitarVista = (x: number, anchoVisible: number, minimo = 0, maximo: number = ESCENA_CASA.ancho) => Math.max(minimo, Math.min(Math.max(minimo, maximo - anchoVisible), x));

/** Vista que deja `objetivo` en el centro, si cabe. */
export const centrarEn = (objetivo: number, anchoVisible: number, minimo = 0, maximo: number = ESCENA_CASA.ancho) => limitarVista(objetivo - anchoVisible / 2, anchoVisible, minimo, maximo);

/** -1, 0 o 1: hacia dónde se desliza sola la vista con un objeto cerca del borde (coordenadas de pantalla). */
export function autodeslizar(clienteX: number, izquierda: number, derecha: number): -1 | 0 | 1 {
  if (clienteX < izquierda + BORDE_AUTODESLIZAR) return -1;
  if (clienteX > derecha - BORDE_AUTODESLIZAR) return 1;
  return 0;
}

/** La hora de la casa: la del reloj o, para probar, la de `casaHora` en el día de hoy. */
export function relojCasa(ajustes: AjustesCasa, ahora = new Date()): Date {
  if (ajustes.hora === null) return ahora;
  const fingida = new Date(ahora);
  fingida.setHours(ajustes.hora);
  return fingida;
}

/** Lo que puede recibir un toque sin mover el dedo en la escena (fuera de los gatitos, que tienen su menú). */
export type Toque = "subir" | "conejo" | "bajar" | "portillo" | "caja" | "mueble" | "lampara" | "puertas" | "pecera" | "jaula" | "visitante" | "mariposa" | "puesto" | "juguete" | "estanteria" | "puerta";

/**
 * Qué recibe un toque, por orden: lo que se dibuja delante gana. `sitio` dice sobre qué cae el toque (cada sitio, con
 * su propia medida) y `modo`, dónde está la vista. Devuelve los candidatos en orden: se prueba uno tras otro hasta que
 * alguno lo atiende. Los rincones (la pecera, la jaula y los conejos) conocen sus zonas: si el toque no es suyo, sigue el siguiente.
 */
export function queSeToca(
  sitio: Partial<Record<Exclude<Toque, "conejo" | "pecera" | "jaula" | "mueble">, boolean>>,
  modo: { bajoTierra: boolean; enJardin: boolean; decorando: boolean; noche: boolean },
): Toque[] {
  // Bajo tierra: la flecha de subir o los conejos, nada más.
  if (modo.bajoTierra) return [sitio.subir ? "subir" : "conejo"];
  const resto: Toque[] = sitio.visitante ? ["visitante"] : sitio.mariposa ? ["mariposa"] : sitio.puesto ? ["puesto"] : sitio.puerta ? ["puerta"] : [];
  const delante: Toque | null = sitio.caja ? "caja" : modo.decorando ? "mueble" : null;
  if (modo.enJardin) {
    if (sitio.bajar) return ["bajar"];
    if (sitio.portillo) return ["portillo"];
    return ["conejo", ...(delante ? [delante] : resto)];
  }
  if (delante) return [delante];
  if (modo.noche && sitio.lampara) return ["lampara"];
  // Los juguetes del puesto están en el suelo o en el estante: por delante de los muebles.
  if (sitio.juguete) return ["juguete"];
  // Las puertas del mueble de la pecera son del escondite: van antes que la pecera.
  if (sitio.puertas) return ["puertas"];
  if (sitio.estanteria) return ["estanteria"];
  return ["pecera", "jaula", ...resto];
}

/** Dónde se suelta un gatito cogido. */
export type Suelta = "puerta" | "colchoneta" | "escondite" | "banera" | "armario" | "suelo";

/**
 * Dónde cae un gatito soltado con el dedo en `dedo` y los pies en `pies`, por orden: la puerta (salvo a la hora de
 * dormir), la colchoneta del jardín, el mueble de la pecera (el dedo o los pies encima, si cabe), la bañera, el
 * armario o, si no, el suelo.
 */
export function dondeSeSuelta(
  dedo: { x: number; y: number },
  pies: { x: number; y: number },
  { estancia, acostando, cabeEnElMueble }: { estancia: Estancia; acostando: boolean; cabeEnElMueble: boolean },
): Suelta {
  if (!acostando && sobreLaPuerta(estancia, pies.x, pies.y)) return "puerta";
  if (estancia === "jardin") return sobreLaColchoneta(pies.x, pies.y) ? "colchoneta" : "suelo";
  if (cabeEnElMueble && (sobreElEscondite(HABITACION_CASA, pies.x, pies.y) || sobreElEscondite(HABITACION_CASA, dedo.x, dedo.y))) return "escondite";
  if (sobreLaBanera(HABITACION_CASA, pies.x, pies.y)) return "banera";
  if (sobreElArmario(HABITACION_CASA, pies.x, pies.y)) return "armario";
  return "suelo";
}
