import type { Catalogo } from "../index.ts";

export const caminos = {
  "fireflies": {
    titulo: { rotulo: "CUQUES DE LLUM", juntos: "El camí de les cuques de llum" },
    pista: { juntos: "Segueix els llums. Sempre pots tornar per on has vingut." },
  },
  "mine": {
    titulo: { rotulo: "TUNEL MINER", juntos: "El túnel del gatet miner" },
    pista: { juntos: "Puja a la vagoneta i salta entre els cristalls." },
  },
  "mill": {
    titulo: { rotulo: "MOLI", juntos: "El molí de les pomes" },
    pista: { juntos: "La campana canvia el gir de les rodes." },
  },
  "library": {
    titulo: { rotulo: "BIBLIOTECA", juntos: "La biblioteca de les potetes" },
    pista: { juntos: "Les potetes obren els llibres i dibuixen un pont." },
  },
  "garden": {
    titulo: { rotulo: "JARDI", juntos: "El jardí dels gegants" },
    pista: { juntos: "Les fulles baixen amb el teu pes. L'aigua desperta la planta." },
  },
} as const satisfies Catalogo["caminos"];
