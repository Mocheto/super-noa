/**
 * Piezas comunes a todos los minijuegos. Las claves nuevas siguen `minijuegos.<juego>.<momento>.<elemento>.<capa>`,
 * con el momento `previa`, `practica`, `compas` (una palabra, dura un pulso), `fase` (hasta dos palabras con dibujo,
 * dura un compás) o `resultado`.
 */
export const comun = {
  previa: {
    practica: { rotulo: "{pictograma:otra-vez} PRACTICA" },
    jugar: { rotulo: "{pictograma:jugar} ¡A JUGAR!" },
  },
  /** Las ventanas de los duelos de una escena (`MarcoDuelo.tsx`). */
  duelo: {
    termina: { rotulo: "TERMINA" },
    bravo: { rotulo: "{pictograma:bravo} ¡BRAVO, NOA!" },
    sigue: { rotulo: "{pictograma:jugar} SIGUE" },
    otraVez: { rotulo: "{pictograma:otra-vez} OTRA VEZ" },
    mapa: { rotulo: "{pictograma:mapa} MAPA" },
    amigos: { rotulo: "{pictograma:amigos} AMIGOS" },
    salir: { rotulo: "{pictograma:mapa} ¿AL MAPA?" },
  },
  salir: {
    mapa: { oculto: "Volver al mapa" },
    amigos: { oculto: "Volver a mis amigos" },
  },
} as const;
