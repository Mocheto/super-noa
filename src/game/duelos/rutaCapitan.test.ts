import assert from "node:assert/strict";
import test from "node:test";
import { bossCatalog } from "./bosses.ts";
import { levels } from "../niveles/levels.ts";
import { duelosConCancion } from "../interfaz/musicaDePantalla.ts";
import { abierto, avanzar, CHOQUE, completado, DIANA, distancia, empezarRuta, GOLPES_DEL_RETO, mareada, meta, nubesEn, objetivo, pista, recogidas, retoConseguido, rodeo, sigueElCamino, tropieza, VIAJES, type EstadoRuta, type Mundo, type Orden, type Punto, type Suceso } from "./rutaCapitan.ts";
import { BAJOS, bajo, COMPAS, EFECTOS, MELODIA, MONEDAS } from "./rutaCapitanSonido.ts";
import { enCielo, enEscena, escenaPara, mundoDe } from "./rutaPintura.ts";

/** Azar repetible. */
const semilla = (n: number) => () => (n = (n * 16807) % 2147483647) / 2147483647;
const CUADRO = 1 / 60;
const PANTALLAS = [[784, 1170], [344, 640], [344, 760], [650, 322], [1080, 740], [600, 590], [600, 760]] as const;
const MUNDO = mundoDe(escenaPara(784, 1170));
type Jugada = (estado: EstadoRuta) => Orden;

function jugar(estado: EstadoRuta, jugada: Jugada, { azar = semilla(5), segundos = 240, mundo = MUNDO, mirar }: { azar?: () => number; segundos?: number; mundo?: Mundo; mirar?: (estado: EstadoRuta) => void } = {}) {
  const sucesos: Suceso[] = [];
  for (let i = 0; i < segundos / CUADRO && !completado(estado); i++) {
    const paso = avanzar(estado, CUADRO, mundo, jugada(estado), azar);
    estado = paso.estado;
    mirar?.(estado);
    sucesos.push(...paso.sucesos);
  }
  return { estado, sucesos };
}
const cuantos = (sucesos: Suceso[], ...cuales: Suceso[]) => sucesos.filter((suceso) => cuales.includes(suceso)).length;
/** Como jugaría Noa: cada cierto tiempo mira. Si va hacia una diana, se aparta; si está parada, dibuja hasta lo siguiente. */
function comoNoa(cada: number, mundo = MUNDO, aparta = true): Jugada {
  let siguiente = 0;
  return (estado) => {
    if (estado.tiempo < siguiente || mareada(estado)) return {};
    siguiente = estado.tiempo + cada;
    const fin = estado.camino.at(-1) ?? estado.barco, nubes = nubesEn(estado);
    const bala = aparta && estado.balas.find((una) => distancia(mundo, una, fin) < DIANA * 1.3 || tropiezaDiana(mundo, estado, una));
    if (bala) {
      // El sitio libre más cercano.
      const libres = Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8; return { x: estado.barco.x + Math.cos(a) * 190 / mundo.ancho, y: estado.barco.y + Math.sin(a) * 190 / mundo.alto }; })
        .filter((sitio) => sitio.x >= 0 && sitio.x <= 1 && sitio.y >= 0 && sitio.y <= 1 && !tropieza(mundo, nubes, estado.barco, sitio) && estado.balas.every((una) => distancia(mundo, una, sitio) > DIANA * 1.2));
      if (libres.length) return { nueva: true, traza: [libres[0]] };
    }
    // Si un nubarrón se le ha cruzado, dibuja otro.
    if (estado.camino.length && !estado.camino.some((punto, i) => tropieza(mundo, nubes, i ? estado.camino[i - 1] : estado.barco, punto))) return {};
    return { nueva: true, traza: rodeo(mundo, nubes, estado.barco, objetivo(estado, mundo)) };
  };
}
const tropiezaDiana = (mundo: Mundo, estado: EstadoRuta, bala: Punto) => distancia(mundo, bala, estado.barco) < DIANA && !estado.camino.length;
/** Un barco parado en un sitio, sin nada alrededor y con una moneda lejos. */
const quieto = (cambios: Partial<EstadoRuta> = {}): EstadoRuta => ({ ...empezarRuta(false, semilla(1)), tiempo: 10, barco: { x: 0.12, y: 0.9 }, ...cambios });

test("dibujando el camino se consiguen los tres tesoros, en un ratito y en cualquier pantalla", () => {
  for (const [ancho, alto] of PANTALLAS) {
    const mundo = mundoDe(escenaPara(ancho, alto));
    let retos = 0;
    for (let n = 1; n <= 12; n++) {
      const { estado, sucesos } = jugar(empezarRuta(false, semilla(n)), comoNoa(0.5, mundo), { azar: semilla(n), mundo });
      assert.ok(completado(estado), `partida ${n} en ${ancho}×${alto}`);
      assert.equal(cuantos(sucesos, "moneda"), meta({ practica: false }));
      assert.equal(cuantos(sucesos, "abre"), 3);
      assert.equal(cuantos(sucesos, "tesoro"), 2);
      assert.equal(sucesos.at(-1), "final");
      assert.ok(cuantos(sucesos, "dispara") >= 3, "el Capitán dispara");
      assert.ok(estado.tiempo > 25 && estado.tiempo < 100, `dura ${estado.tiempo}`);
      if (retoConseguido(estado)) retos += 1;
    }
    assert.ok(retos >= 6, `el reto sale mirando las dianas (${retos} de 12 en ${ancho}×${alto})`);
  }
});

test("sin apartarse de las dianas hay más golpes, pero se termina igual y nunca se pierde una moneda", () => {
  let conCuidado = 0, sinCuidado = 0;
  for (let n = 1; n <= 12; n++) {
    let antes = 0;
    conCuidado += jugar(empezarRuta(false, semilla(n)), comoNoa(0.5), { azar: semilla(n) }).estado.golpes;
    const { estado } = jugar(empezarRuta(false, semilla(n)), comoNoa(1.2, MUNDO, false), { azar: semilla(n), mirar: (visto) => { assert.ok(recogidas(visto) >= antes); antes = recogidas(visto); } });
    assert.ok(completado(estado));
    sinCuidado += estado.golpes;
  }
  assert.ok(sinCuidado > conCuidado, `${sinCuidado} frente a ${conCuidado}`);
});

test("el barco sigue el camino, un toque en él lo para y siguiendo desde el final se alarga", () => {
  let estado = avanzar(quieto(), CUADRO, MUNDO, { nueva: true, traza: [{ x: 0.12, y: 0.7 }, { x: 0.12, y: 0.55 }] }).estado;
  assert.ok(estado.navega && estado.barco.y < 0.9 && estado.barco.x === 0.12);
  assert.ok(sigueElCamino(estado, MUNDO, { x: 0.14, y: 0.56 }));
  assert.ok(!sigueElCamino(estado, MUNDO, { x: 0.8, y: 0.2 }));
  assert.equal(avanzar(estado, CUADRO, MUNDO, { traza: [{ x: 0.12, y: 0.4 }] }).estado.camino.length, 3);
  estado = avanzar(estado, CUADRO, MUNDO, { nueva: true, traza: [estado.barco] }).estado;
  assert.ok(!estado.navega && !estado.camino.length);
});

test("con las flechas o el mando se navega sin dibujar, sin salirse del cielo", () => {
  const { estado } = jugar(quieto(), () => ({ timon: { x: -1, y: 0 } }), { segundos: 2 });
  assert.equal(estado.barco.x, 0);
  assert.equal(estado.mira, -1);
});

test("un nubarrón solo empuja a quien navega hacia él: borra el camino y no quita nada", () => {
  const [nube] = nubesEn(quieto()), hacia: Orden = { nueva: true, traza: [nube] };
  const paso = jugar(quieto(), (estado) => estado.tiempo < 10.05 ? hacia : {}, { segundos: 6 });
  assert.equal(cuantos(paso.sucesos, "choca"), 1);
  assert.equal(paso.estado.golpes, 1);
  assert.ok(!paso.estado.camino.length && distancia(MUNDO, nube, paso.estado.barco) > CHOQUE);
  // Uno que pasa por encima del barco parado no cuenta.
  const debajo = jugar(quieto({ viaje: 1, barco: { x: 0.4, y: 0.58 } }), () => ({}), { segundos: 9 });
  assert.equal(debajo.estado.golpes, 0);
});

test("la diana avisa con tiempo, apunta adonde va el barco y basta con pararse o cambiar de camino", () => {
  const listo = quieto({ viaje: 1, barco: { x: 0.95, y: 0.95 }, espera: 0.01, monedas: [{ x: 0.1, y: 0.3, cogida: false }] });
  const camino: Orden = { nueva: true, traza: [{ x: 0.95, y: 0.1 }] };
  const { estado, sucesos } = avanzar(listo, CUADRO, MUNDO, camino);
  assert.deepEqual(sucesos, ["dispara"]);
  const [bala] = estado.balas;
  assert.ok(bala.llega - bala.sale >= 1.8 && bala.y < estado.barco.y);
  const sigue = jugar(estado, () => ({}), { segundos: 2.5 });
  assert.equal(cuantos(sigue.sucesos, "tocada"), 1);
  const para = jugar(estado, (visto) => ({ nueva: true, traza: [visto.barco] }), { segundos: 2.5 });
  assert.equal(cuantos(para.sucesos, "tocada"), 0);
  assert.equal(cuantos(para.sucesos, "salpica"), 1);
});

test("el Capitán espera mientras Noa piensa con el barco parado, y en el primer viaje no dispara", () => {
  assert.equal(cuantos(jugar(quieto({ viaje: 2, barco: { x: 0.95, y: 0.95 } }), () => ({}), { segundos: 20 }).sucesos, "dispara"), 0);
  assert.equal(VIAJES[0].tiro, null);
});

test("el cofre solo se abre con todas las monedas", () => {
  const estado = quieto({ barco: VIAJES[0].cofre });
  assert.ok(!abierto(estado));
  assert.deepEqual(avanzar(estado, CUADRO, MUNDO).sucesos, []);
  assert.deepEqual(avanzar({ ...estado, monedas: estado.monedas.map((moneda) => ({ ...moneda, cogida: true })) }, CUADRO, MUNDO).sucesos, ["tesoro"]);
});

test("la práctica es un viaje con un par de dianas lentas, y siguiendo la ayuda se termina", () => {
  let vistas = 0;
  const { estado, sucesos } = jugar(empezarRuta(true, semilla(3)), (visto) => {
    const ayuda = pista(visto, MUNDO);
    if (!ayuda) return {};
    vistas += 1;
    return { nueva: true, traza: ayuda.slice(1) };
  }, { azar: semilla(3) });
  assert.ok(completado(estado) && vistas > 0 && !retoConseguido(estado));
  assert.equal(meta(estado), VIAJES[0].monedas);
  assert.ok(cuantos(sucesos, "dispara") > 0);
});

test("en la partida la ayuda sale tras dos golpes seguidos o al rato de no moverse", () => {
  assert.equal(pista(quieto({ quietaDesde: 9 }), MUNDO), null);
  assert.ok(pista(quieto({ quietaDesde: 9, golpesSeguidos: 2 }), MUNDO));
  assert.ok(pista(quieto({ quietaDesde: 2 }), MUNDO));
});

test("cada moneda y cada cofre se alcanzan rodeando los nubarrones, y nada queda debajo de uno quieto", () => {
  for (const [ancho, alto] of PANTALLAS) {
    const mundo = mundoDe(escenaPara(ancho, alto));
    VIAJES.forEach(({ sitios, cofre, nubes, monedas }, viaje) => {
      assert.ok(sitios.length > monedas);
      const desde = viaje ? VIAJES[viaje - 1].cofre : { x: 0.1, y: 0.92 }, quietas = nubes.map(({ x, y }) => ({ x, y }));
      for (const sitio of [...sitios, cofre]) {
        if (nubes.every(({ vaiven }) => !vaiven)) assert.ok(quietas.every((nube) => distancia(mundo, nube, sitio) > CHOQUE), `${JSON.stringify(sitio)} en ${ancho}×${alto}`);
        // En algún momento del vaivén hay paso.
        const hay = Array.from({ length: 16 }, (_, i) => nubesEn({ viaje, tiempo: i / 2 })).some((ahora) => [desde, ...rodeo(mundo, ahora, desde, sitio)].every((punto, i, camino) => !i || !tropieza(mundo, ahora, camino[i - 1], punto)));
        assert.ok(hay, `viaje ${viaje + 1}, ${JSON.stringify(sitio)} en ${ancho}×${alto}`);
      }
    });
  }
});

test("la escena cabe en cualquier pantalla y el dedo cae donde se ve", () => {
  for (const [ancho, alto] of PANTALLAS) {
    const escena = escenaPara(ancho, alto), { cielo, k, capitan, barco } = escena, cual = `${ancho}×${alto}`;
    // Con sitio para medio barco de Noa por cada lado.
    assert.ok(cielo.x >= 55 * k && cielo.x + cielo.ancho <= escena.ancho - 55 * k && cielo.y + cielo.alto <= escena.alto - 40 * k, `el cielo en ${cual}`);
    assert.ok(capitan.x - barco / 2 >= 0 && capitan.x + barco / 2 <= escena.ancho && capitan.y <= escena.alto, `el Capitán en ${cual}`);
    const { x, y } = enEscena(escena, { x: 0.3, y: 0.7 }), vuelta = enCielo(escena, x, y);
    assert.ok(Math.abs(vuelta.x - 0.3) < 1e-9 && Math.abs(vuelta.y - 0.7) < 1e-9);
    assert.deepEqual(enCielo(escena, -50, 9999), { x: 0, y: 1 });
  }
});

test("el Capitán manda en la 5-3, su reto cuenta los golpes y su giga calla la música del mundo", () => {
  assert.equal(levels.find((level) => level.boss === "sky-captain")!.id, "5-3");
  assert.match(bossCatalog["sky-captain"].challenge.label, /dos golpes como mucho/);
  assert.equal(GOLPES_DEL_RETO, 2);
  assert.ok(duelosConCancion.includes("sky-captain"));
});

test("la giga va a seis por ocho, sus dos voces tienen los mismos compases y hay un sonido por moneda", () => {
  assert.equal(MELODIA.length, BAJOS.length * COMPAS);
  assert.deepEqual([0, 1, 3, 12].map(bajo), [50, 0, 57, 48]);
  assert.equal(MONEDAS.length, Math.max(...VIAJES.map(({ monedas }) => monedas)));
  assert.ok(MONEDAS.every((moneda) => EFECTOS[moneda]));
});
