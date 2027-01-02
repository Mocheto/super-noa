import type { Catalogo } from "../../index.ts";

export const foca = {
  titulo: { rotulo: "LA FOCA PILOTERA" },
  regla: { juntos: "La foca llança la pilota i la diana diu on caurà. Espera al fons, a sota de la diana, i mantén saltar quan la pilota sigui a prop: cop de cap! Compte amb els eriçons de mar, que punxen." },
  aviso: {
    agua: { rotulo: "SURT DE L'AIGUA" },
    hondo: { rotulo: "BAIXA MES AVALL" },
    sopla: { rotulo: "LA BUFA!" },
    cae: { rotulo: "A L'AIGUA!" },
    bien: { rotulo: "COP DE CAP!" },
    grande: { rotulo: "ES MOLT GROSSA!" },
    pincha: { rotulo: "AI! PUNXA!" },
    fiesta: { rotulo: "UNA ALTRA!" },
  },
  escena: { oculto: "La bassa glaçada de la foca. Li has tornat la pilota {n} de {total} vegades." },
  bravo: { juntos: "La foca aplaudeix amb les aletes. No havia jugat mai amb algú tan bo!" },
  reto: { juntos: "Gairebé no ha caigut la pilota! Has aconseguit el marc de gel." },
  salir: { juntos: "Podràs tornar a jugar amb la foca quan vulguis." },
  guia: {
    agujero: { rotulo: "VES A LA DIANA" },
    baja: { rotulo: "DEIXA ANAR I BAIXA" },
    espera: { rotulo: "ESPERA AQUI" },
    sube: { rotulo: "MANTEN SALTAR!" },
  },
} as const satisfies Catalogo["minijuegos"]["foca"];
