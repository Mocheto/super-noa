import type { Catalogo } from "../../index.ts";

export const comun = {
  previa: {
    practica: { rotulo: "{pictograma:otra-vez} PRACTICA" },
    jugar: { rotulo: "{pictograma:jugar} A JUGAR!" },
  },
  duelo: {
    termina: { rotulo: "ACABA" },
    bravo: { rotulo: "{pictograma:bravo} BRAVO, NOA!" },
    sigue: { rotulo: "{pictograma:jugar} SEGUEIX" },
    otraVez: { rotulo: "{pictograma:otra-vez} TORNA-HI" },
    mapa: { rotulo: "{pictograma:mapa} MAPA" },
    amigos: { rotulo: "{pictograma:amigos} AMICS" },
    salir: { rotulo: "{pictograma:mapa} AL MAPA?" },
  },
  salir: {
    mapa: { oculto: "Torna al mapa" },
    amigos: { oculto: "Torna als meus amics" },
  },
} as const satisfies Catalogo["minijuegos"]["comun"];
