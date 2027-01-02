import type { Catalogo } from "../../index.ts";

export const tienda = {
  previa: {
    nombre: { rotulo: "{pictograma:gato} BOTIGA" },
    regla: { juntos: "El racó dels gatets. Atura les tires i ajunta les tres parts del mateix gatet! Tres iguals donen 12 segons d'estrelles i dos iguals, 5." },
  },
  parte: {
    orejas: { rotulo: "ORELLES!" },
    carita: { rotulo: "CARETA!" },
    patitas: { rotulo: "POTETES!" },
  },
  franja: { orejas: { oculto: "Orelles: {gatito}" }, carita: { oculto: "Careta: {gatito}" }, patitas: { oculto: "Potetes: {gatito}" }, parada: { oculto: "Aturada a {gatito}" } },
  pausa: { rotulo: "{pictograma:pausa} PAUSA" },
  boton: { para: { rotulo: "ATURA!" } },
  resultado: {
    tres: { rotulo: "{pictograma:estrella} IGUALS!" },
    dos: { rotulo: "{pictograma:estrella} GAIREBE IGUALS!" },
    ninguno: { rotulo: "{pictograma:gato} QUE DIVERTIT!", juntos: "Quin gatet més divertit!" },
    estrellas: { juntos: "{seconds} segons d'estrelles en sortir!" },
    sigue: { rotulo: "{pictograma:jugar} SEGUEIX" },
  },
  retrato: { oculto: "Retrat del gatet" },
  sinDibujo: { juntos: "El dibuix no ha arribat. Juguem amb gatets de colors!" },
  estado: {
    conseguido: { juntos: "Botiga secreta: repte aconseguit" },
    visitada: { juntos: "Botiga secreta: visitada" },
    porDescubrir: { juntos: "Botiga secreta: per descobrir" },
  },
} as const satisfies Catalogo["minijuegos"]["tienda"];
