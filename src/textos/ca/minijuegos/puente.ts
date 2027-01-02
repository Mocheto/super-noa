import type { Catalogo } from "../../index.ts";

export const puente = {
  previa: {
    nombre: { rotulo: "EL PONT" },
    regla: { juntos: "Toca una post del pont i la Noa hi anirà. Espera que passin els llobatons als seus troncs i creua: encén els tres fanals! Si t'empenyen, només et mulles una mica." },
  },
  compas: {
    espera: { rotulo: "{pictograma:espera} ESPERA" },
    pasa: { rotulo: "PASSA!" },
    bien: { rotulo: "BE!" },
    uy: { rotulo: "UI!" },
    ojo: { rotulo: "COMPTE!" },
  },
  escena: { oculto: "El pont del riu. Fanals encesos: {n} de {total}. Es camina tocant les posts o amb les fletxes." },
  resultado: {
    bravo: { juntos: "Has creuat el riu i els llobatons udolen contents amb el Gran Llop." },
    reto: { juntos: "Que bé que creues! Has aconseguit el marc de lluna." },
  },
  salir: { juntos: "Podràs tornar a creuar el pont quan vulguis." },
} as const satisfies Catalogo["minijuegos"]["puente"];
