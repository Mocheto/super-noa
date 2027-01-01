/** Las salas del Taller de las Pociones y qué pantalla lleva cada una, como datos. Las reglas están en `taller.ts`. */
import { SUELO, type FormaCaldero, type ItemSala, type SalaTaller } from "./taller.ts";
import type { Rect } from "../comun/types";

const caja = (x: number, y: number, width: number, height: number): Rect => ({ x, y, width, height });
/** El suelo baja 400 px para que nadie planee por debajo de una repisa. */
const suelo = (x: number, width: number) => caja(x, SUELO, width, 400);
/** Pared desde el techo hasta `abajo`. */
const pared = (x: number, width: number, abajo: number) => caja(x, -200, width, abajo + 200);
const repisa = (x: number, y: number, width: number, con?: string) => ({ ...caja(x, y, width, 20), ...(con ? { con } : {}) });
/** Columna de pompas de `y` para arriba, hasta `arriba`. */
const pompas = (x: number, arriba: number, y: number = SUELO, con?: string) => ({ ...caja(x, arriba, 90, y - arriba), ...(con ? { con } : {}) });
const punto = (x: number, y: number = SUELO) => ({ x, y });
const de = (forma: FormaCaldero, x: number, y: number = SUELO) => ({ x, y, forma });
const manzana = (id: string, x: number, y: number): ItemSala => ({ id: `c18${id}`, kind: "apple", x, y });
const pegatina = (pantalla: number, x: number, y: number): ItemSala => ({ id: `sticker-18-${pantalla}`, kind: "sticker", x, y });

type Declarada = Pick<SalaTaller, "id" | "calderos" | "solidos"> & Partial<SalaTaller>;
export const sala = (datos: Declarada): SalaTaller => {
  const ancho = datos.ancho ?? 960;
  return {
    alto: 540, inicio: 40, repisas: [], pompas: [], muros: [], botones: [], antorchas: [], polenes: [], flores: [], hielos: [], carteles: [], items: [],
    puerta: punto(ancho - 45), ...datos, ancho,
  };
};

const RATONCITA = sala({ id: "ratoncita", calderos: [de("raton", 250)], solidos: [suelo(0, 960), pared(470, 110, 416)], carteles: [de("raton", 525, 360)], botones: [punto(710)],
  items: [manzana("a1", 380, 330), manzana("a2", 820, 330)] });
const ABEJA = sala({ id: "abeja", calderos: [de("abeja", 160)], solidos: [suelo(0, 270), suelo(750, 210)], polenes: [punto(510, 300)], flores: [punto(825)], carteles: [de("abeja", 330, 200)],
  items: [manzana("a3", 420, 230), manzana("a4", 640, 330), pegatina(1, 510, 160)] });
const PINGUINA = sala({ id: "pinguina", calderos: [de("pinguina", 170)], solidos: [suelo(0, 960), pared(300, 270, 414)], hielos: [{ x: 640, placa: 760 }], carteles: [de("pinguina", 435, 360)],
  items: [manzana("b1", 240, 310), manzana("b2", 435, 436)] });
const DRAGONCITA = sala({ id: "dragoncita", calderos: [de("dragona", 180)], solidos: [suelo(0, 960)], muros: [pared(440, 80, SUELO)], antorchas: [punto(760, 330)], carteles: [de("dragona", 480, 250)],
  items: [manzana("b3", 320, 280), manzana("b4", 600, 280), pegatina(2, 860, 270)] });
const DOS_FORMAS = sala({ id: "dos-formas", calderos: [de("raton", 130), de("abeja", 388)], solidos: [suelo(0, 425), caja(220, 380, 130, 32), caja(320, 412, 30, 44), suelo(885, 75)], botones: [punto(292)],
  carteles: [de("raton", 285, 346), de("abeja", 665, 200)], items: [manzana("c1", 285, 300), manzana("c2", 560, 240), manzana("c3", 740, 320)] });

// Desde aquí no se va siempre a la derecha: se sube, se dispara de lejos y se vuelve atrás. No hay caídas malas.
const SUBIR_AL_FUEGO = sala({ id: "subir-al-fuego", alto: 980, calderos: [de("dragona", 170, 16)], solidos: [suelo(0, 960), caja(700, 250, 260, 30)],
  repisas: [repisa(300, 346, 170), repisa(80, 236, 170), repisa(330, 126, 170), repisa(90, 16, 170)], muros: [caja(700, 280, 70, 176)], antorchas: [punto(860, -24)], carteles: [de("dragona", 735, 330)], puerta: punto(880),
  items: [manzana("c4", 120, 190), manzana("c5", 450, 80), manzana("c6", 620, -60), pegatina(3, 860, 210)] });
const IR_Y_VOLVER = sala({ id: "ir-y-volver", ancho: 1300, alto: 980, inicio: 300, calderos: [de("raton", 450, 236), de("abeja", 1150, 236)], solidos: [suelo(0, 1300), caja(620, -60, 140, 476), caja(1150, 380, 150, 32)],
  repisas: [repisa(270, 346, 90), repisa(390, 236, 130), repisa(850, 346, 130), repisa(1070, 236, 150), repisa(850, 126, 130), repisa(20, 10, 90)], botones: [punto(1245), punto(65, 10)],
  carteles: [de("raton", 690, 350), de("raton", 1225, 350), de("abeja", 330, -90)], puerta: punto(120),
  items: [manzana("d1", 315, 300), manzana("d2", 1000, 410), manzana("d3", 915, 80), manzana("d4", 200, -40), pegatina(4, 690, -110)] });
const CHIMENEA = sala({ id: "chimenea", alto: 1300, calderos: [de("dragona", 730, 236), de("abeja", 90, -260), de("dragona", 470, -130)], solidos: [suelo(0, 960)],
  repisas: [repisa(380, 346, 160), repisa(640, 236, 180), repisa(380, 126, 160), repisa(640, 16, 180, "a0"), repisa(380, -130, 180), repisa(40, -260, 220), repisa(790, -370, 140), repisa(400, -390, 160, "b0"), repisa(640, -520, 260)],
  antorchas: [punto(100, 70), punto(100, -570)], botones: [punto(860, -370)], carteles: [de("dragona", 250, 60), de("abeja", 530, -250), de("dragona", 330, -560)], puerta: punto(830, -520),
  items: [manzana("e1", 460, 300), manzana("e2", 780, -30), manzana("e3", 200, -310), manzana("e4", 640, -330), pegatina(5, 480, -440)] });
const TALLER_ENTERO = sala({ id: "taller-entero", ancho: 1920, alto: 1080, inicio: 900, calderos: [de("pinguina", 1235, 126), de("raton", 250, 150), de("dragona", 1650, 236), de("abeja", 760, -180)],
  solidos: [suelo(0, 1920), caja(420, 150, 220, 264), caja(0, 150, 420, 30), caja(1300, 236, 120, 190), caja(1420, 236, 500, 30)],
  repisas: [repisa(700, 346, 120), repisa(830, 246, 120), repisa(1080, 346, 120), repisa(1180, 126, 110), repisa(650, 40, 130), repisa(440, -70, 160), repisa(640, -180, 160), repisa(1340, -100, 180)],
  hielos: [{ x: 320, placa: 200 }], botones: [punto(1700)], antorchas: [punto(80, -110)], polenes: [punto(1040, -190)], flores: [punto(1440, -100)],
  carteles: [de("pinguina", 530, 360), de("raton", 1360, 360), de("dragona", 280, -110), de("abeja", 920, -260)], puerta: punto(1000),
  items: [manzana("f1", 890, 200), manzana("f2", 80, 410), manzana("f3", 1840, 410), manzana("f4", 520, -120), manzana("f5", 1240, -250), pegatina(6, 1840, 190)] });

// El segundo piso: las pompas suben a la ratoncita. Primero solas, luego encendidas desde lejos y al final con todo.
const POMPAS = sala({ id: "pompas", alto: 980, inicio: 460, calderos: [de("raton", 200)], solidos: [suelo(0, 960)], pompas: [pompas(620, 4)],
  repisas: [repisa(120, 10, 500), repisa(710, 10, 250)], botones: [punto(170, 10)], carteles: [de("raton", 665, 250)], puerta: punto(880, 10),
  items: [manzana("g1", 665, 330), manzana("g2", 665, 120), manzana("g3", 400, -40)] });
const DOS_COLUMNAS = sala({ id: "dos-columnas", alto: 1200, inicio: 60, calderos: [de("raton", 200)], solidos: [suelo(0, 960), caja(390, 130, 570, 30), caja(560, -120, 130, 220)],
  pompas: [pompas(300, 124), pompas(800, -314, 130, "b0")], repisas: [repisa(40, 130, 260), repisa(410, -308, 390)], botones: [punto(760, 130), punto(90, 130)],
  carteles: [de("raton", 345, 300), de("raton", 625, 60)], puerta: punto(470, -308),
  items: [manzana("g4", 345, 400), manzana("g5", 180, 80), manzana("g6", 845, -120), pegatina(7, 625, -170)] });
const POMPAS_Y_FUEGO = sala({ id: "pompas-y-fuego", ancho: 1400, alto: 1200, inicio: 640, calderos: [de("dragona", 180, 126), de("raton", 1320), de("abeja", 1290, -200)],
  solidos: [suelo(0, 1400), caja(440, -200, 345, 30), caja(560, -370, 110, 140)], muros: [caja(1100, 126, 70, 330)],
  repisas: [repisa(330, 346, 150), repisa(130, 236, 150), repisa(110, 126, 160), repisa(960, 126, 210), repisa(875, -200, 475), repisa(60, -300, 200)],
  pompas: [pompas(785, -206, SUELO, "a0")], antorchas: [punto(1010, 70)], botones: [punto(480, -200)], polenes: [punto(420, -340)], flores: [punto(140, -300)],
  carteles: [de("dragona", 1135, 290), de("raton", 830, 200), de("raton", 615, -270), de("abeja", 980, -330)], puerta: punto(60),
  items: [manzana("h1", 400, 300), manzana("h2", 1250, 330), manzana("h3", 830, 40), manzana("h4", 1100, -260), pegatina(8, 1040, 400)] });
// Sin encierros: a la madriguera de la ratoncita solo se entra derritiendo su puerta, porque tiene techo; la abeja que cae junto
// a las pompas de arriba tiene allí otro caldero de ratoncita para volver a subir, y la flor pone un escalón hasta la puerta.
const TORRE_ENTERA = sala({ id: "torre-entera", ancho: 1920, alto: 1400, inicio: 900,
  calderos: [de("pinguina", 640, 236), de("dragona", 1230, 126), de("raton", 80), de("abeja", 1560, -580), de("raton", 1590, -100)],
  solidos: [suelo(0, 1920), caja(1340, 236, 230, 178), caja(1170, -100, 750, 30), caja(1370, -400, 120, 270), caja(0, 126, 410, 30)], muros: [caja(330, 156, 80, 300)],
  repisas: [repisa(760, 346, 130), repisa(570, 236, 150), repisa(410, 126, 90), repisa(960, 236, 140), repisa(1110, 126, 160), repisa(1450, -580, 310), repisa(80, -300, 200), repisa(250, -30, 130, "f0"), repisa(420, -190, 200, "f0")],
  hielos: [{ x: 1640, placa: 1760 }], pompas: [pompas(1080, -106, SUELO, "h0"), pompas(1760, -586, SUELO - 556, "b0")], antorchas: [punto(560, 70)], botones: [punto(1700, -100)],
  polenes: [punto(1000, -520)], flores: [punto(150, -300)],
  carteles: [de("pinguina", 1455, 340), de("dragona", 370, 250), de("raton", 1125, 300), de("raton", 1430, -200), de("abeja", 1300, -640)], puerta: punto(520, -190),
  items: [manzana("i1", 825, 300), manzana("i2", 1870, 400), manzana("i3", 200, 400), manzana("i4", 1125, 0), manzana("i5", 1250, -160), manzana("i6", 700, -330), pegatina(9, 1805, -350)] });

/** Las salas de cada pantalla del mundo 18, en orden. */
export const SALAS_TALLER: Readonly<Record<string, readonly SalaTaller[]>> = {
  "18-1": [RATONCITA, ABEJA],
  "18-2": [PINGUINA, DRAGONCITA],
  "18-3": [DOS_FORMAS, SUBIR_AL_FUEGO],
  "18-4": [IR_Y_VOLVER],
  "18-5": [CHIMENEA],
  "18-6": [TALLER_ENTERO],
  "18-7": [POMPAS, DOS_COLUMNAS],
  "18-8": [POMPAS_Y_FUEGO],
  "18-9": [TORRE_ENTERA],
};
