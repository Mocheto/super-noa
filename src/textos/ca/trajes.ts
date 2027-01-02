import type { Catalogo } from "../index.ts";

export const trajes = {
  titulo: { rotulo: "VESTITS", juntos: "Tria la roba de la Noa per als seus viatges." },
  elegir: { oculto: "Vestits de la Noa" },
  puesto: { rotulo: "{pictograma:si} POSAT" },
  listo: { rotulo: "{pictograma:jugar} FET!" },
  peto: { rotulo: "GRANOTA" },
  exploradora: { rotulo: "EXPLORADORA" },
  pirata: { rotulo: "PIRATA" },
  caballera: { rotulo: "CAVALLERA" },
  astronauta: { rotulo: "ASTRONAUTA" },
  bombera: { rotulo: "BOMBERA" },
  maga: { rotulo: "MAGA" },
  saldo: { oculto: "Tens {cuantas} pomes" },
  precio: { oculto: "{nombre}, {precio} pomes" },
  compra: { rotulo: "{pictograma:si} COMPRA" },
  vuelve: { rotulo: "{pictograma:vuelve} TORNA" },
  cuesta: { juntos: "T'agrada aquest vestit? Costa {n} pomes." },
  faltan: { juntos: { one: "Falta {n} poma. Als mons n'hi ha moltes!", other: "Falten {n} pomes. Als mons n'hi ha moltes!" } },
} as const satisfies Catalogo["trajes"];
