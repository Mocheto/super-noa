import type { Catalogo } from "../../index.ts";

export const cofres = {
  previa: {
    nombre: { rotulo: "ELS COFRES" },
    regla: { juntos: "Toca l'aigua i neda cap al teu dit. Agafa un cofre i puja'l al vaixell. Compte amb les bestioles del mar! Si xoques, et cau el cofre." },
  },
  compas: {
    sube: { rotulo: "PUJA!" },
    bien: { rotulo: "BE!" },
    uy: { rotulo: "UI!" },
    ojo: { rotulo: "COMPTE!" },
  },
  escena: { oculto: "El mar. Cofres al vaixell: {n} de {total}. Es neda tocant l'aigua o amb les fletxes." },
  resultado: {
    bravo: { juntos: "Tots els cofres són al vaixell i el Senyor Aleta fa salts d'alegria." },
    reto: { juntos: "Que bé que busseges! Has aconseguit el marc de petxines." },
  },
  salir: { juntos: "Podràs tornar a bussejar quan vulguis." },
} as const satisfies Catalogo["minijuegos"]["cofres"];
