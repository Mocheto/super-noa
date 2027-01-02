import type { Catalogo } from "../../index.ts";

export const vuelo = {
  previa: {
    nombre: { rotulo: "EL VOL D'AURORA" },
    regla: { juntos: "L'Aurora vola de núvol en núvol i desperta els nuvolets. Mira bé i després toca els núvols en el mateix ordre." },
  },
  practica: {
    rosa: { rotulo: "{pictograma:nube} ROSA", juntos: "Aquest és el nuvolet rosa. Canta així." },
    amarilla: { rotulo: "{pictograma:nube} GROC", juntos: "Aquest és el nuvolet groc. Canta així." },
    azul: { rotulo: "{pictograma:nube} BLAU", juntos: "Aquest és el nuvolet blau. Canta així." },
    ahora: { juntos: "Ara tu: toca els núvols en el mateix ordre. El que brilla és el que toca." },
    sigue: { rotulo: "{pictograma:jugar} SEGUEIX" },
    termina: { rotulo: "ACABA" },
  },
  compas: {
    mira: { rotulo: "{pictograma:busca} MIRA" },
    tu: { rotulo: "TU!" },
    casi: { rotulo: "GAIREBE!" },
    bien: { rotulo: "BE!" },
  },
  nube: {
    rosa: { oculto: "Núvol del nuvolet rosa" },
    amarilla: { oculto: "Núvol del nuvolet groc" },
    azul: { oculto: "Núvol del nuvolet blau" },
  },
  mira: { oculto: "Torna a mirar: l'Aurora ensenya el camí una altra vegada" },
  constelacion: { oculto: "Constel·lació del gatet: {n} de {total} estrelles" },
  resultado: {
    bravo: { rotulo: "{pictograma:bravo} BRAVO, NOA!", juntos: "Les cinc estrelles formen el gatet del cel." },
    corona: { juntos: "Sense errors! L'Aurora et dona la seva corona d'estrelles.", oculto: "Corona de l'Aurora" },
    sigue: { rotulo: "{pictograma:jugar} SEGUEIX" },
    otraVez: { rotulo: "{pictograma:otra-vez} TORNA-HI" },
    mapa: { rotulo: "{pictograma:mapa} MAPA" },
    amigos: { rotulo: "{pictograma:amigos} AMICS" },
  },
  salir: {
    titulo: { rotulo: "{pictograma:mapa} AL MAPA?" },
    juntos: { juntos: "Podràs tornar a volar amb l'Aurora quan vulguis." },
    seguir: { rotulo: "{pictograma:jugar} SEGUEIX" },
  },
} as const satisfies Catalogo["minijuegos"]["vuelo"];
