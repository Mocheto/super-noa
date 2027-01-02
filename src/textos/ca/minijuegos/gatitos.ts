import type { Catalogo } from "../../index.ts";

export const gatitos = {
  previa: {
    nombre: { rotulo: "{pictograma:fiesta} FESTA" },
    regla: { juntos: "Pica els troncs quan arribin al tallador, al ritme de la música. El cabdell no es talla!" },
  },
  practica: {
    pequeno: { rotulo: "UN COP", juntos: "Tronc petit: un cop quan arriba al tallador." },
    mediano: { rotulo: "DOS COPS", juntos: "Tronc mitjà: dos cops seguits." },
    ovillo: { rotulo: "{pictograma:lana} NO!", juntos: "El cabdell no es talla: deixa'l passar." },
    vacia: { rotulo: "UI!", juntos: "Si piques sense llenya, cau un tronc de la pila. Espera que arribi el tronc." },
    sigue: { rotulo: "{pictograma:jugar} SEGUEIX" },
    termina: { rotulo: "ACABA" },
  },
  compas: {
    ahora: { rotulo: "ARA!" },
    toc: { rotulo: "TOC!" },
    boing: { rotulo: "BOING!" },
    uy: { rotulo: "UI!" },
    plop: { rotulo: "PLOP!" },
    miau: { rotulo: "MIAU!" },
    mio: { rotulo: "MEC!" },
    rueda: { rotulo: "RODA!" },
  },
  fase: {
    troncos: { rotulo: "TRONCS!" },
    dos: { rotulo: "DOS COPS!" },
    ovillo: { rotulo: "NO!" },
  },
  boton: {
    golpea: { rotulo: "PICA!" },
  },
  resultado: {
    fiesta: { rotulo: "{pictograma:fiesta} FESTA!", juntos: "La foguera ja brilla! Gràcies per la llenya." },
    perfecto: { rotulo: "{pictograma:estrella} PERFECTE!", juntos: "Tota la llenya, sense ni un cop de més! La foguera brilla moltíssim." },
    casi: { rotulo: "{pictograma:manzana} GAIREBE!", juntos: "La pila encara no arriba a la ratlla daurada. Els gatets volen tornar a jugar." },
    otraVez: { rotulo: "{pictograma:otra-vez} TORNA-HI" },
    mapa: { rotulo: "{pictograma:mapa} MAPA" },
    hoguera: { oculto: "Foguera encesa amb la llenya" },
    apagada: { oculto: "Foguera encara apagada" },
  },
  sonido: { oculto: "Treu el so de la festa" },
  avance: { oculto: "Avanç de la cançó" },
} as const satisfies Catalogo["minijuegos"]["gatitos"];
