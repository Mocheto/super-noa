import type { LavaJet, Level, LevelItem, Power, Rect, WaterJumper } from "../comun/types";
import type { FormaCaldero } from "../taller/taller";

export type Player = Rect & {
  vx: number; vy: number; grounded: boolean; facing: 1 | -1; power: Power;
  invincible: number; coyote: number; jumpBuffer: number; jumpsUsed: number;
  springLaunch: boolean; doubleJumpFx: number; shootFx: number;
  /** Transformada en un tramo con caldero (`transformacion.ts`); sin ella, es Noa. */
  forma?: FormaCaldero;
  /** La pingüina, deslizándose sobre la barriga. */
  tumbada?: boolean;
  /** Por dónde va pegada a la miel. */
  trepa?: { cara: "izquierda" | "derecha" | "techo"; /** Cuánto ha andado por ella. */ anda: number; quieta: boolean };
  /** La cuesta por la que baja, en radianes. */
  giro?: number;
  /** Va por dentro de la pared: no se dibuja. */
  oculta?: boolean;
};
export type LiveEnemy = Level["enemies"][number] & { vx: number; active: boolean; phase: number };
export type LiveItem = LevelItem & { age: number; rise: number; fromBlock: boolean };
export type Projectile = { x: number; y: number; vx: number; vy: number; life: number };
export type LiveCannon = NonNullable<Level["cannons"]>[number] & { cooldown: number };
export type Cannonball = { x: number; y: number; vx: number; active: boolean };
export type LiveWaterJumper = WaterJumper & { age: number };
export type PixelBurst = { x: number; y: number; life: number; color: string; kind: "stars" | "puff" };

export const positiveModulo = (value: number, divisor: number) => ((value % divisor) + divisor) % divisor;

export const enemyY = (enemy: LiveEnemy) =>
  enemy.y + (enemy.kind === "bird" || enemy.kind === "parrot" || enemy.kind === "bat" || enemy.kind === "ghost" || enemy.kind === "fish" || enemy.kind === "pterodactyl" || enemy.kind === "flying-dragon" || enemy.kind === "bee" || enemy.kind === "snowy-owl" || enemy.kind === "toy-bird" || enemy.kind === "star-lantern" || enemy.kind === "winter-robin" ? Math.sin(enemy.phase) * 20 : enemy.kind === "cloud" ? Math.sin(enemy.phase) * 7 : 0);

export const waterJumperState = (jumper: LiveWaterJumper) => {
  const flightDuration = Math.min(1.45, jumper.interval * 0.62);
  const elapsed = positiveModulo(jumper.age - jumper.delay, jumper.interval);
  const active = elapsed < flightDuration;
  const progress = active ? elapsed / flightDuration : 0;
  return {
    active,
    progress,
    y: active
      ? jumper.surfaceY - jumper.height - Math.sin(progress * Math.PI) * jumper.jumpHeight
      : jumper.surfaceY + 18,
  };
};

export const lavaJetState = (jet: LavaJet, elapsed: number) => {
  const progress = positiveModulo(elapsed - jet.delay, jet.interval) / jet.interval;
  const extension = progress < .18 ? progress / .18 : progress < .5 ? 1 : progress < .68 ? 1 - (progress - .5) / .18 : 0;
  return {
    extension,
    rect: { x: jet.x, y: jet.baseY - jet.height * extension, width: jet.width, height: jet.height * extension },
  };
};

/** Noa al empezar la pantalla, en su salida. */
export function createInitialPlayer(level: Level): Player {
  return {
    x: level.start.x,
    y: level.start.y,
    width: 42,
    height: 58,
    vx: 0,
    vy: 0,
    grounded: false,
    facing: 1,
    power: "normal",
    invincible: 0,
    coyote: 0,
    jumpBuffer: 0,
    jumpsUsed: 0,
    springLaunch: false,
    doubleJumpFx: 0,
    shootFx: 0,
  };
}
