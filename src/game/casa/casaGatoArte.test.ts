import assert from "node:assert/strict";
import test from "node:test";
import { existsSync } from "node:fs";
import { ANIMACIONES_GATO, CLAVES_GATO, COLUMNAS_GATO, cuadroDe, FILAS_GATO, HOJA_REFERENCIAS, LAZO_DORADO, MARCAS_GATITOS, MODELO_DE_GATITO, MODELOS_GATITO, PALETAS_GATITOS, recolorear, tablaDeColores, variantesDe } from "./casaGatoArte.ts";
import { asegurarGatitos, casaVacia, CORAZONES_MEJOR_AMIGO } from "./casa.ts";
import { vestir } from "./casaRopa.ts";
import { MUNDOS_CASA } from "./casaRescate.ts";

const asset = (path: string) => existsSync(new URL(`../../../public/assets/${path}`, import.meta.url));

test("la hoja del gato tiene 13 filas, con hasta cuatro cuadros, y su arte existe", () => {
  assert.equal(FILAS_GATO, 13);
  const filas = Object.values(ANIMACIONES_GATO).map((a) => a.fila).sort((a, b) => a - b);
  assert.deepEqual(filas, Array.from({ length: 13 }, (_, i) => i));
  assert.ok(Object.values(ANIMACIONES_GATO).every((a) => a.cuadros >= 1 && a.cuadros <= COLUMNAS_GATO));
  assert.equal(Object.values(ANIMACIONES_GATO).reduce((total, a) => total + a.cuadros, 0), 32);
  for (const archivo of ["sprites/gato-casa-v1.webp", "sprites/casa-objetos-v1.webp", "sprites/casa-ventana-noche-v1.webp", "worlds/casa-habitacion-v1.webp", "sprites/roca-asoma-v1.webp"]) {
    assert.ok(asset(archivo), archivo);
  }
});

test("los cuadros avanzan en bucle a su velocidad", () => {
  assert.equal(cuadroDe("andar", 0), 0);
  assert.equal(cuadroDe("andar", 1 / 8), 1);
  assert.equal(cuadroDe("andar", 4 / 8), 0, "vuelve a empezar");
  assert.equal(cuadroDe("cola", 99), 0, "un solo cuadro");
});

test("cada gatito de la casa tiene paleta y el cambio de color respeta barro y lazo", () => {
  for (const mundo of MUNDOS_CASA) assert.ok(PALETAS_GATITOS[mundo], `paleta del mundo ${mundo}`);
  const pixel = (rgb: readonly number[]) => new Uint8ClampedArray([...rgb, 255]);
  const limpio = tablaDeColores(PALETAS_GATITOS[2], { sucio: false, mejorAmigo: false });
  assert.deepEqual([...recolorear(pixel(CLAVES_GATO.pelo), limpio)], [...PALETAS_GATITOS[2].pelo, 255]);
  assert.deepEqual([...recolorear(pixel(CLAVES_GATO.barro), limpio)], [...PALETAS_GATITOS[2].pelo, 255], "limpio, el barro es pelo");
  assert.equal(recolorear(pixel(CLAVES_GATO.lazo), limpio)[3], 0, "sin cinco corazones no hay lazo");
  const sucioAmigo = tablaDeColores(PALETAS_GATITOS[2], { sucio: true, mejorAmigo: true });
  assert.deepEqual([...recolorear(pixel(CLAVES_GATO.barro), sucioAmigo)], [...CLAVES_GATO.barro, 255]);
  assert.deepEqual([...recolorear(pixel(CLAVES_GATO.lazo), sucioAmigo)], [...LAZO_DORADO, 255]);
  assert.deepEqual([...recolorear(pixel([255, 255, 255]), limpio)], [255, 255, 255, 255], "la espuma no cambia");
});

test("los diecisiete gatitos tienen paleta y no hay dos iguales", () => {
  const firmas = new Set<string>();
  for (let mundo = 1; mundo <= 17; mundo++) {
    const paleta = PALETAS_GATITOS[mundo];
    assert.ok(paleta, `paleta del mundo ${mundo}`);
    // Se distinguen por el pelo, el collar y los ojos juntos.
    const firma = [paleta.pelo, paleta.collar, paleta.ojos].map((c) => c.join(",")).join("|");
    assert.ok(!firmas.has(firma), `mundo ${mundo} repetido`);
    firmas.add(firma);
  }
});

test("cada gatito de la casa tiene modelo y cada modelo tiene gatitos", () => {
  for (const mundo of MUNDOS_CASA) assert.ok(MODELO_DE_GATITO[mundo], `al gatito del mundo ${mundo} le falta modelo`);
  for (const modelo of MODELOS_GATITO) assert.ok(Object.values(MODELO_DE_GATITO).includes(modelo), `nadie usa el modelo ${modelo}`);
});

test("las marcas de puntas y manchas se pintan con su color o, si el gatito no las tiene, del color del pelo", () => {
  const pixel = (rgb: readonly number[]) => new Uint8ClampedArray([...rgb, 255]);
  const perla = tablaDeColores(PALETAS_GATITOS[8], { sucio: false, mejorAmigo: false }, MARCAS_GATITOS[8]);
  assert.deepEqual([...recolorear(pixel(CLAVES_GATO.puntas), perla)], [...MARCAS_GATITOS[8].puntas!, 255]);
  assert.deepEqual([...recolorear(pixel(CLAVES_GATO.manchas), perla)], [...PALETAS_GATITOS[8].pelo, 255]);
  assert.ok(existsSync(`public/${HOJA_REFERENCIAS.slice(2)}`), "falta la lámina de referencias");
});

test("variantesDe: barro sin baño y lazo de mejor amigo, que se pinta solo sin nada en la cabeza", () => {
  const ahora = new Date(2026, 11, 3, 12);
  let casa = asegurarGatitos(casaVacia(ahora), [3, 1, 4], ahora);
  const amigo = (mundo: number) => ({ ...casa.gatitos[mundo], corazones: CORAZONES_MEJOR_AMIGO });
  casa = { ...casa, gatitos: { ...casa.gatitos, 1: { ...amigo(1), necesidades: { ...casa.gatitos[1].necesidades, bano: 1 } }, 3: amigo(3), 4: amigo(4) } };
  casa = vestir(casa, 3, { sombrero: "paja" });
  assert.deepEqual(variantesDe(casa), [
    { mundo: 1, sucio: true, mejorAmigo: true, lazo: true },
    // Con sombrero, el lazo queda debajo: su hoja va sin él, pero arropado sí se ve.
    { mundo: 3, sucio: false, mejorAmigo: true, lazo: false },
    // El gorrito de bellota de su mundo también tapa el lazo.
    { mundo: 4, sucio: false, mejorAmigo: true, lazo: false },
  ]);
});
