import type { Catalogo } from "../../index.ts";

export const lava = {
  previa: {
    nombre: { rotulo: "PEDRES DE LAVA" },
    regla: { juntos: "Prem la pantalla i veuràs una marca que s'allunya. Deixa-la anar quan sigui a sobre de la pedra i la Noa saltarà fins allà. Cada quatre pedres hi ha un robí: agafa'ls tots tres! Si no hi arriba, una bombolla la torna a la seva pedra." },
  },
  compas: {
    aprieta: { rotulo: "PREM" },
    suelta: { rotulo: "{pictograma:salta} ARA!" },
    espera: { rotulo: "{pictograma:espera} ESPERA" },
    uy: { rotulo: "UI!" },
    ojo: { rotulo: "COMPTE!" },
  },
  escena: { oculto: "El riu de lava. Pedres: {n} de {total}. Es prem la pantalla o la barra espaiadora i es deixa anar per saltar." },
  resultado: {
    bravo: { juntos: "Els tres robins brillen, la lava es calma i la Dragona Robí riu amb tu." },
    reto: { juntos: "Quina bona punteria! Has aconseguit el marc de robins." },
  },
  salir: { juntos: "Podràs tornar a saltar sobre la lava quan vulguis." },
} as const satisfies Catalogo["minijuegos"]["lava"];
