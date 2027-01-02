import type { Catalogo } from "../../index.ts";

export const tortuga = {
  titulo: { rotulo: "LA TORTUGA ILLA" },
  regla: { juntos: "L'illa és una tortuga adormida! Treu-li el que la molesta: la ratolineta rosega el formatge, la dragoneta desfà el gel del seu nas des de la vora del davant, l'abella obre les seves flors amb pol·len i la pingüina li treu els eriçons de les potes amb un cop de cap des de sota." },
  escena: { oculto: "La tortuga gegant que sembla una illa. Li has tret {n} de {total} molèsties." },
  bravo: { juntos: "Que a gust que s'ha quedat! La tortuga et dona les gràcies amb un somriure enorme." },
  reto: { juntos: "Les bestioles gairebé no t'han tocat! Has aconseguit el marc de closca." },
  salir: { juntos: "Podràs tornar a ajudar la tortuga quan vulguis." },
} as const satisfies Catalogo["minijuegos"]["tortuga"];
