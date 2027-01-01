import assert from "node:assert/strict";
import test from "node:test";
import { avanzarCepillado, cepilladoNuevo, FROTAR_BICHITO_MS, frotarCepillo, ponerPasta, TANDAS, type Cepillado } from "./casaCepillado.ts";

const opciones = { tranquilo: false, azar: () => 0.3 };
const conPasta = () => ponerPasta(cepilladoNuevo(opciones.azar));

/** Frota sin parar el primer bichito (yendo a por él aunque salte) hasta que se va. */
function quitarUno(inicial: Cepillado, desde: number) {
  let estado = inicial;
  const id = estado.bichitos[0].id;
  for (let ahora = desde; ahora < desde + 20_000; ahora += 50) {
    const bichito = estado.bichitos.find((b) => b.id === id);
    if (!bichito) return { estado, ahora };
    estado = frotarCepillo(estado, bichito, ahora, opciones).estado;
    estado = avanzarCepillado(estado, 50, opciones).estado;
  }
  throw new Error("no se va");
}

test("los bichitos se ven desde el principio; sin pasta están quietos y frotar no hace nada", () => {
  const nuevo = cepilladoNuevo(opciones.azar);
  assert.equal(nuevo.bichitos.length, 3);
  assert.equal(frotarCepillo(nuevo, nuevo.bichitos[0], 0, opciones).respuesta, "nada");
  assert.equal(avanzarCepillado(nuevo, 10_000, opciones).estado, nuevo);
  assert.deepEqual(conPasta().bichitos, nuevo.bichitos);
});

test("tres tandas: arriba, abajo y el gordo; al acabar no queda ninguno", () => {
  let estado = conPasta();
  let ahora = 0;
  const vistas: string[] = [];
  while (estado.fase !== "fin") {
    if (!estado.bichitos.length) { estado = avanzarCepillado(estado, 1000, opciones).estado; continue; }
    vistas[estado.tanda] = `${estado.bichitos[0].gordo ? "gordo" : estado.bichitos[0].fila}`;
    ({ estado, ahora } = quitarUno(estado, ahora + 1000));
  }
  assert.deepEqual(vistas, ["0", "1", "gordo"]);
  assert.equal(estado.tanda, TANDAS);
  assert.equal(estado.bichitos.length, 0);
});

test("a medio frotar salta a otro diente libre y lo frotado no se pierde", () => {
  let estado = conPasta();
  const { id, hueco } = estado.bichitos[0];
  let salto = false;
  for (let ahora = 0; ahora <= FROTAR_BICHITO_MS && !salto; ahora += 50) {
    const hecho = frotarCepillo(estado, estado.bichitos[0], ahora, opciones);
    estado = hecho.estado;
    salto = hecho.respuesta === "salta";
  }
  assert.equal(salto, true);
  const despues = estado.bichitos.find((b) => b.id === id)!;
  assert.notEqual(despues.hueco, hueco);
  assert.equal(new Set(estado.bichitos.map((b) => b.hueco)).size, 3, "ninguno comparte diente");
  assert.ok(despues.frotado >= 0.5);
});

test("los parones no suman", () => {
  let estado = conPasta();
  for (let ahora = 0; ahora < 10_000; ahora += 1000) estado = frotarCepillo(estado, estado.bichitos[0], ahora, opciones).estado;
  assert.equal(estado.bichitos[0].frotado, 0);
});

test("los pequeños saltan solos y el gordo pasea; con movimiento tranquilo el gordo se está quieto", () => {
  let estado = conPasta();
  const antes = estado.bichitos.map((b) => b.hueco);
  let saltos = 0;
  for (let t = 0; t < 8000; t += 50) { const paso = avanzarCepillado(estado, 50, opciones); estado = paso.estado; saltos += paso.saltos; }
  assert.ok(saltos >= 3);
  assert.notDeepEqual(estado.bichitos.map((b) => b.hueco), antes);
  const gordo: Cepillado = { ...estado, tanda: 2, bichitos: [], pausa: 0 };
  const conGordo = avanzarCepillado(gordo, 50, opciones).estado;
  assert.notEqual(avanzarCepillado(conGordo, 500, opciones).estado.bichitos[0].x, conGordo.bichitos[0].x);
  assert.equal(avanzarCepillado(conGordo, 500, { ...opciones, tranquilo: true }).estado.bichitos[0].x, conGordo.bichitos[0].x);
});
