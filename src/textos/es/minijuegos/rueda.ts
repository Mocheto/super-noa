/** Textos de `minijuegos.rueda`: «La rueda de la Reina Arcoíris», su duelo de colores (mapa «Reina Arcoíris: la rueda de colores»). Hojas reservadas: `rotulo` (texto para Noa), `juntos` (para leer juntos) y `oculto` (lector de pantalla). */
export const rueda = {
  previa: {
    nombre: { rotulo: "RUEDA DE COLORES" },
    regla: { juntos: "De la nube caen gotas de color. Gira la rueda con el dedo, o toca un color, para que cada gota caiga en el suyo. Así se pintan los tres arcoíris de la Reina. Si una gota rebota, volverá a caer." },
  },
  compas: {
    gira: { rotulo: "¡GIRA!" },
    bien: { rotulo: "¡BIEN!" },
    uy: { rotulo: "¡UY!" },
    ojo: { rotulo: "¡OJO!" },
    bravo: { rotulo: "¡BRAVO!" },
  },
  escena: { oculto: "La rueda de colores. Franjas pintadas: {n} de {total}. Se gira arrastrando, tocando un color o con las flechas." },
  resultado: {
    bravo: { juntos: "Los tres arcoíris brillan en el cielo y la Reina Arcoíris aplaude contenta." },
    reto: { juntos: "¡Qué bien conoces los colores! Has conseguido el marco arcoíris." },
  },
  salir: { juntos: "Podrás volver a girar la rueda cuando quieras." },
};
