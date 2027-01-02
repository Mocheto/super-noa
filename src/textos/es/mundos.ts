/**
 * Nombre, descripción y gatito de cada mundo, por número de mundo.
 * Hojas reservadas: `rotulo` (texto para Noa), `juntos` (para leer juntos) y `oculto` (lector de pantalla).
 */

export const mundos = {
  "1": {
    nombre: { rotulo: "MANZANOS", juntos: "El Prado de las Manzanas. Sol, ramas anchas y manzanas crujientes." },
    gato: { rotulo: "MIEL" },
  },
  "2": {
    nombre: { rotulo: "GATITOS", juntos: "El Bosque de los Gatitos. Luciérnagas, cristales, murciélagos y una cueva de lava." },
    gato: { rotulo: "BRUMA" },
  },
  "3": {
    nombre: { rotulo: "LOBOS", juntos: "El Bosque de los Lobos. Pinos, luna llena y lobos dormilones que avisan antes de despertar." },
    gato: { rotulo: "PINO" },
  },
  "8": {
    nombre: { rotulo: "LAGUNA", juntos: "La Laguna de los Corales. Una poza entre los bosques: peces traviesos, erizos y el palacio de Don Aleta." },
    gato: { rotulo: "PERLA" },
  },
  "4": {
    nombre: { rotulo: "JABALIES", juntos: "El Bosque de los Jabalíes. Bellotas, copas altas y jabalíes salvajes." },
    gato: { rotulo: "BELLOTA" },
  },
  "5": {
    nombre: { rotulo: "BARCOS", juntos: "La Flota de las Nubes. Barcos voladores, piratas, loros y cañones." },
    gato: { rotulo: "NUBE" },
  },
  "6": {
    nombre: { rotulo: "CASTILLO", juntos: "El Castillo Encantado. Perritos de cobre encadenados, trampas con pinchos y fantasmas traviesos." },
    gato: { rotulo: "LUNA" },
  },
  "9": {
    nombre: { rotulo: "DINOSAURIOS", juntos: "La Isla de los Dinosaurios. Selva tropical, agua peligrosa, pequeños t-rex y terodáctilos juguetones." },
    gato: { rotulo: "AMBAR" },
  },
  "10": {
    nombre: { rotulo: "DRAGONES", juntos: "El Volcán de los Dragones. Lava brillante, cristales rojos y pequeños dragones valientes." },
    gato: { rotulo: "CHISPA" },
  },
  "11": {
    nombre: { rotulo: "GIGANTES", juntos: "El Valle de los Gigantes. Flores que abren puentes de pétalos, gotas de rocío y bichitos gigantes." },
    gato: { rotulo: "BOTON" },
  },
  "12": {
    nombre: { rotulo: "HIELO", juntos: "La Montaña de Hielo. Nieve suave, cuevas azules y caminos muy resbaladizos." },
    gato: { rotulo: "COPITO" },
  },
  "13": {
    nombre: { rotulo: "NAVIDAD", juntos: "El Mundo de Papá Noel. Nieve, duendes, juguetes y regalos para repartir." },
    gato: { rotulo: "ESTRELLA" },
  },
  "14": {
    nombre: { rotulo: "DESIERTO", juntos: "El Desierto de los Espejismos. Dunas, oasis, géiseres de arena y ruinas doradas." },
    gato: { rotulo: "DUNA" },
  },
  "15": {
    nombre: { rotulo: "TREN", juntos: "El Tren de las Estaciones. Andenes, vagones veloces, vapor y una locomotora alegre." },
    gato: { rotulo: "VIA" },
  },
  "16": {
    nombre: { rotulo: "MUSICA", juntos: "El Reino de la Música. Tambores, campanas, ondas musicales y un gran teatro brillante." },
    gato: { rotulo: "TEMPO" },
  },
  "17": {
    nombre: { rotulo: "CELESTE", juntos: "El Reino Celeste. Un ascenso vertical por nubes mágicas hasta la puerta de las estrellas." },
    gato: { rotulo: "CELESTE" },
  },
  "18": {
    nombre: { rotulo: "POCIONES", juntos: "El Taller de las Pociones. Calderos de colores que transforman a Noa y una torre llena de salas para pensar." },
    gato: { rotulo: "BURBUJA" },
  },
  // Las islas de la ratoncita, la dragoncita, la abeja y la pingüina: solo su gatito, para la casa.
  "19": { gato: { rotulo: "MIGA" } },
  "20": { gato: { rotulo: "BRASA" } },
  "21": { gato: { rotulo: "MELOSA" } },
  "22": { gato: { rotulo: "ESCARCHA" } },
  "23": { gato: { rotulo: "CORAL" } },
  "7": {
    nombre: { rotulo: "SECRETO", juntos: "El Reino Secreto. Nubes mágicas y columnas de aire para subir junto a pájaros y unicornios." },
    gato: { rotulo: "IRIS" },
  },
} as const;
