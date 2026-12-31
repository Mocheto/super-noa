import assert from "node:assert/strict";
import test from "node:test";
import { bossCatalog } from "./bosses.ts";
import { levels } from "../niveles/levels.ts";
import { duelosConCancion } from "../interfaz/musicaDePantalla.ts";
import { avanzar, BOLAZOS_DEL_RETO, carrilDe, completado, empezarNieve, estaNevada, meta, MUNECOS, munecos, PIEZAS, pista, retoConseguido, seLeDa, SEGUNDOS_BOLA, type EstadoNieve, type Orden, type Suceso } from "./nieveOsa.ts";
import { BAJOS, bajo, COMPAS, MELODIA } from "./nieveOsaSonido.ts";
import { carrilTocado, delante, detras, escenaPara, seVe } from "./nievePintura.ts";

/** Azar repetible. */
const semilla = (n: number) => () => (n = (n * 16807) % 2147483647) / 2147483647;
const CUADRO = 1 / 60;
type Jugada = (estado: EstadoNieve) => Orden;

function jugar(estado: EstadoNieve, jugada: Jugada, azar = semilla(5), segundos = 200, mirar?: (estado: EstadoNieve) => void) {
  const sucesos: Suceso[] = [];
  for (let i = 0; i < segundos / CUADRO && !completado(estado); i++) {
    const paso = avanzar(estado, CUADRO, jugada(estado), azar);
    estado = paso.estado;
    mirar?.(estado);
    sucesos.push(...paso.sucesos);
  }
  return { estado, sucesos };
}
const viene = (estado: EstadoNieve) => estado.bolas.find((bola) => !bola.deNoa);
/** Como jugaría Noa: decide cada cierto tiempo, toca a quien asoma y, si le viene una bola, otro carril. */
function comoNoa(cada: number, azar = semilla(77)): Jugada {
  let siguiente = 0;
  return (estado) => {
    if (estado.tiempo < siguiente) return {};
    const bola = viene(estado), visto = estado.rivales.findIndex((rival, carril) => seLeDa(rival) && !bola?.a.includes(carril));
    if (bola?.a.includes(estado.destino)) { siguiente = estado.tiempo + cada; return { ir: visto >= 0 ? visto : [0, 1, 2].find((carril) => !bola.a.includes(carril)), lanzar: true }; }
    if (visto < 0) return {};
    siguiente = estado.tiempo + cada * (0.8 + azar() * 0.4);
    return { ir: visto, lanzar: true };
  };
}

test("tocando a quien asoma se hacen los tres muñecos, con dos travesuras y en un ratito", () => {
  for (let n = 1; n <= 20; n++) {
    const { estado, sucesos } = jugar(empezarNieve(false), comoNoa(0.7), semilla(n));
    assert.ok(completado(estado), `partida ${n}`);
    assert.equal(munecos(estado), MUNECOS);
    assert.equal(sucesos.filter((suceso) => suceso === "acierta").length, MUNECOS * PIEZAS);
    assert.equal(sucesos.filter((suceso) => suceso === "travesura").length, MUNECOS - 1);
    assert.equal(sucesos.at(-1), "final");
    assert.ok(retoConseguido(estado), `${estado.bolazos} bolazos`);
    assert.ok(estado.tiempo > 20 && estado.tiempo < 80, `dura ${estado.tiempo}`);
  }
});

test("jugando despacio también se termina", () => {
  for (let n = 1; n <= 10; n++) {
    const { estado } = jugar(empezarNieve(false), comoNoa(2), semilla(n));
    assert.ok(completado(estado));
    assert.ok(estado.tiempo < 120, `dura ${estado.tiempo}`);
  }
});

test("quieta le dan una y otra vez, no avanza y nunca se pierde", () => {
  const { estado, sucesos } = jugar(empezarNieve(false), () => ({}), semilla(4), 60);
  assert.ok(estado.bolazos > 5);
  assert.equal(estado.aciertos, 0);
  assert.ok(!completado(estado) && !retoConseguido(estado));
  assert.ok(!sucesos.includes("lanza"));
});

test("quien solo se aparta de lo que viene no recibe ni un bolazo, tampoco con el bolón", () => {
  for (const aciertos of [0, PIEZAS, PIEZAS * 2]) for (let n = 1; n <= 10; n++) {
    let bolones = 0;
    const apartarse: Jugada = (estado) => {
      const bola = viene(estado);
      // Tarda más de medio segundo en darse cuenta.
      return bola && estado.tiempo - bola.sale > 0.55 && bola.a.includes(estado.destino) ? { ir: [0, 1, 2].filter((carril) => !bola.a.includes(carril)).sort((a, b) => Math.abs(a - estado.destino) - Math.abs(b - estado.destino))[0] } : {};
    };
    const { estado } = jugar({ ...empezarNieve(false), aciertos }, apartarse, semilla(n), 60, (visto) => { if (viene(visto)?.a.length === 2) bolones += 1; });
    assert.equal(estado.bolazos, 0, `con ${aciertos}`);
    assert.equal(bolones > 0, aciertos === PIEZAS * 2);
  }
});

test("nunca vienen dos bolas a la vez y siempre queda un carril libre", () => {
  jugar({ ...empezarNieve(false), aciertos: PIEZAS * 2 }, () => ({}), semilla(9), 120, (estado) => {
    const suyas = estado.bolas.filter((bola) => !bola.deNoa);
    assert.ok(suyas.length <= 1);
    assert.ok(suyas.every((bola) => bola.a.length < 3));
  });
});

test("asoma uno solo con el primer muñeco y dos después", () => {
  for (const [aciertos, cuantos] of [[0, 1], [PIEZAS, 2], [PIEZAS * 2, 2]]) {
    let juntos = 0;
    jugar({ ...empezarNieve(false), aciertos }, () => ({}), semilla(6), 60, (estado) => { juntos = Math.max(juntos, estado.rivales.filter(seLeDa).length); });
    assert.equal(juntos, cuantos);
  }
});

test("dar a quien avisa evita que lance", () => {
  let estado = empezarNieve(false);
  estado.rivales[1] = { fase: "avisa", desde: 0, bolon: true };
  const { sucesos } = jugar({ ...estado, bola: 1, proximo: 99 }, (visto) => visto.tiempo === 0 ? { ir: 1, lanzar: true } : {}, semilla(1), 4);
  assert.ok(sucesos.includes("acierta") && !sucesos.includes("tiran"));
  // Y a un muro sin nadie, la bola se deshace sin más.
  estado = { ...empezarNieve(false), bola: 1, proximo: 99 };
  assert.deepEqual(jugar(estado, (visto) => visto.tiempo === 0 ? { ir: 0, lanzar: true } : {}, semilla(1), 1).sucesos, ["lanza", "falla", "hecha"]);
});

test("cada lanzamiento necesita su bola, y el toque de antes de tenerla vale", () => {
  const { sucesos } = jugar({ ...empezarNieve(false), proximo: 99 }, () => ({ lanzar: true }), semilla(1), SEGUNDOS_BOLA * 5 + 0.2);
  assert.equal(sucesos.filter((suceso) => suceso === "lanza").length, 5);
  const uno = jugar({ ...empezarNieve(false), proximo: 99 }, (estado) => estado.tiempo === 0 ? { ir: 2, lanzar: true } : {}, semilla(1), 3);
  assert.equal(uno.sucesos.filter((suceso) => suceso === "lanza").length, 1);
  assert.equal(uno.estado.sitio, 2);
});

test("con nieve encima no se mueve ni le vuelven a dar, y lo que toque lo hace después", () => {
  let estado: EstadoNieve = { ...empezarNieve(false), nevada: 1, proximo: 99, bolas: [{ id: 1, deNoa: false, desde: 0, a: [1], sale: 0, llega: 0.3 }] };
  for (let i = 0; i < 30; i++) estado = avanzar(estado, CUADRO, { ir: 0 }).estado;
  assert.ok(estaNevada(estado));
  assert.equal(estado.sitio, 1);
  assert.equal(estado.bolazos, 0);
  for (let i = 0; i < 60; i++) estado = avanzar(estado, CUADRO).estado;
  assert.equal(estado.sitio, 0);
});

test("la práctica es un muñeco sin prisas, y siguiendo la ayuda sale sin un bolazo", () => {
  let vistas = 0;
  const { estado } = jugar(empezarNieve(true), (visto) => {
    const ayuda = pista(visto);
    if (ayuda) vistas += 1;
    return ayuda ? { ir: ayuda.carril, lanzar: ayuda.dice === "lanza" } : {};
  }, semilla(3));
  assert.equal(meta(estado), PIEZAS);
  assert.ok(completado(estado) && vistas > 0);
  assert.equal(estado.bolazos, 0);
  assert.ok(!retoConseguido(estado));
});

test("en la partida la ayuda solo sale tras dos bolazos seguidos y dice bien adónde ir", () => {
  const estado: EstadoNieve = { ...empezarNieve(false), bolas: [{ id: 1, deNoa: false, desde: 1, a: [1, 2], sale: 0, llega: 1 }] };
  assert.equal(pista(estado), null);
  assert.deepEqual(pista({ ...estado, bolazosSeguidos: 2 }), { dice: "aparta", carril: 0 });
  assert.equal(pista({ ...estado, bolazosSeguidos: 2, destino: 0 }), null);
});

test("la escena cabe en cualquier pantalla y cada muro se toca en su carril", () => {
  for (const [ancho, alto] of [[800, 1200], [360, 640], [740, 340], [1280, 760], [600, 590]]) {
    const escena = escenaPara(ancho, alto);
    assert.ok(detras(escena, 0).x - 110 * escena.talla >= 0 && delante(escena, 2).x + 70 <= escena.ancho, `${ancho}×${alto}`);
    // Quepa entera la Osa, con la bola en alto.
    assert.ok(escena.lejos - 270 / 0.7 * escena.talla >= 0 && escena.cerca < escena.alto);
    for (const carril of [0, 1, 2]) {
      assert.equal(carrilTocado(escena, detras(escena, carril).x, escena.lejos - 90), carril);
      assert.equal(carrilTocado(escena, delante(escena, carril).x, escena.cerca), carril);
    }
  }
  assert.equal(carrilDe(-3), 0);
  assert.equal(seVe({ fase: "escondido", desde: 0, bolon: false }, 5), 0);
});

test("la Osa manda en la 12-3, su reto cuenta los bolazos y su polca calla la música del mundo", () => {
  assert.equal(levels.find((level) => level.boss === "polar-bear")!.id, "12-3");
  assert.match(bossCatalog["polar-bear"].challenge.label, /dos veces como mucho/);
  assert.equal(BOLAZOS_DEL_RETO, 2);
  assert.ok(duelosConCancion.includes("polar-bear"));
});

test("la polca va a dos por cuatro y sus dos voces tienen los mismos compases", () => {
  assert.equal(MELODIA.length, BAJOS.length * COMPAS);
  assert.deepEqual([0, 1, 2, 4].map(bajo), [43, 0, 62, 45]);
});
