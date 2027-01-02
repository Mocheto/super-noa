import type { Catalogo } from "../../index.ts";

export const merienda = {
  previa: {
    nombre: { rotulo: "{pictograma:amigos} BERENAR" },
    regla: { juntos: "Quan un senglaret obri la boca del tot, dona-li el seu mos al compàs!" },
  },
  practica: {
    pequeno: { rotulo: "GRU!", juntos: "Gru! El senglaret obre la boca. Quan estigui oberta del tot, la Noa li dona la seva gla." },
    grande: { rotulo: "GRUUUU!", juntos: "El gran triga més: espera quatre punts i dona-li la seva castanya." },
    vacia: { rotulo: "FSSS!", juntos: "Si dones menjar sense cap boca oberta, cau una gla de la branca. Espera que obri la boca." },
    sigue: { rotulo: "{pictograma:jugar} SEGUEIX" },
    termina: { rotulo: "ACABA" },
  },
  compas: {
    gru: { rotulo: "GRU!" },
    gruuuu: { rotulo: "GRUUUU!" },
    grugru: { rotulo: "GRU-GRU!" },
    nam: { rotulo: "NYAM!" },
    ay: { rotulo: "AI!" },
    rico: { rotulo: "BONISSIM!" },
  },
  fase: {
    grande: { rotulo: "EL GRAN!" },
    gloton: { rotulo: "EL GOLAFRE!" },
  },
  boton: {
    dale: { rotulo: "DONA-LI!" },
  },
  resultado: {
    perfecto: { rotulo: "{pictograma:estrella} PERFECTE!", juntos: "Cap senglaret no s'ha quedat amb gana! El Gran Senglar et regala el seu marc de glans." },
    bien: { rotulo: "{pictograma:estrella} MOLT BE!", juntos: "Les glans de la branca han passat la ratlla daurada. Els senglarets estan contents!" },
    casi: { rotulo: "{pictograma:manzana} GAIREBE!", juntos: "Les glans encara no arriben a la ratlla daurada. Els senglarets volen tornar a berenar amb tu." },
    sigue: { rotulo: "{pictograma:jugar} SEGUEIX" },
    amigos: { rotulo: "{pictograma:vuelve} TORNA" },
    otraVez: { rotulo: "{pictograma:otra-vez} TORNA-HI" },
    mapa: { rotulo: "{pictograma:mapa} MAPA" },
    rama: { oculto: "Branca amb les glans aconseguides" },
  },
  salir: {
    titulo: { rotulo: "{pictograma:mapa} AL MAPA?" },
    juntos: { juntos: "Podràs tornar a donar berenar als senglarets quan vulguis. Els adhesius que tens desats continuaran amb tu." },
    seguir: { rotulo: "{pictograma:jugar} SEGUEIX" },
    si: { rotulo: "{pictograma:mapa} SI, AL MAPA" },
  },
  avance: { oculto: "Avanç del berenar" },
} as const satisfies Catalogo["minijuegos"]["merienda"];
