import assert from "node:assert/strict";
import test from "node:test";
import { azulesDe, columnas, empezarSuelo, esRoca, idGuindilla, losaEn, losas, MARGEN, PASO, pasoSuelo, vecina, type Direccion, type EstadoSuelo, type SalaSuelo, type SucesoSuelo } from "./suelo.ts";
import { SUELOS } from "./sueloSalas.ts";

const LADOS: Direccion[] = ["arriba", "abajo", "izquierda", "derecha"];
const salas = Object.values(SUELOS).flat();
const seguir = (sala: SalaSuelo, s: EstadoSuelo, segundos: number, hacia: Direccion | null = null) => {
  const sucesos: SucesoSuelo[] = [];
  for (let n = 0; n < Math.round(segundos / PASO); n++) sucesos.push(...pasoSuelo(sala, s, n ? null : hacia));
  return sucesos;
};

/** Busca un camino a una losa que cumpla `llega`, a un salto cada `ritmo` segundos, sin pisar lava ni una losa a punto de serlo. */
function camino(sala: SalaSuelo, s: EstadoSuelo, llega: (i: number) => boolean, ritmo: number, evita = -1): (Direccion | null)[] | null {
  type Nodo = { en: number; n: number; pasos: (Direccion | null)[]; pisadas: number[] };
  const firme = (i: number, t: number, pisadas: number[]) => {
    if (sala.filas.join("")[i] === "!") return false;
    if (pisadas.includes(i) || i === evita) return false;
    return [0, ritmo / 2, ritmo].every((mas) => ["roca", "tierra", "avisa", "ceniza"].includes(losaEn(sala, s, i, t + mas).losa));
  };
  const cola: Nodo[] = [{ en: s.en, n: 0, pasos: [], pisadas: [] }], visto = new Set<string>();
  while (cola.length) {
    const { en, n, pasos, pisadas } = cola.shift()!;
    if (n && llega(en)) return pasos;
    if (n > 60) continue;
    for (const hacia of [...LADOS, null]) {
      const otra = hacia ? vecina(sala, en, hacia) : en, t = s.t + n * ritmo + .2;
      // Esperar solo se espera donde no se hunde.
      if (otra < 0 || (!hacia && ".o".includes(sala.filas.join("")[en])) || !firme(otra, t, hacia ? pisadas : [])) continue;
      const clave = `${otra} ${n + 1}`;
      if (visto.has(clave)) continue;
      visto.add(clave);
      cola.push({ en: otra, n: n + 1, pasos: [...pasos, hacia], pisadas: ".o".includes(sala.filas.join("")[en]) && hacia ? [...pisadas, en] : pisadas });
    }
  }
  return null;
}

function jugar(sala: SalaSuelo, ritmo: number) {
  const s = empezarSuelo(sala), sucesos: SucesoSuelo[] = [], azules = azulesDe(sala), ancho = columnas(sala);
  const frutas = () => sala.guindillas.flatMap(([c, f], n) => s.recogidas.includes(idGuindilla(sala, n)) ? [] : [f * ancho + c]);
  while (s.despejado === null && s.t < 240) {
    const faltan = azules.filter((i) => !s.azules.includes(i)), quiere = [...faltan.length > 1 || !frutas().length ? faltan : [], ...frutas()];
    const pasos = camino(sala, s, (i) => quiere.includes(i), ritmo, faltan.length === 1 && frutas().length ? faltan[0] : -1);
    if (!pasos) { sucesos.push(...seguir(sala, s, ritmo)); continue; }
    for (const hacia of pasos) sucesos.push(...seguir(sala, s, ritmo, hacia));
  }
  sucesos.push(...seguir(sala, s, 3));
  return { s, sucesos };
}

// .28: rápido. .6: una niña que se piensa cada salto.
for (const ritmo of [.28, .6]) for (const sala of salas) test(`${sala.id} se acaba sin quemarse y con todas las guindillas, a ${ritmo} s por salto`, () => {
  const { s, sucesos } = jugar(sala, ritmo);
  assert.ok(s.fin, `${s.azules.length} azules de ${azulesDe(sala).length} y ${s.recogidas.length} guindillas`);
  assert.equal(s.recogidas.length, sala.guindillas.length);
  assert.deepEqual(sucesos.filter((suceso) => suceso === "quema" || suceso === "ceniza"), []);
  assert.ok(s.t < 120, `tarda ${s.t}`);
});

test("desde cualquier roca se llega a cada azul y a cada guindilla, empiece cuando empiece, sin prisa", () => {
  for (const sala of salas) {
    const rocas = Array.from({ length: losas(sala) }, (_, i) => i).filter((i) => esRoca(sala, i)), inicio = empezarSuelo(sala).en;
    const metas = [...azulesDe(sala), ...sala.guindillas.map(([c, f]) => f * columnas(sala) + c)];
    for (const t of [0, 3.7]) {
      // De la entrada a cada sitio, y de cada roca a la entrada.
      for (const meta of metas) assert.ok(camino(sala, { ...empezarSuelo(sala), t }, (i) => i === meta, .5), `${sala.id}: no se llega a ${meta}`);
      for (const en of rocas) if (en !== inicio) assert.ok(camino(sala, { ...empezarSuelo(sala), en, t }, (i) => i === inicio, .5), `${sala.id}: de ${en} no se sale`);
    }
  }
});

test("cada sala es una cuadrícula con una salida firme, azules y guindillas sobre losas que se pisan", () => {
  for (const sala of salas) {
    const todo = sala.filas.join("");
    assert.ok(sala.filas.every((fila) => fila.length === columnas(sala)), sala.id);
    assert.equal(todo.split("I").length, 2, sala.id);
    assert.ok(azulesDe(sala).length >= 3, sala.id);
    for (const grupo of new Set(todo.toLowerCase().match(/[a-h]/g))) assert.ok(sala.turnos?.some((turno) => turno.includes(grupo)), `${sala.id}: el grupo ${grupo} nunca es lava`);
    for (const [c, f] of sala.guindillas) assert.ok(!"~!I".includes(sala.filas[f][c]), `${sala.id} ${c},${f}`);
  }
  assert.equal(new Set(salas.map(({ id }) => id)).size, salas.length);
});

const mini = (filas: string[], mas: Partial<SalaSuelo> = {}): SalaSuelo => ({ id: "x", truco: "azul", filas, guindillas: [], ...mas });

test("la lava quema y devuelve a Noa a la última roca", () => {
  const sala = mini(["I#~*"]), s = empezarSuelo(sala);
  seguir(sala, s, .3, "derecha");
  assert.ok(seguir(sala, s, 1.5, "derecha").includes("quema"));
  assert.equal(s.en, 1);
  assert.ok(esRoca(sala, s.en));
});

test("una losa avisa antes de ser lava y deja un ratito para irse", () => {
  const sala = mini(["Ia#*"], { turno: 2, turnos: ["", "a"] }), s = empezarSuelo(sala);
  assert.equal(losaEn(sala, s, 1, .5).losa, "tierra");
  assert.equal(losaEn(sala, s, 1, 1.5).losa, "avisa");
  assert.equal(losaEn(sala, s, 1, 2.1).losa, "lava");
  seguir(sala, s, 2.1, "derecha");
  assert.equal(s.en, 1);
  assert.ok(!seguir(sala, s, MARGEN, "derecha").includes("quema"));
  assert.equal(s.en, 2);
});

test("la losa pisada se hunde y vuelve", () => {
  const sala = mini(["I.#*"]), s = empezarSuelo(sala);
  seguir(sala, s, .3, "derecha"); seguir(sala, s, .7, "derecha");
  assert.equal(losaEn(sala, s, 1).losa, "lava");
  seguir(sala, s, 5);
  assert.equal(losaEn(sala, s, 1).losa, "tierra");
});

test("bajo la ceniza, la lava devuelve atrás sin quemar, y a los dos fallos se repasa el camino", () => {
  const sala = mini(["!!*", "I?#"]), s = empezarSuelo(sala);
  seguir(sala, s, 5);
  assert.equal(losaEn(sala, s, 0).losa, "ceniza");
  const sucesos = seguir(sala, s, 1, "arriba");
  assert.deepEqual(sucesos, ["salto", "ceniza"]);
  assert.equal(s.en, 3);
  assert.equal(losaEn(sala, s, 0).losa, "lava", "queda destapada");
  seguir(sala, s, .3, "derecha"); seguir(sala, s, 1, "arriba");
  assert.ok(s.ensena > s.t, "se repasa");
});

test("con la última azul el suelo se despeja, aunque haya lava, y la sala acaba", () => {
  const sala = mini(["I*"]), s = empezarSuelo(sala);
  assert.deepEqual(seguir(sala, s, 2.5, "derecha"), ["salto", "azul", "despejado", "sale"]);
  assert.ok(s.fin);
  assert.equal(losas(sala), 2);
});
