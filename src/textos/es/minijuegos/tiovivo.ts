/** Textos de `minijuegos.tiovivo`: «El tiovivo del Conde Vampiro», su duelo de saltos (mapa «Conde Vampiro: el tiovivo del castillo»). Hojas reservadas: `rotulo` (texto para Noa), `juntos` (para leer juntos) y `oculto` (lector de pantalla). */
export const tiovivo = {
  previa: {
    nombre: { rotulo: "EL TIOVIVO" },
    regla: { juntos: "Toca la pantalla para saltar lo que trae el tiovivo. Cada salto llena un trocito de luna: ¡llena las tres! Si chocas, solo te mareas un poco." },
  },
  compas: {
    salta: { rotulo: "{pictograma:salta} ¡SALTA!" },
    bien: { rotulo: "¡BIEN!" },
    uy: { rotulo: "¡UY!" },
    ojo: { rotulo: "¡OJO!" },
  },
  controles: { salta: { rotulo: "{pictograma:salta} SALTA" } },
  practica: { termina: { rotulo: "TERMINA" } },
  escena: { oculto: "El tiovivo del castillo. Saltos: {n} de {total}. Se salta tocando la pantalla o con la barra espaciadora." },
  resultado: {
    bravo: { rotulo: "{pictograma:bravo} ¡BRAVO, NOA!", juntos: "Las lunas brillan enteras y el Conde Vampiro se ríe de lo bien que lo ha pasado." },
    reto: { juntos: "¡Qué bien saltas! Has conseguido el marco lunar." },
    sigue: { rotulo: "{pictograma:jugar} SIGUE" },
    otraVez: { rotulo: "{pictograma:otra-vez} OTRA VEZ" },
    mapa: { rotulo: "{pictograma:mapa} MAPA" },
    amigos: { rotulo: "{pictograma:amigos} AMIGOS" },
  },
  salir: {
    titulo: { rotulo: "{pictograma:mapa} ¿AL MAPA?" },
    juntos: { juntos: "Podrás volver a subir al tiovivo cuando quieras." },
    seguir: { rotulo: "{pictograma:jugar} SIGUE" },
  },
};
