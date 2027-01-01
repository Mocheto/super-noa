/** Textos de `minijuegos.mago`: «Pilla al mago», el duelo del Mago Puf (mapa de las transformaciones). Hojas reservadas: `rotulo` (texto para Noa), `juntos` (para leer juntos) y `oculto` (lector de pantalla). */
export const mago = {
  previa: {
    nombre: { rotulo: "PILLA AL MAGO" },
    regla: { juntos: "El Mago Puf se esconde por su torre. Mira dónde está, piensa con qué forma se llega y toca su caldero. A la burbuja se le sopla fuego, al nido se llega planeando, por el agujero cabe la ratoncita y en la cueva empuja la pingüina." },
    otraVez: { rotulo: "PILLA AL MAGO 2", juntos: "El Mago Puf quiere la revancha. Su torre ha crecido: ahora hay también un agujero arriba del todo, y la ratoncita sube hasta él por las pompas. Se escapa más veces y a veces deja un doble de humo. El de verdad es el que canta." },
    alta: { rotulo: "PILLA AL MAGO 3", juntos: "El Mago Puf tiene una torre todavía más alta y con más escondites. Hay dos burbujas, dos nidos y dos agujeros: a los de arriba se sube con las pompas y con la bandeja que vuela. Ahora se escapa más veces y deja más dobles de humo. El de verdad es el que canta." },
  },
  aviso: {
    pillado: { rotulo: "{pictograma:estrella} ¡PILLADO!" },
    huye: { rotulo: "¡SE ESCAPA!" },
    humo: { rotulo: "{pictograma:nube} ¡ERA HUMO!" },
  },
  practica: { termina: { rotulo: "TERMINA" } },
  escena: { oculto: "La torre del Mago Puf. Pillado {n} de {total} veces." },
  sala: { oculto: "Empezar la torre otra vez" },
  resultado: {
    bravo: { rotulo: "{pictograma:bravo} ¡BRAVO, NOA!", juntos: "Has pillado al Mago Puf en todos sus escondites y se ríe a carcajadas." },
    reto: { juntos: "¡Ningún doble de humo te ha engañado! Has conseguido el marco de pociones." },
    sigue: { rotulo: "{pictograma:jugar} SIGUE" },
    otraVez: { rotulo: "{pictograma:otra-vez} OTRA VEZ" },
    mapa: { rotulo: "{pictograma:mapa} MAPA" },
    amigos: { rotulo: "{pictograma:amigos} AMIGOS" },
  },
  salir: {
    titulo: { rotulo: "{pictograma:mapa} ¿AL MAPA?" },
    juntos: { juntos: "Podrás volver a jugar con el mago cuando quieras." },
    seguir: { rotulo: "{pictograma:jugar} SIGUE" },
  },
};
