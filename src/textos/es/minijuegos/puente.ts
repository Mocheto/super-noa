/** Textos de `minijuegos.puente`: «El puente del Gran Lobo», su duelo de cruzar el río (mapa «Gran Lobo: cruzar el puente de los troncos»). Hojas reservadas: `rotulo` (texto para Noa), `juntos` (para leer juntos) y `oculto` (lector de pantalla). */
export const puente = {
  previa: {
    nombre: { rotulo: "EL PUENTE" },
    regla: { juntos: "Toca una tabla del puente y Noa irá hasta ella. Espera a que pasen los lobitos en sus troncos y cruza: ¡enciende los tres faroles! Si te empujan, solo te mojas un poco." },
  },
  compas: {
    espera: { rotulo: "{pictograma:espera} ESPERA" },
    pasa: { rotulo: "¡PASA!" },
    bien: { rotulo: "¡BIEN!" },
    uy: { rotulo: "¡UY!" },
    ojo: { rotulo: "¡OJO!" },
  },
  escena: { oculto: "El puente del río. Faroles encendidos: {n} de {total}. Se anda tocando las tablas o con las flechas." },
  resultado: {
    bravo: { juntos: "Has cruzado el río y los lobitos aúllan contentos con el Gran Lobo." },
    reto: { juntos: "¡Qué bien cruzas! Has conseguido el marco de luna." },
  },
  salir: { juntos: "Podrás volver a cruzar el puente cuando quieras." },
};
