import type { Catalogo } from "../../index.ts";

export const rata = {
  titulo: { rotulo: "ATRAPA LA RATA" },
  regla: { juntos: "La Rata Reina es fica en un tros del formatge gegant. Puja per les culleres, rosega fins a arribar-hi i menja't el seu amagatall per atrapar-la. El formatge torna a créixer. Si ve l'eriçó pel passadís, fica't en un forat." },
  aviso: {
    pillada: { rotulo: "{pictograma:estrella} ATRAPADA!" },
    huye: { rotulo: "S'ESCAPA!" },
  },
  escena: { oculto: "El formatge gegant de la Rata Reina. Atrapada {n} de {total} vegades." },
  bravo: { juntos: "Has atrapat la Rata Reina en tots els seus amagatalls i et convida a berenar formatge." },
  reto: { juntos: "Gairebé no t'ha tocat l'eriçó! Has aconseguit el marc de formatge." },
  salir: { juntos: "Podràs tornar a jugar amb la Rata Reina quan vulguis." },
} as const satisfies Catalogo["minijuegos"]["rata"];
