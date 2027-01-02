import type { FormaCaldero, SalaTaller } from "../taller/taller.ts";
import type { SalaSuelo } from "../suelo/suelo.ts";

export type Theme = "orchard-day" | "orchard-sunset" | "forest-dusk" | "forest-night" | "crystal-cave" | "wolf-pines" | "wolf-moon" | "boar-canopy" | "boar-storm" | "sky-pirates" | "sky-storm" | "haunted-castle" | "secret-sky" | "water-lagoon" | "dinosaur-island" | "dragon-volcano" | "giant-valley" | "ice-mountain" | "winter-snow" | "toy-factory" | "gift-warehouse" | "desert-dunes" | "desert-oasis" | "desert-ruins" | "train-station" | "train-valley" | "train-engine" | "music-garden" | "music-bells" | "music-theater" | "sky-dawn" | "sky-blue" | "sky-stars" | "potion-workshop";

export type Rect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type Platform = Rect & {
  beltSpeed?: number;
  bounceSpeed?: number;
  bounceDrift?: number;
  /** Roca que asoma: arrecife que sale del agua y es sólido de arriba abajo, sin franja de algas por encima. */
  asoma?: boolean;
  kind?: "ground" | "branch" | "stone" | "spring" | "mist" | "canopy" | "ship" | "air-plank" | "cloud-floor" | "sky-cloud" | "sky-bounce" | "sky-lift-station" | "sky-wall" | "cave-ground" | "cave-ledge" | "cave-wall" | "castle-ground" | "castle-ledge" | "castle-wall" | "cheese-wall" | "sea-ground" | "sea-ledge" | "sea-wall" | "dino-ground" | "dino-ledge" | "dino-wall" | "volcano-ground" | "volcano-ledge" | "volcano-wall" | "garden-ground" | "garden-ledge" | "dew" | "ice-ground" | "ice-ledge" | "ice-wall" | "factory-ground" | "factory-ledge" | "factory-wall" | "warehouse-ground" | "warehouse-ledge" | "warehouse-wall" | "gift-spring" | "snow-ground" | "snow-ledge" | "desert-ground" | "desert-ledge" | "train-ground" | "train-roof" | "music-ground" | "music-stage" | "puzzle-block" | "puzzle-color";
};

/** Las islas de transformaciones (`niveles/islas.ts`). */
export type IslaId = "ratoncita" | "dragoncita" | "abeja" | "pinguina" | "final";
export type LetreroIsla = "escondete" | "roe" | "roeYEscondete" | "sube" | "salta" | "sopla" | "enciende" | "espera" | "llama" | "polen" | "lleva" | "vuela" | "vuelve" | "tirate" | "pulsa" | "hondo" | "rompe" | "cae" | "debajo" | "cuerda" | "campana" | "duerme" | "entra" | "llaves" | "tripa" | "nido" | "ballena" | "chorro" | "trepa" | "techo" | "pared" | "vuelaMiel" | "mezcla" | "dosColores" | "luces" | "flores";
/** Un tobogán de hielo, de arriba abajo: lomas suaves entre punto y punto. Con `rampa`, el último trozo la lanza hacia arriba a esa velocidad. */
export type Tobogan = { puntos: [number, number][]; rampa?: number };
/** Lo que estrena una pantalla nueva de las islas (`partida/extra/`). */
export type ExtraDeIsla =
  /** `nudo` y `sujeta` son puestos en `quesos`. La campana rehace los quesos que hay de ella a la siguiente. */
  | { tipo: "caen"; cuerdas: { nudo: number; sujeta: number[] }[]; campanas: { x: number; y: number }[] }
  | { tipo: "gato"; /** De dónde a dónde vigila. */ desde: number; hasta: number; cascabeles: { x: number; y: number }[] }
  | { tipo: "ratoneras"; puertas: { x: number; y: number; par: number }[]; llaves: { x: number; y: number }[] }
  | { tipo: "tobogan"; toboganes: Tobogan[]; munecos: { x: number; y: number }[] }
  | { tipo: "crias"; crias: { x: number; y: number }[]; nido: { x: number; y: number } }
  | { tipo: "ballena"; x: number; /** Los trozos de mar por los que nada, separados por muros. */ tramos: [number, number][] }
  | { tipo: "miel"; tiras: TiraMiel[] }
  | { tipo: "noche"; luciernagas: { x: number; y: number }[]; flores: FlorDeLuz[] };
/** Una tira de miel que pega, pegada a una cara de un panal: `izquierda` y `derecha` bajan desde `x`, `y`; la del `techo` va hacia la derecha. */
export type TiraMiel = { x: number; y: number; largo: number; cara: "izquierda" | "derecha" | "techo"; /** Arriba del todo se sube encima del panal. */ cima?: boolean };
/** Una flor de luz del jardín de noche: con `pide` luciérnagas se enciende para siempre y salen sus escalones. */
export type FlorDeLuz = { x: number; y: number; pide: number; escalones: Rect[] };
/** Globo de la isla de la dragoncita: la cesta fría está en `x`, `y`; con calor va a `hasta` y vuelve a `baja` píxeles por segundo. */
export type GloboIsla = { x: number; y: number; hasta: { x: number; y: number }; baja?: number; /** Se calienta también de lejos: lleva un aro dorado, como los braseros. */ lejos?: boolean };
/** Brasero de esa isla: una llama lo enciende y su reja se abre para siempre. */
export type BraseroIsla = { x: number; y: number; pie: number; reja?: Rect };

export type ColorPolen = "rosa" | "azul" | "amarillo";
/** Lo que sale al juntar dos pólenes distintos en un cuenco. */
export type ColorMezcla = "verde" | "naranja" | "morado";
/** Una flor con polen de la isla de la abeja, con el pie en `x`, `y`. No se gasta. */
export type PolenIsla = { x: number; y: number; color: ColorPolen };
/** Un capullo de esa isla: con polen de su color se abre para siempre y pone `caja` (o, si es un seto, lo quita). */
export type FlorIsla = { x: number; y: number; color: ColorPolen | ColorMezcla; da: "escalon" | "muelle" | "puente" | "seto"; caja: Rect };
export type JardinIsla = { polenes: PolenIsla[]; flores: FlorIsla[]; /** Paredes de panal: no se atraviesan. */ panales: Rect[]; /** Flores cuenco donde se mezclan dos pólenes. */ cuencos?: { x: number; y: number }[] };

/** El mar de la isla de la pingüina: todo es agua por debajo de `y` menos el hielo, el `fondo` y los hielos `finos`, que se rompen de un golpe. */
export type MarIsla = { y: number; hielos: Rect[]; finos: Rect[]; fondo: Rect[]; /** Los finos empiezan rotos: los hiela la foca. */ abiertos?: boolean; /** Tanques de la torre: si los hay, solo ellos tienen agua. */ lagos?: Rect[]; /** Empujan a los lados por segundo; más de 300 no se remonta. */ corrientes?: (Rect & { empuja: number })[] };

export type FormaIsla = "raton" | "abeja" | "pinguina" | "dragona";
/** Cartel con la cara del animal que resuelve un reto: el botón late entre `desde` y `hasta` (y con los pies entre `arriba` y `abajo`). Con `tarda`, no sale hasta que Noa se atasca. */
export type PistaForma = { x: number; y: number; desde: number; hasta: number; arriba?: number; abajo?: number; forma: FormaIsla; tarda?: boolean };

/** Símbolo que comparten un activador y la puerta que abre. */
export type PuzzleSymbol = "paw" | "star" | "moon";
export type PuzzleColor = "pink" | "blue";
/** Activador de una sala: el botón de huella se queda pulsado, la placa abre mientras algo pesa encima y el
 * botón de color hace sólidas las plataformas de su color. `x`, `y` y `width` marcan dónde se pisa (y es el
 * suelo bajo el activador). */
export type PuzzleTrigger = { id: string; kind: "paw" | "plate" | "color"; x: number; y: number; width: number; opens?: string; color?: PuzzleColor };
/** Puerta de una sala: columna sólida desde `y` hasta el suelo mientras está cerrada. */
export type PuzzleDoor = Rect & { id: string; symbol: PuzzleSymbol };
export type ColorPlatform = Rect & { id: string; color: PuzzleColor };
/** Cajón que se empuja por el suelo `y` entre `minX` y `maxX` (borde izquierdo). Con `slides` (hielo), un
 * empujón lo lanza y resbala hasta un tope, otro cajón o Noa. */
export type PuzzleCrate = { id: string; x: number; y: number; minX: number; maxX: number; slides?: boolean };
/** Una sala de cámara fija de 960 px. `exitDoor` es la puerta de salida hacia la sala siguiente. */
export type PuzzleRoom = {
  x: number;
  entry: { x: number; y: number };
  exitDoor: string;
  triggers: PuzzleTrigger[];
  doors: PuzzleDoor[];
  colorPlatforms?: ColorPlatform[];
  startColor?: PuzzleColor;
  /** Si existe, el color activo cambia solo cada `colorBeat` segundos (al compás), empezando por `startColor`. */
  colorBeat?: number;
  crates?: PuzzleCrate[];
};

export type BeatPlatform = Platform & { id: string; interval: number; delay: number; activeDuration: number };

export type SleepCycle = {
  interval: number;
  delay: number;
  sleepDuration: number;
  warningDuration: number;
};

export type Enemy = Rect & {
  id: string;
  kind: "slime" | "beetle" | "cloud" | "wolf" | "boar" | "bird" | "pirate" | "parrot" | "bat" | "sky-unicorn" | "skeleton" | "zombie" | "ghost" | "fish" | "urchin" | "baby-t-rex" | "pterodactyl" | "baby-dragon" | "fire-salamander" | "flying-dragon" | "ant" | "snail" | "bee" | "penguin" | "snow-fox" | "snowy-owl" | "toy-elf" | "toy-robot" | "toy-bird" | "gift-box" | "gift-gnome" | "star-lantern" | "snow-scout" | "toy-reindeer" | "winter-robin" | "desert-scarab" | "fennec" | "tumbleweed" | "rolling-suitcase" | "conductor-pigeon" | "clockwork-mouse" | "walking-drum" | "note-bird" | "violin-mouse" | "puffling";
  minX: number;
  maxX: number;
  speed: number;
  sleepCycle?: SleepCycle;
};

export type LevelItem = {
  id: string;
  kind: "apple" | "cat" | "sticker";
  x: number;
  y: number;
};

export type RewardBlock = {
  id: string;
  x: number;
  y: number;
  reward: "apple" | "cat" | "secret-vine";
};

export type Cannon = {
  id: string;
  x: number;
  y: number;
  direction: -1 | 1;
  interval: number;
};

export type WaterJumper = {
  id: string;
  x: number;
  surfaceY: number;
  width: number;
  height: number;
  interval: number;
  delay: number;
  jumpHeight: number;
};

export type LavaJet = {
  id: string;
  x: number;
  baseY: number;
  width: number;
  height: number;
  interval: number;
  delay: number;
};

export type WindZone = Rect & {
  id: string;
  direction: -1 | 1;
  strength: number;
};

export type BloomBridge = Rect & {
  id: string;
  interval: number;
  delay: number;
  openDuration: number;
  warningDuration: number;
};

export type Updraft = Rect & {
  id: string;
  strength: number;
  maxRiseSpeed: number;
};

export type SkyLift = {
  id: string;
  x: number;
  bottomY: number;
  topY: number;
  width: number;
  height: number;
  speed: number;
  waitDuration: number;
  lever: Rect & { id: string };
};

export type ChainGuardian = {
  id: string;
  anchorX: number;
  groundY: number;
  leashLength: number;
  width: number;
  height: number;
  patrolSpeed: number;
  lungeSpeed: number;
  patrolDuration: number;
  warningDuration: number;
  lungeDuration: number;
  recoveryDuration: number;
  delay: number;
};

export type BossId = "bramble-king" | "mist-countess" | "great-wolf" | "great-boar" | "sky-captain" | "vampire-count" | "rainbow-queen" | "shark-captain" | "triceratops-queen" | "ruby-dragon" | "queen-bee" | "polar-bear" | "santa-claus" | "siroco" | "don-silbato" | "maestra-armonia" | "aurora-celeste" | "mago-puf" | "mago-puf-2" | "mago-puf-3" | "rat-queen" | "cold-dragon" | "honey-bear" | "ball-seal" | "island-turtle";

export type ShopMatchCount = 0 | 1 | 2 | 3;
export type SecretShop = Rect & { id: string };
export type DetourId = "fireflies" | "mine" | "mill" | "library" | "garden";
export type DetourEntrance = Rect & { id: DetourId };
export type DetourMechanism = Rect & {
  id: string;
  kind: "wheel" | "cart" | "book" | "leaf" | "vine";
  travel: number;
  period: number;
  phase: number;
};

/** Cómo cambia la pantalla en su giro: combina la mecánica con otra ya vista, la invierte, presenta algo por
 * sorpresa (siluetas, gravedad baja, cámara alejada) o cambia de forma. */
export type TwistKind = "combine" | "invert" | "presentation" | "shape";

/** Gatito perdido de una exploración: `cat` es el gatito de mundo (1–17) cuyo dibujo se usa y `beat`, su tramo. */
export type LostKitten = { id: string; x: number; y: number; cat: number; beat: "presentation" | "development" | "twist" };

/** Animales que pueden hacer de animal travieso en una persecución amable. */
export type ChaseRunner = "beetle" | "parrot" | "bee" | "clockwork-mouse";
/** Parada del animal travieso: espera en (x, y) — y es la superficie bajo sus patas —, llega saltando en arco si
 * `jump`, dice `talk` y pertenece al tramo `beat`. */
export type ChaseStop = { x: number; y: number; jump?: boolean; talk: string; beat: "presentation" | "development" | "twist" | "finale" };
/** Persecución amable: el animal se lleva el ovillo, corre más que Noa y la espera en cada parada. La última
 * parada es el rincón sin salida donde se le pilla; sustituye a la bandera. */
export type Chase = { runner: ChaseRunner; carries: "yarn"; speed?: number; waitRadius?: { x: number; y: number }; stops: ChaseStop[] };

/** Cuatro tramos de una pantalla. La presentación empieza en el inicio; aquí se marca dónde empiezan el
 * desarrollo, el giro y el remate, medidos como avance desde el inicio (x en horizontal, altura subida en
 * vertical). */
export type LevelBeats = {
  development: number;
  twist: number;
  finale: number;
  twistKind: TwistKind;
};

/** Un tramo de la pantalla con caldero: Noa se transforma al tocarlo y vuelve a ser ella al cruzar el arco. */
export type TramoTransformacion = {
  forma: FormaCaldero;
  /** Por dónde se entra; si vuelve atrás de aquí, también deja de estar transformada. */
  desde: number;
  caldero: { x: number; y: number };
  /** Corta el paso hasta pisar el botón (reja) o dar el polen a la flor (zarzas). */
  puerta?: Rect;
  /** Ratoncita. */
  boton?: { x: number; y: number };
  /** Abeja. */
  polen?: { x: number; y: number };
  flor?: { x: number; y: number };
  /** Dragoncita: `y` es el fuego y `pie`, donde se apoya. Al encenderla sale su piedra. */
  antorchas?: { x: number; y: number; pie: number; piedra: Platform }[];
  /** Pingüina: bloque de hielo que se empuja hacia la derecha, cae en la `orilla` y se queda en `flota`. */
  bloque?: Rect & { orilla: number; flota: { x: number; y: number } };
  arco: { x: number; y: number };
  /** Medallones con la cara del animal junto a los sitios por los que solo cabe él. */
  carteles: { x: number; y: number }[];
};

export type Level = {
  id: string;
  world: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18;
  /** Tres por mundo, salvo el Taller de las Pociones (18), que crece por pisos. */
  screen: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13;
  title: string;
  subtitle: string;
  theme: Theme;
  width: number;
  height?: number;
  /** `explore`: mundo abierto en los dos ejes (formato exploración), con `width` y `height`. */
  orientation?: "horizontal" | "vertical" | "explore";
  start: { x: number; y: number };
  goalX: number;
  goalY?: number;
  platforms: Platform[];
  spikePits?: Rect[];
  deadlyWater?: Rect[];
  waterZones?: Rect[];
  waterEntrance?: Rect;
  enemies: Enemy[];
  items: LevelItem[];
  rewardBlocks: RewardBlock[];
  cannons?: Cannon[];
  waterJumpers?: WaterJumper[];
  lavaJets?: LavaJet[];
  windZones?: WindZone[];
  beatPlatforms?: BeatPlatform[];
  bloomBridges?: BloomBridge[];
  updrafts?: Updraft[];
  sandGeysers?: Updraft[];
  skyLifts?: SkyLift[];
  chainGuardians?: ChainGuardian[];
  secretShop?: SecretShop;
  detourEntrance?: DetourEntrance;
  detour?: DetourId;
  mechanisms?: DetourMechanism[];
  detourSwitches?: Array<Rect & { id: "bell" | "books" | "water" }>;
  checkpoints: number[];
  verticalCheckpoints?: Array<{ x: number; y: number }>;
  beats?: LevelBeats;
  /** Pantalla de sala-rompecabezas: cadena de salas de 960 px, una por tramo. */
  puzzleRooms?: PuzzleRoom[];
  /** Pantalla del Taller de las Pociones: sus salas con calderos (`taller.ts`), que juega `TallerGame.tsx`. */
  salasTaller?: readonly SalaTaller[];
  /** Pantalla de «El suelo es lava»: sus suelos vistos desde arriba (`suelo/suelo.ts`), que juega `SueloLavaGame.tsx`. */
  suelo?: readonly SalaSuelo[];
  /** Tramo que solo se pasa transformada (`partida/transformacion.ts`). */
  transformacion?: TramoTransformacion;
  /** Pantalla de una isla: Noa juega transformada de principio a fin. Los bloques que se roen y los letreros (`islas.letrero.<letrero>`). */
  isla?: { id: IslaId; quesos: Rect[]; globos?: GloboIsla[]; braseros?: BraseroIsla[]; jardin?: JardinIsla; mar?: MarIsla; extra?: ExtraDeIsla; /** La cámara sigue a Noa hacia los cuatro lados. */ libre?: boolean; /** La isla final: todo a la vez, y Noa cambia de animal con sus botones. */ formas?: { primera: FormaIsla; pistas: PistaForma[]; /** Los `hielos` son el caparazón de la tortuga, que los dibuja ella. */ tortuga?: boolean }; letreros: { x: number; y: number; letrero: LetreroIsla }[] };
  /** Pantalla de persecución amable. */
  chase?: Chase;
  /** Exploración: puerta de los gatitos (la meta), los tres gatitos perdidos y el atajo del remate, que se abre
   * al tenerlos a todos. */
  exploreGate?: Rect;
  lostKittens?: LostKitten[];
  exploreShortcut?: Platform[];
  boss?: BossId;
  route?: {
    next?: string;
    required?: string;
    waterExit?: string;
    secretExit?: string;
    finale?: boolean;
    nextLabel?: string;
  };
};

export type Power = "normal" | "apple" | "cat";

export type GameSnapshot = {
  apples: number;
  stickers: string[];
  power: Power;
  checkpoint: number;
  paused: boolean;
  starSeconds?: number;
  /** Exploración: gatitos perdidos encontrados de los que hay en la pantalla. */
  kittens?: { found: number; total: number };
};
