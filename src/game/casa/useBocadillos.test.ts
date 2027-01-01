import assert from "node:assert/strict";
import test from "node:test";
import { casaVacia, NECESIDADES, presentar, type CasaProgress } from "./casa.ts";
import { ordenDePedir } from "./useBocadillos.ts";

test("los que piden guardan su turno hasta que se los atiende", () => {
  const casa = presentar(casaVacia(new Date("2027-01-01T10:00:00Z")), [1, 2, 3]);
  const con = (hambrientos: number[]): CasaProgress["gatitos"] => Object.fromEntries([1, 2, 3].map((mundo) => [mundo, {
    ...casa.gatitos[mundo], necesidades: Object.fromEntries(NECESIDADES.map((id) => [id, id === "comer" && hambrientos.includes(mundo) ? 100 : 0])),
  }])) as CasaProgress["gatitos"];
  const primero = ordenDePedir([], con([2]), [2]);
  assert.deepEqual(primero, [2]);
  const todos = ordenDePedir(primero, con([1, 2, 3]), [1, 2, 3]);
  assert.deepEqual(todos, [2, 1, 3]);
  assert.equal(ordenDePedir(todos, con([1, 2, 3]), [1, 3]), todos, "quien se duerme pidiendo no pierde su turno");
  assert.deepEqual(ordenDePedir(todos, con([1, 3]), [1, 3]), [1, 3], "a quien se atiende, sale de la cola");
});
