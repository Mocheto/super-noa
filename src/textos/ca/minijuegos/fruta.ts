import type { Catalogo } from "../../index.ts";

export const fruta = {
  previa: {
    nombre: { rotulo: "LA FRUITA" },
    regla: { juntos: "Porta cada fruita al seu cistell: arrossega-la, o toca-la i després toca el cistell. Compte, que el Rei Esbarzer canvia els cistells de lloc!" },
  },
  compas: {
    bien: { rotulo: "BE!" },
    casi: { rotulo: "GAIREBE!" },
    ojo: { rotulo: "COMPTE!" },
  },
  manzana: { rotulo: "POMA", oculto: "Poma" },
  pera: { rotulo: "PERA", oculto: "Pera" },
  naranja: { rotulo: "TARONJA", oculto: "Taronja" },
  cesta: { oculto: "Cistell de {fruta}: {n} de {total}" },
  resultado: {
    bravo: { juntos: "Tota la fruita és al seu cistell i el Rei Esbarzer s'asseu a descansar." },
    reto: { juntos: "Que ben endreçat! Has aconseguit el marc d'arrels." },
  },
  salir: { juntos: "Podràs tornar a endreçar la fruita quan vulguis." },
} as const satisfies Catalogo["minijuegos"]["fruta"];
