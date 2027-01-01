/** Textos de `minijuegos.suelo`: «El suelo es lava», las pantallas de la isla de la dragoncita vistas desde arriba. Hojas reservadas: `rotulo` (texto para Noa), `juntos` (para leer juntos) y `oculto` (lector de pantalla). */
export const suelo = {
  mando: {
    arriba: { rotulo: "▲", oculto: "Mover hacia arriba" },
    abajo: { rotulo: "▼", oculto: "Mover hacia abajo" },
    izquierda: { rotulo: "◀", oculto: "Mover a la izquierda" },
    derecha: { rotulo: "▶", oculto: "Mover a la derecha" },
  },
  truco: {
    azul: { rotulo: "{pictograma:camina} PISA LO AZUL" },
    tiembla: { rotulo: "SI TIEMBLA, ¡SALTA!" },
    ola: { rotulo: "ESPERA EN LA ROCA" },
    hunde: { rotulo: "PISAS Y SE HUNDE" },
    recuerda: { rotulo: "RECUERDA EL CAMINO" },
    todo: { rotulo: "{pictograma:estrella} ¡TU PUEDES!" },
  },
  azules: { oculto: "Losas azules apagadas: {n} de {total}" },
  quema: { oculto: "¡Uy, lava! Noa vuelve a la roca." },
  ceniza: { oculto: "Ahí había lava. Noa salta atrás." },
};
