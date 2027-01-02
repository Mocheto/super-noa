import type { Catalogo } from "../../index.ts";

export const tiovivo = {
  previa: {
    nombre: { rotulo: "ELS CAVALLETS" },
    regla: { juntos: "Toca la pantalla per saltar el que porten els cavallets. Cada salt omple un trosset de lluna: omple-les totes tres! Si xoques, només et mareges una mica." },
  },
  compas: {
    salta: { rotulo: "{pictograma:salta} SALTA!" },
    bien: { rotulo: "BE!" },
    uy: { rotulo: "UI!" },
    ojo: { rotulo: "COMPTE!" },
  },
  controles: { salta: { rotulo: "{pictograma:salta} SALTA" } },
  escena: { oculto: "Els cavallets del castell. Salts: {n} de {total}. Se salta tocant la pantalla o amb la barra espaiadora." },
  resultado: {
    bravo: { juntos: "Les llunes brillen senceres i el Comte Vampir riu de com s'ho ha passat de bé." },
    reto: { juntos: "Que bé que saltes! Has aconseguit el marc lunar." },
  },
  salir: { juntos: "Podràs tornar a pujar als cavallets quan vulguis." },
} as const satisfies Catalogo["minijuegos"]["tiovivo"];
