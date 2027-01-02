import type { Catalogo } from "../../index.ts";

export const tambor = {
  previa: {
    nombre: { rotulo: "{pictograma:musica} TAMBOR" },
    regla: { juntos: "Escolta el tambor de la Mestra Harmonia i repeteix els seus cops a les petjades daurades." },
  },
  practica: {
    escucha: { rotulo: "ESCOLTA!", juntos: "Escolta l'Harmonia: el tin! avisa que s'acaba el seu torn." },
    turno: { rotulo: "ARA TU!", juntos: "La Noa repeteix els mateixos cops, a les petjades daurades." },
    seguidos: { rotulo: "{pictograma:musica} SEGUITS", juntos: "Ara tres cops seguits." },
    vacia: { rotulo: "UI!", juntos: "Si piques on no hi ha petjada, cau una nota del faristol. Pica només a les petjades." },
    sigue: { rotulo: "{pictograma:jugar} SEGUEIX" },
    termina: { rotulo: "ACABA" },
  },
  compas: {
    escucha: { rotulo: "ESCOLTA!" },
    tin: { rotulo: "TIN!" },
    ahora: { rotulo: "ARA!" },
    bien: { rotulo: "BE!" },
    uy: { rotulo: "UI!" },
    bravo: { rotulo: "BRAVO!" },
  },
  fase: {
    seguidos: { rotulo: "{pictograma:musica} SEGUITS!" },
    cuatro: { rotulo: "{pictograma:musica} QUATRE!" },
  },
  boton: {
    golpea: { rotulo: "PICA!" },
  },
  resultado: {
    perfecto: { rotulo: "{pictograma:estrella} PERFECTE!", juntos: "No s'ha escapat ni un cop! L'Harmonia et regala el seu marc de notes." },
    bien: { rotulo: "{pictograma:estrella} MOLT BE!", juntos: "Les notes del faristol han passat la ratlla daurada. L'Harmonia està molt contenta!" },
    casi: { rotulo: "{pictograma:manzana} GAIREBE!", juntos: "Les notes encara no arriben a la ratlla daurada. L'Harmonia vol tornar a tocar amb tu." },
    sigue: { rotulo: "{pictograma:jugar} SEGUEIX" },
    amigos: { rotulo: "{pictograma:vuelve} TORNA" },
    otraVez: { rotulo: "{pictograma:otra-vez} TORNA-HI" },
    mapa: { rotulo: "{pictograma:mapa} MAPA" },
    atril: { oculto: "Faristol amb les notes aconseguides" },
  },
  salir: {
    titulo: { rotulo: "{pictograma:mapa} AL MAPA?" },
    juntos: { juntos: "Podràs tornar a tocar amb l'Harmonia quan vulguis. Els adhesius que tens desats continuaran amb tu." },
    seguir: { rotulo: "{pictograma:jugar} SEGUEIX" },
    si: { rotulo: "{pictograma:mapa} SI, AL MAPA" },
  },
  avance: { oculto: "Avanç de la cançó" },
} as const satisfies Catalogo["minijuegos"]["tambor"];
