import type { Catalogo } from "../../index.ts";

export const dragon = {
  titulo: { rotulo: "EL DRAC REFREDAT" },
  regla: { juntos: "El drac està glaçat i es cura menjant bitxos. Desfés el gel amb la teva flama, agafa el bitxo i puja en un globus. Quan digui «AAAH!» obre la boca: posa't a la seva altura per donar-l'hi. Si no hi arribes, deixa anar el botó i baixa, que ve l'esternut." },
  aviso: {
    a: { rotulo: "AA!" },
    aa: { rotulo: "AAAH!" },
    achis: { rotulo: "ATXIM!" },
    nam: { rotulo: "PICA!" },
    calentito: { rotulo: "QUINA ESCALFOR!" },
  },
  escena: { oculto: "La cova del drac refredat. S'ha menjat {n} de {total} bitxos." },
  bravo: { juntos: "El drac ja no té fred. Et dona les gràcies amb una flama calenteta." },
  reto: { juntos: "Gairebé no t'ha atrapat el fred! Has aconseguit el marc de bitxos." },
  salir: { juntos: "Podràs tornar a curar el drac quan vulguis." },
} as const satisfies Catalogo["minijuegos"]["dragon"];
