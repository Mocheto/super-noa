import type { Catalogo } from "../../index.ts";

export const avioneta = {
  previa: {
    nombre: { rotulo: "{pictograma:nube} AVIONETA" },
    regalo: { juntos: "La Reina Arc de Sant Martí et regala la seva avioneta!" },
    regla: { juntos: "Llança bombolles als nuvolots per convertir-los en nuvolets amb estrella, i recull totes les estrelles fins a l'arc de Sant Martí." },
  },
  cartel: { rotulo: "{pictograma:aire} BOMBOLLES!" },
  resultado: {
    todas: { rotulo: "{pictograma:estrella} TOTES!", juntos: "Has recollit totes les estrelles!" },
    arcoiris: { rotulo: "{pictograma:bravo} L'ARC IRIS!", juntos: "Has recollit {n} de {total} estrelles." },
    marca: { juntos: "Nova marca!" },
    mapa: { rotulo: "{pictograma:mapa} MAPA" },
    avioneta: { oculto: "L'avioneta de la Reina Arc de Sant Martí" },
  },
  mapa: { rotulo: "{pictograma:mapa} MAPA" },
  pompa: { oculto: "Llança una bombolla" },
  escena: { oculto: "L'avioneta dels núvols" },
  cielo: { oculto: "Cel de l'avioneta: mou l'avioneta i llança bombolles als nuvolots" },
} as const satisfies Catalogo["minijuegos"]["avioneta"];
