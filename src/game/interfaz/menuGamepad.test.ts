import assert from "node:assert/strict";
import test from "node:test";
import { readMenuPad, rumboDelMando, vecinoHacia } from "./menuGamepad.ts";

const caja = (x: number, y: number) => ({ left: x - 10, top: y - 10, width: 20, height: 20 });

test("en una escena la cruceta va al botón más cercano hacia ese lado", () => {
  const cajas = [caja(100, 100), caja(300, 110), caja(180, 400), caja(100, 300), caja(20, 90)];
  assert.equal(vecinoHacia(cajas, 0, "derecha"), 1);
  assert.equal(vecinoHacia(cajas, 0, "abajo"), 3);
  assert.equal(vecinoHacia(cajas, 0, "izquierda"), 4);
  assert.equal(vecinoHacia(cajas, 1, "derecha"), -1);
});

test("el rumbo sale al pulsar, no al mantener", () => {
  const suelto = readMenuPad(null);
  const abajo = suelto.map((_, boton) => boton === 2) as unknown as typeof suelto;
  assert.equal(rumboDelMando(abajo, suelto), "abajo");
  assert.equal(rumboDelMando(abajo, abajo), null);
});
