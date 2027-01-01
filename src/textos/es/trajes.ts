/**
 * Textos del elegidor de trajes del mapa. El nombre de cada traje sale de su identificador (`trajes.<id>`).
 * Hojas reservadas: `rotulo` (texto para Noa), `juntos` (para leer juntos) y `oculto` (lector de pantalla).
 */
export const trajes = {
  titulo: { rotulo: "TRAJES", juntos: "Elige la ropa de Noa para sus viajes." },
  elegir: { oculto: "Trajes de Noa" },
  puesto: { rotulo: "{pictograma:si} PUESTO" },
  listo: { rotulo: "{pictograma:jugar} ¡LISTO!" },
  peto: { rotulo: "PETO" },
  exploradora: { rotulo: "EXPLORADORA" },
  pirata: { rotulo: "PIRATA" },
  caballera: { rotulo: "CABALLERA" },
  astronauta: { rotulo: "ASTRONAUTA" },
  bombera: { rotulo: "BOMBERA" },
  maga: { rotulo: "MAGA" },
  saldo: { oculto: "Tienes {cuantas} manzanas" },
  precio: { oculto: "{nombre}, {precio} manzanas" },
  compra: { rotulo: "{pictograma:si} COMPRA" },
  vuelve: { rotulo: "{pictograma:vuelve} VUELVE" },
  cuesta: { juntos: "¿Te gusta este traje? Cuesta {n} manzanas." },
  faltan: { juntos: { one: "Falta {n} manzana. ¡Hay muchas en los mundos!", other: "Faltan {n} manzanas. ¡Hay muchas en los mundos!" } },
} as const;
