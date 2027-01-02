import type { Catalogo } from "../index.ts";

export const inicio = {
  idioma: { elige: { oculto: "Idioma: {idioma}. Toca per canviar-lo" }, nombres: { es: "Castellano", ca: "Català", en: "English" } },
  titulo: { super: { rotulo: "SUPER" }, noa: { rotulo: "NOA" } },
  mundosNuevos: { rotulo: "{pictograma:pegatina} MONS NOUS", juntos: "El Taller de les Pocions i les quatre illes dels animals." },
  continuar: { rotulo: "{pictograma:jugar} CONTINUA", oculto: "Continua: {mundo}, pantalla {pantalla}" },
  mapa: { rotulo: "{pictograma:mapa} MAPA" },
  comoSeJuega: { rotulo: "{pictograma:ayuda} COM ES JUGA?" },
  partidaGuardada: "Partida desada · {hechas}/{total}",
  partidaGuardadaConSecreto: "Partida desada · {hechas}/{total} + secret",
  opciones: { oculto: "Opcions" },
  album: { rotulo: "{pictograma:album} ALBUM", oculto: "Àlbum: {n} de {total} adhesius" },
  jefes: { rotulo: "{pictograma:reto} CAPS", oculto: "Caps amics: {n} de {total}" },
  ayuda: {
    titulo: { rotulo: "{pictograma:ayuda} COM ES JUGA?" },
    camina: { rotulo: "CAMINA", juntos: "Mantén premuda una fletxa." },
    dobleSalto: { rotulo: "DOBLE SALT", juntos: "Toca SALTA i, a l'aire, una altra vegada." },
    caja: { rotulo: "OBRE LA CAIXA", juntos: "Salta i pica-la des de sota." },
    movil: { juntos: "Al mòbil, mantén una fletxa amb un dit i toca SALTA amb un altre." },
    lana: { rotulo: "LLANÇA LLANA", juntos: "Quan la Noa tingui orelles de gat, toca LLANA." },
    manzana: { rotulo: "POMA", juntos: "La poma salva la Noa d'un cop." },
    reto: { rotulo: "REPTE", juntos: "Cada guardià et proposa un joc. Mira com es juga i juga tres vegades." },
    arriba: { rotulo: "MIRA AMUNT", juntos: "Els adhesius s'amaguen als camins alts." },
    teclado: "Amb teclat: A/D o fletxes per caminar, espai per saltar i X/K per llançar llana. Amb comandament, fes servir la creueta o la palanca, A per saltar o triar i B per tornar. A l'aigua, SALTA fa una braçada cap amunt; quan el deixes anar, la Noa baixa a poc a poc i pot caminar per la sorra. Els eriçons punxen!",
    lista: { rotulo: "{pictograma:jugar} A PUNT!" },
    cerrar: { oculto: "Tanca" },
  },
} as const satisfies Catalogo["inicio"];
