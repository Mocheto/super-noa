/** Textos de `minijuegos.nieve`: «La nieve de la Osa Boreal», su duelo de bolas de nieve (mapa «Osa Boreal: la guerra de bolas de nieve»). Hojas reservadas: `rotulo` (texto para Noa), `juntos` (para leer juntos) y `oculto` (lector de pantalla). */
export const nieve = {
  previa: {
    nombre: { rotulo: "BOLAS DE NIEVE" },
    regla: { juntos: "Toca a quien asome y Noa le lanzará una bola. Si te lanzan una, toca otro muro para apartarte. Con cada acierto crece un muñeco de nieve: ¡haz los tres! Si te dan, solo te sacudes la nieve." },
  },
  compas: {
    lanza: { rotulo: "¡LANZA!" },
    aparta: { rotulo: "{pictograma:camina} ¡APARTA!" },
    bien: { rotulo: "¡BIEN!" },
    uy: { rotulo: "¡UY!" },
    ojo: { rotulo: "¡OJO!" },
  },
  practica: { termina: { rotulo: "TERMINA" } },
  escena: { oculto: "La cima nevada. Aciertos: {n} de {total}. Se lanza tocando un muro, o con las flechas y la barra espaciadora." },
  resultado: {
    bravo: { rotulo: "{pictograma:bravo} ¡BRAVO, NOA!", juntos: "Los tres muñecos de nieve están listos y la Osa Boreal se ríe bajo la aurora." },
    reto: { juntos: "¡Qué bien te apartas! Has conseguido el marco de copos." },
    sigue: { rotulo: "{pictograma:jugar} SIGUE" },
    otraVez: { rotulo: "{pictograma:otra-vez} OTRA VEZ" },
    mapa: { rotulo: "{pictograma:mapa} MAPA" },
    amigos: { rotulo: "{pictograma:amigos} AMIGOS" },
  },
  salir: {
    titulo: { rotulo: "{pictograma:mapa} ¿AL MAPA?" },
    juntos: { juntos: "Podrás volver a jugar con la nieve cuando quieras." },
    seguir: { rotulo: "{pictograma:jugar} SIGUE" },
  },
};
