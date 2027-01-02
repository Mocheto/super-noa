import type { Catalogo } from "../../index.ts";

export const rueda = {
  previa: {
    nombre: { rotulo: "RODA DE COLORS" },
    regla: { juntos: "Del núvol cauen gotes de color. Gira la roda amb el dit, o toca un color, perquè cada gota caigui al seu. Així es pinten els tres arcs de Sant Martí de la Reina. Si una gota rebota, tornarà a caure." },
  },
  compas: {
    gira: { rotulo: "GIRA!" },
    bien: { rotulo: "BE!" },
    uy: { rotulo: "UI!" },
    ojo: { rotulo: "COMPTE!" },
    bravo: { rotulo: "BRAVO!" },
  },
  escena: { oculto: "La roda de colors. Franges pintades: {n} de {total}. Es gira arrossegant, tocant un color o amb les fletxes." },
  resultado: {
    bravo: { juntos: "Els tres arcs de Sant Martí brillen al cel i la Reina aplaudeix contenta." },
    reto: { juntos: "Que bé que coneixes els colors! Has aconseguit el marc de l'arc de Sant Martí." },
  },
  salir: { juntos: "Podràs tornar a girar la roda quan vulguis." },
} as const satisfies Catalogo["minijuegos"]["rueda"];
