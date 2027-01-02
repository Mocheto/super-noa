import type { Catalogo } from "../../index.ts";

export const nido = {
  previa: {
    nombre: { rotulo: "NIU DE LA REINA" },
    regla: { juntos: "La Reina dona un cop de cap als arbustos de flors. Mira bé i després toca els arbustos en el mateix ordre. A cada ronda surt una cria de l'ou!" },
  },
  practica: {
    rojo: { rotulo: "{pictograma:flor} VERMELL", juntos: "Aquest és l'arbust de flors vermelles. Sona així." },
    amarillo: { rotulo: "{pictograma:flor} GROC", juntos: "Aquest és l'arbust de flors grogues. Sona així." },
    morado: { rotulo: "{pictograma:flor} LILA", juntos: "Aquest és l'arbust de flors liles. Sona així." },
    ahora: { juntos: "Ara tu: toca els arbustos en el mateix ordre. El que es mou és el que toca." },
    sigue: { rotulo: "{pictograma:jugar} SEGUEIX" },
    termina: { rotulo: "ACABA" },
  },
  compas: {
    mira: { rotulo: "{pictograma:busca} MIRA" },
    tu: { rotulo: "TU!" },
    casi: { rotulo: "ATXIM!" },
    crac: { rotulo: "CRAC!" },
  },
  arbusto: {
    rojo: { oculto: "Arbust de flors vermelles" },
    amarillo: { oculto: "Arbust de flors grogues" },
    morado: { oculto: "Arbust de flors liles" },
  },
  mira: { oculto: "Torna a mirar: la Reina ensenya el camí una altra vegada" },
  nido: { oculto: "Niu: {n} de {total} cries" },
  resultado: {
    bravo: { rotulo: "{pictograma:bravo} BRAVO, NOA!", juntos: "Les cinc cries ballen amb la Reina." },
    corona: { juntos: "Sense errors! Has protegit els cinc ous.", oculto: "Corona de la Reina" },
    sigue: { rotulo: "{pictograma:jugar} SEGUEIX" },
    otraVez: { rotulo: "{pictograma:otra-vez} TORNA-HI" },
    mapa: { rotulo: "{pictograma:mapa} MAPA" },
    amigos: { rotulo: "{pictograma:amigos} AMICS" },
  },
  salir: {
    titulo: { rotulo: "{pictograma:mapa} AL MAPA?" },
    juntos: { juntos: "Podràs tornar al niu de la Reina quan vulguis." },
    seguir: { rotulo: "{pictograma:jugar} SEGUEIX" },
  },
} as const satisfies Catalogo["minijuegos"]["nido"];
