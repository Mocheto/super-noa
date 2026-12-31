import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import {
  abrirPuerta, aDibujo, aEscena, arrastrar, asomoEnCasita, avanzar, CAMINOS, coger, COSAS, crearJaula, DIBUJO, ESCONDITES, guardadoDe,
  fugadoEn, JAULA_EN_ESCENA, NODOS, PUERTA_JAULA, queHayEn, pista, PISTA_MS, RACIONES, RADIO_JAULA, rellenar, ruta, SITIO_JAULA, soltar, tocarCosa, tocarTubo,
  GRACIA_MS, GRACIAS, tocarHamster, duerme, CAMINO_SIESTA, HUECO_SIESTA, SIESTA_MS,
  type Cosa, type Jaula, type NodoId, type SonidoJaula,
} from "./casaHamsters.ts";
import { ARTE_JAULA, CAJA_JAULA, COLOCADOS, OBJETOS_JAULA } from "./casaHamstersArte.ts";
import { normalizeCasa, normalizeHamsters } from "./casaProgreso.ts";
import { HABITACION_CASA } from "./casaHabitacion.ts";

/** Azar repetible. */
const azarDe = (semilla: number) => () => {
  semilla = (semilla * 1664525 + 1013904223) % 4294967296;
  return semilla / 4294967296;
};

/** Deja pasar `ms` de reloj a 50 ms por paso; `ver` mira cada paso. */
function pasar(inicial: Jaula, desde: number, ms: number, azar = azarDe(7), ver?: (jaula: Jaula, t: number) => void) {
  let jaula = inicial;
  const sonidos: SonidoJaula[] = [];
  for (let t = desde + 50; t <= desde + ms; t += 50) {
    const salida = avanzar(jaula, t, azar);
    jaula = salida.jaula;
    sonidos.push(...salida.sonidos);
    ver?.(jaula, t);
  }
  return { jaula, sonidos, fin: desde + ms };
}

test("el laberinto está entero y cabe en sus 720 px de la habitación", () => {
  for (const desde of Object.keys(NODOS) as NodoId[]) {
    for (const hasta of Object.keys(NODOS) as NodoId[]) assert.ok(desde === hasta || ruta(desde, hasta).length > 0, `${desde} → ${hasta}`);
  }
  assert.deepEqual(new Set(CAMINOS.filter((c) => c.tipo === "tubo").map((c) => c.color)), new Set(["rojo", "azul", "amarillo"]));
  assert.ok(JAULA_EN_ESCENA.izquierda >= SITIO_JAULA.zona.desde && JAULA_EN_ESCENA.derecha <= SITIO_JAULA.zona.hasta);
  assert.ok(SITIO_JAULA.zona.hasta - SITIO_JAULA.zona.desde === 720);
  assert.ok(JAULA_EN_ESCENA.arriba >= 0 && JAULA_EN_ESCENA.abajo <= HABITACION_CASA.alto);
  for (const camino of CAMINOS) {
    for (const p of camino.linea) assert.ok(p.x >= DIBUJO.x && p.x <= DIBUJO.x + DIBUJO.ancho && p.y >= DIBUJO.y && p.y <= DIBUJO.y + DIBUJO.alto);
  }
  const ida = aDibujo(aEscena({ x: 200, y: 300 }));
  assert.ok(Math.abs(ida.x - 200) < 1e-9 && Math.abs(ida.y - 300) < 1e-9);
});

test("los hámsters se mueven solos por todo el laberinto, tubos incluidos", () => {
  const tramos = new Set<number>();
  pasar(crearJaula({ comida: RACIONES, agua: RACIONES }, 0, azarDe(1)), 0, 600000, azarDe(2), (jaula) => {
    for (const h of jaula.hamsters) {
      if (h.camino !== null) tramos.add(h.camino);
      assert.ok(h.x >= DIBUJO.x && h.x <= DIBUJO.x + DIBUJO.ancho && h.y >= DIBUJO.y && h.y <= DIBUJO.y + DIBUJO.alto);
    }
  });
  assert.equal(tramos.size, CAMINOS.length);
});

test("con hambre y sed comen y beben, gastando una ración cada vez; vacío, no pasa nada", () => {
  const { jaula, sonidos } = pasar(crearJaula(undefined, 0, azarDe(3)), 0, 600000, azarDe(4));
  assert.equal(jaula.comida, 0);
  assert.equal(jaula.agua, 0);
  assert.equal(sonidos.filter((s) => s === "comida").length, RACIONES);
  assert.equal(sonidos.filter((s) => s === "agua").length, RACIONES);
  assert.deepEqual(guardadoDe(rellenar(jaula, "comida").jaula), { comida: RACIONES, agua: 0 });
  assert.deepEqual(rellenar(rellenar(jaula, "agua").jaula, "agua").sonidos, []);
});

test("tocar una cosa manda allí a un hámster, que la usa", () => {
  for (const cosa of ["rueda", "columpio", "casita", "comida", "agua"] as Cosa[]) {
    const azar = azarDe(5);
    let usada = false;
    const tocada = tocarCosa(crearJaula(undefined, 0, azar), cosa, 0, azar);
    assert.deepEqual(tocada.sonidos, [cosa]);
    pasar(tocada.jaula, 0, 40000, azar, (jaula) => {
      usada ||= jaula.hamsters.some((h) => h.hace === cosa && h.nodo === COSAS[cosa]);
    });
    assert.ok(usada, cosa);
  }
});

test("tocar un tubo hace que un hámster lo recorra", () => {
  CAMINOS.forEach((camino, indice) => {
    if (camino.tipo !== "tubo") return;
    const azar = azarDe(11);
    let dentro = false;
    pasar(tocarTubo(crearJaula(undefined, 0, azar), indice, 0, azar).jaula, 0, 60000, azar, (jaula) => {
      dentro ||= jaula.hamsters.some((h) => h.camino === indice);
    });
    assert.ok(dentro, `tubo ${indice}`);
  });
});

test("escapada: sale uno, se esconde, hay pista a los 20 s y vuelve al soltarlo cerca de la jaula", () => {
  const azar = azarDe(9);
  const abierta = abrirPuerta(crearJaula(undefined, 0, azar), 0, azar);
  assert.ok(abierta.jaula.puertaAbierta);
  assert.deepEqual(abierta.sonidos, ["escapa"]);
  assert.equal(abierta.jaula.hamsters.filter((h) => h.fuera).length, 1);
  assert.equal(abrirPuerta(abierta.jaula, 100, azar).jaula, abierta.jaula, "con uno fuera no sale otro");
  const rato = pasar(abierta.jaula, 0, 12000, azar);
  const fugado = rato.jaula.hamsters.find((h) => h.fuera)!;
  assert.equal(fugado.fuera!.fase, "escondido");
  assert.ok(Math.hypot(fugado.x - ESCONDITES[fugado.fuera!.escondite].x, fugado.y - ESCONDITES[fugado.fuera!.escondite].y) < 5);
  assert.equal(pista(rato.jaula, fugado.fuera!.desde + PISTA_MS - 1), null);
  assert.equal(pista(rato.jaula, fugado.fuera!.desde + PISTA_MS), fugado.fuera!.escondite);

  const cogido = coger(rato.jaula, fugado.id, rato.fin).jaula;
  const lejos = soltar(arrastrar(cogido, fugado.id, { x: 600, y: 400 }), fugado.id, rato.fin, azar);
  assert.equal(lejos.jaula.hamsters.find((h) => h.id === fugado.id)!.fuera!.fase, "corre");
  const cerca = soltar(arrastrar(cogido, fugado.id, { x: JAULA_EN_ESCENA.derecha + RADIO_JAULA, y: 300 }), fugado.id, rato.fin, azar);
  assert.deepEqual(cerca.sonidos, ["vuelve"]);
  assert.equal(cerca.jaula.hamsters.find((h) => h.id === fugado.id)!.fuera, null);
  assert.equal(cerca.jaula.puertaAbierta, false);
});

test("el dedo encuentra la puerta, las cosas, los tubos y al hámster escapado", () => {
  const azar = azarDe(13);
  const jaula = crearJaula(undefined, 0, azar);
  assert.deepEqual(queHayEn(jaula, aEscena({ x: PUERTA_JAULA.x + 20, y: PUERTA_JAULA.y + 20 })), { tipo: "puerta" });
  assert.deepEqual(queHayEn(jaula, aEscena({ x: NODOS.f3.x, y: NODOS.f3.y - 20 })), { tipo: "cosa", cosa: "columpio" });
  assert.deepEqual(queHayEn(jaula, aEscena({ x: NODOS.f4.x, y: NODOS.f4.y - 38 })), { tipo: "cosa", cosa: "agua" });
  assert.equal(queHayEn(jaula, aEscena({ x: 500, y: 60 }))?.tipo, "tubo");
  assert.deepEqual(queHayEn(jaula, aEscena(jaula.hamsters[0])), { tipo: "hamster", id: "perla" });
  assert.equal(queHayEn(jaula, aEscena({ x: 560, y: 380 })), null);
  assert.equal(fugadoEn(jaula, aEscena(jaula.hamsters[0])), null);
  const fuera = abrirPuerta(jaula, 0, azar).jaula;
  const fugado = fuera.hamsters.find((h) => h.fuera)!;
  assert.equal(fugadoEn(fuera, { x: fugado.x + 50, y: fugado.y }), fugado.id);
});

test("el progreso guarda solo las raciones y se lee con tolerancia", () => {
  assert.equal(normalizeHamsters(undefined), undefined);
  assert.equal(normalizeHamsters({ comida: 3, agua: 3 }), undefined);
  assert.deepEqual(normalizeHamsters({ comida: 1.7, agua: -4, escapado: true }), { comida: 1, agua: 0 });
  assert.deepEqual(normalizeHamsters({ comida: "x", agua: 9 }), undefined);
  const casa = { gatitos: {}, huellas: [], calculadoEn: "2026-11-27T10:00:00.000Z", presentados: [] };
  assert.equal(normalizeCasa(casa)!.hamsters, undefined);
  assert.deepEqual(normalizeCasa({ ...casa, hamsters: { comida: 0 } })!.hamsters, { comida: 0, agua: 3 });
});

test("el arte de la jaula está publicado y cada pieza cae dentro del dibujo", () => {
  for (const ruta of [ARTE_JAULA.jaula, ARTE_JAULA.objetos, ARTE_JAULA.bandeja, ...Object.values(ARTE_JAULA.hamsters)]) {
    assert.ok(existsSync(new URL(`../../../public/${ruta.replace("./", "")}`, import.meta.url)), ruta);
  }
  assert.equal(Object.keys(COLOCADOS).length, OBJETOS_JAULA.length);
  for (const [nombre, c] of Object.entries(COLOCADOS)) {
    assert.ok(c.x >= DIBUJO.x && c.x + c.lado <= DIBUJO.x + DIBUJO.ancho && c.y >= DIBUJO.y && c.y + c.lado <= DIBUJO.y + DIBUJO.alto + 8, nombre);
  }
  assert.ok(CAJA_JAULA.y + CAJA_JAULA.alto <= DIBUJO.y + DIBUJO.alto);
});

test("en la casita está un momento escondido y luego se queda asomado", () => {
  assert.equal(asomoEnCasita(4000), 0);
  assert.equal(asomoEnCasita(3400), 0);
  assert.ok(asomoEnCasita(3250) > 0 && asomoEnCasita(3250) < 1);
  assert.equal(asomoEnCasita(3000), 1);
  assert.equal(asomoEnCasita(0), 1);
});

test("tocar a un hámster le hace hacer una gracia por turnos, quieto, y luego sigue con lo suyo", () => {
  const azar = azarDe(13);
  let jaula = tocarCosa(crearJaula(undefined, 0, azar), "rueda", 0, azar).jaula;
  let t = 0;
  while (!jaula.hamsters.some((h) => h.hace === "rueda")) jaula = avanzar(jaula, (t += 50), azar).jaula;
  const antes = jaula.hamsters.find((h) => h.hace === "rueda")!;
  const el = (j: Jaula) => j.hamsters.find((h) => h.id === antes.id)!;
  for (const [i, gracia] of [...GRACIAS, GRACIAS[0]].entries()) {
    const tocado = tocarHamster(jaula, antes.id, t);
    assert.deepEqual(tocado.sonidos, ["hamster"]);
    assert.equal(el(tocado.jaula).gracia!.tipo, gracia, `toque ${i}`);
    jaula = tocado.jaula;
  }
  assert.equal(el(jaula).hasta, antes.hasta + GRACIA_MS, "tocarlo seguido no acumula espera");
  const quieto = pasar(jaula, t, GRACIA_MS - 100, azar).jaula;
  assert.deepEqual([el(quieto).x, el(quieto).y, el(quieto).hace], [antes.x, antes.y, "rueda"]);
  assert.equal(el(pasar(quieto, t + GRACIA_MS - 100, 200, azar).jaula).gracia, null);
});

test("andando se para; en un tubo o en la casita solo se lleva el corazón y no pierde el turno", () => {
  const base = crearJaula(undefined, 0, azarDe(1));
  const con = (cambios: Partial<Jaula["hamsters"][number]>): Jaula => ({ ...base, hamsters: base.hamsters.map((h) => ({ ...h, ...cambios })) });
  const tubo = CAMINOS.findIndex((c) => c.tipo === "tubo");
  const suelo = CAMINOS.findIndex((c) => c.tipo === "suelo");
  for (const sitio of [{ camino: tubo }, { camino: null, nodo: "c2" as const }, { hace: "casita" as const }]) {
    const tocado = tocarHamster(con(sitio), "perla", 10).jaula.hamsters[0];
    assert.equal(tocado.gracia!.tipo, "mimo");
    assert.equal(tocado.turno, 0);
    assert.equal(tocado.hasta, base.hamsters[0].hasta);
  }
  const andando = tocarHamster(con({ camino: suelo, s: 10 }), "perla", 0).jaula;
  assert.equal(pasar(andando, 0, 1000).jaula.hamsters[0].s, 10);
  const enTubo = tocarHamster(con({ camino: tubo, s: 10 }), "perla", 0).jaula;
  assert.ok(pasar(enTubo, 0, 1000).jaula.hamsters[0].s > 10);
  const azar = azarDe(2);
  const fugada = abrirPuerta(base, 0, azar).jaula;
  const fuera = fugada.hamsters.find((h) => h.fuera)!;
  assert.deepEqual(tocarHamster(fugada, fuera.id, 10), { jaula: fugada, sonidos: [] });
});

test("cada cierto tiempo duermen en la repisa, acurrucados, y luego se levantan", () => {
  const azar = azarDe(3);
  const dormidos = new Set<string>();
  let juntos = false;
  let seguidos = 0;
  let masLarga = 0;
  let pasos = 0;
  let durmiendo = 0;
  pasar(crearJaula(undefined, 0, azar), 0, 600_000, azar, (jaula) => {
    for (const h of jaula.hamsters) if (duerme(h)) { dormidos.add(h.id); assert.equal(h.camino, CAMINO_SIESTA); assert.equal(h.y, NODOS.p1.y); }
    const sonando = jaula.hamsters.filter(duerme);
    if (sonando.length === 2) { juntos = true; assert.equal(Math.abs(sonando[0].x - sonando[1].x), HUECO_SIESTA); }
    seguidos = duerme(jaula.hamsters[0]) ? seguidos + 50 : 0;
    masLarga = Math.max(masLarga, seguidos);
    pasos += 1;
    if (duerme(jaula.hamsters[0])) durmiendo += 1;
  });
  assert.deepEqual([...dormidos].sort(), ["bolita", "perla"]);
  assert.ok(masLarga <= SIESTA_MS[1] + 100, "la siesta se acaba");
  assert.ok(durmiendo / pasos > 0.08 && durmiendo / pasos < 0.5, `duerme una parte del rato (${durmiendo / pasos})`);
  assert.ok(juntos || dormidos.size === 2);
});

test("tocarlo dormido es un mimo sin despertarlo; llamarlo a la rueda sí lo despierta", () => {
  const azar = azarDe(5);
  let jaula = crearJaula(undefined, 0, azar);
  let t = 0;
  while (!duerme(jaula.hamsters[0]) && t < 200_000) { t += 50; jaula = avanzar(jaula, t, azar).jaula; }
  assert.ok(duerme(jaula.hamsters[0]));
  const mimado = tocarHamster(jaula, "perla", t).jaula;
  assert.ok(duerme(mimado.hamsters[0]));
  assert.equal(mimado.hamsters[0].gracia?.tipo, "mimo");
  // Con el otro despierto, la rueda llama al despierto.
  if (!duerme(jaula.hamsters[1])) assert.ok(duerme(tocarCosa(jaula, "rueda", t, azar).jaula.hamsters[0]));
  const losDos = { ...jaula, hamsters: jaula.hamsters.map((h) => ({ ...h, hace: "dormir" as const, camino: CAMINO_SIESTA, sentido: 1 as const, hasta: t + 10_000 })) };
  assert.equal(tocarCosa(losDos, "rueda", t, azar).jaula.hamsters.filter(duerme).length, 1);
});
