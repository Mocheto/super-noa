import assert from "node:assert/strict";
import { test } from "node:test";
import { crearMadriguera, avanzar, sitiosDe, cuevasDe, tocarAgujero } from "./casaConejos.ts";
import {
  anotarComida, apuntarTesoro, cambiarDecoracion, cavarTesoro, comerConejo, decoracionDe, directorNuevo, empezarACavar, escenasPosibles, FAVORITA_CONEJO,
  pasoDirector, reponerTesoros, SITIOS_TESORO, TOQUES_TESORO, tesorosIniciales, TRIPA_COMIDAS, TESOROS_ID, type ContextoDirector,
} from "./casaMadrigueraMejoras.ts";
import { normalizeMadriguera } from "./casaProgreso.ts";

const fijo = (...valores: number[]) => { let i = 0; return () => valores[i++ % valores.length]; };
const ctx: ContextoDirector = { noche: false, reducido: false, ocupado: false, tesorosEnterrados: [], favoritas: [] };

test("cada conejo tiene su favorita y se descubre una sola vez", () => {
  assert.deepEqual([FAVORITA_CONEJO.canela, FAVORITA_CONEJO.algodon], ["diente", "lechuga"]);
  const primera = comerConejo(undefined, "canela", "diente");
  assert.equal(primera.favorita, true);
  assert.equal(primera.nueva, true);
  assert.deepEqual(primera.progreso?.favoritas, ["canela"]);
  assert.equal(comerConejo(primera.progreso, "canela", "diente").nueva, false);
  const otra = comerConejo(primera.progreso, "canela", "zanahoria");
  assert.equal(otra.favorita, false);
  assert.equal(otra.progreso, primera.progreso);
});

test("tripa llena: cinco comidas seguidas en dos minutos", () => {
  let historial: number[] = [];
  for (let i = 0; i < TRIPA_COMIDAS - 1; i++) { const r = anotarComida(historial, i * 10_000); historial = r.historial; assert.equal(r.llena, false); }
  assert.equal(anotarComida(historial, 50_000).llena, true);
  // Si pasa más de dos minutos entre ellas, no.
  let lento: number[] = [];
  for (let i = 0; i < 10; i++) { const r = anotarComida(lento, i * 60_000); lento = r.historial; assert.equal(r.llena, false); }
});

test("los escondites y las cuevas de las cuevas nuevas solo cuentan si están cavadas", () => {
  assert.equal(sitiosDe([]).length, 6);
  assert.equal(sitiosDe(["libre2"]).length, 8);
  assert.equal(sitiosDe(["libre2", "libre1"]).length, 10);
  assert.deepEqual(cuevasDe([]), ["dormitorio", "despensa", "juegos"]);
  const m = tocarAgujero(crearMadriguera(false, 0, fijo(0.5), ["libre1", "libre2"]), 0, fijo(0.99, 0.99)).madriguera;
  assert.ok(m.busqueda);
  // Con la última elegida, es de una cueva nueva.
  assert.ok(["tambor", "balancin", "tarro", "banco", "pelota", "caja"].includes(m.busqueda!.sitios.canela));
});

test("las escenas dependen de dónde mira Noa y de las cuevas cavadas", () => {
  assert.deepEqual(escenasPosibles("arriba", [], false), ["perseguir", "saltos", "lavar", "acurrucar", "tamborilear"]);
  assert.deepEqual(escenasPosibles("arriba", [], true), ["lavar", "acurrucar", "tamborilear"]);
  assert.deepEqual(escenasPosibles("abajo", [], false), ["saltos", "lavar", "acurrucar"]);
  assert.ok(escenasPosibles("abajo", ["libre2"], false).includes("oler"));
  assert.ok(escenasPosibles("abajo", ["libre1"], false).includes("balancin"));
  assert.ok(!escenasPosibles("abajo", ["libre1"], false).includes("oler"));
});

test("a los 8 s sale una escena, van los dos y se acaba solos; Noa la corta", () => {
  let d = directorNuevo(0, fijo(0.3));
  let m = crearMadriguera(false, 0, fijo(0.3));
  let t = 0; let empezo = false; let acabo = false;
  for (; t < 60_000; t += 50) {
    m = avanzar(m, t, fijo(0.3)).madriguera;
    const paso = pasoDirector(d, m, t, ctx, fijo(0.3, 0.7));
    d = paso.director; m = paso.madriguera;
    if (d.escena) empezo = true;
    if (empezo && !d.escena) { acabo = true; break; }
  }
  assert.ok(empezo, "empezó");
  assert.ok(acabo, "acabó");
  assert.ok(t > 8000);
  // No empieza nada con Noa arrastrando algo.
  let ocupado = directorNuevo(0, fijo(0.3));
  let mm = crearMadriguera(false, 0, fijo(0.3));
  for (let u = 0; u < 20_000; u += 50) { mm = avanzar(mm, u, fijo(0.3)).madriguera; const p = pasoDirector(ocupado, mm, u, { ...ctx, ocupado: true }, fijo(0.3)); ocupado = p.director; mm = p.madriguera; assert.equal(ocupado.escena, null); }
  // De noche, ninguna.
  const noche = crearMadriguera(true, 0, fijo(0.3));
  assert.equal(pasoDirector(directorNuevo(0, fijo(0.3)), noche, 20_000, { ...ctx, noche: true }, fijo(0.3)).director.escena, null);
});

test("cavar: van los dos, cavan 5 s y se abre la cueva; si Noa sube, se abre sola", () => {
  const abajo = (cavados: ("libre1" | "libre2")[] = []) => { const m = crearMadriguera(false, 0, fijo(0.3), cavados); m.vista = "abajo"; for (const c of m.conejos) c.nivel = "abajo"; return m; };
  assert.equal(empezarACavar(directorNuevo(0, fijo(0.3)), crearMadriguera(false, 0, fijo(0.3)), "libre2", 0), null, "arriba no se cava");
  assert.equal(empezarACavar(directorNuevo(0, fijo(0.3)), abajo(["libre2"]), "libre2", 0), null, "ya cavada");
  const inicio = empezarACavar(directorNuevo(0, fijo(0.3)), abajo(), "libre2", 0)!;
  let { director: d, madriguera: m } = inicio;
  const eventos: string[] = []; const sonidos: string[] = [];
  for (let t = 50; t < 20_000 && !eventos.length; t += 50) {
    m = avanzar(m, t, fijo(0.3)).madriguera;
    const paso = pasoDirector(d, m, t, ctx, fijo(0.3));
    d = paso.director; m = paso.madriguera;
    eventos.push(...paso.eventos.map((e) => e.tipo)); sonidos.push(...paso.sonidos);
  }
  assert.deepEqual(eventos, ["cavada"]);
  assert.deepEqual(m.cavados, ["libre2"]);
  assert.ok(sonidos.includes("cava") && sonidos.includes("plop"));
  // Si Noa sube a mitad, la cueva se abre sola.
  const otra = empezarACavar(directorNuevo(0, fijo(0.3)), abajo(), "libre1", 0)!;
  otra.madriguera.vista = "arriba";
  const sola = pasoDirector(otra.director, otra.madriguera, 100, ctx, fijo(0.3));
  assert.deepEqual(sola.eventos, [{ tipo: "cavada", sitio: "libre1" }]);
});

test("tesoros: siempre dos enterrados, tres toques, se reponen a los 10 minutos y se apuntan", () => {
  const t0 = tesorosIniciales(fijo(0.1, 0.9, 0.5, 0.2));
  assert.equal(t0.enterrados.length, 2);
  assert.notEqual(t0.enterrados[0].sitio, t0.enterrados[1].sitio);
  assert.ok(t0.enterrados.every((e) => e.sitio < SITIOS_TESORO.length));
  let t = t0; let hallado = null as string | null;
  for (let i = 0; i < TOQUES_TESORO; i++) { const r = cavarTesoro(t, t0.enterrados[0].id, 1000); t = r.tesoros; hallado = r.hallado; if (i < TOQUES_TESORO - 1) assert.equal(hallado, null); }
  assert.equal(hallado, t0.enterrados[0].tipo);
  assert.equal(t.enterrados.length, 1);
  assert.equal(reponerTesoros(t, 1000 + 599_000, fijo(0.4)).enterrados.length, 1);
  assert.equal(reponerTesoros(t, 1000 + 600_000, fijo(0.4)).enterrados.length, 2);
  // Un id que no está no hace nada.
  assert.equal(cavarTesoro(t0, 999, 0).tesoros, t0);
  let progreso = undefined as ReturnType<typeof apuntarTesoro>["progreso"] | undefined;
  for (const [i, tesoro] of TESOROS_ID.entries()) {
    const r = apuntarTesoro(progreso, tesoro);
    assert.equal(r.nuevo, true);
    assert.equal(r.completa, i === TESOROS_ID.length - 1);
    progreso = r.progreso;
  }
  assert.equal(apuntarTesoro(progreso, "flor").nuevo, false);
});

test("la decoración de las cuevas parte de la de siempre y se guarda con tolerancia", () => {
  assert.deepEqual(decoracionDe(undefined), { cama: 0, estante: 0, juguete: 0 });
  const p = cambiarDecoracion(undefined, "estante", 3);
  assert.deepEqual(decoracionDe(p), { cama: 0, estante: 3, juguete: 0 });
  assert.deepEqual(normalizeMadriguera({ cavados: ["libre1", "otra"], favoritas: ["canela", 4], tesoros: ["moneda", "x"], decoracion: { cama: 9, estante: 2 } }),
    { cavados: ["libre1"], favoritas: ["canela"], tesoros: ["moneda"], decoracion: { cama: 0, estante: 2, juguete: 0 } });
  assert.equal(normalizeMadriguera({ decoracion: { cama: 0 } }), undefined);
  assert.equal(normalizeMadriguera("x"), undefined);
});
