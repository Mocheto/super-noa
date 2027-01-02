import { readDuelPad } from "../duelos/duelGamepad.ts";

type PadInput = { buttons: readonly { pressed: boolean }[]; axes: readonly number[] };
export type MenuPadButtons = readonly [confirm: boolean, up: boolean, down: boolean, left: boolean, right: boolean, back: boolean, start: boolean];

export function readMenuPad(pad: PadInput | null): MenuPadButtons {
  if (!pad) return [false, false, false, false, false, false, false];
  const [confirm, up, down, left, right] = readDuelPad(pad);
  return [confirm, up, down, left, right, Boolean(pad.buttons[1]?.pressed), Boolean(pad.buttons[9]?.pressed)];
}

export function menuDirection(current: MenuPadButtons, previous: MenuPadButtons): -1 | 0 | 1 {
  if ((current[1] && !previous[1]) || (current[3] && !previous[3])) return -1;
  if ((current[2] && !previous[2]) || (current[4] && !previous[4])) return 1;
  return 0;
}

export type Caja = { left: number; top: number; width: number; height: number };
export type Rumbo = "arriba" | "abajo" | "izquierda" | "derecha";

export function rumboDelMando(current: MenuPadButtons, previous: MenuPadButtons): Rumbo | null {
  const rumbos: [number, Rumbo][] = [[1, "arriba"], [2, "abajo"], [3, "izquierda"], [4, "derecha"]];
  return rumbos.find(([boton]) => current[boton] && !previous[boton])?.[1] ?? null;
}

/** En una escena, con los botones repartidos por el dibujo: el más cercano hacia ese lado; desviarse cuenta el doble. -1 si no hay. */
export function vecinoHacia(cajas: readonly Caja[], desde: number, rumbo: Rumbo): number {
  const centro = (caja: Caja) => ({ x: caja.left + caja.width / 2, y: caja.top + caja.height / 2 });
  const aqui = centro(cajas[desde]), signo = rumbo === "arriba" || rumbo === "izquierda" ? -1 : 1, enVertical = rumbo === "arriba" || rumbo === "abajo";
  let mejor = -1, menor = Infinity;
  cajas.forEach((caja, indice) => {
    const otro = centro(caja), dx = otro.x - aqui.x, dy = otro.y - aqui.y;
    const avance = (enVertical ? dy : dx) * signo, desvio = Math.abs(enVertical ? dx : dy);
    if (indice === desde || avance < 4) return;
    const distancia = avance + desvio * 2;
    if (distancia < menor) { menor = distancia; mejor = indice; }
  });
  return mejor;
}
