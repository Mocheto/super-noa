import type { Catalogo } from "../index.ts";

export const ventanas = {
  completada: {
    titulo: { rotulo: "{pictograma:estrella} MOLT BE!" },
    manzanas: { juntos: { one: "La Noa ha recollit {n} poma.", other: "La Noa ha recollit {n} pomes." } },
    reina: { juntos: "La Reina Arc de Sant Martí guarda per sempre les insígnies trobades." },
    guardian: { juntos: "El guardià deixa lliure el camí." },
    isla: { juntos: "L'illa ja té una pantalla més superada!" },
    siguienteAventura: { juntos: "La propera aventura ja és oberta!" },
    medallas: { oculto: "Medalles d'aquesta pantalla" },
    casa: { rotulo: "{pictograma:inicio} A CASA" },
    regalo: { rotulo: "UN REGAL!", juntos: "T'espera a casa." },
    meta: { rotulo: "{pictograma:estrella} META" },
    pegatina: { rotulo: "{pictograma:pegatina} ADHESIU" },
    sinCaer: { rotulo: "{pictograma:vidas} SENSE CAURE" },
    insignia: {
      rotulo: "{pictograma:album} A L'ALBUM!",
      juntos: { one: "Insígnia desada a l'àlbum.", other: "{n} insígnies desades a l'àlbum." },
    },
    fiesta: { rotulo: "{pictograma:fiesta} FESTA", juntos: "La Bruma et convida a preparar la llenya per a la festa." },
    siguiente: { rotulo: "{pictograma:jugar} SEGUEIX" },
    mapa: { rotulo: "{pictograma:mapa} MAPA" },
    trofeo: { oculto: "Trofeu daurat amb una petjada de gat" },
    gatito: { oculto: "Gatet feliç rescatat" },
  },
  otraOportunidad: {
    titulo: { rotulo: "{pictograma:manzana} GAIREBE!" },
    vidas: { juntos: "Les tres vides tornen a estar a punt." },
    otraVez: { rotulo: "{pictograma:otra-vez} TORNA-HI" },
    mapa: { rotulo: "{pictograma:mapa} MAPA" },
  },
  fallo: {
    titulo: { rotulo: "UI!", juntos: "Alguna cosa no s'ha carregat bé. Toca el botó per tornar a obrir el joc." },
    sinRed: { juntos: "No hi ha connexió. Comprova el wifi i torna-ho a provar." },
    otraVez: { rotulo: "{pictograma:otra-vez} TORNA-HI" },
  },
  final: {
    titulo: { rotulo: "{pictograma:bravo} BRAVO, NOA!" },
    amigos: { juntos: "Els guardians ja són amics de la Noa. Els gatets fan una festa al castell." },
    mapa: { rotulo: "{pictograma:mapa} MAPA" },
    inicio: { rotulo: "{pictograma:inicio} INICI" },
  },
  subidaSecreta: {
    secreto: { rotulo: "{pictograma:secreto} UN SECRET!" },
    arriba: { rotulo: "{pictograma:nube} AMUNT!", juntos: "La planta enfiladissa màgica porta la Noa al Regne dels Núvols." },
  },
} as const satisfies Catalogo["ventanas"];
