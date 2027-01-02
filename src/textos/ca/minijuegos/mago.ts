import type { Catalogo } from "../../index.ts";

export const mago = {
  previa: {
    nombre: { rotulo: "ATRAPA EL MAG" },
    regla: { juntos: "El Mag Puf s'amaga per la seva torre. Mira on és, pensa amb quina forma s'hi arriba i toca el seu calderó. A la bombolla se li bufa foc, al niu s'hi arriba planant, pel forat hi cap la ratolineta i a la cova hi empeny la pingüina." },
    otraVez: { rotulo: "ATRAPA EL MAG 2", juntos: "El Mag Puf vol la revenja. La seva torre ha crescut: ara hi ha també un forat a dalt de tot, i la ratolineta hi puja per les bombolles. S'escapa més vegades i a vegades deixa un doble de fum. El de veritat és el que canta." },
    alta: { rotulo: "ATRAPA EL MAG 3", juntos: "El Mag Puf té una torre encara més alta i amb més amagatalls. Hi ha dues bombolles, dos nius i dos forats: als de dalt s'hi puja amb les bombolles i amb la safata que vola. Ara s'escapa més vegades i deixa més dobles de fum. El de veritat és el que canta." },
  },
  aviso: {
    pillado: { rotulo: "{pictograma:estrella} ATRAPAT!" },
    huye: { rotulo: "S'ESCAPA!" },
    humo: { rotulo: "{pictograma:nube} ERA FUM!" },
  },
  practica: { termina: { rotulo: "ACABA" } },
  escena: { oculto: "La torre del Mag Puf. Atrapat {n} de {total} vegades." },
  sala: { oculto: "Torna a començar la torre" },
  resultado: {
    bravo: { rotulo: "{pictograma:bravo} BRAVO, NOA!", juntos: "Has atrapat el Mag Puf en tots els seus amagatalls i riu a riallades." },
    reto: { juntos: "Cap doble de fum no t'ha enganyat! Has aconseguit el marc de pocions." },
    sigue: { rotulo: "{pictograma:jugar} SEGUEIX" },
    otraVez: { rotulo: "{pictograma:otra-vez} TORNA-HI" },
    mapa: { rotulo: "{pictograma:mapa} MAPA" },
    amigos: { rotulo: "{pictograma:amigos} AMICS" },
  },
  salir: {
    titulo: { rotulo: "{pictograma:mapa} AL MAPA?" },
    juntos: { juntos: "Podràs tornar a jugar amb el mag quan vulguis." },
    seguir: { rotulo: "{pictograma:jugar} SEGUEIX" },
  },
} as const satisfies Catalogo["minijuegos"]["mago"];
