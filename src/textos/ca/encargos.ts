import type { Catalogo } from "../index.ts";

export const encargos = {
  pide: {
    titulo: { rotulo: "{pictograma:busca} M'AJUDES?" },
    abrir: { oculto: "Un amic ha perdut una cosa i et demana ajuda" },
    lejos: { oculto: "Ves fins a l'amic que demana ajuda" },
    ayudo: { rotulo: "{pictograma:si} T'AJUDO!" },
    luego: { rotulo: "{pictograma:vuelve} DESPRES" },
  },
  hallado: {
    titulo: { rotulo: "{pictograma:estrella} HO HAS TROBAT!" },
    darselo: { rotulo: "{pictograma:regalo} DONA-L'HI" },
    seguir: { rotulo: "{pictograma:jugar} SEGUEIX" },
  },
  gracias: {
    titulo: { rotulo: "{pictograma:amigos} GRACIES, NOA!" },
    manzanas: { rotulo: "{pictograma:manzana} +{n}", oculto: "{n} pomes més" },
    recuerdo: { juntos: "En té un altre d'igual i te'l regala per a casa teva." },
    otraVez: { juntos: "Et dona unes pomes per haver-lo ajudat una altra vegada." },
    casa: { rotulo: "{pictograma:inicio} A CASA" },
    vale: { rotulo: "{pictograma:si} D'ACORD" },
  },
  estanteria: {
    titulo: { rotulo: "{pictograma:regalo} RECORDS" },
    abrir: { oculto: "Prestatgeria de records dels amics: {n} de {total}" },
    hueco: { oculto: "Lloc buit" },
    elige: { juntos: "Toca un record per veure de qui és." },
    vacia: { juntos: "Ajuda els amics del mapa i aquí es guardaran els seus records." },
    vuelve: { rotulo: "{pictograma:vuelve} TORNA" },
  },
  cosas: {
    gorro: { perdido: { rotulo: "LA MEVA GORRA", juntos: "El pingüí ha perdut la seva gorra de llana." }, dueno: { juntos: "La gorra del pingüí." } },
    catalejo: { perdido: { rotulo: "LA MEVA ULLERA", juntos: "El pirata ha perdut la seva ullera de llarga vista." }, dueno: { juntos: "La ullera de llarga vista del pirata." } },
    huevo: { perdido: { rotulo: "EL MEU OU", juntos: "El petit t-rex ha perdut el seu ou de joguina." }, dueno: { juntos: "L'ou de joguina del petit t-rex." } },
    manta: { perdido: { rotulo: "LA MEVA MANTA", juntos: "El llop ha perdut la seva manta i no pot dormir." }, dueno: { juntos: "La manta del llop dormilega." } },
    paraguas: { perdido: { rotulo: "EL MEU PARAIGUA", juntos: "El cargol ha perdut el seu paraigua." }, dueno: { juntos: "El paraigua del cargol." } },
    maraca: { perdido: { rotulo: "LA MEVA MARACA", juntos: "L'esquelet ha perdut la seva maraca i no pot ballar." }, dueno: { juntos: "La maraca de l'esquelet ballarí." } },
    partitura: { perdido: { rotulo: "LA MEVA CANÇO", juntos: "El ratolí violinista ha perdut la seva partitura." }, dueno: { juntos: "La partitura del ratolí violinista." } },
    cascabel: { perdido: { rotulo: "EL MEU PICAROL", juntos: "El ren ha perdut el seu picarol." }, dueno: { juntos: "El picarol del ren." } },
    cantimplora: { perdido: { rotulo: "LA MEVA CANTIMPLORA", juntos: "El fennec ha perdut la seva cantimplora i té set." }, dueno: { juntos: "La cantimplora del fennec." } },
    silbato: { perdido: { rotulo: "EL MEU XIULET", juntos: "El colom ha perdut el seu xiulet i el tren no pot sortir." }, dueno: { juntos: "El xiulet del colom revisor." } },
  },
} as const satisfies Catalogo["encargos"];
