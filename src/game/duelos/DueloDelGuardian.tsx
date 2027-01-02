import { lazy, Suspense, type ComponentType } from "react";
import type { PropsDuelo, PropsDueloConTraje } from "./duelo";
import type { SoundKind } from "../partida/GameCanvas";
import type { BossId, Power } from "../comun/types";
import type { TrajeId } from "../progreso/trajes";
import { Texto } from "../../textos/Texto";

// Cada duelo va en su propio bloque, con sus textos (zonas `duelos` y la de cada minijuego).
const BossBattle = lazy(() => import("./BossBattle").then((module) => ({ default: module.BossBattle })));
const SantaBossBattle = lazy(() => import("./SantaBossBattle").then((module) => ({ default: module.SantaBossBattle })));

/** Los duelos que se ganan sin castigo: reciben todos lo mismo. Uno nuevo se añade aquí y nada más. */
const DUELOS: Partial<Record<BossId, ComponentType<PropsDueloConTraje>>> = {
  "bramble-king": lazy(() => import("./FrutaZarzalGame").then((module) => ({ default: module.FrutaZarzalGame }))),
  "shark-captain": lazy(() => import("./CofresAletaGame").then((module) => ({ default: module.CofresAletaGame }))),
  "vampire-count": lazy(() => import("./TiovivoCondeGame").then((module) => ({ default: module.TiovivoCondeGame }))),
  "great-wolf": lazy(() => import("./PuenteLoboGame").then((module) => ({ default: module.PuenteLoboGame }))),
  "polar-bear": lazy(() => import("./NieveOsaGame").then((module) => ({ default: module.NieveOsaGame }))),
  "rainbow-queen": lazy(() => import("./RuedaReinaGame").then((module) => ({ default: module.RuedaReinaGame }))),
  "ruby-dragon": lazy(() => import("./LavaRubiGame").then((module) => ({ default: module.LavaRubiGame }))),
  "sky-captain": lazy(() => import("./RutaCapitanGame").then((module) => ({ default: module.RutaCapitanGame }))),
  "mago-puf": lazy(() => import("../taller/MagoPufGame").then((module) => ({ default: module.MagoPufGame }))),
  "mago-puf-2": lazy(() => import("../taller/MagoPufGame").then((module) => ({ default: module.MagoPufOtraVez }))),
  "mago-puf-3": lazy(() => import("../taller/MagoPufGame").then((module) => ({ default: module.MagoPufTorreAlta }))),
  "island-turtle": lazy(() => import("./TortugaGame").then((module) => ({ default: module.TortugaGame }))),
  "ball-seal": lazy(() => import("./FocaPelotaGame").then((module) => ({ default: module.FocaPelotaGame }))),
  "honey-bear": lazy(() => import("./OsoGolosoGame").then((module) => ({ default: module.OsoGolosoGame }))),
  "cold-dragon": lazy(() => import("./DragonResfriadoGame").then((module) => ({ default: module.DragonResfriadoGame }))),
  "rat-queen": lazy(() => import("./RataReinaGame").then((module) => ({ default: module.RataReinaGame }))),
  "queen-bee": lazy(() => import("./BeeNinjaGame").then((module) => ({ default: module.BeeNinjaGame }))),
  "maestra-armonia": lazy(() => import("./ArmoniaDrumGame").then((module) => ({ default: module.ArmoniaDrumGame }))),
  "great-boar": lazy(() => import("./MeriendaJabatosGame").then((module) => ({ default: module.MeriendaJabatosGame }))),
  "aurora-celeste": lazy(() => import("./VueloAuroraGame").then((module) => ({ default: module.VueloAuroraGame }))),
  "triceratops-queen": lazy(() => import("./NidoReinaGame").then((module) => ({ default: module.NidoReinaGame }))),
};

type Props = {
  level: { id: string; boss: BossId };
  /** Cambia al reintentar la pantalla: vuelve a montar el duelo. */
  levelRun: number;
  paused: boolean;
  muted: boolean;
  musicVolume: number;
  effectsVolume: number;
  reduceMotion: boolean;
  levelCompleted: boolean;
  apples: number;
  power: Power;
  /** Traje de Noa en los duelos que usan sus hojas normales. */
  traje: TrajeId;
  /** Revancha desde el álbum: sin manzanas ni castigo, y al terminar se vuelve al álbum. */
  bossReplay: boolean;
  onSpendApple: () => void;
  onRestartLevel: () => void;
  onAbandon: () => void;
  onFinishReplay: () => void;
  onWin: () => void;
  playSound: (sound: SoundKind) => void;
};

/** El duelo del guardián de la pantalla: uno de `DUELOS`, piedra, papel o tijera, o la batalla de saltos. */
export function DueloDelGuardian({ level, levelRun, paused, muted, musicVolume, effectsVolume, reduceMotion, levelCompleted, apples, power, traje, bossReplay,
  onSpendApple, onRestartLevel, onAbandon, onFinishReplay, onWin, playSound }: Props) {
  const { boss } = level, clave = `${level.id}-${levelRun}`;
  const Duelo = DUELOS[boss];
  // En la revancha se vuelve al álbum, se gane o se deje.
  const final: Pick<PropsDuelo, "paused" | "playSound" | "onAbandon" | "onWin" | "friendlyReplay"> = {
    paused, playSound, friendlyReplay: bossReplay,
    onAbandon: bossReplay ? onFinishReplay : onAbandon,
    onWin: bossReplay ? onFinishReplay : onWin,
  };
  const manzanas = { apples: bossReplay ? 0 : apples, protectedByApple: !bossReplay && power === "apple", onSpendApple, onRestartLevel };
  return <Suspense fallback={<p className="lazy-loading lazy-loading-game" role="status"><Texto clave="partida.hud.cargando.rotulo" /></p>}>
    {boss === "santa-claus" || boss === "siroco" || boss === "don-silbato"
      ? <SantaBossBattle key={clave} traje={traje} bossId={boss} paused={paused} apples={apples} onSpendApple={onSpendApple} onRestartLevel={onRestartLevel}
        onAbandon={onAbandon} onWin={onWin} playSound={playSound} />
      : Duelo ? <Duelo key={clave} {...final} traje={traje} muted={muted} musicVolume={musicVolume} effectsVolume={effectsVolume} reduceMotion={reduceMotion} levelCompleted={levelCompleted} />
        : <BossBattle key={clave} {...final} {...manzanas} traje={traje} bossId={boss} />}
  </Suspense>;
}
