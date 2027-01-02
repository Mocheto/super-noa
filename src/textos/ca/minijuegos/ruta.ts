import type { Catalogo } from "../../index.ts";

export const ruta = {
  previa: {
    nombre: { rotulo: "RUTA DEL TRESOR" },
    regla: { juntos: "Dibuixa amb el dit el camí del teu vaixell i ell el seguirà. Agafa totes les monedes i ves al cofre: hi ha tres tresors! Envolta els nuvolots i, si veus una diana, porta el vaixell a un altre lloc." },
  },
  compas: {
    dibuja: { rotulo: "DIBUIXA!" },
    bravo: { rotulo: "BRAVO!" },
    ojo: { rotulo: "COMPTE!" },
    uy: { rotulo: "UI!" },
  },
  fase: { cofre: { rotulo: "AL COFRE!" } },
  escena: { oculto: "El cel de la flota. Monedes: {n} de {total}. Es dibuixa el camí del vaixell amb el dit, o es porta amb les fletxes." },
  resultado: {
    bravo: { juntos: "Els tres cofres són teus i el Capità Celeste es treu el barret." },
    reto: { juntos: "Ets una gran capitana! Has aconseguit el marc de núvols." },
  },
  salir: { juntos: "Podràs tornar a navegar entre els núvols quan vulguis." },
} as const satisfies Catalogo["minijuegos"]["ruta"];
