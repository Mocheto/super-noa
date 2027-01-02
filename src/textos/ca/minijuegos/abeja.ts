import type { Catalogo } from "../../index.ts";

export const abeja = {
  previa: {
    nombre: { rotulo: "ABELLA NINJA" },
    regla: { juntos: "Talla les flors de la Reina Melissa quan arribin a la punta, al ritme de la música. La marieta no es talla!" },
  },
  practica: {
    flor: { rotulo: "{pictograma:flor} TALLA", juntos: "Flor: un tall quan arriba a la punta de la vareta." },
    duo: { rotulo: "{pictograma:flor}{pictograma:flor} DUES", juntos: "Duo: dues flors, dos talls seguits." },
    mariquita: { rotulo: "NO!", juntos: "La marieta no es talla: deixa-la passar." },
    vacia: { rotulo: "UI!", juntos: "Si talles sense flor, cau una gota de mel. Espera que arribi la flor." },
    sigue: { rotulo: "{pictograma:jugar} SEGUEIX" },
    termina: { rotulo: "ACABA" },
  },
  compas: {
    ya: { rotulo: "JA!" },
    zas: { rotulo: "ZAS!" },
    uy: { rotulo: "UI!" },
    plof: { rotulo: "PLOF!" },
    zum: { rotulo: "ZUM!" },
    zumzum: { rotulo: "ZUM-ZUM!" },
    hola: { rotulo: "HOLA!" },
    bravo: { rotulo: "BRAVO!" },
  },
  fase: {
    flor: { rotulo: "FLORS!" },
    duo: { rotulo: "DUES!" },
    mariquita: { rotulo: "NO!" },
  },
  boton: {
    corta: { rotulo: "TALLA!" },
  },
  resultado: {
    perfecto: { rotulo: "{pictograma:estrella} PERFECTE!", juntos: "No ha caigut ni una flor! La Melissa et regala el seu marc de flors." },
    bien: { rotulo: "{pictograma:estrella} MOLT BE!", juntos: "El pot de mel ha passat la ratlla daurada. La Melissa està molt contenta!" },
    casi: { rotulo: "{pictograma:manzana} GAIREBE!", juntos: "El pot encara no arriba a la ratlla daurada. La Melissa vol tornar a jugar." },
    sigue: { rotulo: "{pictograma:jugar} SEGUEIX" },
    amigos: { rotulo: "{pictograma:vuelve} TORNA" },
    otraVez: { rotulo: "{pictograma:otra-vez} TORNA-HI" },
    mapa: { rotulo: "{pictograma:mapa} MAPA" },
    tarro: { oculto: "Pot de mel" },
  },
  salir: {
    titulo: { rotulo: "{pictograma:mapa} AL MAPA?" },
    juntos: { juntos: "Podràs tornar a jugar amb la Melissa quan vulguis. Els adhesius que tens desats continuaran amb tu." },
    seguir: { rotulo: "{pictograma:jugar} SEGUEIX" },
    si: { rotulo: "{pictograma:mapa} SI, AL MAPA" },
  },
  avance: { oculto: "Avanç de la cançó" },
} as const satisfies Catalogo["minijuegos"]["abeja"];
