import type { FormaIsla, IslaId, Level, Platform, Rect } from "../../comun/types";
import type { DueloEnPartida } from "../dueloEnPartida.ts";
import type { LiveEnemy, Player } from "../gameState.ts";
import type { Llama } from "../transformacion.ts";

type C = CanvasRenderingContext2D;
export type NivelDeIsla = Level & { isla: NonNullable<Level["isla"]> };
type DatosDelDuelo = Parameters<DueloEnPartida["avanzar"]>[0];

/** Lo que una isla puede pedir a la partida. */
export type MandosDeIsla = {
  player: Player;
  sonar: (sonido: "apple" | "block" | "checkpoint" | "cannon" | "stomp" | "cat") => void;
  /** Una fuente de chispas. */
  lanzar: (x: number, y: number) => void;
  /** Con «reducir movimiento». */
  quieto: () => boolean;
};

/** Las cuatro caras de la isla final: qué animal es, cuál late, cuál no cabe aquí y qué hace el botón de la lana. */
export type BotonesDeForma = { forma: FormaIsla; pide: FormaIsla | null; no: FormaIsla | null; lana: "roe" | "fuego" | null };

/**
 * Lo propio de una isla dentro de la partida: su estado, sus reglas y sus dibujos. `GameCanvas` llama a cada gancho en
 * su momento del cuadro y no sabe de qué isla se trata; lo que una isla no necesita, no lo pone.
 */
export type IslaEnPartida = {
  /** Lámina de Noa transformada, que lo está de principio a fin. En la isla final cambia con ella. */
  readonly lamina: string;
  /** Dibujos que se adelantan al empezar. */
  arte?: readonly string[];

  // Un paso de la partida, en el orden en que se llaman.
  /** Antes de mover a Noa: lo que la lleva o se abre a su paso. `dispara`, el botón de la lana pulsado. */
  antesDeMover?: (paso: { dispara: boolean; delta: number }) => void;
  /** Lo que ahora mismo es sólido, además de las plataformas de la pantalla. */
  solidos: () => Platform[];
  /** Solo en la isla final: cambia de animal si ha pedido uno y cabe, y dice cómo quedan los botones. */
  cambiar?: (quiere: FormaIsla | undefined, solidos: readonly Platform[], delta: number) => BotonesDeForma;
  /** Si está bajo el agua de la isla: entonces la mueve `nadar`, sin gravedad. */
  buceando?: () => boolean;
  nadar?: (mando: { left: boolean; right: boolean; jump: boolean; pulsado: boolean }, ancho: number, delta: number) => void;
  /** En el agua sin saber bucear: la sube a flote, sin gravedad. Devuelve si está en el agua. */
  flotar?: (delta: number) => boolean;
  /** Dispara con el botón de la lana, también si se mantiene. Devuelve si empieza algo que suena cada vez. */
  readonly disparar?: () => boolean;
  /** Si sigue disparando aunque no haya vuelto a pulsar. */
  disparando?: () => boolean;
  /** Velocidad de caída al planear, si no es la de siempre. */
  planeo?: number;
  /** Con Noa ya en su sitio. `pulsa`, recién pulsado el botón de la lana; `mantiene`, lo sigue pulsando. */
  avanzar: (paso: { pulsa: boolean; mantiene: boolean; solidos: readonly Platform[]; delta: number }) => void;
  /** Lo que su guardián necesita saber. */
  paraElDuelo: () => Pick<DatosDelDuelo, "roer" | "comido" | "volcan" | "polen" | "mar">;
  /** Las llamas que apartan a los enemigos. */
  llamas?: () => Llama[];
  /** Un enemigo que no se puede pisar. */
  noSePisa?: (enemy: Rect) => boolean;
  /** Dónde vuelve tras perder un corazón, si no es lo normal. */
  reaparecer?: (x: number, y: number) => { x: number; y: number };

  // Un dibujo de la partida, de atrás adelante.
  /** La cámara también sube y baja. */
  camaraLibre?: boolean;
  /** Cuánto baja la bandera de mitad de camino. */
  bajaLaBandera?: number;
  /** Tiene sus propias pistas: no salen los carteles de las mecánicas del mundo. */
  sinPistasDelMundo?: boolean;
  /** En lugar del fondo del mundo. */
  pintarFondo?: (context: C, cameraX: number) => void;
  pintarDetras?: (context: C, camara: { x: number; y: number }, t: number) => void;
  /** En lugar del agua, la lava… del mundo. */
  pintarPozo?: (context: C, zona: Rect, cameraX: number, t: number) => void;
  /** En lugar de los pinchos del mundo. */
  pintarPinchos?: (context: C, foso: Rect, cameraX: number) => void;
  /** En lugar de las plataformas del mundo. `hundido`, el muelle que acaba de pisar. */
  pintarSuelo?: (context: C, cameraX: number, t: number, hundido: (plataforma: Platform) => boolean) => void;
  /** Sobre las plataformas. */
  pintarEscenario?: (context: C, cameraX: number, t: number) => void;
  /** Lo que aquí hace de manzana, si no es una manzana. */
  pintarFruta?: (context: C, x: number, y: number) => void;
  /** Un enemigo a su manera. Devuelve si es cosa suya (si no, se dibuja el del mundo). */
  pintarEnemigo?: (context: C, enemy: LiveEnemy, cameraX: number, t: number) => boolean;
  /** Noa a su manera, en `x` del lienzo. Devuelve si la ha dibujado. */
  pintarNoa?: (context: C, lamina: HTMLImageElement, x: number, t: number) => boolean;
  /** Lo que Noa lleva encima. */
  pintarCarga?: (context: C, x: number, t: number) => void;
  /** Por delante de Noa y los enemigos. */
  pintarDelante?: (context: C, cameraX: number, t: number) => void;
};

export type MontarIsla = (level: NivelDeIsla, mandos: MandosDeIsla) => IslaEnPartida;

/** Lo que hace el botón de la lana en cada isla: el dibujo del botón y su nombre. */
export const BOTON_DE_ISLA: Partial<Record<IslaId, "roe" | "fuego">> = { ratoncita: "roe", dragoncita: "fuego" };
