import assert from "node:assert/strict";
import test from "node:test";
import { bossCatalog } from "./bosses.ts";
import { levels } from "../niveles/levels.ts";
import { duelosConCancion } from "../interfaz/musicaDePantalla.ts";
import { avanzar, CAIDAS_DEL_RETO, chorroDe, completado, conAyuda, diana, dice, empezarLava, meta, PIEDRAS_POR_RUBI, retoConseguido, RUBIES, rubies, SEGUNDOS_VAIVEN, sitio, xDe, type EstadoLava, type Orden, type Suceso } from "./lavaRubi.ts";
import { BAJOS, bajo, COMPAS, MELODIA } from "./lavaRubiSonido.ts";
import { aPantalla, dondeNoa, escenaPara } from "./lavaPintura.ts";

/** Azar repetible. */
const semilla = (n: number) => () => (n = (n * 16807) % 2147483647) / 2147483647;
const CUADRO = 1 / 60;
type Jugada = (estado: EstadoLava) => Orden;

function jugar(estado: EstadoLava, jugada: Jugada, segundos = 240, mirar?: (estado: EstadoLava) => void) {
  const sucesos: Suceso[] = [];
  for (let i = 0; i < segundos / CUADRO && !completado(estado); i++) {
    const paso = avanzar(estado, CUADRO, jugada(estado));
    estado = paso.estado;
    mirar?.(estado);
    sucesos.push(...paso.sucesos);
  }
  return { estado, sucesos };
}
/** Aprieta al rato de llegar y suelta cuando lleva `reflejos` segundos viendo la marca en verde. */
function comoNoa(reflejos: number, piensa = 0.6): Jugada {
  let verde = 0;
  return (estado) => {
    if (estado.salto || estado.pompa || estado.tiempo - estado.parada < piensa) { verde = 0; return {}; }
    if (!estado.marca) { verde = 0; return { aprieta: true }; }
    verde = diana(estado)?.cae === "piedra" ? verde + CUADRO : 0;
    return { aprieta: verde < reflejos };
  };
}
/** En la piedra `en`, sin nada en marcha. */
const enPiedra = (en: number, n = 3): EstadoLava => ({ ...empezarLava(false, semilla(n)), en });

test("soltando sobre la piedra se cogen los tres rubíes, con dos travesuras y en un ratito", () => {
  for (let n = 1; n <= 20; n++) {
    const { estado, sucesos } = jugar(empezarLava(false, semilla(n)), comoNoa(0.35));
    assert.ok(completado(estado), `partida ${n}`);
    assert.equal(rubies(estado), RUBIES);
    assert.equal(sucesos.filter((suceso) => suceso === "llega").length, RUBIES * PIEDRAS_POR_RUBI);
    assert.equal(sucesos.filter((suceso) => suceso === "travesura").length, RUBIES - 1);
    assert.equal(sucesos.at(-1), "final");
    assert.ok(retoConseguido(estado), `${estado.caidas} caídas`);
    assert.ok(estado.tiempo > 25 && estado.tiempo < 90, `dura ${estado.tiempo}`);
  }
});

test("con reflejos lentos también se termina: tras dos caídas o un buen rato sin soltar, la marca espera", () => {
  for (let n = 1; n <= 10; n++) {
    const { estado } = jugar(empezarLava(false, semilla(n)), comoNoa(1.6, 1.5), 400);
    assert.ok(completado(estado), `partida ${n}, piedra ${estado.en}`);
    assert.ok(estado.caidas <= meta(estado) * 2);
  }
});

test("la marca pasa un buen rato encima de cada piedra y nunca llega a la de después", () => {
  for (let en = 0; en < 12; en++) {
    let verdes = 0, seguidos = 0;
    jugar(enPiedra(en), () => ({ aprieta: true }), 7.5, (estado) => {
      const punto = diana(estado);
      if (punto?.cae === "piedra") { verdes += 1; seguidos = Math.max(seguidos, verdes); } else verdes = 0;
      if (punto && en + 2 <= 12) assert.ok(punto.x < xDe(estado, en + 2) - estado.piedras[en + 2].media, `desde ${en}`);
    });
    assert.ok(seguidos * CUADRO > 0.9, `desde ${en}: ${seguidos * CUADRO}`);
  }
});

test("un toque corto es un saltito en su piedra y no cuenta como caída", () => {
  const { estado, sucesos } = jugar(empezarLava(false, semilla(2)), (visto) => ({ aprieta: visto.tiempo < 0.1 }), 2);
  assert.deepEqual(sucesos, ["carga", "salta", "llega"]);
  assert.equal(estado.en, 0);
  assert.equal(estado.caidas, 0);
});

test("al caer, una pompa la devuelve a su misma piedra y nunca se pierde", () => {
  // Suelta siempre a medio camino.
  const { estado, sucesos } = jugar(enPiedra(5), (visto) => ({ aprieta: diana(visto)?.cae !== "lava" }), 20);
  assert.ok(estado.caidas > 1 && sucesos.includes("cae"));
  assert.equal(estado.en, 5);
  assert.ok(!completado(estado) && !retoConseguido(estado));
});

test("lo que se ve al soltar es lo que pasa: mientras vuela, piedras y chorros esperan", () => {
  for (const en of [5, 9]) for (let n = 1; n <= 15; n++) {
    let estado = enPiedra(en, n);
    for (let i = 0; i < 40 + n * 13; i++) estado = avanzar(estado, CUADRO, { aprieta: true }).estado;
    const visto = diana(estado)!, { reloj } = estado;
    estado = avanzar(estado, CUADRO, {}).estado;
    assert.equal(estado.salto?.cae, visto.cae);
    while (estado.salto) { estado = avanzar(estado, CUADRO, { aprieta: true }).estado; assert.equal(estado.reloj, reloj); }
    assert.equal(estado.en, visto.cae === "piedra" ? en + 1 : en);
    if (visto.cae === "piedra") assert.ok(Math.abs(sitio(estado) - visto.x) <= 60, "cae donde estaba la marca");
  }
});

test("se mecen todas menos las dos primeras y las del rubí; luego más deprisa, y al final con chorros", () => {
  const { piedras } = empezarLava(false, semilla(8));
  assert.equal(piedras.length, 13);
  assert.deepEqual(piedras.map(({ mece }) => mece), [null, null, null, "tranquilo", null, "deprisa", "deprisa", "deprisa", null, "tranquilo", "tranquilo", "tranquilo", null]);
  assert.deepEqual(piedras.map(({ chorro }) => chorro), piedras.map((_, i) => i > 8));
  assert.ok(SEGUNDOS_VAIVEN.deprisa < SEGUNDOS_VAIVEN.tranquilo);
  assert.deepEqual(piedras.flatMap(({ rubi }, i) => rubi ? [i] : []), [4, 8, 12]);
});

test("un chorro avisa antes de subir, para el salto y deja pasar más rato del que tapa", () => {
  const fases: string[] = [];
  let libres = 0, total = 0;
  jugar(enPiedra(9), () => ({}), 18, (estado) => {
    const { fase } = chorroDe(estado, 10)!;
    if (fases.at(-1) !== fase) fases.push(fase);
    total += 1; if (fase !== "sube") libres += 1;
  });
  for (const [i, fase] of fases.entries()) if (fase === "sube" && i) assert.equal(fases[i - 1], "avisa");
  assert.ok(libres / total > 0.6);
  let estado = enPiedra(9);
  while (chorroDe(estado, 10)!.fase !== "sube") estado = avanzar(estado, CUADRO).estado;
  estado.marca = { lejos: xDe(estado, 10) - sitio(estado), va: 1, desde: estado.tiempo };
  assert.equal(diana(estado)?.cae, "chorro");
  assert.ok(jugar(estado, () => ({}), 2).sucesos.includes("cae"));
});

test("la práctica es un rubí: enseña las dos primeras piedras y luego deja sola", () => {
  let vistas = 0;
  const { estado, sucesos } = jugar(empezarLava(true, semilla(4)), (visto) => {
    const ayuda = dice(visto);
    if (visto.en < 2) { if (ayuda) vistas += 1; return { aprieta: ayuda === "aprieta" || (Boolean(visto.marca) && ayuda !== "suelta") }; }
    assert.ok(!conAyuda(visto) || visto.seguidas > 1);
    return comoNoaSola(visto);
  });
  assert.equal(meta(estado), PIEDRAS_POR_RUBI);
  assert.ok(completado(estado) && vistas > 0);
  assert.equal(estado.caidas, 0);
  assert.equal(sucesos.at(-1), "final");
  assert.ok(!retoConseguido(estado), "la práctica no da el reto");
});
const comoNoaSola: Jugada = (estado) => ({ aprieta: diana(estado)?.cae !== "piedra" });

test("con ayuda la marca se queda sobre la piedra, aunque se meza, y dice cuándo soltar", () => {
  const { estado } = jugar({ ...enPiedra(5), seguidas: 2 }, () => ({ aprieta: true }), 9);
  assert.equal(dice(estado), "suelta");
  assert.ok(Math.abs(diana(estado)!.x - xDe(estado, 6)) < 2);
  const { estado: conChorro } = jugar({ ...enPiedra(9), seguidas: 2 }, (visto) => ({ aprieta: dice(visto) !== "suelta" }), 20);
  assert.ok(conChorro.en >= 10 && conChorro.caidas === 0);
});

test("parada mucho rato se le recuerda que apriete, y no pasa nada más", () => {
  const { estado, sucesos } = jugar(empezarLava(false, semilla(1)), () => ({}), 30);
  assert.equal(dice(estado), "aprieta");
  assert.deepEqual(sucesos, []);
});

test("si se interrumpe mientras aprieta, la marca se va sin saltar", () => {
  let { estado } = jugar(enPiedra(1), () => ({ aprieta: true }), 0.6);
  assert.ok(estado.marca);
  estado = avanzar(estado, CUADRO, { cancela: true }).estado;
  assert.ok(!estado.marca && !estado.salto);
});

test("el reto es caerse dos veces como mucho", () => {
  const fin = enPiedra(12);
  assert.ok(retoConseguido({ ...fin, caidas: CAIDAS_DEL_RETO }));
  assert.ok(!retoConseguido({ ...fin, caidas: CAIDAS_DEL_RETO + 1 }));
});

test("en vertical y en apaisado la piedra siguiente y su marca caben, y Noa no se tapa con la Dragona", () => {
  for (const [w, h] of [[784, 1170], [360, 640], [660, 328], [1090, 660]]) {
    const escena = escenaPara(w, h);
    for (let n = 1; n <= 20; n++) {
      const estado = empezarLava(false, semilla(n));
      for (let en = 0; en < 12; en++) assert.ok(aPantalla(escena, estado.piedras[en].x, estado.piedras[en + 1].x) + estado.piedras[en + 1].media * escena.talla <= escena.ancho, `${w}x${h}`);
    }
    // Lo más alto del salto, sin contar que además queda a la izquierda.
    if (w < h) assert.ok(escena.suelo - (190 + 196) * escena.talla > escena.dragona.y - 90, `${w}x${h}`);
    assert.ok(escena.dragona.y - escena.dragona.alto > 0 && escena.lava < escena.alto);
  }
});

test("la pompa empieza donde cayó y la deja en su piedra", () => {
  let estado = avanzar({ ...enPiedra(3), salto: { cae: "lava", de: 0, a: 900, desde: 0, dura: 0.01 } }, 0.02).estado;
  assert.ok(Math.abs(dondeNoa(estado).x - 900) < 1);
  while (estado.pompa && estado.tiempo < estado.pompa.desde + 1.68) estado = avanzar(estado, CUADRO).estado;
  assert.ok(Math.abs(dondeNoa(estado).x - xDe(estado, 3)) < 2 && dondeNoa(estado).sube < 20);
});

test("es el duelo de la 10-3, con su canción y su reto", () => {
  assert.equal(levels.find((level) => level.id === "10-3")?.boss, "ruby-dragon");
  assert.ok(duelosConCancion.includes("ruby-dragon"));
  assert.match(bossCatalog["ruby-dragon"].challenge.label, /dos veces/);
});

test("la marcha tiene ocho compases enteros y el bajo no se sale", () => {
  assert.equal(MELODIA.length, COMPAS * BAJOS.length);
  for (let paso = 0; paso < MELODIA.length * 2; paso++) assert.ok(bajo(paso) === 0 || (bajo(paso) >= 36 && bajo(paso) <= 57));
});
