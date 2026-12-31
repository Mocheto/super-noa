/** Textos de `minijuegos.lava`: «Las piedras de lava», el duelo de la Dragona Rubí (mapa «Dragona Rubí: las piedras de lava»). Hojas reservadas: `rotulo` (texto para Noa), `juntos` (para leer juntos) y `oculto` (lector de pantalla). */
export const lava = {
  previa: {
    nombre: { rotulo: "PIEDRAS DE LAVA" },
    regla: { juntos: "Aprieta la pantalla y verás una marca que se aleja. Suelta cuando esté encima de la piedra y Noa saltará hasta allí. Cada cuatro piedras hay un rubí: ¡coge los tres! Si no llega, una pompa la devuelve a su piedra." },
  },
  compas: {
    aprieta: { rotulo: "APRIETA" },
    suelta: { rotulo: "{pictograma:salta} ¡SUELTA!" },
    espera: { rotulo: "{pictograma:espera} ESPERA" },
    uy: { rotulo: "¡UY!" },
    ojo: { rotulo: "¡OJO!" },
  },
  escena: { oculto: "El río de lava. Piedras: {n} de {total}. Se aprieta la pantalla o la barra espaciadora y se suelta para saltar." },
  resultado: {
    bravo: { juntos: "Los tres rubíes brillan, la lava se calma y la Dragona Rubí se ríe contigo." },
    reto: { juntos: "¡Qué buena puntería! Has conseguido el marco de rubíes." },
  },
  salir: { juntos: "Podrás volver a saltar sobre la lava cuando quieras." },
};
