import assert from "node:assert/strict";
import test from "node:test";
import { bossCatalog } from "./bosses.ts";
import { levels } from "../niveles/levels.ts";
import { duelosConCancion } from "../interfaz/musicaDePantalla.ts";
import { aciertos, ARCOIRIS, arriba, avanzar, colores, completado, empezarRueda, FALLOS_DEL_RETO, giroHasta, meta, pista, primera, retoConseguido, type EstadoRueda, type Orden, type Suceso } from "./ruedaReina.ts";
import { BAJOS, bajo, COMPAS, MELODIA } from "./ruedaReinaSonido.ts";
import { anguloEn, enLaRueda, escenaPara, gajosDe, gajoTocado } from "./ruedaPintura.ts";

/** Azar repetible. */
const semilla = (n: number) => () => (n = (n * 16807) % 2147483647) / 2147483647;
const CUADRO = 1 / 60;
type Jugada = (estado: EstadoRueda) => Orden;

function jugar(estado: EstadoRueda, jugada: Jugada, azar = semilla(5), segundos = 300, mirar?: (estado: EstadoRueda) => void) {
  const sucesos: Suceso[] = [];
  for (let i = 0; i < segundos / CUADRO && !completado(estado); i++) {
    const paso = avanzar(estado, CUADRO, jugada(estado), azar);
    estado = paso.estado;
    mirar?.(estado);
    sucesos.push(...paso.sucesos);
  }
  return { estado, sucesos };
}
const cuantos = (sucesos: Suceso[], cual: Suceso) => sucesos.filter((suceso) => suceso === cual).length;
/** Como jugaría Noa: cada cierto tiempo mira la primera gota y toca su color (o gira un gajo). */
function comoNoa(cada: number, aPasos = false): Jugada {
  let siguiente = 0;
  return (estado) => {
    const gota = primera(estado);
    if (estado.tiempo < siguiente || !gota) return {};
    siguiente = estado.tiempo + cada;
    const gajo = colores(estado).indexOf(gota.color), falta = giroHasta(estado, gajo);
    return !falta ? {} : aPasos ? { girar: Math.sign(falta) } : { traer: gajo };
  };
}
/** Con el tercer arcoíris a punto de empezar. */
const enTercero = (): EstadoRueda => ({ ...empezarRueda(false), ronda: 2 });

test("tocando el color de cada gota se pintan los tres arcoíris, con sus soplidos y en un ratito", () => {
  for (let n = 1; n <= 20; n++) for (const aPasos of [false, true]) {
    const { estado, sucesos } = jugar(empezarRueda(false), comoNoa(0.7, aPasos), semilla(n));
    assert.ok(completado(estado), `partida ${n}`);
    assert.equal(cuantos(sucesos, "acierta"), 13);
    assert.equal(cuantos(sucesos, "arcoiris"), ARCOIRIS.length - 1);
    assert.ok(cuantos(sucesos, "sopla") >= 2);
    assert.equal(sucesos.at(-1), "final");
    assert.ok(retoConseguido(estado), `${estado.fallos} fallos`);
    assert.ok(estado.tiempo > 25 && estado.tiempo < 75, `dura ${estado.tiempo}`);
  }
});

test("jugando despacio también se termina", () => {
  for (let n = 1; n <= 20; n++) {
    const { estado } = jugar(empezarRueda(false), comoNoa(1.8), semilla(n));
    assert.ok(completado(estado));
    assert.ok(estado.tiempo < 150, `dura ${estado.tiempo}`);
  }
});

test("sin tocar la rueda las gotas rebotan una y otra vez, pero nunca se pierde ni se despinta nada", () => {
  let antes = 0;
  const { estado } = jugar(empezarRueda(false), () => ({}), semilla(4), 90, (visto) => { assert.ok(aciertos(visto) >= antes); antes = aciertos(visto); });
  assert.ok(estado.fallos > 5);
  assert.ok(!completado(estado) && !retoConseguido(estado));
});

test("cada franja se pinta con su color y una sola vez", () => {
  jugar(empezarRueda(false), comoNoa(0.7), semilla(8), 300, (estado) => {
    assert.equal(new Set(estado.pintadas).size, estado.pintadas.length);
    for (const gota of estado.gotas) assert.ok(colores(estado).includes(gota.color) && !estado.pintadas.includes(gota.color));
  });
});

test("caen dos gotas a la vez solo con el tercer arcoíris, separadas y de otro color", () => {
  for (const [ronda, juntas] of [[0, 1], [1, 1], [2, 2]]) for (let n = 1; n <= 10; n++) {
    let vistas = 0;
    jugar({ ...empezarRueda(false), ronda }, comoNoa(0.9), semilla(n), 300, (estado) => {
      if (estado.ronda !== ronda) return;
      vistas = Math.max(vistas, estado.gotas.length);
      if (estado.gotas.length === 2) assert.notEqual(estado.gotas[0].color, estado.gotas[1].color);
    });
    assert.equal(vistas, juntas, `arcoíris ${ronda + 1}`);
  }
});

test("la Reina solo sopla con el segundo arcoíris, mueve un gajo y no puede con la rueda cogida", () => {
  const conSoplido = (cogida: boolean): EstadoRueda => ({ ...empezarRueda(false), ronda: 1, cogida, gotas: [{ id: 0, color: "azul", caida: 0.24, sopla: true }] });
  const suelta = jugar(conSoplido(false), () => ({}), semilla(2), 0.5);
  assert.equal(cuantos(suelta.sucesos, "sopla"), 1);
  assert.equal(Math.abs(suelta.estado.destino), 1);
  const cogida = jugar(conSoplido(true), () => ({ llevar: 0 }), semilla(2), 0.5);
  assert.equal(cuantos(cogida.sucesos, "sopla"), 1);
  assert.equal(cogida.estado.giro, 0);
  for (const ronda of [0, 2]) assert.equal(cuantos(jugar({ ...empezarRueda(false), ronda }, () => ({}), semilla(3), 20).sucesos, "sopla"), 0);
});

test("con su color ya arriba la gota baja más deprisa, y un toque justo a tiempo vale", () => {
  const conGota = (color: "rojo" | "azul", caida: number): EstadoRueda => ({ ...empezarRueda(false), tiempo: 5, gotas: [{ id: 0, color, caida, sopla: false }] });
  const bien = avanzar(conGota("rojo", 0.2), 0.1).estado.gotas[0].caida, mal = avanzar(conGota("azul", 0.2), 0.1).estado.gotas[0].caida;
  assert.ok(bien - 0.2 > (mal - 0.2) * 2);
  assert.deepEqual(avanzar(conGota("azul", 0.999), CUADRO, { traer: 2 }).caidas, [{ color: "azul", bien: true }]);
  assert.deepEqual(avanzar(conGota("azul", 0.999), CUADRO).caidas, [{ color: "azul", bien: false }]);
});

test("la rueda gira por el lado corto, y al soltarla se queda en un gajo", () => {
  assert.equal(giroHasta({ ronda: 2, destino: 0 }, 5), -1);
  assert.equal(giroHasta({ ronda: 2, destino: -7 }, 0), 1);
  let estado = avanzar(enTercero(), CUADRO, { llevar: 2.4 }).estado;
  assert.ok(estado.cogida);
  assert.equal(arriba(estado), "amarillo");
  estado = jugar(avanzar(estado, CUADRO, { llevar: null }).estado, () => ({}), semilla(1), 0.4).estado;
  assert.equal(estado.giro, 2);
});

test("la práctica es un arcoíris, y siguiendo la ayuda sale sin un fallo", () => {
  let vistas = 0;
  const { estado } = jugar(empezarRueda(true), (visto) => {
    const ayuda = pista(visto);
    if (!ayuda?.lado) return {};
    vistas += 1;
    return visto.giro === visto.destino ? { girar: ayuda.lado } : {};
  }, semilla(3));
  assert.equal(meta(estado), ARCOIRIS[0].length);
  assert.ok(completado(estado) && vistas > 0);
  assert.equal(estado.fallos, 0);
  assert.ok(!retoConseguido(estado));
});

test("en la partida la ayuda solo sale tras dos fallos seguidos, y las gotas bajan entonces más despacio", () => {
  const estado: EstadoRueda = { ...empezarRueda(false), gotas: [{ id: 0, color: "azul", caida: 0.2, sopla: false }] };
  assert.equal(pista(estado), null);
  assert.deepEqual(pista({ ...estado, fallosSeguidos: 2 }), { gajo: 2, lado: -1 });
  assert.deepEqual(pista({ ...estado, fallosSeguidos: 2, giro: 2, destino: 2 }), { gajo: 2, lado: 0 });
  assert.ok(avanzar({ ...estado, fallosSeguidos: 2 }, 1).estado.gotas[0].caida < avanzar(estado, 1).estado.gotas[0].caida);
});

test("la escena cabe en cualquier pantalla y se toca el gajo que se ve", () => {
  for (const [ancho, alto] of [[800, 1200], [360, 640], [740, 340], [1280, 760], [600, 590], [600, 760]]) {
    const escena = escenaPara(ancho, alto), { rueda, r, arco, radio, pico, gota, noa } = escena, cual = `${ancho}×${alto}`;
    assert.ok(rueda.x - r * 1.1 >= 0 && rueda.x + r * 1.1 <= escena.ancho && rueda.y + r * 1.1 + 26 <= escena.alto, `la rueda en ${cual}`);
    assert.ok(arco.x - radio >= 0 && arco.x + radio <= escena.ancho && arco.y - radio >= 0, `el arcoíris en ${cual}`);
    assert.ok(noa.x >= 60 && noa.x <= escena.ancho - 60 && noa.y < escena.alto, `Noa en ${cual}`);
    // La gota se ve caer un buen trecho.
    assert.ok(rueda.y - r * 1.1 - gota - pico.y >= 100, `la caída en ${cual}`);
    for (const ronda of [0, 1, 2]) {
      const total = ARCOIRIS[ronda].length;
      for (let gajo = 0; gajo < total; gajo++) {
        const angulo = gajo * Math.PI * 2 / total, x = rueda.x + Math.sin(angulo) * r * 0.7, y = rueda.y - Math.cos(angulo) * r * 0.7;
        assert.ok(enLaRueda(escena, x, y));
        assert.equal(gajoTocado({ ronda, giro: 0 }, anguloEn(escena, x, y)), gajo);
        assert.equal(gajoTocado({ ronda, giro: 1 }, anguloEn(escena, x, y)), (gajo + 1) % total);
      }
      // Llevarla con el dedo hacia la derecha trae arriba los de la izquierda.
      assert.ok(Math.abs(gajosDe({ ronda }, Math.PI * 2 / total) + 1) < 1e-9);
    }
  }
});

test("la Reina manda en la S-1, su reto cuenta los fallos y su ronda calla la música del mundo", () => {
  assert.equal(levels.find((level) => level.boss === "rainbow-queen")!.id, "S-1");
  assert.match(bossCatalog["rainbow-queen"].challenge.label, /dos veces como mucho/);
  assert.equal(FALLOS_DEL_RETO, 2);
  assert.ok(duelosConCancion.includes("rainbow-queen"));
});

test("la ronda va a tres por cuatro y sus dos voces tienen los mismos compases", () => {
  assert.equal(MELODIA.length, BAJOS.length * COMPAS);
  assert.deepEqual([0, 1, 2, 4, 6].map(bajo), [50, 0, 69, 69, 43]);
});
