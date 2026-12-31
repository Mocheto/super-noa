/**
 * Textos de los encargos de los amigos: lo que piden en el mapa, lo que se encuentra y los recuerdos de la casa.
 * `cosas.<id>` sigue los identificadores de `ENCARGOS` (`src/game/progreso/encargos.ts`).
 */
export const encargos = {
  pide: {
    titulo: { rotulo: "{pictograma:busca} ¿ME AYUDAS?" },
    abrir: { oculto: "Un amigo ha perdido algo y te pide ayuda" },
    lejos: { oculto: "Ir hasta el amigo que pide ayuda" },
    ayudo: { rotulo: "{pictograma:si} ¡TE AYUDO!" },
    luego: { rotulo: "{pictograma:vuelve} LUEGO" },
  },
  hallado: {
    titulo: { rotulo: "{pictograma:estrella} ¡LO ENCONTRASTE!" },
    darselo: { rotulo: "{pictograma:regalo} DARSELO" },
    seguir: { rotulo: "{pictograma:jugar} SEGUIR" },
  },
  gracias: {
    titulo: { rotulo: "{pictograma:amigos} ¡GRACIAS, NOA!" },
    manzanas: { rotulo: "{pictograma:manzana} +{n}", oculto: "{n} manzanas más" },
    recuerdo: { juntos: "Tiene otro igual y te lo regala para tu casa." },
    otraVez: { juntos: "Te da unas manzanas por ayudarle otra vez." },
    casa: { rotulo: "{pictograma:inicio} A CASA" },
    vale: { rotulo: "{pictograma:si} VALE" },
  },
  estanteria: {
    titulo: { rotulo: "{pictograma:regalo} RECUERDOS" },
    abrir: { oculto: "Estantería de recuerdos de los amigos: {n} de {total}" },
    hueco: { oculto: "Hueco vacío" },
    elige: { juntos: "Toca un recuerdo para ver de quién es." },
    vacia: { juntos: "Ayuda a los amigos del mapa y aquí se guardarán sus recuerdos." },
    vuelve: { rotulo: "{pictograma:vuelve} VUELVE" },
  },
  cosas: {
    gorro: { perdido: { rotulo: "MI GORRO", juntos: "El pingüino ha perdido su gorro de lana." }, dueno: { juntos: "El gorro del pingüino." } },
    catalejo: { perdido: { rotulo: "MI CATALEJO", juntos: "El pirata ha perdido su catalejo." }, dueno: { juntos: "El catalejo del pirata." } },
    huevo: { perdido: { rotulo: "MI HUEVO", juntos: "El pequeño t-rex ha perdido su huevo de juguete." }, dueno: { juntos: "El huevo de juguete del pequeño t-rex." } },
    manta: { perdido: { rotulo: "MI MANTA", juntos: "El lobo ha perdido su manta y no puede dormir." }, dueno: { juntos: "La manta del lobo dormilón." } },
    paraguas: { perdido: { rotulo: "MI PARAGUAS", juntos: "El caracol ha perdido su paraguas." }, dueno: { juntos: "El paraguas del caracol." } },
    maraca: { perdido: { rotulo: "MI MARACA", juntos: "El esqueleto ha perdido su maraca y no puede bailar." }, dueno: { juntos: "La maraca del esqueleto bailarín." } },
    partitura: { perdido: { rotulo: "MI CANCION", juntos: "El ratón violinista ha perdido su partitura." }, dueno: { juntos: "La partitura del ratón violinista." } },
    cascabel: { perdido: { rotulo: "MI CASCABEL", juntos: "El reno ha perdido su cascabel." }, dueno: { juntos: "El cascabel del reno." } },
    cantimplora: { perdido: { rotulo: "MI CANTIMPLORA", juntos: "El fénec ha perdido su cantimplora y tiene sed." }, dueno: { juntos: "La cantimplora del fénec." } },
    silbato: { perdido: { rotulo: "MI SILBATO", juntos: "La paloma ha perdido su silbato y el tren no puede salir." }, dueno: { juntos: "El silbato de la paloma revisora." } },
  },
};
